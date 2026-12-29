import { expect, test } from "@playwright/test";
import { NOT_IN_SYSTEM, NOT_LINKED, expectNothing, open, pick, state, warning } from "./helpers.js";

test.describe("Less", () => {
  for (const id of ["less-flat", "less-odd"]) test(`${id}: no message`, async ({ page }) => { await open(page, "/less.html"); await pick(page, id); await expectNothing(page); });
  test("a token written as var() is linked", async ({ page }) => { await open(page, "/less.html"); expect(await state(page, "less-linked")).toBe("linked"); });
});

test.describe("CSS-in-JS", () => {
  // The numbers come from a theme object, so there must be no message.
  for (const id of ["sc-theme", "sc-odd", "em-theme", "em-odd"]) test(`${id}: no message`, async ({ page }) => { await open(page, "/cssinjs.html"); await pick(page, id); await expectNothing(page); });
  for (const id of ["sc-linked", "em-linked"]) test(`${id}: linked`, async ({ page }) => { await open(page, "/cssinjs.html"); expect(await state(page, id)).toBe("linked"); expect(await state(page, id, "padding-left")).toBe("linked"); });
});

test.describe("right-to-left", () => {
  const cases = [
    ["plain", { "border-top-left-radius": "typed", "padding-left": "linked" }],
    ["both", { "padding-left": "typed", "padding-right": "typed", "padding-top": "linked" }],
    ["start", { "padding-right": "typed", "padding-left": "linked" }],
    // Once a side is set on its own, the browser no longer gives the var() of the shorthand for the others: "unknown".
    ["beaten", { "padding-right": "linked", "padding-left": "unknown" }],
    ["corner", { "border-top-right-radius": "off", "border-top-left-radius": "linked" }],
    // Vertical writing: nothing is claimed about the sides that could be the ones that were set.
    ["vertical", { "padding-top": "unknown", "padding-right": "linked" }],
  ];
  for (const [id, want] of cases) test(`${id}: ${JSON.stringify(want)}`, async ({ page }) => {
    await open(page, "/rtl.html");
    for (const [prop, is] of Object.entries(want)) expect(await state(page, id, prop), prop).toBe(is);
  });
  test("a token that wins over a number gives no message", async ({ page }) => {
    await open(page, "/rtl.html");
    await pick(page, "beaten");
    await expectNothing(page);
  });
  test("the messages name the right side", async ({ page }) => {
    await open(page, "/rtl.html");
    await pick(page, "start");
    await expect(warning(page)).toContainText(NOT_LINKED);
    await expect(warning(page)).toContainText("Padding right");
    await pick(page, "corner");
    await expect(warning(page)).toContainText(NOT_IN_SYSTEM);
  });
});
