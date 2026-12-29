// Pretty Please for Next.js. It only runs with `next dev`, never in a build.
import { existsSync, readFileSync, realpathSync } from "node:fs";
import http from "node:http";
import { createRequire } from "node:module";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createPrettyPlease } from "./core.js";

const DEV = "phase-development-server";

// Next has no place to answer requests from, so Pretty Please listens on its own port, on this computer only,
// and Next passes /__prettyplease on to it. Next may read its config more than once: the first time starts it.
function start(root, distDir, options) {
  return (globalThis.__prettypleaseStarted ||= new Promise((ok, no) => {
    if (process.env.__PRETTYPLEASE_PORT) return ok(process.env.__PRETTYPLEASE_PORT);
    // The file on the disk behind an address such as /_next/static/chunks/page.js.
    const built = (name) => { const base = path.resolve(root, distDir); return [path.join(base, "dev", name), path.join(base, name)].find((f) => f.startsWith(base + path.sep) && existsSync(f)); };
    async function locate({ url, line, col }, req) {
      let file = url;
      const chunk = /^https?:\/\/[^/]+(?:\/.*)?\/_next\/(static\/[^?]+)/.exec(url);
      if (chunk) {
        const full = built(decodeURIComponent(chunk[1]));
        if (!full) return null;
        file = `file://${full}`;
      }
      // Next's own look-up, the one its error screen uses.
      const res = await fetch(`http://${req.headers["x-forwarded-host"]}/__nextjs_original-stack-frames`, {
        method: "POST", headers: { "content-type": "application/json" },
        body: JSON.stringify({ frames: [{ file, methodName: "", arguments: [], line1: line, column1: col }], isServer: /^about:|\((rsc|ssr)\)/.test(url), isEdgeServer: false, isAppDirectory: true }),
      });
      const frame = (await res.json())?.[0]?.value?.originalStackFrame;
      if (!frame?.file) return null;
      const real = path.resolve(root, frame.file.startsWith("file://") ? fileURLToPath(frame.file) : frame.file.replace(/^webpack:\/\/[^/]*\//, ""));
      return real.startsWith(root + path.sep) && existsSync(real) ? `${path.relative(root, real)}${frame.line1 ? `:${frame.line1}` : ""}` : null;
    }
    // Turbopack names a stylesheet's files in its source map, and webpack in a comment above each part.
    async function sources(address) {
      const chunk = /\/_next\/(static\/.+\.css)$/.exec(address), full = chunk && built(chunk[1]);
      if (!full) return [];
      const css = readFileSync(full, "utf8"), names = [...css.matchAll(/\*\*\* css [^\n]*!([^!\n]+?) \*\*\*!/g)].map((m) => path.resolve(root, m[1]));
      if (existsSync(`${full}.map`)) {
        const map = JSON.parse(readFileSync(`${full}.map`, "utf8"));
        for (const m of [map, ...(map.sections || []).map((s) => s.map)]) for (const from of m.sources || []) {
          if (from.startsWith("file://")) names.push(fileURLToPath(from));
          // "[project]" is this folder or one above it.
          const part = /\[project\]\/(.+)$/.exec(from)?.[1];
          for (let dir = root; part; dir = path.dirname(dir)) { names.push(path.join(dir, part)); if (dir === path.dirname(dir)) break; }
        }
      }
      return [...new Set(names)].filter((f) => f.startsWith(root + path.sep) && existsSync(f));
    }
    const prettyPlease = createPrettyPlease({ ...options, root, locate, sources, shareKey: true });
    const server = http.createServer((req, res) => {
      const fail = () => { res.statusCode = 404; res.end(); };
      prettyPlease.handle(req, res, fail).catch(fail);
    });
    server.on("error", no);
    server.listen(0, "127.0.0.1", () => { process.env.__PRETTYPLEASE_PORT = String(server.address().port); server.unref(); ok(process.env.__PRETTYPLEASE_PORT); });
    process.on("exit", prettyPlease.close);
  }));
}

export default function withPrettyPlease(config = {}, options = {}) {
  return async (phase, context) => {
    const own = typeof config === "function" ? await config(phase, context) : await config;
    if (phase !== DEV) return own;
    const root = realpathSync(process.cwd()), port = await start(root, own.distDir || ".next", options);
    // Newer versions can add a script from here. For older ones, see the README.
    let inject = false;
    try { inject = readFileSync(createRequire(path.join(root, "package.json")).resolve("next/dist/server/config-schema.js"), "utf8").includes("instrumentationClientInject"); } catch { /* leave it out */ }
    if (!inject) console.warn('Pretty Please: add a file called instrumentation-client.js with: import "@sanketp45/prettyplease/next-client";');
    return {
      ...own,
      ...(inject && { instrumentationClientInject: [...(own.instrumentationClientInject || []), "@sanketp45/prettyplease/next-client"] }),
      async rewrites() {
        const mine = { source: "/__prettyplease/:path*", destination: `http://127.0.0.1:${port}/:path*`, basePath: false };
        const theirs = (await own.rewrites?.()) || [];
        return Array.isArray(theirs) ? { beforeFiles: [mine], afterFiles: theirs, fallback: [] } : { ...theirs, beforeFiles: [mine, ...(theirs.beforeFiles || [])] };
      },
    };
  };
}
