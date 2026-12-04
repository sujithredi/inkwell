// server/src/routes/__tests__/posts.security.test.js
//
// Workshop 15 Security Verification Suite:
// - Exercise 1: Denial of Service pagination cap (MAX_PAGE_SIZE = 50) on GET /api/posts
// - Sections 1.2-1.3: requireAuth + authorId spoofing prevention on POST /api/posts
// - Section 1.4: Allowlist DTO response shaping (no email or passwordHash leakage)
// - Section 1.5: Rate limiting on auth endpoints
import request from "supertest";
import { app } from "../../app.js";
import { MAX_PAGE_SIZE } from "../../services/post.service.js";
import { PostService } from "../../services/post.service.js";

describe("Workshop 15 Security Mitigations", () => {
  let alice;
  let aliceToken;

  beforeAll(async () => {
    const regRes = await request(app).post("/api/auth/register").send({
      email: "alice-sec@example.com",
      displayName: "Alice Security",
      password: "correcthorse",
    });
    expect(regRes.status).toBe(201);
    alice = regRes.body.user;
    aliceToken = regRes.body.accessToken;
    expect(alice.passwordHash).toBeUndefined();
  });

  test("POST /api/posts rejects unauthenticated requests with 401", async () => {
    const res = await request(app)
      .post("/api/posts")
      .send({ title: "Sneaky", body: "No token" });

    expect(res.status).toBe(401);
    expect(res.body.error.code).toBe("UNAUTHENTICATED");
  });

  test("POST /api/posts ignores forged authorId and uses req.user.id from JWT", async () => {
    const res = await request(app)
      .post("/api/posts")
      .set("Authorization", `Bearer ${aliceToken}`)
      .send({
        authorId: "forged-victim-user-id",
        title: "Hardened Post",
        body: "Published by verified token owner.",
        tagNames: ["security"],
      });

    expect(res.status).toBe(201);
    expect(res.body.authorId).toBe(alice.id);
    expect(res.body.authorId).not.toBe("forged-victim-user-id");
  });

  test("GET /api/posts shapes author with allowlist DTO (excludes email & passwordHash)", async () => {
    const res = await request(app).get("/api/posts?page=1");

    expect(res.status).toBe(200);
    expect(res.body.posts.length).toBeGreaterThan(0);
    const author = res.body.posts[0].author;
    expect(author).toEqual({ id: alice.id, displayName: "Alice Security" });
    expect(author.email).toBeUndefined();
    expect(author.passwordHash).toBeUndefined();
  });

  test("GET /api/posts clamps oversized pageSize to MAX_PAGE_SIZE (Exercise 1 DoS mitigation)", async () => {
    // Seed 55 posts so we prove the response is genuinely capped at MAX_PAGE_SIZE (50)
    for (let i = 1; i <= MAX_PAGE_SIZE + 5; i += 1) {
      await PostService.publish({
        authorId: alice.id,
        title: `Load Test Post ${i}`,
        body: `Body for post ${i}`,
      });
    }

    const res = await request(app).get("/api/posts?page=1&pageSize=100000");

    expect(res.status).toBe(200);
    expect(res.body.pageSize).toBe(MAX_PAGE_SIZE);
    expect(res.body.posts).toHaveLength(MAX_PAGE_SIZE);
    expect(res.body.hasMore).toBe(true);
  });

  test("GET /api/posts?search=... also clamps oversized pageSize to MAX_PAGE_SIZE", async () => {
    const res = await request(app).get(
      "/api/posts?search=Load+Test+Post&page=1&pageSize=999999",
    );

    expect(res.status).toBe(200);
    expect(res.body.pageSize).toBe(MAX_PAGE_SIZE);
    expect(res.body.posts).toHaveLength(MAX_PAGE_SIZE);
    expect(res.body.hasMore).toBe(true);
  });

  test("POST /api/auth/login enforces rate limit after 5 attempts (429 TOO_MANY_ATTEMPTS)", async () => {
    // Note: beforeAll already used 1 auth request (register) from this IP on the shared limiter.
    let rateLimitedResponse = null;
    for (let i = 0; i < 6; i += 1) {
      const res = await request(app).post("/api/auth/login").send({
        email: "alice-sec@example.com",
        password: "wrongpassword",
      });
      if (res.status === 429) {
        rateLimitedResponse = res;
        break;
      }
    }

    expect(rateLimitedResponse).not.toBeNull();
    expect(rateLimitedResponse.status).toBe(429);
    expect(rateLimitedResponse.body.error.code).toBe("TOO_MANY_ATTEMPTS");
  });
});
