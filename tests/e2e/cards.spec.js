import { expect, test } from "@playwright/test";
import { NOT_IN_SYSTEM, NOT_LINKED, expectNothing, open, pick, warning } from "./helpers.js";

const CASES = [
  ["A", "/", "border-radius: var(--radius-lg)", null],
  ["B", "/", "border-radius: 12px", NOT_LINKED, "12px", "--radius-lg"],
  ["C", "/", "border-radius: 13px", NOT_IN_SYSTEM, "13"],
  ["D", "/", "inline borderRadius: 12", NOT_LINKED, "12px", "--radius-lg"],
  ["E", "/", "--card-radius: var(--radius-lg)", null],
  ["F", "/", "12px, overridden by var()", null],
  ["G", "/", "var(), overridden by 12px", NOT_LINKED, "12px", "--radius-lg"],
  ["H", "/", "padding: 16px", NOT_LINKED, "16px", "--space-md"],
  ["I", "/tailwind.html", "Tailwind 4 rounded-lg", null],
  ["J", "/tailwind.html", "Tailwind 4 rounded-[12px]", NOT_LINKED, "12px", "--radius-lg"],
  ["K", "/sass.html", "tokens flattened by Sass", null],
];

for (const [id, path, what, message, ...details] of CASES) {
  test(`${id}. ${what}: ${message ? message.source : "no message"}`, async ({ page }) => {
    await open(page, path);
    await pick(page, id);
    if (!message) return expectNothing(page);
    await expect(warning(page)).toHaveCount(1);
    await expect(warning(page)).toContainText(message);
    for (const d of details) await expect(warning(page)).toContainText(d);
    if (message === NOT_LINKED) await expect(warning(page).getByRole("button", { name: /Link to token/ })).toBeVisible();
    // Only the property that is wrong is named.
    await expect(warning(page).locator(".row")).toHaveCount(1);
    if (id === "B" || id === "C") await page.screenshot({ path: `test-results/shots/${id}.png` });
  });
}
