// Pretty Please for Vite. It only runs with the dev server, never in a build.
import { SourceMap } from "node:module";
import path from "node:path";
import { createPrettyPlease } from "./core.js";

export default function prettyPlease(options = {}) {
  let root = process.cwd(), prettyPlease;
  return {
    name: "@sanketp45/prettyplease",
    apply: "serve",
    configResolved(c) { root = c.root; },
    configureServer(server) {
      // From a place in the code the browser runs to the line you wrote.
      async function locate({ url, line, col }) {
        const mod = await server.environments.client.moduleGraph.getModuleByUrl(new URL(url).pathname);
        const map = mod?.transformResult?.map;
        if (!mod?.file || !mod.file.startsWith(root + path.sep)) return null;
        const hit = map?.mappings && new SourceMap(map).findEntry(line - 1, col - 1);
        return hit && hit.originalLine >= 0 ? `${path.relative(root, mod.file)}:${hit.originalLine + 1}` : path.relative(root, mod.file);
      }
      prettyPlease = createPrettyPlease({ ...options, root, locate });
      server.middlewares.use("/__prettyplease", (req, res, next) => prettyPlease.handle(req, res, next).catch(next));
      server.httpServer?.on("close", prettyPlease.close);
    },
    transformIndexHtml: () => [
      { tag: "script", children: `window.__prettypleaseKey=${JSON.stringify(prettyPlease.key)}`, injectTo: "head" },
      { tag: "script", attrs: { src: "/__prettyplease/panel.js", defer: true }, injectTo: "head" },
    ],
  };
}
