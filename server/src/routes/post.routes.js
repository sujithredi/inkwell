// server/src/routes/post.routes.js
//
// Wires PostService's publish() and listPublished() to
// the API contract's POST /api/posts and GET /api/posts (Lecture 4).
// Same thin-route discipline as auth.routes.js: no business rules here.
import { Router } from "express";
import { PostService } from "../services/post.service.js";
import { TokenService } from "../services/token.service.js";

const router = Router();

router.post("/posts", async (req, res) => {
  try {
    let authorId = req.body.authorId;
    const authHeader = req.headers.authorization;
    if (authHeader && authHeader.startsWith("Bearer ")) {
      const token = authHeader.slice(7).trim();
      if (token && token !== "null" && token !== "undefined") {
        try {
          const payload = TokenService.verifyAccessToken(token);
          authorId = payload.sub;
        } catch {
          return res.status(401).json({
            error: { code: "INVALID_TOKEN", message: "Invalid or expired access token." },
          });
        }
      }
    }

    const { title, body, tagNames = [] } = req.body;
    const post = await PostService.publish({
      authorId: authorId || "anonymous",
      title,
      body,
      tagNames: Array.isArray(tagNames) ? tagNames : [],
    });
    res.status(201).json(post);
  } catch (err) {
    res.status(400).json({
      error: { code: err.code || "VALIDATION_ERROR", message: err.message },
    });
  }
});

router.get("/posts", async (req, res, next) => {
  try {
    const { page = 1, search } = req.query;
    const result = search
      ? await PostService.search({ query: String(search), page: Number(page) })
      : await PostService.listPublished({ page: Number(page) });
    res.status(200).json(result);
  } catch (err) {
    next(err);
  }
});

export default router;
