# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: publish-flow.spec.js >> publish flow — desktop >> a registered user can log in and publish a post
- Location: e2e/publish-flow.spec.js:25:5

# Error details

```
Error: expect(page).toHaveURL(expected) failed

Expected: "http://localhost:3000/"
Received: "http://localhost:3000/login"
Timeout:  5000ms

Call log:
  - Expect "toHaveURL" with timeout 5000ms
    14 × locator resolved to <html lang="en">…</html>
       - unexpected value "http://localhost:3000/login"

```

```yaml
- navigation:
  - link "Inkwell":
    - /url: /
  - link "Feed":
    - /url: /
  - link "Write":
    - /url: /write
  - link "Account":
    - /url: /login
- main:
  - heading "Log In" [level=1]
  - text: Email
  - textbox "Email": e2e-desktop-1796357667750-3686@example.com
  - text: Password
  - textbox "Password": correcthorse
  - alert: Too many attempts. Try again later.
  - button "Log In"
  - paragraph:
    - text: Need an account?
    - button "Register instead"
```

# Test source

```ts
  1  | // e2e/publish-flow.spec.js
  2  | //
  3  | // Section 4.1's device-diversity principle, and Section 4.2's chosen
  4  | // headless-browser testing strategy, applied directly: the same user
  5  | // journey is run once per viewport (mobile, tablet, and desktop).
  6  | //
  7  | // Workshop 14 Exercise 1: Added a third tablet-sized viewport configuration
  8  | // alongside mobile and desktop to verify responsive layout across all three tiers.
  9  | 
  10 | import { test, expect, devices } from "@playwright/test";
  11 | 
  12 | const BASE_URL = process.env.E2E_BASE_URL || "http://localhost:3000";
  13 | const API_URL = process.env.E2E_API_URL || BASE_URL;
  14 | 
  15 | const viewports = [
  16 |   { name: "mobile", viewport: devices["iPhone 13"].viewport },
  17 |   { name: "tablet", viewport: devices["iPad (gen 7)"].viewport },
  18 |   { name: "desktop", viewport: { width: 1280, height: 800 } },
  19 | ];
  20 | 
  21 | for (const viewport of viewports) {
  22 |   test.describe(`publish flow — ${viewport.name}`, () => {
  23 |     test.use({ viewport: viewport.viewport });
  24 | 
  25 |     test("a registered user can log in and publish a post", async ({
  26 |       page,
  27 |       request,
  28 |     }) => {
  29 |       const runId = `${Date.now()}-${Math.floor(Math.random() * 10000)}`;
  30 |       const email = `e2e-${viewport.name}-${runId}@example.com`;
  31 |       const title = `Hello from ${viewport.name} (${runId})`;
  32 | 
  33 |       const registerRes = await request.post(`${API_URL}/api/auth/register`, {
  34 |         data: {
  35 |           email,
  36 |           displayName: "E2E Tester",
  37 |           password: "correcthorse",
  38 |         },
  39 |       });
  40 |       expect(registerRes.ok()).toBe(true);
  41 | 
  42 |       await page.goto(`${BASE_URL}/login`);
  43 | 
  44 |       await page.getByLabel("Email").fill(email);
  45 |       await page.getByLabel("Password").fill("correcthorse");
  46 |       await page.getByRole("button", { name: "Log In" }).click();
  47 | 
> 48 |       await expect(page).toHaveURL(`${BASE_URL}/`);
     |                          ^ Error: expect(page).toHaveURL(expected) failed
  49 | 
  50 |       await page.getByRole("link", { name: "Write", exact: true }).click();
  51 |       await page.getByLabel("Title").fill(title);
  52 |       await page.getByLabel("Body").fill("Published end to end.");
  53 |       await page.getByRole("button", { name: "Publish" }).click();
  54 | 
  55 |       await expect(page).toHaveURL(`${BASE_URL}/`);
  56 |       await expect(page.getByRole("heading", { name: title })).toBeVisible();
  57 |     });
  58 |   });
  59 | }
  60 | 
```