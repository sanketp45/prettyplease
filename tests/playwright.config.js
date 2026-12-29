import { defineConfig } from "@playwright/test";

const url = (port) => `http://localhost:${port}`;
// Which pages each group of tests needs. Only those are started when you pick groups with --project=.
const projects = [
  { name: "cards", testMatch: "cards.spec.js", port: 5291 },
  { name: "panel", testMatch: ["panel.spec.js", "tokens.spec.js", "cascade.spec.js", "others.spec.js"], port: 5291 },
  { name: "tailwind3", testMatch: "tailwind3.spec.js", port: 5295 },
  { name: "next", testMatch: "next.spec.js", port: 5293, timeout: 60_000 },
  { name: "next-webpack", testMatch: "next.spec.js", port: 5294, timeout: 60_000 },
  // These use your own Claude Code login to change a copy of the pages.
  { name: "story", testMatch: "story.spec.js", port: 5292, timeout: 600_000 },
  { name: "story-next", testMatch: "story-next.spec.js", port: 5296, timeout: 600_000 },
];
const commands = {
  5291: "node serve.mjs cards 5291",
  5292: "node serve.mjs story 5292",
  5293: "node serve-next.mjs next 5293",
  5294: "node serve-next.mjs next-webpack 5294 --webpack",
  5295: "node serve.mjs tailwind3 5295",
  5296: "node serve-next.mjs story-next 5296",
};
const picked = process.argv.flatMap((a, i, all) => (a.startsWith("--project=") ? a.slice(10) : a === "--project" ? all[i + 1] : []));
const ports = new Set(projects.filter((p) => !picked.length || picked.includes(p.name)).map((p) => p.port));

export default defineConfig({
  testDir: "e2e",
  fullyParallel: true,
  globalSetup: "./warm-up.js",
  metadata: { next: [5293, 5294].filter((p) => ports.has(p)).map(url) },
  reporter: "list",
  use: { viewport: { width: 1200, height: 900 } },
  projects: projects.map(({ port, ...p }) => ({ ...p, use: { baseURL: url(port) } })),
  webServer: [...ports].map((port) => ({ command: commands[port], url: url(port), reuseExistingServer: false, timeout: 60_000, gracefulShutdown: { signal: "SIGTERM", timeout: 3000 } })),
});
