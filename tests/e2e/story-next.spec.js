import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { expect, test } from "@playwright/test";
import { NOT_IN_SYSTEM, NOT_LINKED, expectNothing, main, open, pick, warning } from "./helpers.js";

// The full story on Next.js, with your own Claude Code on the copy in .work/story-next.
const at = (name) => fileURLToPath(new URL(`../.work/story-next/app/${name}`, import.meta.url));
const read = (name) => readFileSync(at(name), "utf8");
const setToken = (n) => writeFileSync(at("tokens.css"), read("tokens.css").replace(/--radius-lg: \d+px/, `--radius-lg: ${n}px`));
const radius = (page, id, n) => expect(page.getByTestId(id)).toHaveCSS("border-radius", `${n}px`, { timeout: 15_000 });

test("the token changes, B is left behind, and after linking it follows", async ({ page }) => {
  await open(page);
  setToken(16);
  await radius(page, "A", 16);
  await radius(page, "B", 12);
  await pick(page, "B");
  await expect(warning(page)).toContainText(NOT_IN_SYSTEM);
  setToken(12);
  await radius(page, "A", 12);
  await expect(warning(page)).toContainText(NOT_LINKED);
  await warning(page).getByRole("button", { name: "Link to token" }).click();
  const tokens = read("tokens.css"), job = page.locator("pretty-please-root .job");
  await main(page).click();
  await expect(job).toContainText(/Done|Nothing was changed|didn’t work|Stopped/, { timeout: 240_000 });
  await expect(job).toContainText("Done");
  expect(read("cards.css")).toMatch(/\.typed\s*\{[^}]*border-radius:\s*var\(--radius-lg\)/);
  expect(read("tokens.css")).toBe(tokens);
  await pick(page, "B");
  await expectNothing(page);
  setToken(16);
  await radius(page, "A", 16);
  await radius(page, "B", 16);
  await radius(page, "G", 12);
});
