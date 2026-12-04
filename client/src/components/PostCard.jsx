// client/src/components/PostCard.jsx
export function PostCard({ post, onTagClick }) {
  const tagNames = (post.tags || [])
    .map((entry) => entry?.tag?.name ?? entry?.name)
    .filter(Boolean);

  return (
    <li className="border-b border-gray-200 pb-4 text-left">
      <h2 className="text-xl font-semibold text-gray-900">{post.title}</h2>
      {post.author?.displayName && (
        <p className="text-xs text-gray-500 mt-0.5">By {post.author.displayName}</p>
      )}
      <p className="mt-2 text-gray-600 line-clamp-3">{post.body}</p>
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
