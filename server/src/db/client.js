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

  const noOp = {
    findMany: async () => [],
    findFirst: async () => null,
    findUnique: async () => null,
    create: async (d) => d?.data ?? {},
    update: async (d) => d?.data ?? {},
    delete: async () => ({}),
  };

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
    },
    post: {
      async findUnique({ where } = {}) {
        if (!where) return null;
        return posts.find((p) => p.id === where.id) ?? null;
      },
      async findFirst({ where } = {}) {
        if (!where) return posts[0] ?? null;
        return (
          posts.find((p) =>
            Object.entries(where).every(([k, v]) => p[k] === v),
          ) ?? null
        );
      },
      async findMany({ where, orderBy, skip = 0, take } = {}) {
        let result = [...posts];
        if (where) {
          result = result.filter((p) =>
            Object.entries(where).every(([k, v]) => p[k] === v),
          );
        }
        if (orderBy) {
          const [field, dir] = Object.entries(orderBy)[0] ?? [];
          if (field) {
            result.sort((a, b) => {
              const av = a[field] instanceof Date ? a[field].getTime() : a[field] ?? 0;
              const bv = b[field] instanceof Date ? b[field].getTime() : b[field] ?? 0;
              return dir === "desc" ? (bv > av ? 1 : bv < av ? -1 : 0) : (av > bv ? 1 : av < bv ? -1 : 0);
            });
          }
        }
        return take !== undefined ? result.slice(skip, skip + take) : result.slice(skip);
      },
      async create({ data }) {
        const post = {
          id: randomUUID(),
          status: "DRAFT",
          publishedAt: null,
          createdAt: new Date(),
          ...data,
        };
        posts.push(post);
        return post;
      },
    },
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
