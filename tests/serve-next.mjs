// Serves a fresh copy of the Next.js pages, with the package installed the way npm would.
// node serve-next.mjs <name> <port> [--webpack]
import { spawn } from "node:child_process";
import { cpSync, rmSync } from "node:fs";
import { fileURLToPath } from "node:url";

const [name, port, ...more] = process.argv.slice(2), at = (p) => fileURLToPath(new URL(p, import.meta.url));
const root = at(`./.work/${name}`);
rmSync(root, { recursive: true, force: true });
cpSync(at("./app-next"), root, { recursive: true });
cpSync(at("../prettyplease"), `${root}/node_modules/@sanketp45/prettyplease`, { recursive: true });
const next = spawn(process.execPath, [at("./node_modules/next/dist/bin/next"), "dev", "-p", port, ...more], { cwd: root, stdio: "inherit", env: { ...process.env, NEXT_TELEMETRY_DISABLED: "1" } });
for (const s of ["SIGTERM", "SIGINT"]) process.on(s, () => next.kill(s));
next.on("exit", (code) => process.exit(code ?? 0));
