import { expect, test } from "@playwright/test";
import { NOT_IN_SYSTEM, NOT_LINKED, expectNothing, main, open, pick, warning } from "./helpers.js";

// The list of tokens beside a number, and the line under it.
const ui = (page) => page.locator("pretty-please-root");
const list = (page) => ui(page).locator(".pick");
const tip = (page) => list(page).locator(".tip");
const row = (page, name) => list(page).locator(".list button", { hasText: name });
const field = (page, name) => ui(page).locator(`input[aria-label="${name}"]`);
const prompt = (page) => page.evaluate(() => window.__prettyplease.prompt());
const undo = (page) => ui(page).getByRole("button", { name: "Undo" });

async function openRadius(page, id, path) {
  await open(page, path);
  await pick(page, id);
  const fold = ui(page).getByRole("button", { name: "Open appearance" });
  if (await fold.count()) await fold.click();
  await field(page, "Corner radius").click();
  await expect(list(page)).toBeVisible();
}

test("the list shows the tokens by name, and which one is linked", async ({ page }) => {
  await openRadius(page, "A");
  await expect(list(page).getByRole("tab")).toHaveText("Your tokens");
  await expect(row(page, "radius-lg")).toContainText("12");
  await expect(row(page, "radius-lg")).toHaveAttribute("aria-label", /, linked$/);
  await expect(row(page, "radius-lg")).toHaveAttribute("aria-pressed", "true");
  await expect(tip(page)).toContainText("Linked to radius-lg. If it changes, this changes too.");
  await expect(tip(page).getByRole("button")).toHaveCount(0);
  await page.screenshot({ path: "test-results/shots/list-linked.png" });
});

test("a number typed in the code is shown as not linked, in one place at a time", async ({ page }) => {
  await openRadius(page, "B");
  await expect(row(page, "radius-lg")).toHaveAttribute("aria-pressed", "false");
  await expect(tip(page)).toContainText("Not linked. If radius-lg changes later, this won’t.");
  await expect(warning(page)).toHaveCount(0);
  await page.screenshot({ path: "test-results/shots/list-not-linked.png" });
  await page.keyboard.press("Escape");
  await expect(list(page)).toBeHidden();
  await expect(warning(page)).toContainText(NOT_LINKED);
});

test("Link under the list links it", async ({ page }) => {
  await openRadius(page, "B");
  await tip(page).getByRole("button", { name: "Link", exact: true }).click();
  await expect(row(page, "radius-lg")).toHaveAttribute("aria-label", /, linked$/);
  await expect(tip(page)).not.toHaveClass(/careful/);
  await expect(main(page)).toHaveText("Apply to code · 1");
  expect(await prompt(page)).toContain("var(--radius-lg)");
});

test("typing waits for a pause, then says it isn't in the system and what is nearest", async ({ page }) => {
  await openRadius(page, "A");
  await page.keyboard.type("1");
  await page.waitForTimeout(200);
  await expect(tip(page)).not.toHaveClass(/careful/);
  await page.keyboard.type("4");
  await page.waitForTimeout(200);
  await expect(tip(page)).not.toHaveClass(/careful/);
  await expect(tip(page)).toContainText("Not in your design system. Nearest is radius-lg (12).");
  await expect(warning(page)).toHaveCount(0);
  await page.screenshot({ path: "test-results/shots/list-off.png" });
  await page.keyboard.press("Enter");
  await expect(warning(page)).toContainText(NOT_IN_SYSTEM);
});

test("typing a token's number links it, and typing on takes that away at once", async ({ page }) => {
  await openRadius(page, "C");
  await page.keyboard.type("12");
  await expect(tip(page)).toContainText("Linked to radius-lg");
  await expect(tip(page).getByRole("button", { name: "Unlink" })).toBeVisible();
  await expect(row(page, "radius-lg")).toHaveAttribute("aria-pressed", "true");
  await page.screenshot({ path: "test-results/shots/typed-links.png" });
  await page.keyboard.type("0");
  await expect(tip(page).getByRole("button")).toHaveCount(0, { timeout: 200 });
  await expect(row(page, "radius-lg")).toHaveAttribute("aria-pressed", "false");
});

test("Unlink keeps the number, and Link takes that back", async ({ page }) => {
  await openRadius(page, "C");
  await page.keyboard.type("12");
  await tip(page).getByRole("button", { name: "Unlink" }).click();
  await expect(tip(page)).toContainText("Not linked. If ");
  expect(await prompt(page)).toContain("Corner radius: 13px → 12px, as a plain number. I chose not to link it to --radius-lg");
  await tip(page).getByRole("button", { name: "Link", exact: true }).click();
  await expect(tip(page)).toContainText("Linked to radius-lg");
  expect(await prompt(page)).toContain("var(--radius-lg)");
  await tip(page).getByRole("button").first().waitFor({ state: "detached" });
  await page.keyboard.press("Escape");
  await expectNothing(page);
});

test("typing the number that is already in the code links it too", async ({ page }) => {
  await openRadius(page, "B");
  await page.keyboard.type("12");
  await expect(tip(page)).toContainText("Linked to radius-lg");
  await expect(main(page)).toHaveText("Apply to code · 1");
  expect(await prompt(page)).toContain("Corner radius: a fixed 12px → var(--radius-lg)");
  await tip(page).getByRole("button", { name: "Unlink" }).click();
  await expect(main(page)).toHaveText("No changes yet");
  await page.keyboard.press("Escape");
  await expectNothing(page);
});

test("a number that two tokens have is not guessed", async ({ page }) => {
  await open(page, "/cascade.html");
  await pick(page, "two");
  const fold = ui(page).getByRole("button", { name: "Open appearance" });
  if (await fold.count()) await fold.click();
  await field(page, "Corner radius").click();
  await expect(tip(page)).toContainText(/Two tokens are \d+. Pick one to link it./);
  await row(page, "radius-panel").click();
  await expect(tip(page)).toContainText("Linked to radius-panel");
  await expect(list(page).locator("[aria-pressed=true]")).toHaveCount(1);
});

test("typing the number back where the code is linked is no change and no warning", async ({ page }) => {
  await openRadius(page, "A");
  await page.keyboard.type("14");
  await expect(tip(page)).toHaveClass(/careful/);
  await field(page, "Corner radius").fill("12");
  await expect(row(page, "radius-lg")).toHaveAttribute("aria-label", /, linked$/);
  await expect(main(page)).toHaveText("No changes yet");
  await page.keyboard.press("Enter");
  await expectNothing(page);
});

test("picking a token of another size links it, in one step that Undo takes back", async ({ page }) => {
  await openRadius(page, "C");
  await row(page, "radius-lg").click();
  await expect(page.getByTestId("C")).toHaveCSS("border-radius", "12px");
  await expect(row(page, "radius-lg")).toHaveAttribute("aria-label", /, linked$/);
  await expect(main(page)).toHaveText("Apply to code · 1");
  expect(await prompt(page)).toContain("13px → var(--radius-lg), which is 12px today");
  await undo(page).click();
  await expect(page.getByTestId("C")).toHaveCSS("border-radius", "13px");
  await expect(main(page)).toHaveText("No changes yet");
});

test("going to another token and back leaves nothing to apply", async ({ page }) => {
  await open(page);
  await pick(page, "A");
  await field(page, "Padding left and right").click();
  await row(page, "space-lg").click();
  await expect(page.getByTestId("A")).toHaveCSS("padding-left", "24px");
  await expect(main(page)).toHaveText("Apply to code · 1");
  expect(await prompt(page)).toContain("Padding right and left: 16px → var(--space-lg), which is 24px today");
  await row(page, "space-md").click();
  await expect(page.getByTestId("A")).toHaveCSS("padding-left", "16px");
  await expect(main(page)).toHaveText("No changes yet");
  await page.keyboard.press("Escape");
  await expectNothing(page);
});

test("padding: only the sides in the field are linked, and the card names the others", async ({ page }) => {
  await open(page);
  await pick(page, "H");
  await field(page, "Padding left and right").click();
  await tip(page).getByRole("button", { name: "Link", exact: true }).click();
  await expect(row(page, "space-md")).toHaveAttribute("aria-label", /, linked$/);
  await page.keyboard.press("Escape");
  await expect(warning(page)).toHaveCount(1);
  await expect(warning(page)).toContainText("Padding top and bottom is 16px, but not linked to your token");
});

test("gap: a typed number is linked", async ({ page }) => {
  await open(page);
  await page.mouse.click(12, 200);
  const gap = field(page, "Gap between items");
  await gap.click();
  await expect(tip(page)).toContainText("Linked to space-md");
  await gap.fill("24");
  await expect(tip(page)).toContainText("Linked to space-lg");
  await expect(main(page)).toHaveText("Apply to code · 1");
  expect(await prompt(page)).toContain("16px → var(--space-lg), which is 24px today");
});

test("the field says which token it follows, without opening anything", async ({ page }) => {
  await open(page);
  await pick(page, "H");
  const mark = (name) => ui(page).locator(".f", { has: page.locator(`input[aria-label="${name}"]`) }).locator(".mark");
  await expect(mark("Padding left and right")).toHaveClass(/loose/);
  await expect(mark("Space: Below it")).toHaveText("md");
  await page.screenshot({ path: "test-results/shots/fields.png" });
  await pick(page, "A");
  await expect(mark("Padding left and right")).toHaveText("md");
});

test("the small arrow opens and closes the list, also from the keyboard", async ({ page }) => {
  await openRadius(page, "A");
  await page.keyboard.press("Escape");
  const arrow = ui(page).getByRole("button", { name: "Corner radius: choose a token" });
  await arrow.click();
  await expect(list(page)).toBeVisible();
  await arrow.click();
  await expect(list(page)).toBeHidden();
  await arrow.press("Enter");
  await expect(row(page, "radius-lg")).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(arrow).toBeFocused();
});

test("Tailwind's spacing scale is listed by step", async ({ page }) => {
  await open(page, "/tailwind.html");
  await pick(page, "I");
  await field(page, "Padding left and right").click();
  await expect(row(page, /^Step 4/)).toHaveAttribute("aria-label", /, linked$/);
  await page.screenshot({ path: "test-results/shots/list-tailwind.png" });
});

// ---------- the Spacing section ----------
const below = "Space: Below it", above = "Space: Above it";
const spacing = async (page, id, name) => { await open(page, "/spacing.html"); await pick(page, id); await field(page, name).click(); };

for (const [id, name, says, button] of [
  ["gap-token-1", below, "Linked to space-md", null],
  ["margin-token-2", above, "Linked to space-md", null],
  ["margin-raw-2", above, "Not linked. If space-md changes later", "Link"],
  ["gap-raw-1", below, "Not linked. If space-md changes later", "Link all gaps"],
  ["both-2", above, "Pick one, or type any number.", null],
]) test(`spacing, ${id}: ${says}`, async ({ page }) => {
  await spacing(page, id, name);
  await expect(tip(page)).toContainText(says);
  await expect(tip(page).getByRole("button")).toHaveText(button ? [button] : []);
  if (id === "both-2") { await page.waitForTimeout(1000); await expect(tip(page)).toContainText(says); }
});

test("spacing: typing a token's number links it", async ({ page }) => {
  await spacing(page, "gap-token-1", below);
  await page.keyboard.type("24");
  await expect(tip(page)).toContainText("Linked to space-lg");
  await expect(row(page, "space-lg")).toHaveAttribute("aria-label", /, linked$/);
  await page.screenshot({ path: "test-results/shots/spacing-24.png" });
  expect(await prompt(page)).toContain("→ var(--space-lg), which is 24px today");
  await tip(page).getByRole("button", { name: "Unlink" }).click();
  await expect(tip(page)).toContainText("Not linked. If ");
  expect(await prompt(page)).toContain("→ 24px, as a plain number");
});

test("spacing: a number outside the system says so", async ({ page }) => {
  await spacing(page, "gap-token-1", below);
  await page.keyboard.type("21");
  await expect(tip(page)).toContainText("Not in your design system. Nearest is space-lg (24).");
  await expect(warning(page)).toHaveCount(0);
});

test("spacing: Link all gaps changes the container, Link changes the margin", async ({ page }) => {
  await spacing(page, "gap-raw-1", below);
  await tip(page).getByRole("button", { name: "Link all gaps" }).click();
  await expect(tip(page)).toContainText("Linked to space-md");
  await expect(main(page)).toHaveText("Apply to code · 1");
  expect(await prompt(page)).toMatch(/<section>\)[\s\S]*Its classes: stack gap-raw[\s\S]*a fixed 16px → var\(--space-md\)/);
  await page.keyboard.press("Escape");
  await undo(page).click();
  await expect(main(page)).toHaveText("No changes yet");
  await pick(page, "margin-raw-2");
  await expect(warning(page)).toContainText("Space above it is 16px, but not linked to your token");
  await warning(page).getByRole("button", { name: "Link to token" }).click();
  expect(await prompt(page)).toContain("Margin top: a fixed 16px → var(--space-md)");
  await expectNothing(page);
});

test("spacing: a gap made of margins is named too", async ({ page }) => {
  await open(page, "/spacing.html");
  await page.locator(".plain").scrollIntoViewIfNeeded();
  const box = await page.locator(".plain").boundingBox();
  await page.mouse.click(box.x + 6, box.y + box.height / 2);
  const gap = ui(page).locator(".f", { has: page.locator('input[aria-label="Gap between items"]') });
  await expect(gap.locator(".mark")).toHaveText("md");
});
