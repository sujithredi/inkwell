// e2e/publish-flow.spec.js
//
// Lecture 22: full UI end-to-end journey across two viewports (mobile and
// desktop) without API shortcuts: register via the form, publish a post,
// confirm the author name appears on the post card in the feed, log out,
// and log back in.
//
// Two viewports x two auth requests (register + login) = 4 auth requests,
// staying strictly under the 5-requests-per-10-minutes auth rate limit
// without weakening production protections.

import { test, expect, devices } from "@playwright/test";

const BASE_URL = process.env.E2E_BASE_URL || "http://localhost:3000";

const viewports = [
  { name: "mobile", viewport: devices["iPhone 13"].viewport },
  { name: "desktop", viewport: { width: 1280, height: 800 } },
];

for (const viewport of viewports) {
  test.describe(`publish flow — ${viewport.name}`, () => {
    test.use({ viewport: viewport.viewport });

    test("a visitor can register, publish a post, see their name on it, log out, and log back in", async ({
      page,
    }) => {
      const runId = `${Date.now()}-${Math.floor(Math.random() * 10000)}`;
      const email = `e2e-${viewport.name}-${runId}@example.com`;
      const displayName = `Tester ${viewport.name}`;
      const title = `Hello from ${viewport.name} (${runId})`;

      // 1. Register through the UI
      await page.goto(`${BASE_URL}/register`);
      await page.getByLabel("Display name").fill(displayName);
      await page.getByLabel("Email").fill(email);
      await page.getByLabel("Password").fill("correcthorse");
      await page.getByRole("button", { name: "Register" }).click();

      await expect(page).toHaveURL(`${BASE_URL}/`);
      await expect(page.getByText(`Signed in as ${displayName}`)).toBeVisible();

      // 2. Publish a post
      await page.getByRole("link", { name: "Write", exact: true }).click();
      await page.getByLabel("Title").fill(title);
      await page.getByLabel("Body").fill("Published end to end.");
      await page.getByRole("button", { name: "Publish" }).click();

      // 3. Verify post title and author display name in the feed
      await expect(page).toHaveURL(`${BASE_URL}/`);
      const postCard = page.getByRole("listitem").filter({ hasText: title });
      await expect(postCard.getByRole("heading", { name: title })).toBeVisible();
      await expect(postCard.getByText(`By ${displayName}`)).toBeVisible();

      // 4. Log out and verify signed-out nav
      await page.getByRole("button", { name: "Log out" }).click();
      await expect(page.getByRole("link", { name: "Log in" })).toBeVisible();
      await expect(
        page.getByRole("link", { name: "Write", exact: true }),
      ).toHaveCount(0);

      // 5. Log back in through the UI
      await page.getByRole("link", { name: "Log in" }).click();
      await page.getByLabel("Email").fill(email);
      await page.getByLabel("Password").fill("correcthorse");
      await page.getByRole("button", { name: "Log In" }).click();

      await expect(page).toHaveURL(`${BASE_URL}/`);
      await expect(page.getByText(`Signed in as ${displayName}`)).toBeVisible();
    });
  });
}
