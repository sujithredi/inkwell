// server/src/routes/post.routes.js
//
// Wires PostService's publish() and listPublished() to
// the API contract's POST /api/posts and GET /api/posts (Lecture 4).
// Same thin-route discipline as auth.routes.js: no business rules here.
import { Router } from "express";
import { PostService } from "../services/post.service.js";
import { requireAuth } from "../middleware/auth.middleware.js";

const router = Router();

router.post("/posts", requireAuth, async (req, res) => {
  try {
    // Never trust client-supplied identity fields — derive authorId
    // strictly from the verified JWT attached by requireAuth.
    const { title, body, tagNames = [] } = req.body;
    const post = await PostService.publish({
      title,
      body,
      tagNames: Array.isArray(tagNames) ? tagNames : [],
      authorId: req.user.id,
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
    const { page = 1, pageSize, search } = req.query;
    const result = search
      ? await PostService.search({ query: String(search), page, pageSize })
      : await PostService.listPublished({ page, pageSize });
    res.status(200).json(result);
  } catch (err) {
    next(err);
  }
});

router.delete("/posts/:id", requireAuth, async (req, res, next) => {
  try {
    const post = await PostService.getById(req.params.id);
    if (!post) {
      return res.status(404).json({ error: { code: "NOT_FOUND" } });
    }

    // A01's fix: verify that the authenticated user owns this post before deleting it.
    if (post.authorId !== req.user.id) {
      return res.status(403).json({ error: { code: "FORBIDDEN" } });
    }

    await PostService.delete(req.params.id);
    res.status(204).end();
  } catch (err) {
    next(err);
  }
});

export default router;
