import { expect, test } from "@playwright/test";
import { NOT_LINKED, expectNothing, open, pick, state, warning } from "./helpers.js";

// Tailwind 3 writes the numbers of its config into the CSS.
for (const id of ["flat", "odd", "applied", "themed"]) test(`${id}: no message`, async ({ page }) => { await open(page); await pick(page, id); await expectNothing(page); });
test("a config that points to var() is linked", async ({ page }) => { await open(page); expect(await state(page, "token")).toBe("linked"); });
for (const id of ["bracket", "by-hand"]) test(`${id}: not from your token`, async ({ page }) => {
  await open(page);
  await pick(page, id);
  await expect(warning(page)).toContainText(NOT_LINKED);
  await expect(warning(page).locator(".row")).toHaveCount(1);
  await expect(warning(page)).toContainText("--radius-lg");
});
