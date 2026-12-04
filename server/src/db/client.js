// server/src/db/client.js
//
// A single, shared Prisma client instance. Per ADR-001 (Lecture 5),
// this is the only file that imports @prisma/client directly outside
// the repositories/ layer — repositories import THIS module, not
// @prisma/client, keeping the ORM itself swappable in principle.
import { randomUUID } from "node:crypto";

function createInMemoryPrismaMock() {
  const users = [];
  const posts = [];
  const tags = [];
  const postTags = [];

  const noOp = {
    findMany: async () => [],
    findFirst: async () => null,
    findUnique: async () => null,
    create: async (d) => d?.data ?? {},
    update: async (d) => d?.data ?? {},
    delete: async () => ({}),
  };

  function upsertTagByName(rawName) {
    const name = String(rawName).trim().toLowerCase();
    let existing = tags.find((t) => t.name === name);
    if (!existing) {
      existing = { id: randomUUID(), name };
      tags.push(existing);
    }
    return existing;
  }

  function hydratePost(post, include) {
    const copy = { ...post };
    if (include?.author) {
      const author = users.find((u) => u.id === post.authorId) ?? null;
      if (author && include.author.select) {
        copy.author = Object.fromEntries(
          Object.entries(include.author.select)
            .filter(([, enabled]) => enabled)
            .map(([k]) => [k, author[k]]),
        );
      } else {
        copy.author = author;
      }
    }
    if (include?.tags) {
      const links = postTags.filter((pt) => pt.postId === post.id);
      copy.tags = links.map((pt) => ({
        postId: pt.postId,
        tagId: pt.tagId,
        ...(include.tags?.include?.tag
          ? { tag: tags.find((t) => t.id === pt.tagId) ?? null }
          : {}),
      }));
    }
    return copy;
  }

  function matchesPostCondition(post, cond) {
    if (!cond) return true;
    for (const [key, value] of Object.entries(cond)) {
      if (key === "OR" && Array.isArray(value)) {
        if (!value.some((branch) => matchesPostCondition(post, branch))) {
          return false;
        }
        continue;
      }
      if (key === "AND" && Array.isArray(value)) {
        if (!value.every((branch) => matchesPostCondition(post, branch))) {
          return false;
        }
        continue;
      }
      if (key === "tags" && value?.some) {
        const linkedTags = postTags
          .filter((pt) => pt.postId === post.id)
          .map((pt) => tags.find((t) => t.id === pt.tagId))
          .filter(Boolean);
        const nameFilter = value.some.tag?.name;
        if (typeof nameFilter === "object" && nameFilter?.contains !== undefined) {
          const needle = String(nameFilter.contains);
          const ci = nameFilter.mode === "insensitive";
          const matched = linkedTags.some((t) =>
            ci
              ? t.name.toLowerCase().includes(needle.toLowerCase())
              : t.name.includes(needle),
          );
          if (!matched) return false;
        } else if (typeof nameFilter === "string") {
          if (!linkedTags.some((t) => t.name === nameFilter)) return false;
        }
        continue;
      }
      if (value && typeof value === "object" && "contains" in value) {
        const haystack = String(post[key] ?? "");
        const needle = String(value.contains ?? "");
        const matched =
          value.mode === "insensitive"
            ? haystack.toLowerCase().includes(needle.toLowerCase())
            : haystack.includes(needle);
        if (!matched) return false;
        continue;
      }
      if (post[key] !== value) {
        return false;
      }
    }
    return true;
  }

  const models = {
    user: {
      async findUnique({ where } = {}) {
        if (!where) return null;
        return (
          users.find(
            (u) =>
              (where.email !== undefined && u.email === where.email) ||
              (where.id !== undefined && u.id === where.id),
          ) ?? null
        );
      },
      async findFirst({ where } = {}) {
        return this.findUnique({ where });
      },
      async findMany() {
        return [...users];
      },
      async create({ data }) {
        if (users.some((u) => u.email === data.email)) {
          const err = new Error("Unique constraint failed on the fields: (`email`)");
          err.code = "P2002";
          throw err;
        }
        const user = {
          id: randomUUID(),
          isVerified: false,
          createdAt: new Date(),
          ...data,
        };
        users.push(user);
        return user;
      },
      async deleteMany() {
        const count = users.length;
        users.length = 0;
        return { count };
      },
    },
    tag: {
      async findMany() {
        return [...tags];
      },
      async findUnique({ where } = {}) {
        if (!where) return null;
        return (
          tags.find(
            (t) =>
              (where.name !== undefined && t.name === where.name) ||
              (where.id !== undefined && t.id === where.id),
          ) ?? null
        );
      },
      async upsert({ where, create }) {
        return upsertTagByName(where?.name ?? create?.name);
      },
      async deleteMany() {
        const count = tags.length;
        tags.length = 0;
        return { count };
      },
    },
    postTag: {
      async findMany() {
        return [...postTags];
      },
      async deleteMany() {
        const count = postTags.length;
        postTags.length = 0;
        return { count };
      },
    },
    post: {
      async findUnique({ where, include } = {}) {
        if (!where) return null;
        const found = posts.find((p) => p.id === where.id);
        return found ? hydratePost(found, include) : null;
      },
      async findFirst({ where, include } = {}) {
        const found = where
          ? posts.find((p) => matchesPostCondition(p, where))
          : posts[0];
        return found ? hydratePost(found, include) : null;
      },
      async findMany({ where, orderBy, skip = 0, take, include } = {}) {
        let result = [...posts];
        if (where) {
          result = result.filter((p) => matchesPostCondition(p, where));
        }
        if (orderBy) {
          const [field, dir] = Object.entries(orderBy)[0] ?? [];
          if (field) {
            result.sort((a, b) => {
              const av = a[field] instanceof Date ? a[field].getTime() : a[field] ?? 0;
              const bv = b[field] instanceof Date ? b[field].getTime() : b[field] ?? 0;
              return dir === "desc"
                ? bv > av ? 1 : bv < av ? -1 : 0
                : av > bv ? 1 : av < bv ? -1 : 0;
            });
          }
        }
        const sliced =
          take !== undefined ? result.slice(skip, skip + take) : result.slice(skip);
        return sliced.map((p) => hydratePost(p, include));
      },
      async create({ data, include }) {
        const { tags: nestedTags, ...scalarData } = data;
        const post = {
          id: randomUUID(),
          status: "DRAFT",
          publishedAt: null,
          createdAt: new Date(),
          ...scalarData,
        };
        posts.push(post);

        if (nestedTags?.create && Array.isArray(nestedTags.create)) {
          for (const entry of nestedTags.create) {
            const tagName =
              entry?.tag?.connectOrCreate?.where?.name ??
              entry?.tag?.connectOrCreate?.create?.name;
            if (tagName) {
              const tag = upsertTagByName(tagName);
              if (!postTags.some((pt) => pt.postId === post.id && pt.tagId === tag.id)) {
                postTags.push({ postId: post.id, tagId: tag.id });
              }
            }
          }
        }

        return hydratePost(post, include);
      },
      async delete({ where } = {}) {
        const idx = posts.findIndex((p) => p.id === where?.id);
        if (idx === -1) {
          const err = new Error("Record to delete does not exist.");
          err.code = "P2025";
          throw err;
        }
        const [removed] = posts.splice(idx, 1);
        for (let i = postTags.length - 1; i >= 0; i -= 1) {
          if (postTags[i].postId === removed.id) {
            postTags.splice(i, 1);
          }
        }
        return removed;
      },
      async deleteMany() {
        const count = posts.length;
        posts.length = 0;
        postTags.length = 0;
        return { count };
      },
    },
    async $disconnect() {},
  };

  return new Proxy(models, {
    get(target, prop) {
      return prop in target ? target[prop] : noOp;
    },
  });
}

let prisma;
if (process.env.DATABASE_URL) {
  try {
    const [{ default: pkg }, { PrismaPg }] = await Promise.all([
      import("@prisma/client"),
      import("@prisma/adapter-pg"),
    ]);
    const { PrismaClient } = pkg;
    const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL });
    prisma = new PrismaClient({ adapter });
  } catch (err) {
    console.warn("[AI Studio] Database not connected — using in-memory mock:", err.message);
    prisma = createInMemoryPrismaMock();
  }
} else {
  console.warn("[AI Studio] DATABASE_URL not set — using in-memory mock");
  prisma = createInMemoryPrismaMock();
}

export { prisma };
