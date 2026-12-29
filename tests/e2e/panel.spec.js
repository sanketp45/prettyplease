import { expect, test } from "@playwright/test";
import { NOT_IN_SYSTEM, NOT_LINKED, expectNothing, main, open, pick, warning } from "./helpers.js";

// The section with the corner radius is folded until you open it.
async function radius(page) {
  const open = page.locator("pretty-please-root").getByRole("button", { name: "Open appearance" });
  if (await open.count()) await open.click();
  return page.locator('pretty-please-root input[aria-label="Corner radius"]');
}
const undo = (page) => page.locator("pretty-please-root").getByRole("button", { name: "Undo" });
const prompt = (page) => page.evaluate(() => window.__prettyplease.prompt());

test("editing shows on the page, warns about a value outside the system, and Undo takes it back", async ({ page }) => {
  await open(page);
  await pick(page, "A");
  await (await radius(page)).fill("13");
  await expect(page.getByTestId("A")).toHaveCSS("border-radius", "13px");
  await expect(warning(page)).toContainText(NOT_IN_SYSTEM);
  await expect(warning(page).locator(".row")).toHaveCount(1);
  await expect(main(page)).toHaveText("Apply to code · 1");
  expect(await prompt(page)).toContain("→ 13px");
  await undo(page).click();
  await expect(page.getByTestId("A")).toHaveCSS("border-radius", "12px");
  await expect(main(page)).toHaveText("No changes yet");
  await expectNothing(page);
});

test("typing a token's value links it, and Apply is told to write the token", async ({ page }) => {
  await open(page);
  await pick(page, "C");
  await (await radius(page)).fill("12");
  await expect(main(page)).toHaveText("Apply to code · 1");
  await expectNothing(page);
  expect(await prompt(page)).toContain("Corner radius: 13px → var(--radius-lg), which is 12px today");
  expect(await prompt(page)).not.toContain("plain number");
});

test("what else is affected is still shown for an edit", async ({ page }) => {
  await open(page);
  await pick(page, "chip-1");
  await (await radius(page)).fill("20");
  const same = page.locator("pretty-please-root .tell .same");
  await expect(same).toContainText("like this on the page");
  await expect(same.getByRole("button", { name: /^All \d/ })).toBeVisible();
  await same.getByRole("button", { name: /^All \d/ }).click();
  await expect(same).toContainText("will change too");
});

test("Link to token is a real change that can be undone, and the pixels stay the same", async ({ page }) => {
  await open(page);
  await pick(page, "B");
  await warning(page).getByRole("button", { name: /Link to token/ }).click();
  await expect(main(page)).toHaveText("Apply to code · 1");
  await expect(page.getByTestId("B")).toHaveCSS("border-radius", "12px");
  expect(await prompt(page)).toContain("var(--radius-lg)");
  await expectNothing(page);
  await undo(page).click();
  await expect(main(page)).toHaveText("No changes yet");
  await expect(warning(page)).toContainText(NOT_LINKED);
});

test("picking the token with the same size from the list links it", async ({ page }) => {
  await open(page);
  await pick(page, "B");
  await (await radius(page)).click();
  await page.locator("pretty-please-root").getByRole("button", { name: "Corner radius: 12" }).click();
  await expect(main(page)).toHaveText("Apply to code · 1");
  expect(await prompt(page)).toContain("var(--radius-lg)");
});

test("picking the token that is already linked changes nothing", async ({ page }) => {
  await open(page);
  await pick(page, "A");
  await (await radius(page)).click();
  await page.locator("pretty-please-root").getByRole("button", { name: "Corner radius: 12" }).click();
  await page.waitForTimeout(500);
  await expect(main(page)).toHaveText("No changes yet");
});

test("the message can be dismissed, for that element only", async ({ page }) => {
  await open(page);
  await pick(page, "B");
  await warning(page).getByRole("button", { name: "Dismiss" }).click();
  await expectNothing(page);
  await pick(page, "G");
  await expect(warning(page)).toContainText(NOT_LINKED);
  await pick(page, "B");
  await expectNothing(page);
  // A dismissed message doesn't silence the warning about an edit.
  await (await radius(page)).fill("13");
  await expect(warning(page)).toContainText(NOT_IN_SYSTEM);
});

test("while Claude works, only the bar says so", async ({ page }) => {
  // Stands in for the dev server, so that nothing is really changed.
  let job = null;
  await page.route("**/__prettyplease/apply", (r) => { job = { id: 1, state: "running" }; return r.fulfill({ json: { job, canUndo: false } }); });
  await page.route("**/__prettyplease/job", (r) => r.fulfill({ json: { job, canUndo: false } }));
  await open(page);
  await pick(page, "C");
  await (await radius(page)).fill("12");
  await main(page).click();
  await expect(page.locator("pretty-please-root .job")).toContainText("Making it pretty");
  await expect(page.locator("pretty-please-root").getByText("Making it pretty")).toHaveCount(1);
  await expect(page.locator("pretty-please-root .bar button")).toHaveCount(2);
  await expect(page.locator("pretty-please-root .bar button").filter({ visible: true })).toHaveCount(1);
});
