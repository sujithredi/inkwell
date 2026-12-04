// server/src/services/post.service.js
import { PostRepository } from "../repositories/post.repository.js";
import { assertNonEmpty } from "../utils/validation.js";
import { SubstringSearchStrategy } from "./search/substring-search.strategy.js";
import { EventBus } from "../events/event-bus.js";

const searchStrategy = SubstringSearchStrategy; // swap this line to change search behavior system-wide

export const DEFAULT_PAGE_SIZE = 10;
export const MAX_PAGE_SIZE = 50;

export function normalizePagination({ page = 1, pageSize = DEFAULT_PAGE_SIZE } = {}) {
  const parsedPage = Math.floor(Number(page));
  const safePage = Number.isFinite(parsedPage) && parsedPage >= 1 ? parsedPage : 1;

  const rawPageSize =
    pageSize === undefined || pageSize === null || pageSize === ""
      ? DEFAULT_PAGE_SIZE
      : Math.floor(Number(pageSize));
  const boundedPageSize =
    Number.isFinite(rawPageSize) && rawPageSize >= 1
      ? Math.min(rawPageSize, MAX_PAGE_SIZE)
      : DEFAULT_PAGE_SIZE;

  return { page: safePage, pageSize: boundedPageSize };
}

export const PostService = {
  async publish({ authorId, title, body, tagNames = [] }) {
    assertNonEmpty(title, "title", "MISSING_TITLE");
    assertNonEmpty(body, "body", "MISSING_BODY");

    const post = await PostRepository.createWithTags({
      authorId,
      title,
      body,
      tagNames,
      status: "PUBLISHED",
      publishedAt: new Date(),
    });

    EventBus.emit("post.published", {
      postId: post.id,
      authorId,
      title: post.title,
      tags: tagNames,
    });

    return post;
  },
  async listPublished({ page = 1, pageSize = DEFAULT_PAGE_SIZE } = {}) {
    const pagination = normalizePagination({ page, pageSize });
    const { posts, hasMore } = await PostRepository.findPublished(pagination);
    return { posts, page: pagination.page, pageSize: pagination.pageSize, hasMore };
  },
  async search({ query, page = 1, pageSize = DEFAULT_PAGE_SIZE } = {}) {
    const pagination = normalizePagination({ page, pageSize });
    const { posts, hasMore } = await searchStrategy.search(query, pagination);
    return { posts, page: pagination.page, pageSize: pagination.pageSize, hasMore };
  },
  async getById(id) {
    return PostRepository.findById(id);
  },
  async delete(id) {
    return PostRepository.deleteById(id);
  },
};
