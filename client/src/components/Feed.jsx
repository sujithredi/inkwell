// client/src/components/Feed.jsx
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { PostCard } from "./PostCard";

export function Feed() {
  const [posts, setPosts] = useState(null);
  const [searchInput, setSearchInput] = useState("");
  const [activeSearch, setActiveSearch] = useState("");
  const [stats, setStats] = useState(null);

  useEffect(() => {
    let cancelled = false;
    const params = new URLSearchParams({ page: "1" });
    if (activeSearch.trim()) {
      params.set("search", activeSearch.trim());
    }
    fetch(`/api/posts?${params.toString()}`)
      .then((res) => res.json())
      .then((data) => {
        if (!cancelled) setPosts(data.posts ?? []);
      })
      .catch(() => {
        if (!cancelled) setPosts([]);
      });
    return () => {
      cancelled = true;
    };
  }, [activeSearch]);

  useEffect(() => {
    fetch("/api/stats")
      .then((res) => res.json())
      .then((data) => setStats(data))
      .catch(() => {});
  }, []);

  function handleSearchSubmit(e) {
    e.preventDefault();
    setActiveSearch(searchInput.trim());
  }

  function handleTagClick(tag) {
    setSearchInput(tag);
    setActiveSearch(tag);
  }

  function handleClearSearch() {
    setSearchInput("");
    setActiveSearch("");
  }

  return (
    <div className="space-y-6 text-left">
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Feed</h1>
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <form onSubmit={handleSearchSubmit} className="flex flex-1 gap-2">
          <label htmlFor="feed-search" className="sr-only">
            Search posts by keyword or tag
          </label>
          <input
            id="feed-search"
            type="search"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Search posts by keyword or tag…"
            className="flex-1 rounded border border-gray-300 px-3 py-2 text-sm text-gray-900 bg-white shadow-sm"
          />
          <button
            type="submit"
            className="rounded bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700 cursor-pointer"
          >
            Search
          </button>
          {activeSearch && (
            <button
              type="button"
              onClick={handleClearSearch}
              className="rounded border border-gray-300 px-3 py-2 text-sm text-gray-700 hover:bg-gray-50 cursor-pointer"
            >
              Clear
            </button>
          )}
        </form>
        {stats && (
          <div className="text-xs text-gray-500 whitespace-nowrap">
            Published this session:{" "}
            <span className="font-semibold text-gray-900">
              {stats.totalPostsPublished}
            </span>
          </div>
        )}
      </div>

      {activeSearch && (
        <p className="text-sm text-gray-600">
          Showing results for <span className="font-semibold text-gray-900">&ldquo;{activeSearch}&rdquo;</span>
        </p>
      )}

      {posts === null ? (
        <p className="text-gray-500">Loading posts…</p>
      ) : posts.length === 0 ? (
        <div className="text-center py-12">
          <p className="text-gray-500">
            {activeSearch ? "No matching posts found." : "No posts yet."}
          </p>
          {!activeSearch && (
            <Link to="/write" className="text-indigo-600 underline">
              Write the first one
            </Link>
          )}
        </div>
      ) : (
        <ul className="space-y-6 list-none p-0 m-0">
          {posts.map((post) => (
            <PostCard key={post.id} post={post} onTagClick={handleTagClick} />
          ))}
        </ul>
      )}
    </div>
  );
}
