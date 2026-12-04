// e2e/publish-flow.spec.js
//
// Section 4.1's device-diversity principle, and Section 4.2's chosen
// headless-browser testing strategy, applied directly: the same user
// journey is run once per viewport (mobile, tablet, and desktop).
//
// Workshop 14 Exercise 1: Added a third tablet-sized viewport configuration
// alongside mobile and desktop to verify responsive layout across all three tiers.

import { test, expect, devices } from "@playwright/test";

const BASE_URL = process.env.E2E_BASE_URL || "http://localhost:3000";
const API_URL = process.env.E2E_API_URL || BASE_URL;

const viewports = [
  { name: "mobile", viewport: devices["iPhone 13"].viewport },
  { name: "tablet", viewport: devices["iPad (gen 7)"].viewport },
  { name: "desktop", viewport: { width: 1280, height: 800 } },
];

for (const viewport of viewports) {
  test.describe(`publish flow — ${viewport.name}`, () => {
    test.use({ viewport: viewport.viewport });

    test("a registered user can log in and publish a post", async ({
      page,
      request,
    }) => {
      const runId = `${Date.now()}-${Math.floor(Math.random() * 10000)}`;
      const email = `e2e-${viewport.name}-${runId}@example.com`;
      const title = `Hello from ${viewport.name} (${runId})`;

      const registerRes = await request.post(`${API_URL}/api/auth/register`, {
        data: {
          email,
          displayName: "E2E Tester",
          password: "correcthorse",
        },
      });
      expect(registerRes.ok()).toBe(true);

      await page.goto(`${BASE_URL}/login`);

      await page.getByLabel("Email").fill(email);
      await page.getByLabel("Password").fill("correcthorse");
      await page.getByRole("button", { name: "Log In" }).click();

      await expect(page).toHaveURL(`${BASE_URL}/`);

      await page.getByRole("link", { name: "Write", exact: true }).click();
      await page.getByLabel("Title").fill(title);
      await page.getByLabel("Body").fill("Published end to end.");
      await page.getByRole("button", { name: "Publish" }).click();

      await expect(page).toHaveURL(`${BASE_URL}/`);
      await expect(page.getByRole("heading", { name: title })).toBeVisible();
    });
  });
}
