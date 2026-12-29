import { expect } from "@playwright/test";

export const NOT_LINKED = / is \d+(\.\d+)?px, but not linked to your token/;
export const NOT_IN_SYSTEM = /Not in your design system/;

export const warning = (page) => page.locator("pretty-please-root .tell .warn");
export const main = (page) => page.locator("pretty-please-root .pop .main");

export async function open(page, path = "/") {
  await page.goto(path);
  await page.locator("[data-testid]").first().waitFor();
  await page.locator("pretty-please-root").getByRole("button", { name: "Edit", exact: true }).click();
}

// Clicks the box itself, in its left padding, and not its text.
export async function pick(page, id) {
  const card = page.getByTestId(id), box = await card.boundingBox();
  await page.mouse.click(box.x + 5, box.y + box.height / 2);
  await expect(page.locator("pretty-please-root .pop")).toBeVisible();
}

export async function expectNothing(page) {
  // The message comes after a pause, so give it far longer than it needs.
  await page.waitForTimeout(1500);
  await expect(warning(page)).toHaveCount(0);
}

// What the panel made of a property, once the dev server has looked at the code.
export async function state(page, id, prop = "border-top-left-radius") {
  await page.getByTestId(id).scrollIntoViewIfNeeded();
  await pick(page, id);
  const tell = page.locator("pretty-please-root .tell");
  // The panel looks again when a stylesheet arrives, and clears this while it does. So wait and read in one go.
  let checked;
  await expect.poll(async () => (checked = await tell.getAttribute("data-checked"))).toMatch(/=/);
  return Object.fromEntries(checked.split(" ").map((x) => x.split("=")))[prop];
}
