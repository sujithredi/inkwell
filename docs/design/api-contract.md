# Inkwell API Contract — v1
## POST /api/auth/register
Request: { email: string, displayName: string, password: string }
Success: 201 { user: UserPublic, accessToken: string, refreshToken: string }
Errors:
400 EMAIL_ALREADY_REGISTERED — "This email is already registered."
400 WEAK_PASSWORD — "Password does not meet strength requirements."
## POST /api/auth/login
Request: { email: string, password: string }
Success: 200 { user: UserPublic, accessToken: string, refreshToken: string }
Errors:
401 INVALID_CREDENTIALS — "Invalid email or password."
## GET /api/posts?search=<query>&page=n
Success: 200 { posts: PostPublic[], page?: number, hasMore: boolean }
Notes: Optional `search` parameter filters published posts by keyword or tag using the active SearchStrategy.

## POST /api/posts
Headers: Authorization: Bearer <accessToken>
Request: { title: string, body: string, tagNames?: string[] }
Success: 201 PostWithTags
Event emitted: "post.published" with payload { postId, authorId, title, tags }

## GET /api/stats
Success: 200 { totalPostsPublished: number, lastPublishedAt: string | null, recentEvents: PublishedEvent[] }
