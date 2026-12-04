# docs/security/THREAT-MODEL.md

## Attack Surface
- `POST /api/auth/register` — unauthenticated, accepts `email`/`displayName`/`password`
- `POST /api/auth/login` — unauthenticated, accepts `email`/`password`
- `POST /api/posts` — authenticated, accepts `title`/`body`/`tagNames`
- `GET /api/posts` — unauthenticated, accepts `page`, `pageSize`, `search`; returns paginated feed
- JWT access tokens — bearer, sent in `Authorization` header

## STRIDE Analysis, with Risk Rating

| Component | Threat | Category | Likelihood | Impact | Risk Rating | Mitigation |
|---|---|---|---|---|---|---|
| `POST /api/posts` | A user forges another user's `authorId` to publish as them | Spoofing | High | High | Critical | Derive author from the authenticated token (`req.user.id` via `requireAuth`), never trust client-supplied `authorId` (Section 1.2–1.3) |
| `GET /api/posts` | Response includes fields beyond what the feed needs (e.g., `email`, `passwordHash`) | Information Disclosure | High | Medium | High | Explicit allowlist response shaping / DTO via `toPublicUser()` (Section 1.4) |
| `POST /api/auth/login` & `/register` | Unlimited login/register attempts enable brute-force credential guessing | Denial of Service / Broken Auth | Medium | High | High | Rate limiting via `authRateLimiter` (5 requests / 10 minutes) (Section 1.5) |
| `POST /api/posts` | Untrusted `body` content rendered unsanitized on the client, enabling stored XSS | Tampering / Info Disclosure | Medium | High | High | React text output encoding verified with `PostCard.security.test.jsx` regression test (Section 1.6) |
| `GET /api/posts` | Client supplies an unbounded `pageSize` (e.g., `pageSize=1000000`), exhausting DB/memory resources | Denial of Service | High | Medium | High | Clamp `pageSize` to `MAX_PAGE_SIZE = 50` (default `10`, min `1`) in `PostService` and verify with automated security test (Exercise 1) |

## Security

### Hardening Log
- 2026 — Lecture 15: Added `requireAuth` JWT middleware and fixed `authorId` spoofing vulnerability (Sections 1.2–1.3)
- 2026 — Lecture 15: Added allowlist-based `toPublicUser` DTO to prevent sensitive field leakage (Section 1.4)
- 2026 — Lecture 15: Added rate limiting (`express-rate-limit`) to `/api/auth/login` and `/api/auth/register` (Section 1.5)
- 2026 — Lecture 15: Verified stored-XSS resistance with `PostCard.security.test.jsx` regression test (Section 1.6)
- 2026 — Lecture 15 (Exercise 1): Added `MAX_PAGE_SIZE = 50` clamping on `GET /api/posts` to mitigate pagination Denial of Service and added automated proof tests

### Security Measurement Baseline
- Vulnerabilities found this pass: 5 (all 5 remediated, including Exercise 1 DoS mitigation)
- Security test coverage: Stored-XSS component regression test + `GET /api/posts` `pageSize` clamping & `POST /api/posts` auth/spoofing tests
- Maturity note: Inkwell's security practice is currently ad hoc/reactive (a single hardening pass), not yet an ongoing program — the honest, named starting point for future improvement, not a finished state.
