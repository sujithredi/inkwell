// server/src/services/__tests__/post.service.test.js
import { jest } from "@jest/globals";
const mockPostRepository = {
  createWithTags: jest.fn(),
  findPublished: jest.fn(),
  searchPublished: jest.fn(),
};
const mockEventBus = { emit: jest.fn() };
jest.unstable_mockModule("../../repositories/post.repository.js", () => ({
  PostRepository: mockPostRepository,
}));
jest.unstable_mockModule("../../events/event-bus.js", () => ({
  EventBus: mockEventBus,
}));
const { PostService, MAX_PAGE_SIZE } = await import("../post.service.js");

beforeEach(() => {
  jest.clearAllMocks();
});

test("publish() creates a PUBLISHED post and emits post.published", async () => {
  mockPostRepository.createWithTags.mockResolvedValue({
    id: "p1",
    title: "Hello",
    status: "PUBLISHED",
  });
  const post = await PostService.publish({
    authorId: "u1",
    title: "Hello",
    body: "World",
  });
  expect(post.status).toBe("PUBLISHED");
  expect(mockEventBus.emit).toHaveBeenCalledWith(
    "post.published",
    expect.objectContaining({ postId: "p1" }),
  );
});

test("publish() rejects an empty title", async () => {
  await expect(
    PostService.publish({ authorId: "u1", title: "", body: "World" }),
  ).rejects.toThrow();
});

test("listPublished() clamps oversized pageSize to MAX_PAGE_SIZE (Workshop 15 Exercise 1)", async () => {
  mockPostRepository.findPublished.mockResolvedValue({ posts: [], hasMore: false });

  const result = await PostService.listPublished({ page: 1, pageSize: 100000 });

  expect(mockPostRepository.findPublished).toHaveBeenCalledWith({
    page: 1,
    pageSize: MAX_PAGE_SIZE,
  });
  expect(result.pageSize).toBe(MAX_PAGE_SIZE);
});

test("search() clamps oversized pageSize to MAX_PAGE_SIZE (Workshop 15 Exercise 1)", async () => {
  mockPostRepository.searchPublished.mockResolvedValue({ posts: [], hasMore: false });

  const result = await PostService.search({
    query: "security",
    page: 1,
    pageSize: 99999,
  });

  expect(mockPostRepository.searchPublished).toHaveBeenCalledWith({
    query: "security",
    page: 1,
    pageSize: MAX_PAGE_SIZE,
  });
  expect(result.pageSize).toBe(MAX_PAGE_SIZE);
});
