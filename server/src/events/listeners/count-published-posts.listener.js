// server/src/events/listeners/count-published-posts.listener.js
//
// Workshop 9 Exercise 1: Second EventBus listener that increments an
// in-memory counter of total posts published without modifying
// PostService.publish().
import { EventBus } from "../event-bus.js";

let totalPostsPublished = 0;
let lastPublishedAt = null;
const recentEvents = [];

EventBus.on("post.published", (payload) => {
  totalPostsPublished += 1;
  lastPublishedAt = new Date().toISOString();
  recentEvents.unshift({
    postId: payload.postId,
    authorId: payload.authorId,
    title: payload.title,
    tags: payload.tags ?? [],
    recordedAt: lastPublishedAt,
  });
  if (recentEvents.length > 20) {
    recentEvents.pop();
  }
});

export function getPublishedStats() {
  return {
    totalPostsPublished,
    lastPublishedAt,
    recentEvents: [...recentEvents],
  };
}
