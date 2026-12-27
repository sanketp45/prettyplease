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
    async function locate({ url, line, col }, req) {
      let file = url;
      const chunk = /^https?:\/\/[^/]+(?:\/.*)?\/_next\/(static\/[^?]+)/.exec(url);
      if (chunk) {
        const name = decodeURIComponent(chunk[1]), base = path.resolve(root, distDir);
        const full = [path.join(base, "dev", name), path.join(base, name)].find((f) => f.startsWith(base + path.sep) && existsSync(f));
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
    const prettyPlease = createPrettyPlease({ ...options, root, locate, shareKey: true });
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
