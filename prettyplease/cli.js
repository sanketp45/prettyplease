#!/usr/bin/env node
// Sets Pretty Please up in a project with one command, or takes it out again.
import { spawnSync } from "node:child_process";
import { existsSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { addToNext, addToVite, dropFromNext, dropFromVite } from "./setup-config.js";

const HERE = path.dirname(fileURLToPath(import.meta.url)), ME = JSON.parse(readFileSync(path.join(HERE, "package.json"), "utf8"));
const root = process.cwd(), at = (...p) => path.join(root, ...p), say = (t = "") => console.log(t);
const stop = (...lines) => { say(); lines.forEach((l) => say(l)); say(); process.exit(1); };
const CLIENT = 'import "@sanketp45/prettyplease/next-client";';

const command = process.argv[2] || "init";
if (!["init", "remove"].includes(command)) stop("Use one of these:", "  init     set Pretty Please up in this project", "  remove   take it out again");
if (!existsSync(at("package.json"))) stop("There’s no package.json here.", "Open your website’s folder first, then run this again.");
const pkg = JSON.parse(readFileSync(at("package.json"), "utf8")), deps = { ...pkg.dependencies, ...pkg.devDependencies };

const kind = deps.next ? "next" : deps.vite ? "vite" : null;
if (!kind) stop("This project uses neither Vite nor Next.js, and Pretty Please only works with those two for now.", "Nothing was changed.");
const other = ["@react-router/dev", "@tanstack/react-start", "astro", "@sveltejs/kit", "@remix-run/dev"].find((d) => deps[d]);
if (command === "init" && (other || !deps.react)) stop(other ? `This project uses ${other}, which Pretty Please doesn’t work with yet.` : "This project doesn’t use React, and Pretty Please only works with React for now.", "Nothing was changed.");

// ---------- which tool installs packages here ----------
function manager() {
  for (let dir = root; ; dir = path.dirname(dir)) {
    for (const [file, name] of [["pnpm-lock.yaml", "pnpm"], ["yarn.lock", "yarn"], ["bun.lock", "bun"], ["bun.lockb", "bun"], ["package-lock.json", "npm"]]) if (existsSync(path.join(dir, file))) return name;
    if (path.dirname(dir) === dir || existsSync(path.join(dir, ".git"))) return "npm";
  }
}
const pm = manager(), win = process.platform === "win32";
const run = (cmd, args) => spawnSync(cmd, win ? args.map((a) => (/\s/.test(a) ? `"${a}"` : a)) : args, { cwd: root, encoding: "utf8", shell: win });
// Where this copy came from, so the project gets the same one: a packed file given to npx, npm itself, or this folder.
function source() {
  const mods = path.resolve(HERE, ...ME.name.split("/").map(() => "..")), box = path.dirname(mods), cached = path.basename(mods) === "node_modules";
  if (!cached) return HERE;
  let spec = "";
  try { spec = JSON.parse(readFileSync(path.join(box, "package.json"), "utf8")).dependencies?.[ME.name] || ""; } catch {}
  if (!spec.startsWith("file:")) return null;
  const from = path.resolve(box, spec.slice(5));
  return existsSync(from) ? from : HERE;
}
const local = source();
function install() {
  if (pm === "npm") return run("npm", ["install", "--save-dev", local || `${ME.name}@${ME.version}`, ...(local ? ["--install-links"] : []), "--no-audit", "--no-fund"]);
  return run(pm, ["add", pm === "bun" ? "-d" : "-D", local ? `${ME.name}@file:${local}` : `${ME.name}@${ME.version}`]);
}

// ---------- the settings file ----------
const names = (kind === "next" ? ["next.config"] : ["vite.config"]).flatMap((n) => ["ts", "mts", "js", "mjs", "cjs"].map((e) => `${n}.${e}`));
const file = names.find((f) => existsSync(at(f)));
const now = file ? readFileSync(at(file), "utf8") : null;
const byHand = kind === "next"
  ? ['  import withPrettyPlease from "@sanketp45/prettyplease/next";', "  export default withPrettyPlease( your settings );"]
  : ['  import prettyPlease from "@sanketp45/prettyplease/vite";', "  plugins: [prettyPlease(), and the ones you have]"];
// Older versions of Next need a small file to load the panel.
const clientFile = () => ["src/instrumentation-client.ts", "src/instrumentation-client.js", "instrumentation-client.ts", "instrumentation-client.js"].find((f) => existsSync(at(f)));
const needsClient = () => { try { return !readFileSync(at("node_modules/next/dist/server/config-schema.js"), "utf8").includes("instrumentationClientInject"); } catch { return false; } };

if (command === "remove") {
  const next = now && (kind === "next" ? dropFromNext(now) : dropFromVite(now));
  if (now && next === null) stop(`${file} isn’t written in a way I can safely change.`, "Take these out of it yourself, then run this again:", ...byHand, "Nothing was changed.");
  if (now && next !== now) { writeFileSync(at(file), next); say(`✓ Took Pretty Please out of ${file}`); }
  const c = kind === "next" ? clientFile() : undefined, text = c ? readFileSync(at(c), "utf8") : "";
  if (text?.includes(CLIENT)) {
    const rest = text.replace(CLIENT, "").replace(/^\r?\n/, "");
    rest.trim() ? writeFileSync(at(c), rest) : rmSync(at(c));
    say(`✓ Took Pretty Please out of ${c}`);
  }
  if (deps[ME.name]) {
    const r = run(pm, [pm === "npm" ? "uninstall" : "remove", ME.name]);
    if (r.status !== 0) stop(`${pm} couldn’t remove the package:`, (r.stderr || r.error?.message || "").trim().slice(-600));
    say("✓ Removed the package");
  }
  say("\nPretty Please is gone from this project.\n");
  process.exit(0);
}

say(`\nSetting up Pretty Please in a ${kind === "next" ? "Next.js" : "Vite"} project.\n`);
if (!file && kind === "vite") stop("I couldn’t find vite.config here.", "Nothing was changed.");
const next = file ? (kind === "next" ? addToNext(now) : addToVite(now)) : 'import withPrettyPlease from "@sanketp45/prettyplease/next";\n\nexport default withPrettyPlease({});\n';
if (next === null) stop(`${file} isn’t written in a way I can safely change, so I left everything alone.`, "Run the install yourself, then add this to it:", ...byHand);

// The package first: a running site stops if its settings ask for something that isn't there yet.
say("  Installing… this can take a minute.");
const done = install();
if (done.status !== 0) stop(`${pm} couldn’t install it, so your settings weren’t touched:`, (done.stderr || done.error?.message || "").trim().slice(-600));
say("✓ Installed the package");
const settings = file || "next.config.mjs";
if (next === now) say(`✓ ${settings} was already set up`);
else { writeFileSync(at(settings), next); say(`✓ ${file ? "Added Pretty Please to" : "Made"} ${settings}`); }
if (kind === "next" && needsClient()) {
  const c = clientFile() || (existsSync(at("src")) ? "src/instrumentation-client.js" : "instrumentation-client.js"), text = existsSync(at(c)) ? readFileSync(at(c), "utf8") : "";
  if (!text.includes(CLIENT)) { writeFileSync(at(c), `${CLIENT}\n${text}`); say(`✓ ${text ? "Added Pretty Please to" : "Made"} ${c}`); }
}
const claude = run("claude", ["--version"]).status === 0;
say(claude ? "✓ Found Claude Code" : "! Claude Code isn’t installed. You can still copy prompts, but “Apply to code” needs it.");
const start = pkg.scripts?.dev ? `${pm === "npm" ? "npm run" : pm} dev` : "your usual command";
say(`\nReady. Start your site with ${start}, open it, and click “Edit”.`);
if (local) say("This is a test copy of Pretty Please that lives on your computer. Don’t commit these changes to a shared project, because it won’t install for anyone else.");
say();
