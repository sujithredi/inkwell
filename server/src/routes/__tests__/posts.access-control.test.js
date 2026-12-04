// server/src/routes/__tests__/posts.access-control.test.js
import { jest } from "@jest/globals";
import request from "supertest";
import { app } from "../../app.js";
import { prisma } from "../../db/client.js";
import { errorHandler } from "../../middleware/error-handler.js";
import {
  resetDatabase,
  createTestUser,
  createTestPost,
  tokenFor,
} from "../../test-utils/fixtures.js";

beforeEach(async () => {
  await resetDatabase();
});

afterAll(async () => {
  await prisma.$disconnect();
});

test("a user cannot delete another user's post (A01 regression test)", async () => {
  const owner = await createTestUser();
  const attacker = await createTestUser();
  const post = await createTestPost({ authorId: owner.id });

  const res = await request(app)
    .delete(`/api/posts/${post.id}`)
    .set("Authorization", `Bearer ${tokenFor(attacker)}`);

  expect(res.status).toBe(403);
  expect(res.body.error.code).toBe("FORBIDDEN");

  const stillThere = await prisma.post.findUnique({ where: { id: post.id } });
  expect(stillThere).not.toBeNull();
});

test("an author can delete their own tagged post (cascade delete)", async () => {
  const owner = await createTestUser();
  const post = await createTestPost({ authorId: owner.id, tagNames: ["security", "owasp"] });

  const res = await request(app)
    .delete(`/api/posts/${post.id}`)
    .set("Authorization", `Bearer ${tokenFor(owner)}`);

  expect(res.status).toBe(204);

  const deleted = await prisma.post.findUnique({ where: { id: post.id } });
  expect(deleted).toBeNull();
  const remainingLinks = await prisma.postTag.findMany();
  expect(remainingLinks).toHaveLength(0);
});

test("deleting a nonexistent post returns 404", async () => {
  const user = await createTestUser();

  const res = await request(app)
    .delete("/api/posts/does-not-exist")
    .set("Authorization", `Bearer ${tokenFor(user)}`);

  expect(res.status).toBe(404);
  expect(res.body.error.code).toBe("NOT_FOUND");
});

test("unauthenticated delete request returns 401", async () => {
  const owner = await createTestUser();
  const post = await createTestPost({ authorId: owner.id });

  const res = await request(app).delete(`/api/posts/${post.id}`);

  expect(res.status).toBe(401);
});

test("errorHandler hides stack traces and internal messages in production (A05)", () => {
  const prevEnv = process.env.NODE_ENV;
  process.env.NODE_ENV = "production";
  try {
    const json = jest.fn();
    const status = jest.fn(() => ({ json }));
    const err = new Error("Sensitive Postgres connection string leak");

    errorHandler(err, { method: "GET", originalUrl: "/api/posts" }, { status }, jest.fn());

    expect(status).toHaveBeenCalledWith(500);
    expect(json).toHaveBeenCalledWith({
      error: {
        code: "INTERNAL_ERROR",
        message: "Something went wrong.",
      },
    });
    expect(json.mock.calls[0][0].stack).toBeUndefined();
  } finally {
    process.env.NODE_ENV = prevEnv;
  }
});
