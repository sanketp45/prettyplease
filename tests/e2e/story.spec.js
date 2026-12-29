import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { expect, test } from "@playwright/test";
import { NOT_IN_SYSTEM, NOT_LINKED, expectNothing, main, open, pick, warning } from "./helpers.js";

// Runs your own Claude Code on the copy of the pages in .work/story.
test.describe.configure({ mode: "serial" });
const at = (name) => fileURLToPath(new URL(`../.work/story/src/${name}`, import.meta.url));
const read = (name) => readFileSync(at(name), "utf8");
const setToken = (n) => writeFileSync(at("tokens.css"), read("tokens.css").replace(/--radius-lg: \d+px/, `--radius-lg: ${n}px`));
const radius = (page, id, n) => expect(page.getByTestId(id)).toHaveCSS("border-radius", `${n}px`);
const job = (page) => page.locator("pretty-please-root .job");

async function applyAndWait(page) {
  await main(page).click();
  await expect(job(page)).toContainText(/Done|Nothing was changed|didn’t work|Stopped/, { timeout: 240_000 });
  await expect(job(page)).toContainText("Done");
}

test("the token changes, B is left behind, and after linking it follows", async ({ page }) => {
  await open(page);
  setToken(16);
  await radius(page, "A", 16);
  await radius(page, "B", 12);
  await pick(page, "B");
  await expect(warning(page)).toContainText(NOT_IN_SYSTEM);
  await expect(warning(page).locator(".row")).toContainText("12");

  // The open panel notices that the token is back.
  setToken(12);
  await radius(page, "A", 12);
  await expect(warning(page)).toContainText(NOT_LINKED);
  await warning(page).getByRole("button", { name: "Link to token" }).click();
  const before = { cards: read("cards.css"), tokens: read("tokens.css"), jsx: read("Cards.jsx") };
  await applyAndWait(page);

  // The number under .typed became the token, or B was given a rule with it. Nothing else lost its number.
  const now = read("cards.css") + read("Cards.jsx");
  expect(now.split("var(--radius-lg)").length).toBe((before.cards + before.jsx).split("var(--radius-lg)").length + 1);
  expect(read("cards.css")).toMatch(/\.typed\s*\{[^}]*border-radius:\s*var\(--radius-lg\)/);
  expect(read("tokens.css")).toBe(before.tokens);

  await radius(page, "B", 12);
  await pick(page, "B");
  await expectNothing(page);
  setToken(16);
  await radius(page, "A", 16);
  await radius(page, "B", 16);
  await radius(page, "G", 12);
  setToken(12);
});

test("an inline style can be linked, and Undo puts the file back", async ({ page }) => {
  await open(page);
  await radius(page, "A", 12);
  const before = read("Cards.jsx");
  await pick(page, "D");
  await warning(page).getByRole("button", { name: "Link to token" }).click();
  await applyAndWait(page);
  expect(read("Cards.jsx")).toMatch(/borderRadius: ["']var\(--radius-lg\)["']/);
  await job(page).getByRole("button", { name: "Undo" }).click();
  await expect(job(page)).toContainText("Undone");
  expect(read("Cards.jsx")).toBe(before);
});

test("a Tailwind class can be linked", async ({ page }) => {
  await open(page, "/tailwind.html");
  await pick(page, "J");
  await warning(page).getByRole("button", { name: "Link to token" }).click();
  await applyAndWait(page);
  expect(read("Tailwind.jsx")).not.toMatch(/className="[^"]*rounded-\[12px\]/);
  expect(read("Tailwind.jsx")).toMatch(/data-testid="J" className="[^"]*(rounded-lg|rounded-\[var\(--radius-lg\)\]|rounded-\(--radius-lg\))/);
});

test("a typed number is written as the token, also in Spacing, and a kept one as the number", async ({ page }) => {
  await open(page);
  const ui = page.locator("pretty-please-root"), code = () => read("cards.css") + read("Cards.jsx");
  const field = (name) => ui.locator(`input[aria-label="${name}"]`);
  const fold = ui.getByRole("button", { name: "Open appearance" });
  await pick(page, "C");
  if (await fold.count()) await fold.click();
  await field("Corner radius").fill("12");
  await applyAndWait(page);
  await radius(page, "C", 12);
  await pick(page, "C");
  await expectNothing(page);
  setToken(20);
  await radius(page, "C", 20);
  setToken(12);
  await radius(page, "C", 12);

  const links = code().split("var(--space-lg)").length;
  await pick(page, "chip-3");
  await field("Space: Above it").fill("24");
  await applyAndWait(page);
  expect(code().split("var(--space-lg)").length + (code().match(/calc\([^)]*--space-lg/g) || []).length).toBeGreaterThan(links);

  // A change to the JSX loads the page again, which ends editing.
  await open(page);
  await pick(page, "E");
  await field("Padding top and bottom").click();
  await page.keyboard.type("24");
  await ui.getByRole("button", { name: "Unlink" }).click();
  await applyAndWait(page);
  await expect(page.getByTestId("E")).toHaveCSS("padding-top", "24px");
  expect(code()).toMatch(/padding[^;\n]*24px/);
});
