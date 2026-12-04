// client/src/components/PostCard.jsx
//
// Lecture 22: each post in the feed shows who wrote it and when. The
// server already sends post.author (id and displayName only, Lecture 16's
// DTO) and post.publishedAt; this card renders both cleanly.
export function PostCard({ post, onTagClick }) {
  const tagNames = (post.tags || [])
    .map((entry) => entry?.tag?.name ?? entry?.name)
    .filter(Boolean);

  return (
    <li className="border-b border-gray-200 pb-4 text-left">
      <h2 className="text-xl font-semibold text-gray-900">{post.title}</h2>
      <p className="mt-1 text-sm text-gray-600">
        By {post.author?.displayName ?? "Unknown author"}
        {post.publishedAt && (
          <>
            {" · "}
            <time dateTime={post.publishedAt}>
              {new Date(post.publishedAt).toLocaleDateString()}
            </time>
          </>
        )}
      </p>
      <p className="mt-1 text-gray-600 line-clamp-3">{post.body}</p>
      {tagNames.length > 0 && (
        <div className="mt-3 flex flex-wrap gap-2">
          {tagNames.map((tag) => (
            <button
              key={tag}
              type="button"
              onClick={() => onTagClick?.(tag)}
              className="rounded border border-indigo-200 bg-indigo-50 px-2 py-0.5 text-xs font-medium text-indigo-700 hover:bg-indigo-100 cursor-pointer"
            >
              #{tag}
            </button>
          ))}
        </div>
      )}
    </li>
  );
}
