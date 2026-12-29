import { expect, test } from "@playwright/test";
import { NOT_LINKED, expectNothing, open, pick, state, warning } from "./helpers.js";

const CASES = {
  layer: ["linked", "a later layer beats a more specific rule in an earlier one"],
  unlayered: ["typed", "a rule in no layer beats every layer"],
  important: ["typed", "with !important, the first layer wins"],
  media: ["linked", "@media that doesn't apply is ignored"],
  "media-on": ["typed", "@media that applies counts"],
  supports: ["linked", "@supports that doesn't apply is ignored"],
  special: ["linked", "an id beats classes"],
  where: ["linked", ":where() weighs nothing"],
  inline: ["typed", "!important beats an inline style"],
  container: ["unknown", "@container can't be told"],
  calc: ["linked", "calc() with a token"],
  rem: ["typed", "rem is worked out in pixels"],
  percent: ["unknown", "a percentage"],
  local: ["unknown", "a name that leads to no token"],
  module: ["typed", "CSS modules"],
  imported: ["typed", "a file brought in with @import"],
  nested: ["typed", "nested CSS"],
  constant: ["unknown", "a number that comes from a JavaScript constant"],
  bare: ["none", "nothing is set"],
};
for (const [id, [want, why]] of Object.entries(CASES)) {
  test(`${id}: ${want}, ${why}`, async ({ page }) => {
    await open(page, "/cascade.html");
    expect(await state(page, id)).toBe(want);
  });
}

test("each side of a padding shorthand is read on its own", async ({ page }) => {
  await open(page, "/cascade.html");
  expect(await state(page, "mixed", "padding-top")).toBe("typed");
  const row = warning(page).filter({ hasText: NOT_LINKED });
  await expect(row).toContainText("Padding top and bottom");
  expect(await state(page, "mixed", "padding-left")).toBe("linked");
});

test("padding-inline counts as left and right", async ({ page }) => {
  await open(page, "/cascade.html");
  expect(await state(page, "logical", "padding-left")).toBe("typed");
  expect(await state(page, "logical", "padding-top")).toBe("linked");
});

test("gap is checked and can be linked", async ({ page }) => {
  await open(page, "/cascade.html");
  expect(await state(page, "gap", "column-gap")).toBe("typed");
  await warning(page).getByRole("button", { name: "Link to token" }).click();
  expect(await page.evaluate(() => window.__prettyplease.prompt())).toContain("var(--space-md)");
});

test("linking two corners leaves the other two alone", async ({ page }) => {
  await open(page, "/cascade.html");
  expect(await state(page, "top")).toBe("typed");
  await warning(page).getByRole("button", { name: "Link to token" }).click();
  await expect(page.getByTestId("top")).toHaveCSS("border-radius", "12px 12px 0px 0px");
  expect(await page.evaluate(() => window.__prettyplease.prompt())).toMatch(/var\(--radius-lg\) var\(--radius-lg\) 0(px)? 0(px)?/);
});

test("when two tokens have the value, you choose", async ({ page }) => {
  await open(page, "/cascade.html");
  await state(page, "two");
  await expect(warning(page).getByRole("button", { name: /^Link to --radius/ })).toHaveCount(2);
  await warning(page).getByRole("button", { name: "Link to --radius-panel" }).click();
  expect(await page.evaluate(() => window.__prettyplease.prompt())).toContain("var(--radius-panel)");
});

test("Tailwind's inline themes and @apply give no false warning", async ({ page }) => {
  await open(page, "/inline.html");
  for (const id of ["utility", "applied", "step"]) { await pick(page, id); await expectNothing(page); }
  expect(await state(page, "applied", "padding-left")).toBe("linked");
  expect(await state(page, "bracket", "padding-left")).toBe("typed");
});

// Puts another site's stylesheet on the page, one that scripts aren't allowed to read.
async function addForeign(page, href) {
  await page.route(href, (route) => route.fulfill({ contentType: "text/css", body: "p { color: red }" }));
  await page.evaluate((href) => new Promise((ok, no) => document.head.append(Object.assign(document.createElement("link"), { rel: "stylesheet", href, onload: ok, onerror: no }))), href);
  expect(await page.evaluate(() => { try { return !![...document.styleSheets].at(-1).cssRules; } catch { return "blocked"; } })).toBe("blocked");
}

test("a stylesheet that can't be read means nothing is shown", async ({ page }) => {
  await open(page);
  await addForeign(page, "https://other.example/style.css");
  await pick(page, "B");
  await expectNothing(page);
});

test("a stylesheet that only brings fonts doesn't get in the way", async ({ page }) => {
  await open(page);
  await addForeign(page, "https://fonts.googleapis.com/css2?family=Inter");
  await pick(page, "B");
  await expect(warning(page)).toContainText(NOT_LINKED);
});

test("clicking stays fast on a page with 20,000 rules", async ({ page }) => {
  await open(page);
  await page.evaluate(() => {
    const style = document.createElement("style");
    style.textContent = Array.from({ length: 20000 }, (_, i) => `.x${i}{padding:${i % 40}px;border-radius:4px}`).join("");
    document.head.append(style);
  });
  // How long the page is held up by one click, for the first and for later ones.
  const click = (id) => page.evaluate((id) => {
    const r = document.querySelector(`[data-testid=${id}]`).getBoundingClientRect(), t = performance.now();
    document.querySelector("pretty-please-root").shadowRoot.querySelector(".catch").dispatchEvent(new MouseEvent("click", { bubbles: true, clientX: r.left + 5, clientY: r.top + r.height / 2 }));
    return performance.now() - t;
  }, id);
  const first = await click("A"), next = [];
  for (const id of ["B", "C", "G", "H"]) next.push(await click(id));
  console.log(`first click ${Math.round(first)} ms, later clicks ${next.map(Math.round).join(", ")} ms`);
  expect(Math.max(...next)).toBeLessThan(100);
});
