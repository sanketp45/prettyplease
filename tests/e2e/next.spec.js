import { expect, test } from "@playwright/test";
import { NOT_IN_SYSTEM, NOT_LINKED, expectNothing, main, open, pick, warning } from "./helpers.js";

// The same cards as on Vite, on a Next.js page.
const CASES = [
  ["A", "/", null], ["B", "/", NOT_LINKED], ["C", "/", NOT_IN_SYSTEM], ["D", "/", NOT_LINKED], ["E", "/", null], ["F", "/", null], ["G", "/", NOT_LINKED], ["H", "/", NOT_LINKED],
  ["I", "/tailwind", null], ["J", "/tailwind", NOT_LINKED], ["K", "/sass", null], ["module", "/", NOT_LINKED],
];
for (const [id, path, message] of CASES) test(`${id}: ${message ? message.source : "no message"}`, async ({ page }) => {
  await open(page, path);
  await pick(page, id);
  if (!message) return expectNothing(page);
  await expect(warning(page)).toContainText(message);
  await expect(warning(page).locator(".row")).toHaveCount(1);
});

test("Link to token is a change, and Undo takes it back", async ({ page }) => {
  await open(page);
  await pick(page, "D");
  await warning(page).getByRole("button", { name: "Link to token" }).click();
  await expect(main(page)).toHaveText("Apply to code · 1");
  await page.locator("pretty-please-root").getByRole("button", { name: "Undo" }).click();
  await expect(main(page)).toHaveText("No changes yet");
});
