// client/src/components/__tests__/PostCard.security.test.jsx
//
// Section 1.6 stored-XSS mitigation, verified as a regression test:
// a post body containing a script tag must render as inert text,
// never as executable markup.
import "@testing-library/jest-dom/vitest";
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, test, expect } from "vitest";
import { PostCard } from "../PostCard";

afterEach(cleanup);

test("renders post body as text, never as executable HTML", () => {
  const maliciousPost = {
    id: "1",
    title: "Test",
    body: "<script>window.__xss = true;</script>",
    author: { displayName: "Attacker" },
  };

  render(<PostCard post={maliciousPost} />);

  expect(screen.getByText(/<script>/)).toBeInTheDocument(); // rendered as literal text
  expect(window.__xss).toBeUndefined(); // never executed
});

test("renders author displayName and formatted publication date", () => {
  const post = {
    id: "2",
    title: "Authored Post",
    body: "Body text",
    author: { id: "u-1", displayName: "Ada Lovelace" },
    publishedAt: "2026-04-01T12:00:00.000Z",
  };

  render(<PostCard post={post} />);

  expect(screen.getByText(/By Ada Lovelace/)).toBeInTheDocument();
  const timeEl = document.querySelector("time");
  expect(timeEl).toHaveAttribute("datetime", "2026-04-01T12:00:00.000Z");
});

test("falls back to Unknown author when author is missing", () => {
  const post = {
    id: "3",
    title: "Orphan Post",
    body: "Body text",
  };

  render(<PostCard post={post} />);

  expect(screen.getByText(/By Unknown author/)).toBeInTheDocument();
});
