// Serves a fresh copy of the test pages, so that Apply can change files without touching the originals.
// node serve.mjs <name> <port>
import { cpSync, rmSync } from "node:fs";
import { fileURLToPath } from "node:url";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { createServer } from "vite";
import prettyPlease from "../prettyplease/vite.js";

const [name, port] = process.argv.slice(2), three = name === "tailwind3";
const root = fileURLToPath(new URL(`./.work/${name}`, import.meta.url));
rmSync(root, { recursive: true, force: true });
cpSync(fileURLToPath(new URL(three ? "./app-tailwind3" : "./app", import.meta.url)), root, { recursive: true });

// Tailwind 3 runs inside PostCSS, and only in a project of its own.
const css = three ? { postcss: { plugins: [(await import("tailwindcss3")).default({ config: `${root}/tailwind.config.js` })] } } : undefined;
const server = await createServer({ configFile: false, root, cacheDir: `${root}/.vite`, css, plugins: [react(), !three && tailwindcss(), prettyPlease()], server: { port: +port, strictPort: true } });
await server.listen();
server.printUrls();
