// server/src/routes/stats.routes.js
//
// Workshop 9 Exercise 1: Exposes the in-memory published post counter
// populated by the count-published-posts EventBus listener.
import { Router } from "express";
import { getPublishedStats } from "../events/listeners/count-published-posts.listener.js";

const router = Router();

router.get("/stats", (req, res) => {
  res.status(200).json(getPublishedStats());
});

export default router;
