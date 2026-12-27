// Adds Pretty Please to a settings file, or takes it out again, as plain text so everything else stays as it was.
// Each function gives back the new text, or null when the file has a shape it doesn't know.

// The same text with the insides of strings, comments and regular expressions blanked out, so they can't be mistaken for code.
export function mask(s) {
  let out = "", i = 0;
  const blank = (t) => t.replace(/[^\n]/g, " ");
  while (i < s.length) {
    const c = s[i], two = s.slice(i, i + 2);
    let end = 0;
    if (two === "//") { end = s.indexOf("\n", i); end = end < 0 ? s.length : end; out += blank(s.slice(i, end)); i = end; continue; }
    if (two === "/*") { end = s.indexOf("*/", i + 2); end = end < 0 ? s.length : end + 2; out += blank(s.slice(i, end)); i = end; continue; }
    const isRegex = c === "/" && /(^|[(,=:[!&|?{};>]|\breturn)\s*$/.test(out);
    if (c === '"' || c === "'" || c === "`" || isRegex) {
      let j = i + 1, inSet = false;
      for (; j < s.length; j++) {
        if (s[j] === "\\") { j++; continue; }
        if (isRegex && s[j] === "[") inSet = true;
        else if (isRegex && s[j] === "]") inSet = false;
        else if (s[j] === c && !inSet) break;
      }
      out += c + blank(s.slice(i + 1, j)) + (s[j] ?? "");
      i = j + 1;
      continue;
    }
    out += c;
    i++;
  }
  return out;
}
const closing = (m, open) => {
  let depth = 0;
  for (let i = open; i < m.length; i++) {
    if ("([{".includes(m[i])) depth++;
    else if (")]}".includes(m[i]) && --depth === 0) return i;
  }
  return -1;
};
const has = (s) => /["']@sanketp45\/prettyplease\/(vite|next)["']/.test(s);
const isCommonJs = (m) => /\bmodule\.exports\s*=/.test(m) && !/^export\s/m.test(m);

// Written the way the file already writes its imports.
function addImport(s, name, from) {
  const m = mask(s), eol = s.includes("\r\n") ? "\r\n" : "\n";
  const first = /^(?:import\b.*?|const .*?require\()(["']).*$/m.exec(s), q = first?.[1] || '"', semi = first && !/;\s*$/.test(first[0]) ? "" : ";";
  if (isCommonJs(m)) return `const ${name} = require(${q}${from}${q}).default${semi}${eol}${s}`;
  const all = [...m.matchAll(/^import\b[^"';]*(["'])[^"'\n]*\1[^\n]*(?:\n|$)/gm)], last = all.at(-1);
  const line = `import ${name} from ${q}${from}${q}${semi}${eol}`;
  if (!last) return line + s;
  const at = last.index + last[0].length;
  return s.slice(0, at) + (s[at - 1] === "\n" ? "" : eol) + line + s.slice(at);
}
const dropImport = (s) => s.replace(/^(?:import \w+ from (["'])@sanketp45\/prettyplease\/(?:vite|next)\1|const \w+ = require\((["'])@sanketp45\/prettyplease\/(?:vite|next)\2\)\.default);?\r?\n/m, "");

export function addToVite(s) {
  if (has(s)) return s;
  const m = mask(s);
  // The settings themselves: defineConfig({ … }), a function that gives them back, or a plain object.
  const start = /\bdefineConfig\s*(?:<[^>]*>)?\(\s*(?:(?:async\s*)?(?:\([^)]*\)|\w+)\s*=>\s*\(\s*)?\{/.exec(m) || /(?:^export\s+default|\bmodule\.exports\s*=)\s*\{/m.exec(m);
  if (!start) return null;
  const open = start.index + start[0].length - 1, end = closing(m, open);
  if (end < 0) return null;
  let depth = 0, plugins = -1;
  for (let i = open; i < end; i++) {
    if ("([{".includes(m[i])) depth++;
    else if (")]}".includes(m[i])) depth--;
    else if (depth === 1 && /^plugins\b/.test(m.slice(i, i + 8)) && !/[\w.$]/.test(m[i - 1])) { plugins = i; break; }
  }
  let out;
  if (plugins < 0) {
    const pad = /^\r?\n([ \t]*)/.exec(s.slice(open + 1));
    out = s.slice(0, open + 1) + (pad ? `${pad[0]}plugins: [prettyPlease()],` : ` plugins: [prettyPlease()]${m.slice(open + 1, end).trim() ? "," : " "}`) + s.slice(open + 1);
  } else {
    const list = /^plugins\s*:\s*\[/.exec(m.slice(plugins));
    if (!list) return null;
    const at = plugins + list[0].length, pad = /^\r?\n[ \t]*/.exec(s.slice(at)), empty = !m.slice(at, closing(m, at - 1)).trim();
    out = s.slice(0, at) + (empty ? "prettyPlease()" : pad ? `${pad[0]}prettyPlease(),` : "prettyPlease(), ") + s.slice(at);
  }
  return addImport(out, "prettyPlease", "@sanketp45/prettyplease/vite");
}
export function dropFromVite(s) {
  if (!has(s)) return s;
  const m = mask(s), at = m.search(/\bprettyPlease\(/);
  if (at < 0) return null;
  const end = closing(m, at + "prettyPlease".length) + 1, before = s.slice(0, at), after = s.slice(end);
  // Pretty Please added the whole list itself.
  const alone = /plugins: \[$/.test(before) && /^\],?/.exec(after);
  let out;
  if (alone && /\n[ \t]*plugins: \[$/.test(before) && /,$/.test(alone[0])) out = before.replace(/\r?\n[ \t]*plugins: \[$/, "") + after.slice(alone[0].length);
  else if (/\n[ \t]*$/.test(before) && after[0] === ",") out = before.replace(/\r?\n[ \t]*$/, "") + after.slice(1);
  else out = before + after.replace(/^,\s*/, "");
  return dropImport(out);
}

const NEXT_EXPORT = /^export\s+default\s+|\bmodule\.exports\s*=\s*/m;
export function addToNext(s) {
  if (has(s)) return s;
  const m = mask(s), found = NEXT_EXPORT.exec(m);
  if (!found || m.match(new RegExp(NEXT_EXPORT, "gm")).length > 1) return null;
  const from = found.index + found[0].length;
  let depth = 0, to = -1;
  for (let i = from; i < m.length; i++) {
    if ("([{".includes(m[i])) depth++;
    else if (")]}".includes(m[i])) depth--;
    else if (!depth && m[i] === ";") { to = i; break; }
  }
  if (to < 0) to = from + m.slice(from).trimEnd().length;
  // Anything after it, or a new statement inside it, means there is more going on than one value.
  if (m.slice(to).replace(/^;/, "").trim() || depth || !m.slice(from, to).trim()) return null;
  let level = 0;
  for (let i = from; i < to; i++) {
    if ("([{".includes(m[i])) level++;
    else if (")]}".includes(m[i])) level--;
    else if (!level && m[i] === "\n" && /^\s*(const|let|var|function|export|import|module|if|for)\b/.test(m.slice(i))) return null;
  }
  return addImport(`${s.slice(0, from)}withPrettyPlease(${s.slice(from, to)})${s.slice(to)}`, "withPrettyPlease", "@sanketp45/prettyplease/next");
}
export function dropFromNext(s) {
  if (!has(s)) return s;
  const m = mask(s), at = m.search(/(?<=(?:export\s+default|module\.exports\s*=)\s+)withPrettyPlease\(/);
  if (at < 0) return null;
  const open = at + "withPrettyPlease".length, end = closing(m, open);
  // With options of its own, only the first part is the settings.
  let depth = 0, first = end;
  for (let i = open + 1; i < end; i++) { if ("([{".includes(m[i])) depth++; else if (")]}".includes(m[i])) depth--; else if (!depth && m[i] === ",") { first = i; break; } }
  return dropImport(s.slice(0, at) + s.slice(open + 1, first) + s.slice(end + 1));
}
