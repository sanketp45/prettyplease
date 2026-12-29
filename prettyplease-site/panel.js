/*
 * Pretty Please: click anything on your running site, change it, and apply it to your code.
 * With the Vite plugin, Claude Code on this computer makes the change. On its own, it copies a prompt.
 * One file, no dependencies.
 */
(() => {
  if (window.__prettyplease) return window.__prettyplease.toggle();

  // ---------- small helpers ----------
  const h = (tag, props = {}, ...kids) => {
    const el = document.createElement(tag);
    for (const [k, v] of Object.entries(props)) {
      if (v == null || v === false) continue;
      if (k.startsWith("on")) el.addEventListener(k.slice(2), v);
      else if (k === "html") el.innerHTML = v; // only ever our own icons
      else if (k === "class") el.className = v;
      else el.setAttribute(k, v === true ? "" : v);
    }
    el.append(...kids.flat().filter((k) => k != null && k !== false));
    return el;
  };
  const icon = (d, s = 16) =>
    `<svg viewBox="0 0 16 16" width="${s}" height="${s}" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
  const I = {
    pointer: '<path d="M3 2.5l10 4-4.3 1.7L7 12.5z"/>',
    spacing: '<rect x="2" y="2" width="12" height="12" rx="2"/><rect x="5.5" y="5.5" width="5" height="5" rx=".5"/>',
    text: '<path d="M3.5 4.5v-1h9v1M8 3.5v9M6.5 12.5h3"/>',
    color: '<path d="M8 2.2S3.8 6.6 3.8 9.6a4.2 4.2 0 0 0 8.4 0C12.2 6.6 8 2.2 8 2.2z"/>',
    shape: '<path d="M2.5 13.5V7a4.5 4.5 0 0 1 4.5-4.5h6.5"/>',
    h: '<path d="M2.5 3v10M13.5 3v10"/><rect x="5.5" y="6" width="5" height="4" rx=".5"/>',
    v: '<path d="M3 2.5h10M3 13.5h10"/><rect x="6" y="5.5" width="4" height="5" rx=".5"/>',
    t: '<path d="M3 2.5h10"/><rect x="5" y="5.5" width="6" height="6" rx=".5"/>',
    b: '<path d="M3 13.5h10"/><rect x="5" y="4.5" width="6" height="6" rx=".5"/>',
    l: '<path d="M2.5 3v10"/><rect x="5.5" y="5" width="6" height="6" rx=".5"/>',
    r: '<path d="M13.5 3v10"/><rect x="4.5" y="5" width="6" height="6" rx=".5"/>',
    sides: '<rect x="2" y="2" width="12" height="12" rx="1.500"/><path d="M6.500 4.800h3M6.500 11.200h3M4.800 6.500v3M11.200 6.500v3"/>',
    gap: '<rect x="2" y="4" width="3.5" height="8" rx=".5"/><rect x="10.5" y="4" width="3.5" height="8" rx=".5"/><path d="M8 5v6"/>',
    size: '<path d="M2 12.5l3.5-9 3.5 9M3.2 9.5h4.600M10.5 12.5l2-5 2 5M11.2 11h2.6"/>',
    line: '<path d="M2.5 2.5h11M2.5 13.5h11M5.5 11L8 5l2.5 6M6.4 9h3.2"/>',
    letter: '<path d="M2.5 3v10M13.5 3v10M5.5 11L8 5l2.5 6M6.4 9h3.2"/>',
    radius: '<path d="M3 13V7.5A4.5 4.5 0 0 1 7.5 3H13"/>',
    stroke: '<path d="M2.5 4h11"/><path d="M2.5 8h11" stroke-width="2"/><path d="M2.5 12.5h11" stroke-width="3"/>',
    opacity: '<circle cx="8" cy="8" r="5.5"/><path d="M8 2.5v11M8 5h4.5M8 8h5.5M8 11h4.5"/>',
    left: '<path d="M2.5 4h11M2.5 8h7M2.5 12h9"/>',
    center: '<path d="M2.5 4h11M4.5 8h7M3.5 12h9"/>',
    right: '<path d="M2.5 4h11M6.5 8h7M4.5 12h9"/>',
    w: '<path d="M2.5 4v8M13.5 4v8M5 8h6M6.5 6L4.8 8l1.7 2M9.5 6l1.7 2-1.7 2"/>',
    ht: '<path d="M4 2.5h8M4 13.5h8M8 5v6M6 6.5L8 4.800l2 1.700M6 9.500l2 1.7 2-1.7"/>',
    down: '<path d="M8 3v10M4.5 9.500L8 13l3.5-3.5"/>',
    across: '<path d="M3 8h10M9.5 4.500L13 8l-3.5 3.5"/>',
    close: '<path d="M4 4l8 8M12 4l-8 8"/>',
    undo: '<path d="M5.5 3L2.5 6l3 3M2.5 6h7a3.5 3.5 0 0 1 0 7H6"/>',
    copy: '<rect x="5.500" y="5.500" width="8" height="8" rx="1.500"/><path d="M10.500 5.500V4A1.500 1.500 0 0 0 9 2.500H4A1.500 1.500 0 0 0 2.500 4v5A1.500 1.500 0 0 0 4 10.500h1.500"/>',
    up: '<path d="M8 13V3.5M4 7.5l4-4 4 4"/>',
    flowNone: '<rect x="2.500" y="2.500" width="4.500" height="4.500" rx="1"/><rect x="9" y="5" width="4.500" height="4.500" rx="1"/><rect x="4" y="9.500" width="4.500" height="4.500" rx="1"/>',
    flowV: '<rect x="2.500" y="2.500" width="4.500" height="4.500" rx="1"/><rect x="2.500" y="9" width="4.500" height="4.500" rx="1"/><path d="M11.500 2.500v11M9.500 11.500l2 2 2-2"/>',
    flowH: '<rect x="2.500" y="2.500" width="4.500" height="4.500" rx="1"/><rect x="9" y="2.500" width="4.500" height="4.500" rx="1"/><path d="M2.500 11.500h11M11.500 9.500l2 2-2 2"/>',
    flowGrid: '<rect x="2.500" y="2.500" width="4.500" height="4.500" rx="1"/><rect x="9" y="2.500" width="4.500" height="4.500" rx="1"/><rect x="2.500" y="9" width="4.500" height="4.500" rx="1"/><rect x="9" y="9" width="4.500" height="4.500" rx="1"/>',
    auto: '<rect x="2.500" y="2.500" width="4" height="11" rx="1"/><rect x="9" y="2.500" width="4.500" height="4.500" rx="1"/><path d="M9 11.500l1.500 1.500 3-3"/>',
    wrap: '<path d="M4 4h6.500a2.700 2.700 0 0 1 0 5.500H3M5.500 7L3 9.500 5.500 12"/>',
    fit: '<rect x="2.500" y="2.500" width="11" height="11" rx="1.500"/><path d="M5.500 8V5.500H8M10.500 8v2.500H8"/>',
    sliders: '<path d="M5 2.500v6M5 12.500v1M11 2.500v1M11 7.500v6"/><circle cx="5" cy="10.500" r="2"/><circle cx="11" cy="5.500" r="2"/>',
    gapV: '<path d="M3 2.500c0 1.500.500 2 2 2h6c1.500 0 2-.500 2-2M3 13.500c0-1.500.500-2 2-2h6c1.500 0 2 .500 2 2M7.500 8h1"/>',
    gapH: '<path d="M2.500 3c1.500 0 2 .500 2 2v6c0 1.500-.500 2-2 2M13.500 3c-1.500 0-2 .500-2 2v6c0 1.500.500 2 2 2M8 7.500v1"/>',
    padH: '<rect x="2.500" y="2.500" width="11" height="11" rx="1.500"/><path d="M6 5.500v5M10 5.500v5"/>',
    padV: '<rect x="2.500" y="2.500" width="11" height="11" rx="1.500"/><path d="M5.500 6h5M5.500 10h5"/>',
    cols: '<rect x="2.500" y="2.500" width="11" height="11" rx="1.500"/><path d="M6.200 2.500v11M9.800 2.500v11"/>',
    lib: '<circle cx="5" cy="5" r="1.500"/><circle cx="11" cy="5" r="1.500"/><circle cx="5" cy="11" r="1.500"/><circle cx="11" cy="11" r="1.500"/>',
    before: '<path d="M8 2v12M6 4H3v8h3M10 4h3v8h-3" /><path d="M10 6.500h3M10 9.500h3" stroke-width="1"/>',
    flag: '<path d="M8 2.500l6 10.700H2zM8 6.800v3M8 11.600v.1"/>',
    copies: '<path d="M2.500 2.500h7v7h-7zM12 6.500h1.500v7h-7V12"/>',
    pencil: '<path d="M3 13l.6-2.800L10.700 3.100a1.200 1.200 0 0 1 1.700 0l.5.5a1.200 1.200 0 0 1 0 1.700L5.800 12.400zM9.500 4.300l2.200 2.200"/>',
    chevron: '<path d="M4.500 6.500L8 10l3.500-3.500"/>',
    tick: '<path d="M3.500 8.500l3 3 6-7"/>',
    plus: '<path d="M8 3.5v9M3.5 8h9"/>',
    minus: '<path d="M3.5 8h9"/>',
    eye: '<path d="M1.8 8S4 3.8 8 3.800 14.200 8 14.200 8 12 12.200 8 12.200 1.800 8 1.800 8z"/><circle cx="8" cy="8" r="1.900"/>',
    eyeOff: '<path d="M2 6.500C3.200 8.300 5.200 9.700 8 9.700s4.800-1.400 6-3.200M4.300 8.900l-1.300 1.900M8 9.700v2.300M11.700 8.900l1.300 1.900"/>',
    dropper: '<path d="M8.500 4.500l3 3M9.500 5.500L4 11l-1 2.500L5.500 12.500 11 7M10 6l2-2.200a1.300 1.300 0 0 0-1.900-1.900L8 4"/>',
  };
  const round = (n, d = 2) => Math.round(n * 10 ** d) / 10 ** d;
  const px = (v) => parseFloat(v) || 0;

  // Any CSS colour, as { hex, a }.
  const ctx = Object.assign(document.createElement("canvas"), { width: 1, height: 1 }).getContext("2d", { willReadFrequently: true });
  const colorCache = new Map();
  const toColor = (css) => {
    if (colorCache.has(css)) return colorCache.get(css);
    ctx.fillStyle = "#000";
    ctx.fillStyle = css;
    // Read the opacity from the browser's own wording: a faint pixel is too rough to tell its colour from.
    let solid = ctx.fillStyle, a = 1, m;
    if ((m = solid.match(/^rgba\((\d+), (\d+), (\d+), ([\d.e-]+)\)$/))) { solid = `rgb(${m[1]}, ${m[2]}, ${m[3]})`; a = +m[4]; }
    else if ((m = solid.match(/^(.*?)\s*\/\s*([\d.e-]+)(%?)\s*\)$/))) { solid = `${m[1]})`; a = m[3] ? m[2] / 100 : +m[2]; }
    ctx.fillStyle = solid;
    ctx.fillRect(0, 0, 1, 1);
    const c = { hex: hexOf([...ctx.getImageData(0, 0, 1, 1).data].slice(0, 3)), a: round(a) };
    colorCache.set(css, c);
    return c;
  };
  const showColor = (css) => {
    const c = toColor(css);
    return c.a === 0 ? "none" : c.hex + (c.a < 1 ? ` at ${Math.round(c.a * 100)}%` : "");
  };

  // ---------- what the site already uses ----------
  // "brand-dark" is for code. Designers see "Brand dark".
  const plainName = (name) => { const t = name.replace(/[-_]+/g, " ").trim(); return t[0].toUpperCase() + t.slice(1); };
  // Colour tokens from the stylesheets, with their names, then the page's other colours.
  function siteColors() {
    const names = new Map(), tokens = [], sizes = new Map(), spaces = [], radii = [], families = new Map(), ruler = h("div");
    root.append(ruler);
    const top = getComputedStyle(document.documentElement);
    const walk = (rules) => {
      for (const rule of rules) {
        if (rule.style)
          for (const p of rule.style) {
            if (!p.startsWith("--") || /^--(tw|default)-/.test(p)) continue;
            const v = top.getPropertyValue(p).trim();
            // Named spaces and corner sizes.
            const kind = p === "--spacing" ? null : /^--(spacing|space|gap|padding|gutter)-|-(spacing|space|gap|padding)$/.test(p) && !/letter|word|line/.test(p) ? spaces : /^--(radius|radii|rounded|corner|border-radius)(-|$)|-radius$/.test(p) ? radii : null;
            if (kind && v && CSS.supports("width", v) && !v.includes("%")) {
              ruler.style.width = v;
              const n = round(px(getComputedStyle(ruler).width), 1), name = p.replace(/^--(spacing|space|gap|padding|gutter|border-radius|radius|radii|rounded|corner)?-?/, "") || "default";
              const twin = kind.find((t) => t.px === n);
              if (!twin) kind.push({ name: p, label: plainName(name), px: n, names: [p] });
              else if (!twin.names.includes(p)) twin.names.push(p);
            }
            // Named text sizes, for the prompt only.
            if (/^--font(-family)?-(?!size|weight|style|feature|variation)(?!.*--)/.test(p)) for (const f of [v, rule.style.getPropertyValue(p).trim()]) {
              if (f && !/^(var|ui-|-apple|system-ui|inherit|initial)/.test(f) && !families.has(familyName(f))) families.set(familyName(f), f);
            }
            if (/^--(text|font-size)-(?!.*--)/.test(p) && v && CSS.supports("font-size", v)) {
              ruler.style.fontSize = v;
              const n = round(px(getComputedStyle(ruler).fontSize), 1);
              if (!sizes.has(n)) sizes.set(n, p.slice(2));
            }
            if (!v || !CSS.supports("color", v) || /^(inherit|initial|unset|revert|revert-layer|currentcolor|transparent)$/i.test(v)) continue;
            const c = toColor(v);
            if (!c.a || names.has(keyOf(c))) continue;
            const name = p.replace(/^--(colou?r-|clr-)?/, "");
            names.set(keyOf(c), name);
            tokens.push({ name, label: plainName(name), ...c });
          }
        if (rule.cssRules) walk(rule.cssRules);
      }
    };
    for (const sheet of document.styleSheets) {
      try { walk(sheet.cssRules); } catch { /* another site's stylesheet */ }
    }
    // Tailwind on its own has no names, only a step size that everything is a multiple of.
    const step = top.getPropertyValue("--spacing").trim();
    let stepPx = 0;
    if (step && CSS.supports("width", step)) {
      ruler.style.width = step;
      const n = stepPx = px(getComputedStyle(ruler).width);
      if (n && !spaces.length) for (const k of [1, 2, 3, 4, 5, 6, 8, 10, 12, 16, 20, 24]) spaces.push({ name: `spacing step ${k}`, label: `Step ${k}`, px: round(n * k, 1), names: [`calc(var(--spacing) * ${k})`] });
    }
    for (const list of [spaces, radii]) list.sort((a, b) => a.px - b.px);
    ruler.remove();
    const used = new Map();
    for (const el of [...document.body.querySelectorAll("*")].slice(0, 2500)) {
      const s = getComputedStyle(el), inIcon = el.closest("svg") && el.tagName.toLowerCase() !== "svg";
      const all = inIcon ? [s.fill, s.stroke] : [hasOwnText(el) && s.color, s.backgroundColor, ...borderSides(el).map((x) => s[`border-${x}-color`])];
      for (const v of all) {
        if (!v || !CSS.supports("color", v)) continue;
        const c = toColor(v);
        if (c.a) used.set(keyOf(c), { ...c, n: (used.get(keyOf(c))?.n || 0) + 1 });
      }
    }
    // Tokens the page uses come first. A see-through token still counts as that token.
    const inUse = new Set([...used.values()].map((c) => c.hex));
    tokens.sort((a, b) => inUse.has(b.hex) - inUse.has(a.hex));
    const others = [...used.values()].filter((c) => !names.has(keyOf(c)) && !names.has(keyOf({ hex: c.hex, a: 1 }))).sort((a, b) => b.n - a.n).slice(0, 32).map(({ hex, a }) => ({ hex, a }));
    return { names, tokens, others, sizes, spaces, radii, families, step: stepPx };
  }
  const familyName = (stack) => stack.split(",")[0].replace(/["']/g, "").trim().replace(/^__|_[0-9a-f]{6}$/g, "").replace(/_/g, " ");
  function siteFonts() {
    const all = new Map();
    for (const el of [...document.body.querySelectorAll("*")].slice(0, 2500)) {
      if (!hasOwnText(el) || /^(SCRIPT|STYLE|NOSCRIPT)$/.test(el.tagName) || !el.getClientRects().length) continue;
      const f = getComputedStyle(el).fontFamily;
      if (f && !all.has(familyName(f))) all.set(familyName(f), f);
    }
    return all;
  }
  let site = null;

  // ---------- the page element ----------
  // Leaves out text meant only for screen readers.
  const visibleText = (el) => {
    const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    let out = "";
    while (out.length < 80 && walker.nextNode()) {
      const p = walker.currentNode.parentElement;
      if (!/^(SCRIPT|STYLE)$/.test(p.tagName) && p.getClientRects().length && !(p.offsetWidth <= 1)) out += walker.currentNode.textContent + " ";
    }
    return out;
  };
  const describe = (el) => {
    const tag = el.tagName.toLowerCase();
    // A link with a filled background is what a designer calls a button.
    const kind = (tag === "a" && hasOwnText(el) && toColor(getComputedStyle(el).backgroundColor).a > 0 && "Button") ||
      { a: "Link", button: "Button", img: "Image", p: "Paragraph", input: "Input", svg: "Icon", nav: "Navigation", section: "Section", li: "List item", ul: "List", header: "Header", footer: "Footer", span: "Text" }[tag] ||
      (/^h[1-6]$/.test(tag) ? "Heading" : "Box");
    const text = (visibleText(el) || el.alt || el.getAttribute("aria-label") || "").replace(/\s+/g, " ").trim();
    return { tag, kind, text: text.length > 60 ? text.slice(0, 57) + "…" : text };
  };
  const hasOwnText = (el) => [...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim());
  // The nearest React component, when this is a React dev build.
  const owner = (el) => {
    const key = Object.keys(el).find((k) => k.startsWith("__reactFiber$"));
    for (let f = key && el[key]; f; f = f._debugOwner || f.owner || f.return) {
      const name = typeof f.type === "function" && (f.type.displayName || f.type.name) || (!f.type && typeof f.name === "string" && f.name); // server components only have a name
      if (name && name.length > 2) return { fiber: f, type: f.type || name, name };
    }
    return null;
  };
  // Where the letters of an element's own text are, on screen.
  const textRects = (el) => [...el.childNodes].filter((n) => n.nodeType === 3 && n.textContent.trim()).flatMap((n) => { const range = document.createRange(); range.selectNodeContents(n); return [...range.getClientRects()]; });
  const component = (el) => owner(el)?.name || null;
  // How many copies of that component are on the page.
  const timesUsed = (el) => {
    const mine = owner(el), seen = new Set();
    if (mine) for (const n of document.body.querySelectorAll("*")) {
      const o = owner(n);
      if (o?.type === mine.type && !seen.has(o.fiber.alternate)) seen.add(o.fiber);
    }
    return seen.size;
  };

  // ---------- edits ----------
  const SIDES = ["top", "right", "bottom", "left"];
  const LABEL = {
    "font-family": "Font", "font-weight": "Font weight", "font-size": "Font size", "line-height": "Line height",
    "letter-spacing": "Letter spacing", "text-align": "Text alignment", color: "Text colour", "background-color": "Background", fill: "Icon fill", stroke: "Icon line",
    "border-color": "Border colour", "border-width": "Border width", "border-top-width": "Border width (top)", "border-right-width": "Border width (right)", "border-bottom-width": "Border width (bottom)", "border-left-width": "Border width (left)", "border-radius": "Corner radius", "box-shadow": "Shadow", opacity: "Opacity", gap: "Gap", overflow: "Clip content", "column-gap": "Gap between columns", "row-gap": "Gap between rows",
  };
  const SIZE = { Fill: "fill container", Hug: "hug contents", Fixed: "fixed" };
  Object.assign(LABEL, { gap: "Space between all items (gap)" });
  const edits = new Map(); // el -> { before, now, inline, info }
  let history = [];
  const notes = new Map(); // el -> what was typed about it
  let selected = null;
  let mode = "box"; // "text" when the letters are selected, "box" when it's what they sit in
  let gesture = 0; // the drag in progress: everything it does is one undo
  let gestures = 0;

  const READ = {
    "border-color": "border-top-color", "border-width": "border-top-width", "border-radius": "border-top-left-radius", gap: "column-gap",
  };
  const read = (el, prop) => {
    if (prop.startsWith("--hidden-by-pp") || prop === "--pp-style" || prop === "--pp-gap") return "";
    const s = getComputedStyle(el);
    // A border may be on one side only.
    if (prop === "border-color") return s[`border-${borderSides(el)[0] || "top"}-color`];
    if (prop === "--pp-w" || prop === "--pp-h") return sizeMode(el)[prop.at(-1)];
    if (prop === "gap" && /flex/.test(s.display) && s.flexDirection.startsWith("column")) return s.rowGap === "normal" ? "0px" : s.rowGap;
    const v = s.getPropertyValue(READ[prop] || prop);
    // A pill's radius is written as a huge number; what you see is half its shorter side.
    if (prop === "border-radius" && !v.includes("%")) return `${round(Math.min(px(v), el.offsetWidth / 2 || Infinity, el.offsetHeight / 2 || Infinity))}px`;
    if (prop === "line-height" && v === "normal") return `${Math.round(px(s.fontSize) * 1.2)}px`;
    if ((prop === "letter-spacing" || prop === "gap") && v === "normal") return "0px";
    return v;
  };
  // ---------- colours ----------
  const COLOUR = /color|^fill$|^stroke$/;
  // Where a hidden colour is kept, so the eye can bring it back and undo can follow it.
  const HIDE = { "background-color": "--hidden-by-pp-fill", color: "--hidden-by-pp-text", "border-color": "--hidden-by-pp-stroke", fill: "--hidden-by-pp-shape", stroke: "--hidden-by-pp-line" };
  const clamp = (n, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, n));
  const rgbOf = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  const hexOf = (rgb) => "#" + rgb.map((n) => clamp(Math.round(n), 0, 255).toString(16).padStart(2, "0")).join("");
  const cssOf = ({ hex, a }) => (a >= 1 ? hex : `rgba(${rgbOf(hex).join(", ")}, ${a})`);
  const keyOf = ({ hex, a }) => `${hex}@${a}`;
  const tokenFor = (c) => site?.names.get(keyOf(c)) || site?.names.get(keyOf({ hex: c.hex, a: 1 }));
  // Anything over 999 means "fully round", however it is written.
  const sizeToken = (kind, n) => site?.[kind].find((t) => t.px === round(n, 1) || (kind === "radii" && t.px > 999 && n > 999));
  const called = (name) => (name.startsWith("--") ? name : `spacing step ${name.match(/[\d.]+(?=\)$)/)?.[0] ?? name}`);
  // "radius-lg" beside a corner radius only needs to say "lg".
  const shortName = (name) => (name.startsWith("--") ? name.slice(2).replace(/^(spacing|space|gap|padding|gutter|border-radius|radius|radii|rounded|corner)-(?=.)/, "") : `step ${called(name).split(" ").at(-1)}`);
  // A number you type or drag to follows the token of that size, unless you say otherwise.
  // el -> property -> { n, name }: the token you picked for that number, or null to keep the number.
  let choices = new WeakMap();
  const choiceOf = (el, p, n) => { const c = choices.get(el)?.get(p); return c && Math.abs(c.n - n) < 0.1 ? c : null; };
  const choiceFor = (el, ps, n, name) => { if (!choices.has(el)) choices.set(el, new Map()); for (const p of ps) choices.get(el).set(p, { n, name }); };
  const cssName = (name) => (name.startsWith("--") ? `var(${name})` : name);
  // What a change means: the token it follows, or else the plain value.
  function meant(el, p) {
    const v = edits.get(el)?.now[p], kind = p === "border-radius" ? "radii" : /^padding-|gap$|^--pp-space$/.test(p) ? "spaces" : null;
    const t = kind && /^[\d.]+px$/.test(v || "") && px(v) && sizeToken(kind, px(v));
    if (!t) return v;
    const c = choiceOf(el, p, px(v));
    if (c) return c.name ? cssName(c.name) : v;
    return t.names.length === 1 ? cssName(t.names[0]) : v;
  }
  const named = (kind, v) => { const t = /^-?[\d.]+px$/.test(v) && sizeToken(kind, px(v)); return t ? `${t.name} (${v})` : v; };
  const labelFor = (c) => { const n = tokenFor(c); return n && plainName(n); };
  const rgbToHsv = ([r, g, b]) => {
    const max = Math.max(r, g, b), d = max - Math.min(r, g, b);
    const h6 = !d ? 0 : max === r ? ((g - b) / d + 6) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
    return { h: h6 * 60, s: max ? d / max : 0, v: max / 255 };
  };
  const hsvToRgb = ({ h: hue, s, v }) => [5, 3, 1].map((n) => { const k = (n + hue / 60) % 6; return 255 * (v - v * s * Math.max(0, Math.min(k, 4 - k, 1))); });
  const hsvToHsl = ({ h: hue, s, v }) => { const l = v - (v * s) / 2, m = Math.min(l, 1 - l); return [hue, m ? ((v - l) / m) * 100 : 0, l * 100]; };
  const hslToHsv = ([hue, s, l]) => { s /= 100; l /= 100; const v = l + s * Math.min(l, 1 - l); return { h: hue, s: v ? 2 * (1 - l / v) : 0, v }; };
  // F00, #FF0000, FF0000 or the name of a token. Anything else is null.
  const parseColour = (text) => {
    const t = text.trim(), token = site.tokens.find((k) => [k.name, k.label].some((n) => n.toLowerCase() === t.toLowerCase()));
    if (token) return { hex: token.hex, a: token.a, token: true };
    const m = t.match(/^#?([0-9a-f]{3}|[0-9a-f]{6})$/i);
    return m ? { hex: "#" + (m[1].length === 3 ? [...m[1]].map((x) => x + x).join("") : m[1]).toLowerCase() } : null;
  };

  // A "use" is one colour property on one element.
  const hiddenCss = (u) => edits.get(u.el)?.now[HIDE[u.prop]];
  const colourOf = (u) => toColor(hiddenCss(u) || read(u.el, u.prop));
  const borderSides = (el) => {
    const s = getComputedStyle(el);
    return SIDES.filter((x) => px(s[`border-${x}-width`]) && !/none|hidden/.test(s[`border-${x}-style`]));
  };
  const present = (u) => {
    if (u.prop === "border-color") return borderSides(u.el).length > 0;
    const now = edits.get(u.el)?.now[u.prop];
    return u.prop === "color" || !!hiddenCss(u) || colourOf(u).a > 0 || (!!now && now !== "transparent");
  };
  const paintsText = (el) => hasOwnText(el) || /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName);

  // Which parts of an icon follow its text colour, and which have a colour of their own.
  function iconUses(svg, add) {
    const shapes = [...svg.querySelectorAll("path,circle,rect,line,polyline,polygon,ellipse,text,use")];
    const look = () => shapes.map((n) => { const s = getComputedStyle(n); return [s.fill, s.stroke]; });
    const was = svg.getAttribute("style"), colour = [svg.style.getPropertyValue("color"), svg.style.getPropertyPriority("color")];
    const before = look();
    svg.style.setProperty("transition", "none", "important");
    svg.style.setProperty("color", "rgb(1, 2, 3)", "important");
    const after = look();
    // Put the colour back while transitions are still off, so nothing flickers.
    svg.style.removeProperty("color");
    if (colour[0]) svg.style.setProperty("color", ...colour);
    void getComputedStyle(svg).color;
    was === null ? svg.removeAttribute("style") : svg.setAttribute("style", was);
    let follows = false;
    shapes.forEach((el, i) => ["fill", "stroke"].forEach((prop, j) => {
      if (before[i][j] !== after[i][j]) follows = true;
      else if (hiddenCss({ el, prop }) || /^(#|rgb|hsl|lab|lch|ok|color)/.test(before[i][j])) add(el, prop);
    }));
    if (follows) add(svg, "color");
  }
  // Every colour inside an element, each with all the places that use it.
  function coloursIn(top) {
    const groups = new Map(), gradients = new Set();
    const add = (el, prop) => {
      const u = { el, prop }, c = colourOf(u);
      if (!present(u) || (!c.a && !hiddenCss(u) && !edits.get(el)?.now[prop])) return;
      const k = keyOf(c) + (hiddenCss(u) ? "hidden" : "");
      groups.has(k) ? groups.get(k).push(u) : groups.set(k, [u]);
    };
    for (const el of [top, ...top.querySelectorAll("*")].slice(0, 2500)) {
      if (!el.getClientRects().length) continue;
      const svg = el.closest("svg");
      if (svg && svg !== el) continue;
      if (svg) iconUses(svg, add);
      else if (paintsText(el)) add(el, "color");
      add(el, "background-color");
      add(el, "border-color");
      const img = getComputedStyle(el).backgroundImage;
      if (/gradient\(/.test(img)) gradients.add(img);
    }
    return { groups: [...groups.values()], gradients: [...gradients] };
  }

  const once = () => `once-${++gestures}`;
  function setColour(paint, css, key = once()) {
    const to = keyOf(toColor(css));
    if (paint.uses.every((u) => !hiddenCss(u) && keyOf(colourOf(u)) === to)) return;
    transact(key, selected, (set) => {
      // Note every starting colour first: changing a parent can change what its children inherit.
      for (const u of paint.uses) remember(u.el, u.prop);
      for (const u of paint.uses) {
        set(u.el, u.prop, css);
        if (hiddenCss(u)) set(u.el, HIDE[u.prop], undefined);
        tag(paint, u, css);
      }
    });
  }
  // Remembers that a change was made to a whole selection, so the prompt can say it once.
  const tag = (paint, u, css) => {
    const via = (edits.get(u.el).via ||= {});
    if (paint.group) via[`${u.prop}|${css}`] = selected;
    else delete via[`${u.prop}|${css}`];
  };
  function toggleHidden(paint) {
    const hidden = !!hiddenCss(paint.uses[0]);
    transact(once(), selected, (set) => {
      const colours = paint.uses.map((u) => { remember(u.el, u.prop); return colourOf(u); });
      paint.uses.forEach((u, i) => {
        const css = cssOf(hidden ? colours[i] : { hex: colours[i].hex, a: 0 });
        set(u.el, HIDE[u.prop], hidden ? undefined : cssOf(colours[i]));
        set(u.el, u.prop, css);
        tag(paint, u, css);
      });
    });
    render();
  }
  function addFill() {
    const was = edits.get(selected)?.before["background-color"];
    transact(once(), selected, (set) => set(selected, "background-color", was && toColor(was).a ? cssOf(toColor(was)) : "#d9d9d9"));
    render();
  }
  function removeFill() {
    transact(once(), selected, (set) => { set(selected, "background-color", "transparent"); set(selected, HIDE["background-color"], undefined); });
    render();
  }
  const WIDTH = /^border-(\w+-)?width$/;
  const strokeProps = (el) => { const on = borderSides(el); return on.length && on.length < 4 ? on.map((s) => `border-${s}-width`) : ["border-width"]; };
  function addStroke() {
    const el = selected, e = edits.get(el);
    const removed = Object.keys(e?.now || {}).filter((p) => WIDTH.test(p) && px(e.before[p]) && !px(e.now[p]));
    transact(once(), el, (set) => {
      if (removed.length) for (const p of removed) set(el, p, undefined);
      else {
        const colour = toColor(read(el, "color")).hex;
        set(el, "border-style", "solid");
        set(el, "border-width", "1px");
        set(el, "border-color", colour);
      }
    });
    render();
  }
  function removeStroke() {
    const u = { el: selected, prop: "border-color" }, was = hiddenCss(u);
    transact(once(), selected, (set) => {
      for (const p of strokeProps(selected)) set(selected, p, "0px");
      if (was) { set(selected, u.prop, was); set(selected, HIDE[u.prop], undefined); }
    });
    render();
  }

  // ---------- contrast ----------
  const light = (rgb) => { const [r, g, b] = rgb.map((n) => ((n /= 255) <= 0.04045 ? n / 12.92 : ((n + 0.055) / 1.055) ** 2.4)); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
  const mix = (c, base) => rgbOf(c.hex).map((n, i) => n * c.a + base[i] * (1 - c.a));
  // The colour, or a gradient's colours, that text sits on. Null when it can't be known, as over a photo.
  function behind(el) {
    const layers = [];
    let bases = null;
    for (let n = el; n && !bases; n = n.parentElement) {
      const s = getComputedStyle(n);
      if (s.backgroundImage !== "none") {
        const stops = (s.backgroundImage.match(/(?:rgba?|hsla?|oklab|oklch|lab|lch|color)\([^()]*\)|#[0-9a-f]{3,8}/gi) || []).map(toColor);
        if (/url\(/.test(s.backgroundImage) || !stops.length || stops.some((c) => c.a < 1)) return null;
        bases = stops.map((c) => rgbOf(c.hex));
        break;
      }
      const c = toColor(s.backgroundColor);
      if (c.a === 1) bases = [rgbOf(c.hex)];
      else if (c.a) layers.push(c);
    }
    return (bases || [[255, 255, 255]]).map((base) => layers.reduceRight((under, c) => mix(c, under), base));
  }
  // The hardest-to-read of the places this text colour is used.
  function contrastOf(uses) {
    let worst = null;
    for (const { el } of uses) {
      const bases = behind(el);
      if (!bases) return { unknown: true };
      const s = getComputedStyle(el), size = px(s.fontSize), need = size >= 24 || (size >= 18.66 && s.fontWeight >= 700) ? 3 : 4.5;
      for (const base of bases) {
        const a = light(mix(toColor(s.color), base)), b = light(base);
        const ratio = (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
        if (!worst || ratio / need < worst.ratio / worst.need) worst = { ratio, need, several: bases.length > 1 };
      }
    }
    return worst;
  }

  // ---------- text styles ----------
  const TYPE = ["font-family", "font-size", "font-weight", "line-height", "letter-spacing"];
  const WEIGHT = { 100: "thin", 200: "extra light", 300: "light", 400: "regular", 500: "medium", 600: "semibold", 700: "bold", 800: "extra bold", 900: "black" };
  const weightName = (w) => WEIGHT[Math.round(w / 100) * 100] || String(w);
  const sizeLabel = (get) => `${round(px(get("font-size")), 1)}/${round(px(get("line-height")), 1)}`;
  const typeKey = (get) => [familyName(get("font-family")), round(px(get("font-size")), 1), get("font-weight")].join("|");
  const styleOf = (el) => site.styles.find((s) => s.key === typeKey((p) => read(el, p)));
  // The text styles in use, named the way a designer would: Heading 1, Body, Button.
  function siteStyles() {
    const groups = new Map(), most = (m) => [...m].sort((a, b) => b[1] - a[1])[0][0], count = (m, k, n = 1) => m.set(k, (m.get(k) || 0) + n);
    for (const el of [...document.body.querySelectorAll("*")].slice(0, 2500)) {
      if (!hasOwnText(el) || /^(SCRIPT|STYLE)$/.test(el.tagName) || el.closest("svg") || !el.getClientRects().length || el.offsetWidth <= 1) continue;
      const props = Object.fromEntries(TYPE.map((p) => [p, read(el, p)])), key = typeKey((p) => props[p]);
      if (!groups.has(key)) groups.set(key, { key, roles: new Map(), shapes: new Map(), all: [], chars: 0 });
      const g = groups.get(key), head = el.closest("h1,h2,h3,h4,h5,h6");
      const role = head ? `Heading ${head.tagName[1]}` : el.closest("a,button") ? (plain(el) || toColor(getComputedStyle(el).backgroundColor).a === 0 ? "Link" : "Button") : "Text";
      count(g.roles, role);
      count(g.shapes, JSON.stringify(props));
      g.all.push({ el, role, props: JSON.stringify(props) });
      g.chars += el.textContent.length;
    }
    const list = [...groups.values()].map((g) => {
      const role = most(g.roles), shape = most(g.shapes);
      const from = (g.all.find((x) => x.role === role && x.props === shape) || g.all.find((x) => x.props === shape)).el;
      return { key: g.key, role, chars: g.chars, props: JSON.parse(shape), from: { tag: from.tagName.toLowerCase(), cls: from.getAttribute("class") || "", text: describe(from).text } };
    });
    const texts = list.filter((s) => s.role === "Text").sort((a, b) => b.chars - a.chars), body = px(texts[0]?.props["font-size"]) || 16;
    const names = new Set();
    // The most used style of a kind gets the plain name; others say how they differ.
    for (const s of list.sort((a, b) => b.chars - a.chars)) {
      const size = px(s.props["font-size"]);
      const base = s.role !== "Text" ? s.role : size >= body * 1.75 ? "Display" : size > body ? "Large text" : size < body ? "Small text" : "Body";
      s.name = [base, `${base} ${weightName(s.props["font-weight"])}`, `${base} ${round(size, 1)}`, `${base} ${round(size, 1)} ${weightName(s.props["font-weight"])}`, `${base} ${s.key}`].find((n) => !names.has(n));
      names.add(s.name);
    }
    list.sort((a, b) => px(b.props["font-size"]) - px(a.props["font-size"]) || b.props["font-weight"] - a.props["font-weight"]);
    list.forEach((s, i) => { s.id = `style-${i}`; });
    return list;
  }

  // ---------- layout, the way Figma talks about it ----------
  // Fill, Hug or Fixed: worked out by letting the element hug for a moment and measuring.
  const modes = new WeakMap();
  function sizeMode(el) {
    if (modes.has(el)) return modes.get(el);
    const parent = el.parentElement, ps = getComputedStyle(parent), was = el.getAttribute("style");
    const w = el.offsetWidth, ht = el.offsetHeight;
    const room = { w: parent.clientWidth - px(ps.paddingLeft) - px(ps.paddingRight), h: parent.clientHeight - px(ps.paddingTop) - px(ps.paddingBottom) };
    const hug = (p) => {
      el.style.setProperty("transition", "none", "important");
      el.style.setProperty(p, "fit-content", "important");
      const n = p === "width" ? el.offsetWidth : el.offsetHeight;
      was === null ? el.removeAttribute("style") : el.setAttribute("style", was);
      return n;
    };
    const near = (a, b) => Math.abs(a - b) < 2;
    // In a grid, filling means filling a column.
    const inColumn = /grid/.test(ps.display) && ps.gridTemplateColumns.split(" ").some((t) => near(w, px(t)));
    const m = {
      w: near(w, room.w) || inColumn ? "Fill" : near(w, hug("width")) ? "Hug" : "Fixed",
      h: near(ht, hug("height")) ? "Hug" : near(ht, room.h) ? "Fill" : "Fixed",
    };
    modes.set(el, m);
    return m;
  }
  const inFlow = (el) => {
    if (/^(SCRIPT|STYLE|TEMPLATE)$/.test(el.tagName)) return false;
    const s = getComputedStyle(el);
    return s.display !== "none" && !/absolute|fixed/.test(s.position) && el.offsetWidth !== 0 && el.getBoundingClientRect().height > 0;
  };
  const items = (box) => (box && !hasOwnText(box) && !box.closest("svg") ? [...box.children].filter(inFlow) : []);
  // Neighbours in a container, in the order you see them, with the direction they sit in.
  function pairsIn(box) {
    const kids = items(box);
    if (kids.length < 2) return [];
    const at = kids.map((el) => ({ el, r: el.getBoundingClientRect() })).sort((a, b) => (Math.abs(a.r.top - b.r.top) > 4 && (a.r.bottom <= b.r.top + 1 || b.r.bottom <= a.r.top + 1) ? a.r.top - b.r.top : a.r.left - b.r.left));
    return at.slice(1).map((b, i) => ({ box, a: at[i].el, b: b.el, axis: b.r.top >= at[i].r.bottom - 1 ? "v" : "h" }));
  }
  // Grids and wrapped rows share one gap, so their items can't be spaced one by one.
  const sharedGap = (box) => {
    const s = getComputedStyle(box);
    return /grid/.test(s.display) || (/flex/.test(s.display) && s.flexWrap !== "nowrap" && new Set(pairsIn(box).map((p) => p.axis)).size > 1);
  };
  const isAuto = (p) => {
    const s = getComputedStyle(p.box);
    return /flex/.test(s.display) && /space/.test(s.justifyContent) && (p.axis === "v") === s.flexDirection.startsWith("column");
  };
  const spaceOf = (p) => {
    const a = p.a.getBoundingClientRect(), b = p.b.getBoundingClientRect();
    return p.axis === "v" ? b.top - a.bottom : b.left - a.right;
  };
  // A wrapper with no look of its own, which nobody can see is there.
  const plain = (el) => {
    const s = getComputedStyle(el);
    return toColor(s.backgroundColor).a === 0 && s.backgroundImage === "none" && !SIDES.some((x) => px(s[`padding-${x}`]) || px(s[`border-${x}-width`])) && !/^(a|button)$/i.test(el.tagName);
  };
  // Every space you can see in a stack, looking through plain wrappers, top to bottom.
  function deepPairs(box, depth = 3) {
    const own = pairsIn(box);
    if (own.some((p) => p.axis === "h")) return own;
    const kids = own.length ? [own[0].a, ...own.map((p) => p.b)] : items(box);
    return kids.flatMap((k, i) => [...(i ? [own[i - 1]] : []), ...(depth && plain(k) && !sharedGap(k) && !pairsIn(k).some((p) => p.axis === "h") ? deepPairs(k, depth - 1) : [])]);
  }
  // The item you actually see at a wrapper's top or bottom edge.
  const edge = (el, last) => {
    for (let i = 0; i < 4 && plain(el) && items(el).length && !pairsIn(el).some((p) => p.axis === "h"); i++) el = items(el).at(last ? -1 : 0);
    return el;
  };
  // What the spacing controls are about: the gaps inside a container, or around a single item.
  function pairsFor(el) {
    const inside = sharedGap(el) ? [] : deepPairs(el);
    if (inside.length || pairsIn(el).length) return { inside: true, list: inside.slice(0, 8) };
    let unit = el;
    for (let i = 0; i < 4 && unit.parentElement && unit.parentElement !== document.body && items(unit.parentElement).length === 1; i++) unit = unit.parentElement;
    const box = unit.parentElement;
    return { inside: false, list: box && !sharedGap(box) ? pairsIn(box).filter((p) => p.a === unit || p.b === unit) : [] };
  }
  const nameOf = (el) => {
    const d = describe(el);
    return `${d.kind}${d.text ? ` "${d.text.length > 32 ? d.text.slice(0, 30) + "…" : d.text}"` : ""}`;
  };
  function setSpace(p, n) {
    n = Math.max(0, round(n));
    const before = round(spaceOf(p), 0);
    transact("space", p.b, (set) => {
      if (isAuto(p)) { set(p.box, "justify-content", "flex-start"); set(p.box, "gap", `${n}px`); return; }
      const [start, end] = p.axis === "v" ? ["margin-top", "margin-bottom"] : ["margin-left", "margin-right"];
      const from = read(p.b, start);
      for (let i = 0; i < 3; i++) {
        const off = n - spaceOf(p);
        if (Math.abs(off) < 0.3) break;
        // Side by side, two margins overlap in normal flow. Leave only the second one.
        if (i === 1) set(p.a, end, "0px", true);
        set(p.b, start, `${round(px(read(p.b, start)) + n - spaceOf(p))}px`, true);
      }
      const e = edits.get(p.b);
      if (e && !e.space) e.space = { before, side: p.axis === "v" ? "above it, below the" : "before it, after the", other: nameOf(edge(p.a, true)), from: px(from) ? `${start}: ${from}` : /flex|grid/.test(getComputedStyle(p.box).display) ? "the container's gap" : "margins" };
      set(p.b, "--pp-space", `${n}px`);
    });
  }
  function setSize(el, dim, mode, n) {
    const parent = getComputedStyle(el.parentElement);
    const flex = /flex/.test(parent.display), main = flex && parent.flexDirection.startsWith("column") === (dim === "h");
    const size = dim === "w" ? "width" : "height";
    transact(`size-${dim}`, el, (set) => {
      sizeMode(el);
      if (mode !== "Hug" && getComputedStyle(el).getPropertyValue(`max-${size}`) !== "none") set(el, `max-${size}`, "none", true);
      if (main) set(el, "flex", mode === "Fill" ? "1 1 0%" : "0 0 auto", true);
      if (mode === "Fill") {
        if (flex && !main) set(el, "align-self", "stretch", true);
        set(el, size, flex ? "auto" : "100%", true);
      } else set(el, size, mode === "Hug" ? "fit-content" : `${n}px`, true);
      set(el, `--pp-${dim}`, mode === "Fixed" ? `Fixed ${n}px` : mode);
    });
  }
  // OLD DESIGN, switched off: the first way of changing direction, which could move things
  //   // Turns a plain container into a row or column, keeping how it looks now.
  //   function arrange(el, props) {
  //     transact("arrange" + Object.keys(props), el, (set) => {
  //       const s = getComputedStyle(el);
  //       if (!/flex/.test(s.display)) {
  //         set(el, "display", "flex");
  //         set(el, "flex-direction", "column");
  //         set(el, "align-items", "flex-start");
  //       }
  //       for (const [p, v] of Object.entries(props)) set(el, p, v);
  //       set(el, "flex-direction", props["flex-direction"] || getComputedStyle(el).flexDirection);
  //     });
  //   }

  // ---------- auto layout: flow, gap, wrap ----------
  const flowOf = (el) => { const s = getComputedStyle(el); return /grid/.test(s.display) ? "grid" : /flex/.test(s.display) ? (s.flexDirection.startsWith("column") ? "column" : "row") : "none"; };
  const FLOW = ["display", "flex-direction", "align-items", "justify-content", "flex-wrap", "grid-template-columns"];
  const columnsOf = (el) => { const t = getComputedStyle(el).gridTemplateColumns; return t === "none" ? 1 : t.split(" ").length; };
  const gapsOf = (el) => pairsIn(el).map((p) => round(spaceOf(p), 0));
  // One number for a list of spaces: the most common, and the first of those.
  const usual = (list) => [...list].sort((a, b) => list.filter((n) => n === b).length - list.filter((n) => n === a).length || list.indexOf(a) - list.indexOf(b))[0] ?? 0;

  // Moves one item until the space before it is n, whatever its margins and the gap add up to.
  function fitSpace(p, n, set) {
    const [start, end] = p.axis === "v" ? ["margin-top", "margin-bottom"] : ["margin-left", "margin-right"];
    for (let i = 0; i < 3; i++) {
      if (Math.abs(n - spaceOf(p)) < 0.3) break;
      // Side by side, two margins overlap in normal flow. Leave only the second one.
      if (i === 1) set(p.a, end, "0px", true);
      set(p.b, start, `${round(px(read(p.b, start)) + n - spaceOf(p))}px`, true);
    }
  }
  // Says in the prompt that the spaces are now one gap.
  const noteGap = (el, n, was, set) => {
    const e = remember(el, "--pp-gap");
    e.gapWas ??= [...new Set(was)].map((x) => `${x}px`).join(", ") || "none";
    set(el, "--pp-gap", `${n}px`);
  };
  function setGap(el, n) {
    transact("gap", el, (set) => {
      const was = gapsOf(el);
      if (/space/.test(getComputedStyle(el).justifyContent)) set(el, "justify-content", "flex-start");
      if (flowOf(el) !== "none") set(el, "gap", `${n}px`);
      const off = pairsIn(el).filter((p) => Math.abs(spaceOf(p) - n) > 0.5);
      if (!off.length && !edits.get(el)?.now["--pp-gap"]) return;
      for (const p of pairsIn(el)) fitSpace(p, n, set);
      remember(el, "gap").quiet.add("gap");
      noteGap(el, n, was, set);
    });
  }
  // Changes how the items flow. A plain box first becomes a column that looks the same.
  function arrange(el, props) {
    transact("arrange" + Object.keys(props), el, (set) => {
      if (flowOf(el) === "none") {
        const kids = items(el), widths = kids.map((k) => k.getBoundingClientRect().width), spaces = pairsIn(el).map((p) => spaceOf(p));
        set(el, "display", "flex");
        set(el, "flex-direction", "column");
        set(el, "align-items", "stretch");
        kids.forEach((k, i) => {
          if (Math.abs(k.getBoundingClientRect().width - widths[i]) < 0.5) return;
          // A centred block shrinks and a small label stretches: keep both as they were.
          if (k.getBoundingClientRect().width < widths[i]) set(k, "width", "100%", true);
          else set(k, "align-self", "flex-start", true);
        });
        pairsIn(el).forEach((p, i) => i < spaces.length && fitSpace(p, spaces[i], set));
      }
      for (const [p, v] of Object.entries(props)) set(el, p, v);
    });
  }
  function setFlow(el, to) {
    const from = flowOf(el);
    if (from === to) return;
    transact(once(), el, (set) => {
      const e = remember(el, "display");
      e.flowWas ??= from;
      const kids = items(el), css = getComputedStyle(el);
      // In a grid or a spread-out row, what you see between items isn't the gap that was set.
      const was = from === "grid" || /space/.test(css.justifyContent) ? [px(css.columnGap)] : gapsOf(el), n = usual(was);
      // Back to how it was built: take our changes out.
      if (to === e.flowWas) {
        for (const p of [...FLOW, "gap", "--pp-gap"]) if (p in e.now) set(el, p, undefined);
        for (const k of kids) for (const p of edits.get(k)?.flowed || []) set(k, p, undefined);
        return;
      }
      if (to === "none") {
        set(el, "display", "block");
        for (const p of pairsIn(el)) if (p.axis === "v") fitSpace(p, n, set);
        return;
      }
      // Margins between items belong to the old direction. One gap takes their place.
      for (const k of kids) for (const s of SIDES) {
        const p = `margin-${s}`;
        if (!px(read(k, p))) continue;
        set(k, p, "0px", true);
        (edits.get(k).flowed ||= new Set()).add(p);
      }
      set(el, "display", to === "grid" ? "grid" : "flex");
      if (to === "grid") set(el, "grid-template-columns", `repeat(${Math.min(kids.length, 3)}, minmax(0, 1fr))`);
      else {
        set(el, "flex-direction", to);
        // Icons and pictures would be squashed to make room for text.
        for (const k of kids) if (/^(svg|img)$/i.test(k.tagName)) { set(k, "flex-shrink", "0", true); (edits.get(k).flowed ||= new Set()).add("flex-shrink"); }
      }
      if (/space/.test(getComputedStyle(el).justifyContent)) set(el, "justify-content", "flex-start");
      set(el, "gap", `${n}px`);
      remember(el, "gap").quiet.add("gap");
      noteGap(el, n, was, set);
    });
    render();
  }

  const same = (prop, a, b) => (COLOUR.test(prop) ? showColor(a) === showColor(b) : a === b);

  // Notes how a property was before it is first changed.
  function remember(el, prop) {
    let e = edits.get(el);
    if (!e) edits.set(el, (e = { before: {}, now: {}, inline: {}, quiet: new Set(), info: { ...describe(el), cls: el.getAttribute("class") || "", id: el.id, component: component(el) } }));
    if (!(prop in e.before)) {
      e.before[prop] = read(el, prop);
      if (prop === "border-radius" && px(e.before[prop]) >= Math.min(el.offsetWidth, el.offsetHeight) / 2 - 0.5) e.pill = true;
      e.inline[prop] = [el.style.getPropertyValue(prop), el.style.getPropertyPriority(prop)];
    }
    return e;
  }
  function put(el, prop, value, quiet) {
    const e = remember(el, prop);
    // Quiet changes are how a layout change is done; the prompt describes the change itself.
    if (quiet) e.quiet.add(prop);
    if (value === undefined || same(prop, value, e.before[prop])) {
      delete e.now[prop];
      const [v, p] = e.inline[prop];
      if (v) el.style.setProperty(prop, v, p);
      else el.style.removeProperty(prop);
    } else {
      e.now[prop] = value;
      el.style.setProperty(prop, value, "important");
    }
    if (prop === "border-width" && px(value) > 0 && getComputedStyle(el).borderTopStyle === "none") put(el, "border-style", "solid");
    if (!Object.keys(e.now).length) { restoreTransition(el); }
  }
  const restoreTransition = (el) => el.style.removeProperty("transition-duration");

  // One drag or one burst of typing is one undo, however many elements it touches.
  function transact(key, el, run) {
    const last = history.at(-1);
    const goesOn = last && (gesture ? last.gesture === gesture : !last.gesture && last.el === el && last.key === key && Date.now() - last.at < 700);
    let step = goesOn ? last : null;
    if (!step) history.push((step = { el: selected, mode, key, gesture, was: [] }));
    step.el = el;
    step.show ||= selected;
    step.at = Date.now();
    run((target, prop, value, quiet) => {
      if (!step.was.some(([t, p]) => t === target && p === prop)) step.was.push([target, prop, edits.get(target)?.now[prop]]);
      // Values are read straight back, so they mustn't be halfway through a transition.
      target.style.setProperty("transition-duration", "0s", "important");
      put(target, prop, value, quiet);
    });
    sync();
  }
  function change(props) {
    if (selected) transact(Object.keys(props).join(), selected, (set) => { for (const [p, v] of Object.entries(props)) set(selected, p, v); });
  }
  function undo() {
    const last = history.pop();
    if (!last) { if (canUndo && !working()) step("undo"); return; }
    for (const [t, p, v] of last.was) { put(t, p, v); choices.delete(t); }
    if (last.show?.isConnected && (selected !== last.show || mode !== last.mode)) select(last.show, last.mode);
    else if (selected) render();
    else sync();
  }
  function resetAll() {
    for (const [el, e] of edits) for (const p of Object.keys(e.before)) put(el, p, undefined);
    edits.clear();
    choices = new WeakMap();
    notes.clear();
    everywhere = false;
    history = [];
    sync();
  }
  const countChanges = () => [...blocks().values()].reduce((n, b) => n + b.lines.length, 0);

  // ---------- the prompt ----------
  const show = (prop, v) => {
    if (COLOUR.test(prop)) {
      const c = toColor(v), name = tokenFor(c), code = c.hex.toUpperCase();
      if (!c.a) return prop === "background-color" ? "none" : "transparent";
      return (name ? `${name} (${code})` : code) + (c.a < 1 ? ` at ${Math.round(c.a * 100)}%` : "");
    }
    if (prop === "font-family") return familyName(v);
    if (prop === "border-radius") return named("radii", v);
    if (/gap$/.test(prop)) return named("spaces", v);
    if (prop === "overflow") return /^visible/.test(v) ? "off" : `on (overflow: ${v})`;
    if (prop === "opacity") return `${Math.round(v * 100)}%`;
    // Leave out the invisible shadows that Tailwind writes in front of the real one.
    if (prop === "box-shadow") return v.split(/,(?![^(]*\))/).map((x) => x.trim()).filter((x) => !/rgba\(0, 0, 0, 0\)/.test(x)).join(", ") || "none";
    if (prop === "font-size") { const name = site?.sizes.get(round(px(v), 1)); return v + (name ? ` (${name})` : ""); }
    return v;
  };
  // Linking a value to its token changes nothing you can see, so the prompt says why it is asked for.
  const isLink = (v) => /var\(/.test(v || "");
  const linkLine = (label, before, v, after) => (!after || after === before
    ? `${label}: a fixed ${before} → ${v}. It looks the same today, and that is intended: it must follow the design token from now on. Write the token itself, as ${v} or as the utility class that is made from that token, and not the number`
    : `${label}: ${before} → ${v}, which is ${after} today. It must follow that design token from now on. Write the token itself, as ${v} or as the utility class that is made from that token, and not the number`);
  // A typed number stays a number, even when a token has the same size: the panel said it isn't linked.
  const typedNumber = (kind, v) => { const t = /^[\d.]+px$/.test(v) && px(v) && sizeToken(kind, px(v)); return t ? `${v}, as a plain number. I chose not to link it to ${called(t.names[0])}, so don't use the token here` : named(kind, v); };
  const meantLine = (el, p, size = edits.get(el).now[p]) => { const v = meant(el, p); return isLink(v) ? `${v}, which is ${size} today. It must follow that design token from now on, so write the token itself and not the number` : typedNumber("spaces", v); };
  function lines(e, el, skip) {
    const out = [];
    const done = new Set([...e.quiet, ...skip]);
    const n = e.now;
    // A text style is one change. If a value was adjusted afterwards, each is listed instead.
    const style = n["--pp-style"] && site?.styles.find((x) => x.id === n["--pp-style"]);
    if (style && TYPE.some((p) => p in n) && TYPE.every((p) => (n[p] ?? e.before[p]) === style.props[p])) {
      const f = style.from, was = site.styles.find((x) => x.key === typeKey((p) => e.before[p]));
      const spec = (get) => `${familyName(get("font-family"))} ${weightName(get("font-weight"))} ${show("font-size", get("font-size"))}, line height ${get("line-height")}, letter spacing ${get("letter-spacing")}`;
      out.push(`Text style: ${was ? `${was.name}, ` : ""}${spec((p) => e.before[p])} → ${style.name}, ${spec((p) => style.props[p])}. Match how it is written on <${f.tag}${f.cls ? ` class="${f.cls}"` : ""}>${f.text ? ` "${f.text}"` : ""}, but only the type settings`);
      for (const p of TYPE) done.add(p);
    }
    // Adding or removing a border is one change, not a width and a colour.
    const widths = Object.keys(n).filter((p) => WIDTH.test(p));
    if (widths.length && !px(e.before[widths[0]]) !== !px(n[widths[0]])) {
      const p = widths[0], colour = (from) => show("border-color", from["border-color"] ?? read(el, "border-color"));
      const sides = widths.length < 4 && p !== "border-width" ? ` (${widths.map((w) => w.split("-")[1]).join(" and ")})` : "";
      out.push(`Border${sides}: ${px(n[p]) ? `none → ${n[p]} solid ${colour(n)}` : `${e.before[p]} ${colour(e.before)} → none`}`);
      for (const w of [...widths, "border-color"]) done.add(w);
    }
    if (n["--pp-space"]) out.push(`Space ${e.space.side} ${e.space.other}: ${named("spaces", `${e.space.before}px`)} → ${meantLine(el, "--pp-space")} (today it comes from ${e.space.from})`);
    const size = (d, name) => n[`--pp-${d}`] && out.push(`${name}: ${SIZE[e.before[`--pp-${d}`]]} → ${n[`--pp-${d}`].startsWith("Fixed") ? `fixed at ${n[`--pp-${d}`].slice(6)}` : SIZE[n[`--pp-${d}`]]}`);
    // Direction and alignment read as one instruction, with the exact CSS beside it.
    if (n["--pp-gap"]) out.push(`Space between all its items: ${e.gapWas} → ${meantLine(el, "gap" in n ? "gap" : "--pp-gap", n["--pp-gap"])} (use one gap on the container, not margins on the items)`);
    if (n["--pp-gap"]) done.add("gap");
    if (FLOW.some((p) => p in n)) {
      const flow = flowOf(el), used = flow === "grid" ? ["display", "grid-template-columns"] : flow === "none" ? ["display"] : ["display", "flex-direction", "align-items", "justify-content", "flex-wrap"];
      const css = used.filter((p) => p in n || p === "display" || p === "flex-direction").map((p) => `${p}: ${n[p] ?? read(el, p)}`).join("; ");
      out.push(`Arrange its items ${{ row: "side by side", column: "top to bottom", grid: `in a grid of ${columnsOf(el)} column${columnsOf(el) > 1 ? "s" : ""}`, none: "as normal blocks, without auto layout" }[flow]} (${css})${flow === "row" && items(el).some((k) => edits.get(k)?.now["flex-shrink"]) ? ". Stop its icons and pictures from shrinking" : ""}`);
      FLOW.forEach((p) => done.add(p));
    }
    size("w", "Width");
    size("h", "Height");
    for (const box of ["padding", "margin"]) {
      const changed = SIDES.filter((s) => `${box}-${s}` in e.now && !e.quiet.has(`${box}-${s}`));
      const groups = new Map();
      for (const s of changed) {
        done.add(`${box}-${s}`);
        const was = e.before[`${box}-${s}`], now = meant(el, `${box}-${s}`);
        const k = isLink(now) ? linkLine("", was, now, read(el, `${box}-${s}`)).slice(2) : `${named("spaces", was)} → ${box === "padding" ? typedNumber("spaces", now) : named("spaces", now)}`;
        groups.set(k, [...(groups.get(k) || []), s]);
      }
      for (const [k, sides] of groups) out.push(`${box[0].toUpperCase() + box.slice(1)} ${sides.length === 4 ? "on all sides" : sides.join(" and ")}: ${k}`);
    }
    for (const p of Object.keys(e.now)) {
      if (done.has(p) || !LABEL[p]) continue;
      const v = meant(el, p);
      if (isLink(v)) { out.push(linkLine(LABEL[p], p === "border-radius" && e.pill ? "fully round" : e.before[p], v, read(el, p))); continue; }
      out.push(`${LABEL[p]}: ${p === "border-radius" && e.pill ? "fully round" : show(p, e.before[p])} → ${p === "border-radius" ? typedNumber("radii", e.now[p]) : /gap$/.test(p) ? typedNumber("spaces", e.now[p]) : show(p, e.now[p])}`);
    }
    return out;
  }
  const PLACE = { color: "text", "background-color": "background", "border-color": "border", fill: "icon fill", stroke: "icon line" };
  // What to say about each element. A colour changed across a whole selection is one line, on that selection.
  function blocks() {
    const out = new Map(), groups = new Map();
    const at = (el) => {
      if (!out.has(el)) out.set(el, { el, info: edits.get(el)?.info || { ...describe(el), cls: el.getAttribute("class") || "", id: el.id, component: component(el) }, lines: [] });
      return out.get(el);
    };
    for (const [el, e] of edits) {
      const skip = [];
      for (const [p, v] of Object.entries(e.now)) {
        const top = e.via?.[`${p}|${v}`];
        if (!top || !top.contains(el)) continue;
        skip.push(p);
        if (!groups.has(top)) groups.set(top, new Map());
        const from = show(p, e.before[p]), to = v && !toColor(v).a ? "transparent" : show(p, v), k = `${from} → ${to}`;
        const places = groups.get(top).get(k) || { from, to, list: [] };
        places.list.push(`${p === "color" && el.tagName.toLowerCase() === "svg" ? "colour" : PLACE[p]} of ${nameOf(el)}`);
        groups.get(top).set(k, places);
      }
      const own = lines(e, el, skip);
      if (own.length) at(el).lines.push(...own);
    }
    for (const [top, changes] of groups) for (const { from, to, list } of changes.values()) {
      const more = list.length - 8;
      at(top).lines.push(`Every use of this colour inside it: ${from} → ${to} (${list.length} place${list.length > 1 ? "s" : ""}: ${list.slice(0, 8).join("; ")}${more > 0 ? `; and ${more} more` : ""})`);
    }
    for (const [el, t] of notes) if (t.trim() && el.isConnected) at(el).lines.push(`In my words: ${t.trim().replace(/\s*\n\s*/g, " / ")}`);
    return out;
  }
  // Where React made an element, as the browser sees it. The plugin turns it into a file and line.
  // ---------- values the design system doesn't have ----------
  // Tailwind only sends the sizes a site already uses, so its other standard ones count as part of the system too.
  const STANDARD = {
    radii: { xs: 2, sm: 4, md: 6, lg: 8, xl: 12, "2xl": 16, "3xl": 24, "4xl": 32 },
    sizes: { xs: 12, sm: 14, base: 16, lg: 18, xl: 20, "2xl": 24, "3xl": 30, "4xl": 36, "5xl": 48, "6xl": 60, "7xl": 72, "8xl": 96, "9xl": 128 },
  };
  const scaleOf = (kind) => {
    const own = kind === "sizes" ? [...site.sizes].map(([n, name]) => ({ name, px: n })) : site[kind], std = STANDARD[kind];
    const usual = std && own.map((t) => [std[t.name.replace(/^-*(radius|text)-/, "")], t.px]).filter(([n]) => n);
    return usual?.length && usual.every(([a, b]) => a === b) ? [...own, ...Object.values(std).filter((n) => !own.some((t) => t.px === n)).map((n) => ({ px: n }))] : own;
  };
  const inScale = (kind, n, el) => {
    // With no named text sizes to go by, the sizes of the text styles found on the page stand in for them.
    const named = scaleOf(kind), scale = kind === "sizes" && !named.length ? site.styles.map((t) => ({ name: t.name, px: px(t.props["font-size"]) })) : named;
    if (!scale.length || !n || scale.some((t) => Math.abs(t.px - n) < 0.1)) return true;
    if (kind === "spaces" && /^spacing step/.test(scale[0].name)) { const half = scale[0].px / 2; return Math.abs(n / half - Math.round(n / half)) < 0.01; }
    return kind === "radii" && scale.some((t) => t.px > 999) && n >= Math.min(el.offsetWidth, el.offsetHeight) / 2 - 0.5;
  };
  const isOff = (el, p) => { const e = edits.get(el); return !!e && p in e.now && !e.quiet.has(p) && !!stray(el, e, p); };
  function stray(el, e, p) {
    const v = e.now[p];
    if (COLOUR.test(p)) {
      const c = toColor(v);
      if (!site.tokens.length || !c.a || tokenFor(c)) return null;
      return { name: LABEL[p], value: c.hex.toUpperCase(), css: cssOf(c) };
    }
    if (p === "font-family") {
      const mine = getComputedStyle(document.body).fontFamily, name = familyName(v);
      if (!site.families.size || site.families.has(name) || name === familyName(mine)) return null;
      return { name: "Font", value: name };
    }
    const kind = p === "border-radius" ? "radii" : p === "font-size" ? "sizes" : /^(padding|margin)-|gap$|^--pp-space$/.test(p) ? "spaces" : null;
    if (!kind || !/^-?[\d.]+px$/.test(v) || (kind === "sizes" && e.now["--pp-style"])) return null;
    const n = Math.abs(px(v));
    if (inScale(kind, n, el)) return null;
    const label = p === "--pp-space" ? "Space" : /gap$/.test(p) ? "Gap" : LABEL[p] || p[0].toUpperCase() + p.slice(1, p.indexOf("-"));
    return { name: label, value: String(round(n, 1)) };
  }
  // Only what was changed here is looked at, and the same value in several places is told once.
  function strays() {
    const out = new Map();
    if (site) for (const [el, e] of edits) if (el.isConnected) for (const p of Object.keys(e.now)) {
      if (e.quiet.has(p)) continue;
      const s = stray(el, e, p);
      if (!s) continue;
      const what = `${s.name} ${s.value}`;
      out.set(what, { ...s, what });
    }
    return [...out.values()];
  }

  // ---------- is a value linked to its token? ----------
  // Finds the declaration that wins for a property, and what it says:
  //   linked: it uses var() that leads to a design token
  //   typed: a plain number that equals a token
  //   off: a plain number that matches no token
  //   unknown: it can't be told, so nothing is shown
  const CORNERS = ["border-top-left-radius", "border-top-right-radius", "border-bottom-right-radius", "border-bottom-left-radius"];
  const PADS = SIDES.map((s) => `padding-${s}`), MARGINS = SIDES.map((s) => `margin-${s}`), GAPS = ["row-gap", "column-gap"];
  // property -> [its own name, its shorthand, its place in that shorthand]
  const LONG = new Map([
    ...CORNERS.map((p, i) => [p, [p, "border-radius", i]]), ...PADS.map((p, i) => [p, [p, "padding", i]]), ...MARGINS.map((p, i) => [p, [p, "margin", i]]), ...GAPS.map((p, i) => [p, [p, "gap", i]]),
    ...["start-start", "start-end", "end-end", "end-start"].map((p) => [`border-${p}-radius`, [`border-${p}-radius`]]),
    ...["padding", "margin"].flatMap((box) => ["block-start", "inline-end", "block-end", "inline-start"].map((p) => [`${box}-${p}`, [`${box}-${p}`, `${box}-${p.split("-")[0]}`, p.endsWith("end") ? 1 : 0]])),
  ]);
  // The names that mean the same side when they go by the direction of the text, such as padding-inline-start.
  // In vertical text they could be one of several, so then it can't be told.
  function sameSide(el, p) {
    const s = getComputedStyle(el), rtl = s.direction === "rtl", upright = !s.writingMode.startsWith("horizontal"), start = rtl ? "right" : "left";
    if (familyOf(p) === "gap") return { names: [] };
    if (familyOf(p) === "radius") {
      if (upright) return { names: ["start-start", "start-end", "end-start", "end-end"].map((x) => `border-${x}-radius`), unsure: true };
      const [, block, inline] = p.split("-");
      return { names: [`border-${block === "top" ? "start" : "end"}-${inline === start ? "start" : "end"}-radius`] };
    }
    const [box, side] = p.split("-"), across = side === "left" || side === "right";
    if (upright) return { names: ["start", "end"].map((x) => `${box}-${across ? "block" : "inline"}-${x}`), unsure: true };
    return { names: [across ? `${box}-inline-${side === start ? "start" : "end"}` : `${box}-block-${side === "top" ? "start" : "end"}`] };
  }
  // Splits on a character, but not inside brackets or quotes.
  const splitTop = (text, at) => {
    const out = [""];
    let depth = 0;
    for (const [t] of text.matchAll(/\\[\s\S]|"(?:\\[\s\S]|[^"\\])*"|'(?:\\[\s\S]|[^'\\])*'|[\s\S]/g)) {
      if (/^[([]$/.test(t)) depth++;
      if (/^[)\]]$/.test(t)) depth--;
      t === at && !depth ? out.push("") : (out[out.length - 1] += t);
    }
    return out.map((x) => x.trim()).filter(Boolean);
  };
  const weigh = (a, b) => { for (let i = 0; i < Math.max(a.length, b.length); i++) { const d = (a[i] ?? 0) - (b[i] ?? 0); if (d) return d; } return 0; };
  // How specific a selector is: ids, then classes, then tags.
  function specificity(selector) {
    const s = selector.replace(/\\([0-9a-f]{1,6}\s?|[\s\S])/gi, "x").replace(/"[^"]*"|'[^']*'/g, ""), n = [0, 0, 0];
    const add = (m) => m.forEach((x, i) => { n[i] += x; });
    for (let i = 0; i < s.length;) {
      const m = /^(::?)?([#.])?([\w-]|[^\x00-\x7f])+|^\[[^\]]*\]/.exec(s.slice(i));
      if (!m) { i++; continue; }
      i += m[0].length;
      const name = m[0].replace(/^:+/, "").toLowerCase();
      let inside = null;
      if (m[1] && s[i] === "(") {
        const from = i + 1;
        let depth = 0;
        do { if (s[i] === "(") depth++; if (s[i] === ")") depth--; i++; } while (depth && i < s.length);
        inside = s.slice(from, i - 1);
      }
      const most = (list) => splitTop(list, ",").map(specificity).sort(weigh).at(-1) || [0, 0, 0];
      if (m[1] === "::" || (m[1] && /^(before|after|first-line|first-letter)$/.test(name))) n[2]++;
      else if (m[1] && name === "where") continue;
      else if (m[1] && /^(is|not|has|matches|any|-webkit-any)$/.test(name)) add(most(inside || ""));
      else if (m[1]) { n[1]++; if (/^nth-(last-)?child$/.test(name) && / of /.test(inside)) add(most(inside.split(/ of /)[1])); }
      else if (m[2] === "#") n[0]++;
      else if (m[2] === "." || m[0][0] === "[") n[1]++;
      else n[2]++;
    }
    return n;
  }

  // One class for each part of a selector list that an element must have to match. Null when there is a part without one.
  function classesNeeded(selector) {
    if (/[()[\]"'&]|\\[0-9a-f\s]/i.test(selector.replace(/\\[^0-9a-f\s]/gi, "_"))) return null;
    const out = selector.replace(/\\,/g, "\\\u0001").split(",").map((part) => {
      const last = part.trim().replace(/\\([>+~])/g, "\\$1\u0002").split(/\s+|[>+~](?!\u0002)/).at(-1).replace(/\u0002/g, "");
      return /\.((?:\\.|[\w-])+)/.exec(last)?.[1].replace(/\\(.)/g, "$1").replace(/\u0001/g, ",");
    });
    return out.every(Boolean) ? new Set(out) : null;
  }
  const near = (el, list) => (list ? [...new Set([...list.any, ...[...el.classList].flatMap((c) => list.by.get(c) || [])])] : []);

  // The page's rules about these properties, read once and kept until a stylesheet changes. A click only looks here.
  let rules = null, sheetsSeen = [];
  const sheetsNow = () => [...document.styleSheets, ...document.adoptedStyleSheets].flatMap((s) => { let n = -1; try { n = s.cssRules.length; } catch { /* another site's */ } return [s, n, s.disabled]; });
  // True when the stylesheets are not the ones that were read.
  const sheetsChanged = () => { const now = sheetsNow(), same = now.length === sheetsSeen.length && now.every((x, i) => x === sheetsSeen[i]); sheetsSeen = now; return !same; };
  const FONTS = /^https:\/\/(fonts\.googleapis\.com|use\.typekit\.net|fonts\.bunny\.net|api\.fontshare\.com)\//; // only @font-face in there
  function readRules() {
    const out = { long: new Map(), vars: new Map(), blind: [] }, layers = { kids: new Map(), at: 0 }, all = [];
    let order = 0, nameless = 0;
    // Where a layer comes in the order. What is in no layer, or straight in a layer, beats the layers inside it.
    const layerAt = (from, name) => (name ? name.split(".") : [`#${++nameless}`]).reduce((l, part) => {
      if (!l.kids.has(part)) l.kids.set(part, { kids: new Map(), up: l, at: l.kids.size });
      return l.kids.get(part);
    }, from);
    // Kept by the class each needs, so that a click only tries the rules that could be about the element.
    const keep = (map, key, d) => {
      if (!map.has(key)) map.set(key, { any: [], by: new Map() });
      const list = map.get(key), needs = classesNeeded(d.selector);
      all.push(d);
      if (!needs) list.any.push(d);
      else for (const c of needs) list.by.has(c) ? list.by.get(c).push(d) : list.by.set(c, [d]);
    };
    const declare = (style, c, sheet) => {
      const base = { ...c, sheet, order: ++order };
      for (const p of style) {
        const long = LONG.get(p);
        if (!long && !p.startsWith("--")) continue;
        const d = { ...base, raw: style.getPropertyValue(p).trim(), important: style.getPropertyPriority(p) === "important" };
        if (!long) { keep(out.vars, p, d); continue; }
        // A shorthand with var() in it leaves its parts empty, so it is read instead.
        if (!d.raw) d.raw = partOf(style, long);
        keep(out.long, p, { ...d, order: ++order });
      }
    };
    const walk = (list, c, sheet) => {
      for (const rule of list) {
        const type = rule.constructor.name;
        if (type === "CSSStyleRule") {
          // A nested rule is read as its full selector.
          const full = !c.selector ? rule.selectorText : splitTop(rule.selectorText, ",").map((s) => (/&/.test(s) ? s.replace(/&/g, `:is(${c.selector})`) : `:is(${c.selector}) ${s}`)).join(", ");
          const next = { ...c, selector: full, own: rule.selectorText };
          declare(rule.style, next, sheet);
          if (rule.cssRules.length) walk(rule.cssRules, next, sheet);
        } else if (type === "CSSNestedDeclarations") declare(rule.style, c, sheet);
        else if (type === "CSSMediaRule") walk(rule.cssRules, { ...c, media: [...c.media, rule.media.mediaText] }, sheet);
        else if (type === "CSSSupportsRule") { if (CSS.supports(rule.conditionText)) walk(rule.cssRules, c, sheet); }
        else if (type === "CSSLayerStatementRule") for (const n of rule.nameList) layerAt(c.layer, n);
        else if (type === "CSSLayerBlockRule") walk(rule.cssRules, { ...c, layer: layerAt(c.layer, rule.name) }, sheet);
        else if (type === "CSSImportRule") {
          if (rule.supportsText && !CSS.supports(rule.supportsText)) continue;
          const layer = rule.layerName == null ? c.layer : layerAt(c.layer, rule.layerName);
          readSheet(rule.styleSheet, { ...c, layer, media: rule.media.mediaText ? [...c.media, rule.media.mediaText] : c.media }, rule.href);
        } else if (/^CSS(Keyframes|StartingStyle|FontFace|Property|Page)/.test(type)) continue;
        // @container, @scope and whatever comes next: they may count or not.
        else if (rule.cssRules) walk(rule.cssRules, { ...c, unsure: true }, sheet);
      }
    };
    const readSheet = (sheet, c, href) => {
      if (sheet?.disabled) return;
      let list = null;
      try { list = sheet?.cssRules; } catch { /* another site's stylesheet */ }
      if (list) walk(list, c, sheet);
      else if (!FONTS.test(new URL(href || sheet?.href || "about:blank", location.href).href)) out.blind.push(c.media);
    };
    for (const sheet of [...document.styleSheets, ...document.adoptedStyleSheets]) readSheet(sheet, { layer: layers, media: sheet.media.mediaText ? [sheet.media.mediaText] : [] }, sheet.href);
    const place = (l) => (l.up ? [...place(l.up), l.at] : []);
    for (const d of all) d.layer = [...place(d.layer), Infinity];
    return out;
  }
  // One side's share of a shorthand, such as the left of "8px var(--space-md)". Null when it can't be split.
  function partOf(style, [, short, i]) {
    const all = short && style.getPropertyValue(short).trim();
    if (!all || splitTop(all, "/").length > 1) return null;
    const v = splitTop(all, " ");
    // One name may stand for several values.
    return v[i] ?? v[i - 2] ?? v[0];
  }
  const applies = (media) => media.every((m) => matchMedia(m).matches);
  const matches = (el, d) => { try { return el.matches(d.selector); } catch { return false; } };
  // The declaration that wins on an element: !important, then inline, layers, specificity and order.
  function winnerOf(el, list, inline) {
    const found = list.filter((d) => applies(d.media) && matches(el, d)).map((d) => ({ ...d, weight: splitTop(d.selector, ",").filter((s) => { try { return el.matches(s); } catch { return false; } }).map(specificity).sort(weigh).at(-1) || [0, 0, 0] }));
    if (inline?.raw !== "" && inline) found.push({ ...inline, inline: true, layer: [], weight: [0, 0, 0], order: 0 });
    return found.sort((a, b) => a.important - b.important || !!a.inline - !!b.inline
      || (a.important ? -1 : 1) * byLayer(a.layer, b.layer) || weigh(a.weight, b.weight) || a.order - b.order).at(-1) || null;
  }
  const byLayer = (a, b) => { for (let i = 0; i < Math.min(a.length, b.length); i++) if (a[i] !== b[i]) return a[i] < b[i] ? -1 : 1; return 0; };
  const sheetTop = () => getComputedStyle(document.documentElement);
  // Does this name lead to something defined for the whole site? It may go through names set closer to the element.
  function leadsToToken(el, name, seen = new Set()) {
    if (seen.has(name)) return false;
    seen.add(name);
    if (!name.startsWith("--tw-") && sheetTop().getPropertyValue(name).trim()) return true;
    for (let n = el; n; n = n.parentElement) {
      const own = n.style?.getPropertyValue(name).trim();
      const w = winnerOf(n, near(n, rules.vars.get(name)), own ? { raw: own, important: n.style.getPropertyPriority(name) === "important" } : null);
      if (w) return !w.unsure && namesIn(w.raw).some((k) => leadsToToken(n, k, seen));
    }
    return false;
  }
  const namesIn = (v) => [...v.matchAll(/var\(\s*(--[^\s,)]+)/g)].map((m) => m[1]);
  const familyOf = (p) => (CORNERS.includes(p) ? "radius" : PADS.includes(p) ? "padding" : MARGINS.includes(p) ? "margin" : "gap");
  const kindOf = (p) => (familyOf(p) === "radius" ? "radii" : "spaces");
  const shortOf = (p) => LONG.get(p)[1];
  // Was this changed here? Then the panel's own value is on the page, and not the one in the code.
  const changedHere = (el, p) => { const now = edits.get(el)?.now || {}; return p in now || (/radius|gap/.test(familyOf(p)) && shortOf(p) in now); };
  function inlineOf(el, p, names) {
    const e = edits.get(el), took = changedHere(el, p) && (e.inline[p] || e.inline[shortOf(p)]);
    if (took) return took[0] ? { raw: took[0], important: took[1] === "important" } : null;
    for (const k of [...el.style].reverse()) {
      const long = LONG.get(k);
      if (k === p || names.includes(k)) return { raw: el.style.getPropertyValue(k).trim() || partOf(el.style, long), important: el.style.getPropertyPriority(k) === "important" };
    }
    return null;
  }
  function classify(el, p) {
    const is = (state, more) => ({ p, state, ...more });
    const { names, unsure } = sameSide(el, p), lists = [p, ...names].map((k) => rules.long.get(k)), s = getComputedStyle(el);
    if (unsure && (names.some((k) => el.style.getPropertyValue(k)) || lists.slice(1).some((l) => near(el, l).some((d) => matches(el, d))))) return is("unknown");
    const all = lists.flatMap((l) => near(el, l)), w = winnerOf(el, all, inlineOf(el, p, names));
    if (!w) return is("none");
    if (w.unsure || w.raw == null || all.some((d) => d.unsure && matches(el, d))) return is("unknown");
    if (isLink(w.raw)) return is(namesIn(w.raw).some((n) => leadsToToken(el, n)) ? "linked" : "unknown", { raw: w.raw });
    const m = /^(\d*\.?\d+)(px|rem)$/.exec(w.raw);
    if (!m) return is(/^0(?![.\d])/.test(w.raw) ? "none" : "unknown", { raw: w.raw });
    const n = m[1] * (m[2] === "rem" ? px(sheetTop().fontSize) : 1), info = { raw: w.raw, n: round(n, 1), w };
    if (!n) return is("none", info);
    // If the page shows something else, the wrong rule was found.
    if (!changedHere(el, p) && Math.abs(px(s.getPropertyValue(p)) - n) > 0.1) return is("unknown", info);
    const kind = kindOf(p), token = site[kind].find((t) => Math.abs(t.px - n) < 0.1);
    if (token) return is("typed", { ...info, names: token.names });
    const half = kind === "spaces" && site.step / 2;
    if (inScale(kind, n, el) || (half && Math.abs(n / half - Math.round(n / half)) < 0.01)) return is("unknown", info);
    return is("off", info);
  }
  // rounded-[12px] in the element's own classes is the number, typed by hand.
  const inBrackets = (el, { raw, w }) => !w.inline && [...el.classList].some((c) => { const m = /\[(\d*\.?\d+)(px|rem)\]!?$/.exec(c); return m && `${+m[1]}${m[2]}` === raw.replace(/^[\d.]+/, (n) => +n) && w.selector.includes(CSS.escape(c)); });
  // What to ask the dev server, which can see the code. Null when there is nothing to go by.
  function questionFor(el, { p, raw, w }) {
    const q = { family: familyOf(p), value: raw };
    if (w.inline) return { ...q, places: placesOf(el), tag: el.tagName.toLowerCase() };
    const file = w.sheet.ownerNode?.getAttribute?.("data-vite-dev-id"), href = w.sheet.href && new URL(w.sheet.href);
    if (file) return { ...q, selector: w.own, file: file.replace(/\?.*$/, "") };
    return href && href.origin === location.origin ? { ...q, selector: w.own, href: decodeURIComponent(href.pathname) } : null;
  }

  let checked = { el: null, list: [], spaces: [] }; // what was found on the selected element
  const dismissed = new WeakMap(); // el -> the messages that were closed
  async function look(el) {
    const mine = (checked = { el, list: [], spaces: [] });
    delete tell.dataset.checked;
    if (el.getRootNode() !== document) return;
    rules ||= readRules();
    const s = getComputedStyle(el), many = /flex|grid/.test(s.display) && items(el).length > 1;
    const all = rules.blind.some(applies) ? [] : [...CORNERS, ...PADS, ...(many ? GAPS : [])].map((p) => classify(el, p));
    // Only say something when the number is really in the code.
    // The spaces around it, or between what is in it, may come from other elements.
    mine.spaces = rules.blind.some(applies) ? [] : pairsFor(el).list.map(sourceOf).filter(Boolean).map((x) => ({ el: x.el, ...((x.el === el && all.find((y) => y.p === x.p)) || classify(x.el, x.p)) }));
    const own = mine.spaces.filter((x) => x.el === el && MARGINS.includes(x.p));
    const every = [...all.map((x) => Object.assign(x, { el })), ...mine.spaces.filter((x) => !all.some((y) => y.p === x.p && x.el === el))];
    const maybe = every.filter((x) => /typed|off/.test(x.state) && !inBrackets(x.el, x)), asks = maybe.map((x) => questionFor(x.el, x)), known = asks.filter(Boolean);
    const answers = known.length && KEY ? await ask("written", { values: known }).catch(() => []) : [];
    maybe.forEach((x, i) => { if (!asks[i] || !answers[known.indexOf(asks[i])]) x.state = "unknown"; });
    if (checked !== mine) return;
    for (const x of mine.spaces) if (x.el === el) x.state = every.find((y) => y.el === el && y.p === x.p).state;
    mine.list = [...all, ...own];
    tell.dataset.checked = all.map((x) => `${x.p}=${x.state}`).join(" ");
    for (const f of syncers) f();
    if (picker?.light) picker.sync();
    drawTold();
  }
  // The same value on several sides is one message.
  function findings() {
    const out = new Map(), el = selected;
    if (el && checked.el === el) for (const x of checked.list) {
      // Odd margins are common, so those only get the sign in their field.
      if (!/typed|off/.test(x.state) || (x.state === "off" && MARGINS.includes(x.p)) || changedHere(el, x.p) || choiceOf(el, x.p, x.n)?.name === null) continue;
      const family = familyOf(x.p), key = `${family} ${x.state} ${x.n}`;
      if (dismissed.get(el)?.has(key)) continue;
      out.has(key) ? out.get(key).props.push(x.p) : out.set(key, { key, family, state: x.state, value: `${x.n}px`, n: x.n, names: x.names, props: [x.p] });
    }
    // A number typed here that equals two tokens could follow either, so you choose.
    const e = edits.get(el);
    if (el && site && e) for (const [p, v] of Object.entries(e.now)) {
      const all = !e.quiet.has(p) && /^[\d.]+px$/.test(v) && px(v) && !isLink(meant(el, p)) && !choiceOf(el, p, px(v)) && longsOf([p]);
      const token = all && sizeToken(kindOf(all[0]), px(v));
      if (!token) continue;
      const family = familyOf(all[0]), n = round(px(v), 1), key = `${family} typed ${n}`;
      if (dismissed.get(el)?.has(key)) continue;
      if (!out.has(key)) out.set(key, { key, family, state: "typed", value: `${n}px`, n, names: token.names, props: [] });
      const f = out.get(key);
      f.props = [...new Set([...f.props, ...all])];
    }
    for (const f of out.values()) {
      if (f.family === "padding") f.props.sort((a, b) => PADS.indexOf(a) - PADS.indexOf(b));
      const sides = f.props.map((p) => p.split("-")[1]);
      f.name = f.family === "margin" ? `Space ${{ top: "above", bottom: "below", left: "before", right: "after" }[sides[0]]} it` : f.family === "radius" ? "Corner radius" : f.family === "gap" ? (f.props.length > 1 ? "Gap" : LABEL[f.props[0]]) : `Padding${sides.length === 4 ? "" : ` ${sides.join(" and ")}`}`;
    }
    return [...out.values()];
  }
  const dismiss = (list) => {
    if (!dismissed.has(selected)) dismissed.set(selected, new Set());
    for (const f of list) dismissed.get(selected).add(f.key);
    drawTold();
  };
  // Swaps a number for its token. Nothing moves on the page, but it is a change like any other.
  function linkTo(props, name, stay, el = selected, key = once()) {
    const css = cssName(name), was = checked.el === el ? checked.list : [];
    const corners = props.filter((p) => CORNERS.includes(p));
    transact(key, el, (set) => {
      if (corners.length === 4) set(el, "border-radius", css);
      else if (corners.length) set(el, "border-radius", CORNERS.map((p) => (corners.includes(p) ? css : was.find((x) => x.p === p)?.raw || getComputedStyle(el).getPropertyValue(p))).join(" "));
      const rest = props.filter((p) => !corners.includes(p));
      for (const p of GAPS.every((g) => rest.includes(g)) ? ["gap"] : rest) {
        set(el, p, css);
        edits.get(el).quiet.delete(p);
      }
    });
    if (!stay) render();
  }
  // The properties behind a number in the panel. Null when it can't be linked, such as a space made by margins.
  function longsOf(props) {
    const all = props.flatMap((p) => (p === "border-radius" ? CORNERS : p === "gap" ? GAPS : CORNERS.includes(p) || PADS.includes(p) || GAPS.includes(p) ? [p] : []));
    return !all.length || (familyOf(all[0]) === "gap" && flowOf(selected) === "none") ? null : all;
  }
  const uses = (raw, name) => (name.startsWith("--") ? namesIn(raw).includes(name) : raw.replace(/\s/g, "") === name.replace(/\s/g, ""));
  // Where the space between two items comes from, when it is one gap or one margin and nothing else.
  function sourceOf(p) {
    if (isAuto(p)) return null;
    const s = getComputedStyle(p.box), v = p.axis === "v", gap = v ? "row-gap" : "column-gap", [end, start] = v ? ["margin-bottom", "margin-top"] : ["margin-right", "margin-left"];
    const parts = [
      { el: p.box, p: gap, n: /flex|grid/.test(s.display) ? px(s.getPropertyValue(gap)) || 0 : 0 },
      ...[[p.a, end], [p.b, start]].map(([el, m]) => ({ el, p: m, n: px(getComputedStyle(el).getPropertyValue(m)) || 0 })),
    ].filter((x) => x.n);
    return parts.length === 1 && Math.abs(parts[0].n - spaceOf(p)) < 0.5 ? parts[0] : null;
  }
  // What the panel knows about one property now, with your changes.
  //   linked, typed or off as above; kept: a number you chose to keep; nothing: it can't be told
  function judge(el, p, x) {
    const now = edits.get(el)?.now || {}, key = p in now ? p : LONG.has(p) && changedHere(el, p) ? shortOf(p) : null;
    const is = (state, n, names, more) => ({ el, p, key: key || p, edited: !!key, state: state === "typed" && choiceOf(el, key || p, n)?.name === null ? "kept" : state, n, names, ...more });
    if (key) {
      const v = meant(el, key), t = sizeToken(key === "border-radius" ? "radii" : "spaces", px(v));
      if (isLink(v)) return is("linked", px(now[key]), null, { raw: v });
      return t && px(v) ? is("typed", round(px(v), 1), t.names) : is(isOff(el, key) ? "off" : "", round(px(v), 1));
    }
    if (x?.state === "linked") return is("linked", null, null, { raw: x.raw });
    return /typed|off/.test(x?.state) ? is(x.state, x.n, x.names) : is("");
  }
  // The same for a number in the panel, which may stand for several sides.
  function stateOf({ props, space }) {
    const el = selected, mine = checked.el === el ? checked : { list: [], spaces: [] };
    let bits;
    if (space) {
      const from = "--pp-space" in (edits.get(space.b)?.now || {}) ? { el: space.b, p: "--pp-space" } : sourceOf(space);
      bits = from ? [judge(from.el, from.p, mine.spaces.find((x) => x.el === from.el && x.p === from.p))] : [];
    } else if (props.includes("--pp-gap") && flowOf(el) === "none") {
      // Spaces made of margins: named when every one of them follows a token.
      const from = pairsIn(el).map(sourceOf), each = from.map((x) => x && judge(x.el, x.p, mine.spaces.find((y) => y.el === x.el && y.p === x.p)));
      bits = "--pp-gap" in (edits.get(el)?.now || {}) ? [judge(el, "--pp-gap")] : each.every((b) => b?.state === "linked") ? each : [];
    }
    else bits = (longsOf(props) || []).map((p) => judge(el, p, mine.list.find((x) => x.p === p)));
    const bad = ["typed", "off", "kept"].map((k) => bits.find((b) => b.state === k)).find(Boolean), edited = bits.some((b) => b.edited);
    if (bad) return { ...bad, edited, bits };
    return bits.length && bits.every((b) => b.state === "linked") ? { state: "linked", edited, bits, to: (name) => bits.every((b) => uses(b.raw, name)) } : { state: "", edited, bits };
  }
  // The token behind a linked number: the one it names, or the one of its size when it gets there through another name.
  const tokenIn = (kind, st, n) => st.state === "linked" && (site[kind].flatMap((t) => t.names).find((name) => st.to(name)) || sizeToken(kind, n)?.names[0]);
  // Makes a number in the panel follow a token of the same size.
  function linkField(field, name, n) {
    const { bits } = stateOf(field), rest = bits.filter((b) => !b.edited);
    for (const b of bits) if (b.edited && !isLink(edits.get(b.el).now[b.key])) choiceFor(b.el, [b.key], n, name);
    const same = bits.filter((b) => b.edited && isLink(edits.get(b.el).now[b.key]));
    const list = [...rest, ...same].filter((b) => LONG.has(b.p) && !(b.raw && uses(b.raw, name)));
    if (list.length) linkTo(list.map((b) => b.p), name, true, list[0].el);
    else sync();
  }
  function keepNumber(field, n) {
    const { bits } = stateOf(field), back = bits.filter((b) => b.edited && isLink(edits.get(b.el).now[b.key]));
    for (const b of bits) choiceFor(b.el, [b.key, b.p], n, null);
    if (back.length) transact(once(), back[0].el, (set) => { for (const k of new Set(back.map((b) => b.key))) set(back[0].el, k, undefined); });
    else sync();
  }
  // The styles changed while the panel was open: the tokens and rules may be different ones now.
  function refresh() {
    if (!sheetsChanged()) return;
    rules = null;
    if (site) site = { ...site, ...siteColors() };
  }
  let settling = 0;
  new MutationObserver(() => {
    clearTimeout(settling);
    settling = setTimeout(() => { if (selected?.isConnected) { refresh(); look(selected); sync(); } }, 100);
  }).observe(document.head, { childList: true, subtree: true, characterData: true });

  const fiberOf = (el) => el[Object.keys(el).find((k) => k.startsWith("__reactFiber$"))];
  const places = new WeakMap();
  const readPlace = (s) => {
    // The first one is always React's own helper, even when it is bundled together with your code.
    for (const [, url, line, col] of [...(s.stack || "").matchAll(/((?:https?|about|file|webpack-internal):\/\/[^\s]+?):(\d+):(\d+)\)?(?=\s|$)/g)].slice(1)) {
      if (!/node_modules|\/@|next\/dist|react-server-dom/.test(url.replace(location.origin, ""))) return { url, line: +line, col: +col };
    }
    return null;
  };
  // From the element up through the components that made it, in your own code only.
  const keyAt = (p) => `${p.url.replace(/\?.*$/, "")}:${p.line}:${p.col}`;
  const libraries = new Set(); // lines that turned out to belong to a package, such as a framework's link
  const placesOf = (el) => {
    const out = [];
    for (let f = fiberOf(el), i = 0; f && i < 8; f = f._debugOwner || f.owner, i++) {
      const s = f._debugStack || f.debugStack;
      if (!s) continue;
      if (!places.has(s)) places.set(s, readPlace(s));
      const p = places.get(s);
      if (p && !libraries.has(keyAt(p))) out.push(p);
    }
    return out;
  };
  const sourceKey = (el) => { const p = placesOf(el)[0]; return p && keyAt(p); };
  // How many elements on the page come from the same line of code.
  const copies = (el) => {
    const mine = sourceKey(el);
    return !mine ? 1 : [...document.body.getElementsByTagName(el.tagName)].filter((n) => n === el || sourceKey(n) === mine).length;
  };
  // The others a change could also be for: made by the same code, or written again with the same classes.
  const classesOf = (el) => (el?.getAttribute("class") || "").trim();
  const alike = (el) => {
    const mine = sourceKey(el), cls = classesOf(el), up = el.parentElement;
    const twin = (n) => cls && classesOf(n) === cls && (n.parentElement === up || cls.split(/\s+/).length > 2 || (n.parentElement?.tagName === up?.tagName && classesOf(up) && classesOf(n.parentElement) === classesOf(up)));
    return [...document.body.getElementsByTagName(el.tagName)].filter((n) => n === el || (mine && sourceKey(n) === mine) || twin(n));
  };
  let written = new Map(); // el -> { at, used, times }
  let everywhere = false; // change every copy, or only the one that was picked
  async function lookUp(els) {
    const chains = els.map(placesOf), answers = await ask("where", { places: chains }).catch(() => []);
    answers.forEach((a, i) => a.notYours.forEach((n) => libraries.add(keyAt(chains[i][n]))));
    return answers;
  }
  async function findPlaces() {
    const els = [...blocks().keys()], groups = els.map(alike);
    const all = [...new Set([...els, ...groups.flat()])].slice(0, 80), found = await lookUp(all);
    const at = (n) => found[all.indexOf(n)]?.found[0];
    written = new Map(els.map((el, i) => {
      const mine = sourceKey(el), apart = groups[i].filter((n) => n !== el && !(mine && sourceKey(n) === mine));
      return [el, { at: at(el), used: found[i]?.found[1], times: copies(el), apart: apart.length, spots: [...new Set(apart.map(at).filter(Boolean))] }];
    }));
  }
  function prompt(applying) {
    const text = [...blocks().values()].map(({ el, info, lines }, i) => {
      const { tag, kind, text, cls, id, component: c } = info;
      const times = c ? timesUsed(el) : 0;
      return [
        `${i + 1}. ${kind}${text ? ` "${text}"` : ""} (<${tag}${id ? ` id="${id}"` : ""}>)`,
        written.get(el)?.at && `   Written at: ${written.get(el).at}`,
        applying && written.get(el)?.times > 1 && (everywhere
          ? `   That code makes ${written.get(el).times} copies on this page. Change all of them`
          : `   That code makes ${written.get(el).times} copies on this page. Change only this one${written.get(el).used ? `, which comes from ${written.get(el).used}` : ""}, and leave the others exactly as they are`),
        applying && written.get(el)?.apart > 0 && (everywhere
          ? `   ${written.get(el).apart} more on this page look the same but are written separately${written.get(el).spots.length ? `, at: ${written.get(el).spots.join("; ")}` : ""}. Make the same change to each of them`
          : "   Others that look the same are written separately. Leave those exactly as they are"),
        c && `   In the component: ${c}${!applying && times > 1 ? `, used ${times} times on this page. Ask me before changing all of them` : ""}`,
        cls && `   Its classes: ${cls.length > 220 ? cls.slice(0, cls.lastIndexOf(" ", 220)) + " …" : cls}`,
        ...lines.map((l) => `   - ${l}`),
      ].filter(Boolean).join("\n");
    });
    return [
      `Make these design changes in my code, on the page ${location.pathname}.`,
      "Change only the elements listed, and only what is listed.",
      !applying && "If an element comes from a component or list that is used more than once, ask me before changing all of them.",
      strays().length > 0 && `I chose these on purpose, though they are not in my design system: ${strays().map((x) => x.what).join(", ")}. Use the exact values, and don't add or change design tokens for them.`,
      "Use my existing design tokens or utility classes where one matches the new value. A name before a hex or pixel value is one of my design tokens: use that token on the element, and don't change the token's own value.",
      `The values were measured in a window ${innerWidth}px wide, so keep any responsive sizing working.`,
      "",
      text.join("\n\n"),
    ].filter((l) => l !== false).join("\n");
  }

  // ---------- interface ----------
  const host = h("pretty-please-root", { style: "all:initial;position:fixed;inset:0;z-index:2147483647;pointer-events:none" });
  const root = host.attachShadow({ mode: "open" });
  root.append(h("style", { html: `
    :host{color-scheme:dark}
    *{box-sizing:border-box;margin:0;font-family:Inter,-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif}
    .ui{font-size:12px;line-height:16px;color:#fff;-webkit-font-smoothing:antialiased}
    button,input,select{font:inherit;color:inherit;border:0;background:none;outline:0}
    button{cursor:pointer}
    :is(button,select):focus-visible{outline:2px solid #0c8ce9;outline-offset:-1px}
    .catch{position:fixed;inset:0;pointer-events:auto;cursor:default}
    .box{position:fixed;pointer-events:none;border:1.5px solid #0c8ce9;display:none}
    .box.sel{border-width:2px}.box.twin{border:2px dashed #0c8ce9}.box.twin.also{border-style:solid}
    .pad{position:fixed;pointer-events:none;display:none;border-style:solid;border-color:rgba(20,174,92,.32)}
    .gaps{position:fixed;inset:0;pointer-events:none}
    .gap{position:fixed;pointer-events:auto;touch-action:none;display:grid;place-items:center;background:rgba(255,36,189,.16)}
    .gap:hover,.gap.on{background:rgba(255,36,189,.34)}
    .gap.v{cursor:ns-resize}.gap.h{cursor:ew-resize}
    .gap span{background:#ff24bd;color:#fff;border-radius:4px;padding:0 5px;font-size:11px;font-weight:600;pointer-events:none;white-space:nowrap}
    .size{position:fixed;pointer-events:none;display:none;background:#0c8ce9;border-radius:4px;padding:1px 6px;transform:translateX(-50%)}
    .bar{position:fixed;left:50%;bottom:20px;transform:translateX(-50%);pointer-events:auto;display:flex;gap:4px;padding:6px;background:#2c2c2c;border-radius:13px;box-shadow:0 0 0 1px rgba(255,255,255,.08),0 8px 24px rgba(0,0,0,.35)}
    .bar button{height:32px;padding:0 12px;border-radius:8px;display:flex;align-items:center;gap:6px;font-weight:500;white-space:nowrap}
    .bar button:hover{background:#383838}.bar button:disabled{color:#8c8c8c;cursor:default;background:none}
    .bar button.on{background:#0c8ce9;padding:0 8px}
    .pop{position:fixed;width:264px;pointer-events:auto;background:#2c2c2c;border-radius:13px;box-shadow:0 0 0 1px rgba(255,255,255,.08),0 12px 40px rgba(0,0,0,.45);display:none;overflow:hidden}
    .head{display:flex;align-items:center;gap:2px;padding:8px 8px 8px 12px;cursor:grab;touch-action:none}
    .head b{font-weight:600;white-space:nowrap}
    .head span{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;color:#b3b3b3;margin-left:6px}
    .ib{width:24px;height:24px;border-radius:5px;display:grid;place-items:center;color:#d9d9d9;flex:none}
    .ib:hover{background:#383838}.ib:disabled{opacity:.35;cursor:default;background:none}
    .ib.on{background:#0c8ce9;color:#fff}
    /* OLD DESIGN, switched off: the preview picture
    .prev{position:relative;height:112px;margin:0 8px;border-radius:8px;overflow:hidden}
    .stage{position:absolute;left:50%;top:50%;transform-origin:0 0;pointer-events:none}
    .cmp{position:absolute;right:6px;bottom:6px;background:rgba(30,30,30,.82);border-radius:5px;padding:2px 8px;user-select:none;touch-action:none} */
    /* OLD DESIGN, switched off: the four tabs
    .tabs{display:grid;grid-template-columns:repeat(4,1fr);gap:2px;margin:8px 8px 0;padding:2px;background:#1e1e1e;border-radius:8px}
    .tabs button{height:28px;border-radius:6px;color:#b3b3b3;font-weight:500;position:relative}
    .tabs button:hover{color:#fff}
    .tabs button[aria-selected=true]{background:#444;color:#fff}
    .tabs button.has::after{content:"";position:absolute;top:5px;right:5px;width:5px;height:5px;border-radius:50%;background:#0c8ce9}
    .body{padding:12px;display:grid;gap:14px;min-height:198px;max-height:min(330px,calc(100vh - 290px));align-content:start;overflow:auto;scrollbar-width:thin} */
    .lab{color:#b3b3b3;margin-bottom:6px;display:flex;align-items:center;justify-content:space-between}
    .row{display:grid;grid-template-columns:1fr 1fr 24px;gap:8px;align-items:center}
    .sp{display:grid;grid-template-columns:1fr 84px;gap:8px;align-items:center;margin-bottom:6px}
    .sp:last-child{margin-bottom:0}
    .sp span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
    .sp .f i{color:#ff7ad6}
    .arr{display:grid;grid-template-columns:1fr 84px;gap:8px;align-items:stretch}
    .arr>div:first-child{display:grid;gap:8px;align-content:space-between}
    .nine{display:grid;grid-template:repeat(3,minmax(0,1fr))/repeat(3,1fr);background:#383838;border-radius:6px;height:64px;padding:4px}
    .nine button{display:grid;place-items:center;border-radius:4px}
    .nine button::after{content:"";width:3px;height:3px;border-radius:50%;background:#8c8c8c}
    .nine button:hover::after{background:#fff}
    .nine button[aria-pressed=true]::after{display:none}
    .txt{height:28px;border-radius:6px;background:#383838;color:#d9d9d9;padding:0 8px;text-align:left}
    .txt:hover{background:#444}.txt[aria-pressed=true]{background:#1f3a52;color:#fff}
    .two{display:grid;grid-template-columns:1fr 1fr;gap:8px}
    .f{display:flex;align-items:center;height:28px;border-radius:6px;background:#383838;border:1px solid transparent;min-width:0}
    .f:hover{border-color:#555}.f:focus-within{border-color:#0c8ce9}
    .f.chg{background:#1f3a52}
    .f i{width:26px;height:26px;display:grid;place-items:center;color:#b3b3b3;cursor:ew-resize;flex:none;touch-action:none}
    .f input{flex:1;width:100%;min-width:0;height:26px;padding:0}
    .f em{font-style:normal;color:#8c8c8c;padding-right:8px}
    .f select{flex:1;min-width:0;height:26px;padding:0 6px;background:transparent;cursor:pointer}
    .f select option{background:#2c2c2c}
    .seg{display:flex;background:#383838;border-radius:6px;padding:2px;gap:2px}
    .seg button{flex:1;height:24px;border-radius:5px;display:grid;place-items:center;color:#b3b3b3}
    .seg button[aria-pressed=true]{background:#5a5a5a;color:#fff}
    .sw{display:grid;grid-template-columns:repeat(7,1fr);gap:6px}
    .sw button{aspect-ratio:1;border-radius:6px;box-shadow:inset 0 0 0 1px rgba(255,255,255,.16)}
    .sw button[aria-pressed=true]{outline:2px solid #0c8ce9;outline-offset:1px}
    .body{max-height:min(560px,calc(100vh - 200px));overflow:auto;scrollbar-width:thin}
    .sec{display:grid;gap:8px;padding:8px 12px 12px;border-top:1px solid #444}
    .sec.none{padding-bottom:8px}
    .sec>.lab{margin:0;min-height:24px;color:#fff;font-weight:600}
    .sec.none>.lab{color:#b3b3b3;font-weight:400}
    .sec.shut{padding-bottom:8px}.sec.shut>:not(.lab){display:none}
    .sec.shut:has(.chg)>.lab{color:#7cc4f8}
    .acts{display:flex;gap:4px}
    .row.wide{grid-template-columns:1fr 24px}
    .row.top{align-items:start}
    .stack{display:grid;gap:8px}
    .flow button{height:24px}
    .flow button[aria-pressed=true]{background:#1e1e1e;box-shadow:inset 0 0 0 1px #6b6b6b}
    .ib.tint{background:#1f3a52;color:#7cc4f8}
    .f i.letter{font-style:normal;width:22px;padding-left:4px}
    .f .mode{flex:none;width:38px;padding:0 6px 0 0;text-align:right;text-align-last:right;appearance:none;-webkit-appearance:none}
    .drop{position:relative;width:22px;height:26px;flex:none;display:grid;place-items:center;border-left:1px solid #2c2c2c;color:#b3b3b3}
    .f .drop select{position:absolute;inset:0;width:100%;opacity:0;cursor:pointer}
    .drop:focus-within{outline:2px solid #0c8ce9;border-radius:4px}
    .nine button[aria-pressed=true]{color:#3ea6f5}
    .nine button svg{stroke-width:2}
    .check{display:flex;align-items:center;gap:8px;height:24px;cursor:pointer;width:max-content}
    .check input{position:absolute;opacity:0;width:16px;height:16px}
    .tickbox{width:16px;height:16px;border-radius:4px;background:#383838;box-shadow:inset 0 0 0 1px #6b6b6b;display:grid;place-items:center}
    .tickbox svg{display:none}.check input:checked+.tickbox svg{display:block}
    .check input:focus-visible+.tickbox{outline:2px solid #0c8ce9;outline-offset:1px}
    .cr+.cr{margin-top:-4px}
    .pickrow{width:100%;padding:0 8px;gap:8px;text-align:left}
    .ag{font-size:14px;width:20px;flex:none}
    .sn{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
    .sz{color:#b3b3b3;flex:none}
    .car{color:#b3b3b3;display:grid;flex:none}
    .foot .ib{touch-action:none}
    .pt{display:flex;gap:2px;margin-left:-8px}
    .pt button{height:24px;padding:0 8px;border-radius:6px;color:#b3b3b3;font-weight:500}
    .pt button:hover{color:#fff}.pt button[aria-selected=true]{background:#444;color:#fff}
    .list{display:grid;gap:2px;margin:0 -8px}
    .list button{display:flex;align-items:center;gap:8px;height:32px;padding:0 8px;border-radius:6px;text-align:left;min-width:0}
    .list button:hover{background:#383838}.list button[aria-pressed=true]{background:#1f3a52}
    .list .swatch{margin:0}
    .list .ag{font-size:16px;width:24px}
    .tick{display:none;color:#fff}.list [aria-pressed=true] .tick{display:grid}
    .shape{width:20px;height:20px;flex:none;display:grid;place-items:center;overflow:hidden}
    .shape.spaces u{height:12px;border:solid #ff7ad6;border-width:0 1.5px;background:rgba(255,36,189,.25)}
    .shape.radii u{width:14px;height:14px;border:solid #d9d9d9;border-width:1.5px 0 0 1.5px}
    .tip{margin-top:8px;padding-top:8px;border-top:1px solid #444}
    div.tip{position:sticky;bottom:-12px;margin:8px -12px -12px;padding:10px 12px;background:#2c2c2c;display:flex;align-items:center;gap:10px}
    .tip p{flex:1}.tip.careful{color:#ffc04d}.tip b{font-weight:600}
    .tip button{height:28px;padding:0 12px;border-radius:6px;background:#ffc04d;color:#2b1a00;font-weight:600;flex:none}.tip button:hover{background:#ffd07a}
    .tip.good{color:#fff}.tip.good b{color:#9fd3fb}.tip:not(.careful) button{background:#444;color:#fff}.tip:not(.careful) button:hover{background:#555}
    .mark{flex:0 1 auto;max-width:56px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;padding-right:6px;font-size:11px;color:#9fd3fb}.mark:empty{display:none}
    .mark.loose{flex:none;overflow:visible;color:#ffc04d}.f .mark i{width:12px;height:26px;color:inherit;cursor:inherit}
    .f:has(.mark:not(:empty)) input{min-width:22px}
    .f:has(.mark.to):not(:hover,:focus-within) .more,.f:is(:hover,:focus-within):has(.more) .mark.to{display:none}
    .f .more{width:20px;height:26px;place-items:center;border-radius:5px}.f .more:hover{color:#fff;background:#4a4a4a}
    .cr{display:grid;grid-template-columns:1fr 24px 24px;gap:4px;align-items:center}
    .paint{overflow:hidden}
    .paint .name{flex:1;width:0;min-width:0;padding:0 4px 0 0;text-overflow:ellipsis}
    .paint .pct{flex:none;width:30px;text-align:right;border-left:1px solid #2c2c2c;height:28px}
    .paint em{padding:0 8px 0 1px}
    .paint.view{color:#d9d9d9}.paint.view:hover{border-color:transparent}
    .off .paint{opacity:.5}
    .swatch{width:18px;height:18px;padding:0;border-radius:4px;margin:0 7px 0 4px;flex:none;position:relative;overflow:hidden;background:repeating-conic-gradient(#666 0 25%,#999 0 50%) 0 0/8px 8px}
    .swatch u{position:absolute;inset:0;border-radius:4px;box-shadow:inset 0 0 0 1px rgba(255,255,255,.18)}
    .swatch[aria-expanded=true]{outline:2px solid #0c8ce9;outline-offset:1px}
    .pick{position:fixed;width:240px;max-height:calc(100vh - 16px);overflow:auto;scrollbar-width:thin;pointer-events:auto;background:#2c2c2c;border-radius:13px;box-shadow:0 0 0 1px rgba(255,255,255,.08),0 12px 40px rgba(0,0,0,.45);display:none;padding:0 12px 12px}
    .lab.page:first-of-type{margin-top:12px}
    .ph{display:flex;align-items:center;justify-content:space-between;height:40px;margin-right:-4px}
    .ph b{font-weight:600}
    .square{position:relative;height:160px;border-radius:6px;cursor:crosshair;touch-action:none;background:linear-gradient(0deg,#000,transparent),linear-gradient(90deg,#fff,transparent),var(--hue)}
    .dot{position:absolute;width:14px;height:14px;border-radius:50%;transform:translate(-50%,-50%);border:2px solid #fff;box-shadow:0 0 0 1px rgba(0,0,0,.35),inset 0 0 0 1px rgba(0,0,0,.2);outline:0}
    .dot:focus-visible{box-shadow:0 0 0 2px #0c8ce9}
    .pr{display:flex;align-items:center;gap:8px;margin-top:12px}
    .pr>.ib{margin-left:-4px}
    .rails{flex:1;display:grid;gap:10px}
    .rail{position:relative;height:14px;border-radius:7px;cursor:pointer;touch-action:none}
    .rail u{position:absolute;inset:0;border-radius:7px;box-shadow:inset 0 0 0 1px rgba(255,255,255,.12)}
    .rail .dot{top:50%;background:transparent}
    .hue u{background:linear-gradient(90deg,#f00 7px,#ff0,#0f0,#0ff,#00f,#f0f,#f00 calc(100% - 7px))}
    .alpha{background:repeating-conic-gradient(#666 0 25%,#999 0 50%) 0 0/8px 8px}
    .fmt{width:58px;flex:none}
    .fmt select{padding:0 2px}
    .vals{flex:1;display:flex;gap:1px;height:28px;border-radius:6px;overflow:hidden}
    .vals input{flex:1;width:0;min-width:0;padding:0 2px;text-align:center;background:#383838;box-shadow:inset 0 0 0 1px transparent}
    .vals input:last-child{flex:0 0 42px}
    .vals input:hover{background:#444}.vals input:focus{box-shadow:inset 0 0 0 1px #0c8ce9}
    .con{display:flex;align-items:center;gap:8px;margin-top:12px}
    .con>span:first-child{color:#b3b3b3}
    .con b{font-weight:500;flex:1;text-align:right}
    .aa{border-radius:4px;padding:1px 6px;font-weight:600}
    .aa:empty{display:none}
    .aa.ok{background:#1c4a33;color:#8fe3b4}.aa.bad{background:#5a2620;color:#ffb3a6}
    .lab.page{margin:14px 0 4px;padding-top:12px;border-top:1px solid #444}
    .toks{display:grid;grid-template-columns:1fr 1fr;gap:2px;margin:0 -4px}
    .toks button{display:flex;align-items:center;height:28px;padding:0;border-radius:6px;text-align:left;min-width:0}
    .toks button>span:last-child{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
    .toks button:hover{background:#383838}.toks button[aria-pressed=true]{background:#1f3a52}
    .pick .sw{margin-top:0;grid-template-columns:repeat(8,1fr)}
    .pick .sw button{border-radius:4px;padding:0;box-shadow:none}
    .pick .sw .swatch{display:block;width:100%;height:100%;margin:0}
    .foot{display:flex;gap:4px;align-items:center;padding:8px;border-top:1px solid #444}
    .foot .ib{width:32px;height:32px}
    .main{flex:1;height:32px;border-radius:8px;background:#0c8ce9;font-weight:600}
    .main:hover{background:#0a7bcc}.main:disabled{background:#383838;color:#8c8c8c;cursor:default}
    .note{color:#b3b3b3}
    .asks{display:grid;gap:8px;padding:8px 8px 0;border-top:1px solid #444}
    .asks+.foot{border-top:0}
    .tell{position:fixed;width:248px;pointer-events:none;display:none;gap:8px}
    .tell section{pointer-events:auto;border-radius:13px;padding:12px;display:grid;gap:10px;box-shadow:0 0 0 1px rgba(255,255,255,.08),0 12px 40px rgba(0,0,0,.35)}
    .tell h2{font-size:13px;line-height:18px;font-weight:600;display:flex;gap:8px;align-items:flex-start}
    .tell h2 i{flex:none;height:18px;display:grid;place-items:center}.tell h2 svg{display:block;width:16px;height:16px}
    .tell button{height:32px;padding:0 12px;border-radius:7px;font-weight:600;flex:none;max-width:124px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
    .tell .warn{background:#ffc04d;color:#2b1a00;max-height:min(340px,calc(100vh - 170px));overflow:auto;scrollbar-width:thin}
    .tell .row{display:flex;align-items:center;gap:8px}.tell .row+.row{border-top:1px solid rgba(43,26,0,.2);padding-top:10px}
    .tell .row{justify-content:space-between}.tell .row b{min-width:0;font-size:15px;line-height:20px;font-weight:600;display:flex;align-items:center;gap:6px;overflow-wrap:anywhere}
    .tell .row u{width:14px;height:14px;border-radius:4px;flex:none;box-shadow:inset 0 0 0 1px rgba(43,26,0,.3)}
    .tell .warn{position:relative}.tell .warn:has(.shutit) h2{padding-right:24px}.tell .shutit{position:absolute;right:8px;top:9px;width:24px;height:24px;padding:0;color:#2b1a00}.tell .shutit:hover{background:rgba(43,26,0,.12)}
    .tell .row .tok{font-size:12px;line-height:16px}.tell .link{background:#2b1a00;color:#fff;max-width:none}.tell .link:hover{background:#4a3208}
    .tell .same{background:#2c2c2c;color:#fff}.tell .same h2 i{color:#6cb8f5}
    .tell .same .go{background:#444;max-width:none}.tell .same .go:hover{background:#555}
    .tell .seg button{flex:1;height:28px;padding:0 4px;border-radius:5px;font-weight:500;max-width:none}
    .slot:empty{display:none}.slot .tell{position:static;width:auto;max-height:232px;overflow:auto;scrollbar-width:thin}.slot .tell section{box-shadow:none}.slot .tell .same{background:#383838}
    .pop:has(.slot .tell) .body{max-height:min(560px,calc(100vh - 420px))}
    .f.off{box-shadow:inset 0 0 0 1.5px #ffc04d}.f.off input,.f.off i{color:#ffc04d}
    .asks textarea{font:inherit;color:inherit;display:block;width:100%;height:32px;padding:7px 10px;border:1px solid transparent;border-radius:8px;background:#383838;outline:0;resize:none}
    .asks textarea:hover{border-color:#555}.asks textarea:focus{border-color:#0c8ce9}.asks textarea::placeholder{color:#a6a6a6}
    .job{position:fixed;left:50%;bottom:76px;transform:translateX(-50%);pointer-events:auto;display:none;max-width:min(360px,calc(100vw - 32px));width:max-content;padding:8px 8px 8px 14px;background:#2c2c2c;border-radius:13px;box-shadow:0 0 0 1px rgba(255,255,255,.08),0 8px 24px rgba(0,0,0,.35)}
    .job div{display:flex;align-items:center;gap:8px;min-height:28px}.job b{font-weight:600;margin-right:auto;padding-right:8px}.job .ib{flex:none}
    .job p{color:#c4c4c4;overflow-wrap:anywhere;margin:4px 0 0;padding:0 6px 6px 0;max-height:40vh;overflow:auto}.job p[hidden]{display:none}
    .job b:has(+[aria-expanded]){margin-right:0;padding-right:0}.job [aria-expanded]{margin-left:-4px;margin-right:auto}.job [aria-expanded=true] svg{transform:rotate(180deg)}
    .job.failed b{color:#ff9a8a}
    .job button:not(.ib){height:28px;padding:0 12px;border-radius:6px;background:#444;font-weight:500;flex:none}.job button:not(.ib):hover{background:#555}
    .spin{width:14px;height:14px;flex:none;border-radius:50%;border:2px solid #555;border-top-color:#3ea6f5;animation:spin .8s linear infinite}
    @keyframes spin{to{transform:rotate(360deg)}}
    @media (prefers-reduced-motion:reduce){.spin{animation-duration:3s}}
  ` }));

  const catcher = h("div", { class: "catch", hidden: true });
  const hoverBox = h("div", { class: "box" });
  const padBox = h("div", { class: "pad" });
  const selBox = h("div", { class: "box sel" });
  const twinLayer = h("div", { class: "gaps" });
  const gapLayer = h("div", { class: "gaps ui" });
  const sizeTag = h("div", { class: "size ui" });
  const editBtn = h("button", { onclick: () => toggle() });
  const barCopy = h("button", { onclick: () => (KEY ? applyNow() : copy(barCopy)) });
  const bar = h("div", { class: "bar ui", role: "toolbar", "aria-label": "Pretty Please" }, editBtn, barCopy);
  const pop = h("div", { class: "pop ui", role: "dialog", "aria-label": "Edit element" });
  const pick = h("div", { class: "pick ui", role: "dialog", "aria-label": "Colour picker" });
  root.append(catcher, twinLayer, hoverBox, padBox, selBox, sizeTag, gapLayer, bar, pop, pick);

  let on = false;
  let area = "layout"; // the section in use: the pink spaces only show while it is Layout
  let around = { inside: false, list: [] };
  let open4 = { padding: false, margin: false };
  let syncers = [];

  // A number you can type, step with the arrow keys, or drag by its icon.
  function number({ label, ic, letter, text, tokens, raw, get, set, unit = "", min = -Infinity, max = Infinity, step = 1, props, space }) {
    const input = h("input", { "aria-label": label, inputmode: "decimal", spellcheck: "false" });
    const clamp = (n) => round(Math.min(max, Math.max(min, n)));
    const apply = (n) => { set(clamp(n)); };
    input.addEventListener("input", () => { if (/^-?\d+(\.\d+)?$/.test(input.value.trim())) { apply(+input.value); follow(); } });
    // Typing the number that is already in the code links it as well. A gap is shared, so that takes a click.
    const field = tokens && site[tokens].length > 0 && { props, space };
    const follow = () => {
      const st = field && !space && stateOf(field);
      if (st?.state === "typed" && !st.edited && st.names.length === 1 && st.n === round(+input.value, 1)) linkTo(st.bits.filter((b) => b.state === "typed").map((b) => b.p), st.names[0], true, selected, history.at(-1)?.key);
    };
    input.addEventListener("focus", () => input.select());
    input.addEventListener("blur", () => sync());
    input.addEventListener("keydown", (e) => {
      if (e.key === "Enter") return input.blur();
      const dir = { ArrowUp: 1, ArrowDown: -1 }[e.key];
      if (!dir) return;
      e.preventDefault();
      apply((parseFloat(input.value) || 0) + dir * step * (e.shiftKey ? 10 : 1));
      input.value = round(get());
    });
    const grip = letter ? h("i", { class: "letter", title: `${label}: drag to change` }, letter) : h("i", { title: `${label}: drag to change`, html: icon(I[ic]) });
    grip.addEventListener("pointerdown", (e) => {
      e.preventDefault();
      grip.setPointerCapture(e.pointerId);
      gesture = ++gestures;
      const x0 = e.clientX, v0 = get();
      const move = (m) => apply(v0 + Math.round((m.clientX - x0) / 2) * step * (m.shiftKey ? 10 : 1));
      grip.addEventListener("pointermove", move);
      grip.addEventListener("lostpointercapture", () => grip.removeEventListener("pointermove", move), { once: true });
    });
    const box = h("label", { class: "f", title: label }, grip, input, unit && h("em", {}, unit));
    // Clicking the number shows the design system's own sizes, when it has any.
    if (tokens && site[tokens].length) {
      const open = () => openSizes({ label, tokens, box, props, space, now: raw || get, set: (n) => { set(n); input.value = text?.() ?? round(get()); } });
      input.addEventListener("click", open);
      // The gap has a menu of its own there already.
      if (!text) box.append(h("button", { class: "car more", title: "Choose a token", "aria-label": `${label}: choose a token`, "aria-haspopup": "dialog", html: icon(I.chevron, 12), onclick: () => {
        if (picker?.box === box) return hidePicker();
        open();
        focusList();
      } }));
      input.addEventListener("keydown", (e) => e.key === "Enter" && picker?.light && hidePicker());
    }
    // Beside the number: the token it follows, or a sign that it follows none.
    const mark = field && h("span", { class: "mark" });
    if (mark) input.after(mark);
    if (mark) syncers.push(() => {
      const n = (raw || get)(), st = stateOf(field), name = !text?.() && tokenIn(tokens, st, n), loose = /typed|off/.test(st.state);
      const words = name ? shortName(name) : "";
      if (mark.dataset.is !== `${st.state}${words}`) {
        mark.dataset.is = `${st.state}${words}`;
        mark.replaceChildren(...(words ? [words] : loose ? [h("i", { html: icon(I.flag, 12) })] : []));
        mark.className = `mark${words ? " to" : loose ? " loose" : ""}`;
      }
      box.title = name ? `${label}: follows ${called(name).replace(/^--/, "")}` : st.state === "typed" ? `${label}: a plain number, not linked to your token` : st.state === "off" ? `${label}: not in your design system` : label;
    });
    syncers.push(() => {
      if (root.activeElement !== input) input.value = text?.() ?? round(get());
      const e = edits.get(selected), mine = props.filter((p) => p in (e?.now || {}));
      box.classList.toggle("chg", mine.length > 0);
      box.classList.toggle("off", mine.some((p) => isOff(selected, p)));
    });
    return box;
  }
  const pxField = (label, ic, props, opts = {}) =>
    number({ label, ic, props, get: () => px(read(selected, props[0])), set: (n) => change(Object.fromEntries(props.map((p) => [p, `${n}px`]))), ...opts });
  function choice(label, prop, options, get) {
    const sel = h("select", { "aria-label": label, onchange: () => change({ [prop]: sel.value }) }, options.map(([v, t]) => h("option", { value: v }, t)));
    const box = h("div", { class: "f", title: label }, sel);
    syncers.push(() => { sel.value = get(); box.classList.toggle("chg", prop in (edits.get(selected)?.now || {})); });
    return box;
  }
  const group = (label, ...kids) => h("div", {}, h("div", { class: "lab" }, label), ...kids);

  // OLD DESIGN, switched off: the first Layout section
  //   function boxFields(name, min) {
  //     const p = (s) => `${name}-${s}`;
  //     const all = open4[name];
  //     const o = { min };
  //     const btn = h("button", { class: `ib${all ? " on" : ""}`, title: all ? "Edit two sides together" : "Edit each side", "aria-pressed": String(all), html: icon(I.sides), onclick: () => { open4[name] = !all; render(); } });
  //     const cap = name[0].toUpperCase() + name.slice(1);
  //     return group(cap, all
  //       ? h("div", { class: "row" }, pxField(`${cap} left`, "l", [p("left")], o), pxField(`${cap} top`, "t", [p("top")], o), btn, pxField(`${cap} right`, "r", [p("right")], o), pxField(`${cap} bottom`, "b", [p("bottom")], o))
  //       : h("div", { class: "row" }, pxField(`${cap} left and right`, "h", [p("left"), p("right")], o), pxField(`${cap} top and bottom`, "v", [p("top"), p("bottom")], o), btn));
  //   }
  //
  //   function layoutBody() {
  //     const el = selected, s = getComputedStyle(el), many = items(el).length > 1;
  //     const auto = around.list.some(isAuto);
  //     const spaceField = (p, i) => {
  //       const label = around.inside ? `${describe(edge(p.a, true)).kind} to ${describe(edge(p.b)).kind.toLowerCase()}` : p.axis === "v" ? (p.b.contains(el) ? "Above it" : "Below it") : p.b.contains(el) ? "Before it" : "After it";
  //       const f = number({ label: `Space: ${label}`, ic: p.axis, min: 0, props: [], get: () => round(spaceOf(p), 0), set: (n) => setSpace(p, n) });
  //       f.querySelector("input").dataset.gap = i;
  //       syncers.push(() => f.classList.toggle("chg", !!edits.get(p.b)?.now["--pp-space"]));
  //       const row = h("div", { class: "sp" }, h("span", { title: `${nameOf(edge(p.a, true))} to ${nameOf(edge(p.b))}` }, label), f);
  //       row.addEventListener("pointerenter", () => gapLayer.children[i]?.classList.add("on"));
  //       row.addEventListener("pointerleave", () => gapLayer.children[i]?.classList.remove("on"));
  //       return row;
  //     };
  //     const spacing = !around.list.length
  //       ? many && group("Space between items", h("div", { class: "row" }, pxField("Space between items", "gap", ["gap"], { min: 0 })), h("p", { class: "note", style: "margin-top:8px" }, "One gap for every column and row. Click something inside to see the space around it."))
  //       : group(around.inside ? "Space between items" : "Space around it", ...around.list.map(spaceField));
  //
  //     const sizeRow = (dim, ic, name) => {
  //       const parent = getComputedStyle(el.parentElement);
  //       const opts = [dim === "w" || /flex|grid/.test(parent.display) ? ["Fill", "Fill container"] : null, ["Hug", "Hug contents"], ["Fixed", "Fixed"]].filter(Boolean);
  //       const now = () => (edits.get(el)?.now[`--pp-${dim}`] || sizeMode(el)[dim]).split(" ")[0];
  //       if (now() === "Fill" && opts[0][0] !== "Fill") opts.unshift(["Fill", "Fill container"]);
  //       const measure = () => (dim === "w" ? el.offsetWidth : el.offsetHeight);
  //       const sel = h("select", { "aria-label": `${name} mode`, onchange: () => setSize(el, dim, sel.value, measure()) }, opts.map(([v, t]) => h("option", { value: v }, t)));
  //       const box = h("div", { class: "f" }, sel);
  //       syncers.push(() => { sel.value = now(); box.classList.toggle("chg", !!edits.get(el)?.now[`--pp-${dim}`]); });
  //       return h("div", { class: "two" }, number({ label: name, ic, min: 1, props: [`--pp-${dim}`], get: measure, set: (n) => setSize(el, dim, "Fixed", n) }), box);
  //     };
  //     const size = s.display !== "inline" && el.offsetWidth ? group("Size", h("div", { style: "display:grid;gap:8px" }, sizeRow("w", "w", "Width"), sizeRow("h", "ht", "Height"))) : null;
  //
  //     let arrangeBox = null;
  //     if (many && !/grid/.test(s.display)) {
  //       const col = () => !/flex/.test(getComputedStyle(el).display) || getComputedStyle(el).flexDirection.startsWith("column");
  //       const dir = h("div", { class: "seg", role: "group", "aria-label": "Direction" }, [["column", "down", "Stack top to bottom"], ["row", "across", "Side by side"]].map(([v, ic, t]) => h("button", { title: t, "data-v": v, html: icon(I[ic]), onclick: () => { arrange(el, { "flex-direction": v }); render(); } })));
  //       const spread = h("button", { class: "txt", title: "Push items apart to fill the space", onclick: () => { const on = /space/.test(getComputedStyle(el).justifyContent); arrange(el, { "justify-content": on ? "flex-start" : "space-between" }); render(); } }, "Spread apart");
  //       const P = ["flex-start", "center", "flex-end"], names = ["start", "middle", "end"];
  //       const nine = h("div", { class: "nine", role: "group", "aria-label": "Alignment" }, [0, 1, 2].flatMap((y) => [0, 1, 2].map((x) => h("button", { title: `Align: ${["top", "middle", "bottom"][y]} ${["left", "centre", "right"][x]}`, "data-x": x, "data-y": y, onclick: () => { const c = col(); arrange(el, { "justify-content": P[c ? y : x], "align-items": P[c ? x : y] }); } }))));
  //       const pos = (v) => (/center/.test(v) ? 1 : /end/.test(v) ? 2 : 0);
  //       syncers.push(() => {
  //         const c = getComputedStyle(el), v = col();
  //         for (const b of dir.children) b.setAttribute("aria-pressed", String((b.dataset.v === "column") === v));
  //         spread.setAttribute("aria-pressed", String(/flex/.test(c.display) && /space/.test(c.justifyContent)));
  //         const j = pos(c.justifyContent), a = pos(c.alignItems);
  //         for (const b of nine.children) b.setAttribute("aria-pressed", String(+b.dataset.x === (v ? a : j) && +b.dataset.y === (v ? j : a)));
  //       });
  //       arrangeBox = group("Direction and alignment", h("div", { class: "arr" }, h("div", {}, dir, spread), nine));
  //     }
  //     return [size, arrangeBox, spacing, auto && h("p", { class: "note" }, "These are spread apart automatically. Typing a number sets a fixed gap."), mode === "box" && boxFields("padding", 0)].filter(Boolean);
  //   }

  // ---------- the layout section, row by row as in Figma's auto layout ----------
  const tool = (ic, title, k, onclick, extra) => { const b = rowButton(ic, title, k, onclick); for (const [n, v] of Object.entries(extra || {})) b.setAttribute(n, v); return b; };

  function sizeField(el, dim, letter, name) {
    const parent = getComputedStyle(el.parentElement);
    const now = () => (edits.get(el)?.now[`--pp-${dim}`] || sizeMode(el)[dim]).split(" ")[0];
    const modes = [(dim === "w" || /flex|grid/.test(parent.display) || now() === "Fill") && "Fill", "Hug", "Fixed"].filter(Boolean);
    const measure = () => (dim === "w" ? el.offsetWidth : el.offsetHeight);
    const box = number({ label: name, letter, min: 1, props: [`--pp-${dim}`], get: measure, set: (n) => setSize(el, dim, "Fixed", n) });
    const sel = h("select", { class: "mode", "aria-label": `${name}: fill, hug or fixed`, title: "Fill container, hug contents or fixed", onchange: () => setSize(el, dim, sel.value, measure()) }, modes.map((m) => h("option", { value: m }, m)));
    box.append(sel);
    syncers.push(() => { sel.value = now(); });
    return box;
  }
  function gapField(el) {
    const auto = () => /space/.test(getComputedStyle(el).justifyContent) && /flex/.test(getComputedStyle(el).display);
    const f = number({ label: "Gap between items", ic: flowOf(el) === "row" ? "gapH" : "gapV", min: 0, tokens: "spaces", props: ["gap", "--pp-gap"], get: () => usual(gapsOf(el)), set: (n) => setGap(el, n),
      text: () => (auto() ? "Auto" : new Set(gapsOf(el)).size > 1 ? "Mixed" : null) });
    const sel = h("select", { "aria-label": "Gap: fixed or auto", onchange: () => { arrange(el, { "justify-content": sel.value }); render(); } },
      [["flex-start", "Fixed gap"], ["space-between", "Auto: between"], ["space-evenly", "Auto: evenly"], ["space-around", "Auto: around"]].map(([v, t]) => h("option", { value: v }, t)));
    f.append(h("span", { class: "drop", html: icon(I.chevron, 12) }, sel));
    syncers.push(() => { sel.value = auto() ? getComputedStyle(el).justifyContent : "flex-start"; });
    return f;
  }
  function nineBox(el) {
    const P = ["flex-start", "center", "flex-end"], col = () => flowOf(el) !== "row", auto = () => /space/.test(getComputedStyle(el).justifyContent);
    const bars = (v, a) => icon(v ? [[4, 7], [8, 10], [12, 5]].map(([y, w]) => { const x = a === 0 ? 2 : a === 1 ? 8 - w / 2 : 14 - w; return `<path d="M${x} ${y}h${w}"/>`; }).join("") : [[4, 7], [8, 10], [12, 5]].map(([x, l]) => { const y = a === 0 ? 2 : a === 1 ? 8 - l / 2 : 14 - l; return `<path d="M${x} ${y}v${l}"/>`; }).join(""), 14);
    const nine = h("div", { class: "nine", role: "group", "aria-label": "Alignment" }, [0, 1, 2].flatMap((y) => [0, 1, 2].map((x) => {
      const name = `Align ${["top", "middle", "bottom"][y]} ${["left", "centre", "right"][x]}`;
      return h("button", { title: name, "aria-label": name, "data-x": x, "data-y": y, "data-k": `nine-${x}${y}`, onclick: () => { const c = col(); arrange(el, { ...(auto() ? {} : { "justify-content": P[c ? y : x] }), "align-items": P[c ? x : y] }); render(); } });
    })));
    const pos = (v) => (/center/.test(v) ? 1 : /end/.test(v) ? 2 : 0);
    syncers.push(() => {
      const c = getComputedStyle(el), v = col(), flex = flowOf(el) !== "none", j = flex ? pos(c.justifyContent) : 0, a = flex ? pos(c.alignItems) : 0;
      for (const b of nine.children) {
        const main = v ? +b.dataset.y : +b.dataset.x, cross = v ? +b.dataset.x : +b.dataset.y;
        // With an auto gap the items spread along the whole line, so the whole line lights up.
        const on = cross === a && (auto() || main === j);
        b.setAttribute("aria-pressed", String(on));
        b.innerHTML = on ? bars(v, a) : "";
      }
    });
    return nine;
  }
  function paddingRow(open) {
    const o = { min: 0, tokens: "spaces" }, all = open4.padding;
    const sides = tool("sides", all ? "Edit two sides together" : "Edit each side", "pad-sides", () => { open4.padding = !all; render(); }, { "aria-pressed": String(all) });
    if (all) sides.classList.add("on");
    return h("div", { class: "row" }, ...(all
      ? [pxField("Padding left", "l", ["padding-left"], o), pxField("Padding top", "t", ["padding-top"], o), sides, pxField("Padding right", "r", ["padding-right"], o), pxField("Padding bottom", "b", ["padding-bottom"], o)]
      : [pxField("Padding left and right", "padH", ["padding-left", "padding-right"], o), pxField("Padding top and bottom", "padV", ["padding-top", "padding-bottom"], o), sides]));
  }
  function spaceRows(el) {
    return around.list.map((p, i) => {
      const label = around.inside ? `${describe(edge(p.a, true)).kind} to ${describe(edge(p.b)).kind.toLowerCase()}` : p.axis === "v" ? (p.b.contains(el) ? "Above it" : "Below it") : p.b.contains(el) ? "Before it" : "After it";
      const f = number({ label: `Space: ${label}`, ic: p.axis, min: 0, tokens: "spaces", props: [], space: p, get: () => round(spaceOf(p), 0), set: (n) => setSpace(p, n) });
      f.querySelector("input").dataset.gap = i;
      syncers.push(() => { f.classList.toggle("chg", !!edits.get(p.b)?.now["--pp-space"]); f.classList.toggle("off", isOff(p.b, "--pp-space")); });
      const row = h("div", { class: "sp" }, h("span", { title: `${nameOf(edge(p.a, true))} to ${nameOf(edge(p.b))}` }, label), f);
      row.addEventListener("pointerenter", () => gapLayer.children[i]?.classList.add("on"));
      row.addEventListener("pointerleave", () => gapLayer.children[i]?.classList.remove("on"));
      return row;
    });
  }
  function layoutSection() {
    const el = selected, s = getComputedStyle(el), flow = flowOf(el), svg = el.tagName.toLowerCase() === "svg";
    const many = mode === "box" && !hasOwnText(el) && items(el).length > 1, rows = [];
    if (many) {
      const flows = h("div", { class: "seg flow", role: "group", "aria-label": "Flow" }, [["none", "flowNone", "No auto layout"], ["column", "flowV", "Vertical"], ["row", "flowH", "Horizontal"], ["grid", "flowGrid", "Grid"]].map(([v, ic, t]) =>
        h("button", { title: t, "aria-label": t, "aria-pressed": String(flow === v), "data-k": `flow-${v}`, html: icon(I[ic]), onclick: () => setFlow(el, v) })));
      const wraps = s.flexWrap !== "nowrap", canWrap = /row|column/.test(flow);
      const wrap = tool("wrap", "Wrap onto a new line", "wrap", () => { arrange(el, { "flex-wrap": wraps ? "nowrap" : "wrap" }); render(); }, { "aria-pressed": String(canWrap && wraps) });
      wrap.disabled = !canWrap;
      wrap.classList.toggle("on", canWrap && wraps);
      rows.push(h("div", { class: "row wide" }, flows, wrap));
    }
    if (!svg && s.display !== "inline" && el.offsetWidth) rows.push(h("div", { class: "row" }, sizeField(el, "w", "W", "Width"), sizeField(el, "h", "H", "Height"),
      mode === "box" && tool("fit", "Resize to fit its contents", "fit", () => { gesture = ++gestures; setSize(el, "w", "Hug"); setSize(el, "h", "Hug"); gesture = 0; render(); })));
    if (many) {
      const shared = sharedGap(el);
      const gaps = shared
        ? h("div", { class: "stack" }, pxField("Gap between columns", "gapH", ["column-gap"], { min: 0, tokens: "spaces" }), pxField("Gap between rows", "gapV", ["row-gap"], { min: 0, tokens: "spaces" }))
        : h("div", { class: "stack" }, gapField(el));
      const left = flow === "grid"
        ? h("div", { class: "stack" }, number({ label: "Columns", ic: "cols", min: 1, max: 12, props: ["grid-template-columns"], get: () => columnsOf(el), set: (n) => transact("columns", el, (set) => { set(el, "grid-template-columns", undefined); if (columnsOf(el) !== n) set(el, "grid-template-columns", `repeat(${Math.round(n)}, minmax(0, 1fr))`); }) }))
        : nineBox(el);
      const each = !shared && around.inside && around.list.length > 1 && tool("sliders", "Edit each space on its own", "spaces", () => {
        closed.delete("spacing");
        render();
        pop.querySelector("[data-gap]")?.focus();
      });
      rows.push(h("div", { class: "row top" }, left, gaps, each));
    }
    if (mode === "box") rows.push(paddingRow());
    if (mode === "box" && !svg) {
      const clip = h("input", { type: "checkbox", "data-k": "clip", onchange: () => change({ overflow: clip.checked ? "hidden" : "visible" }) });
      rows.push(h("label", { class: "check" }, clip, h("span", { class: "tickbox", html: icon(I.tick, 12) }), "Clip content"));
      syncers.push(() => { clip.checked = !/^visible/.test(read(el, "overflow")); });
    }
    const on = many && flow !== "none";
    const toggleFlow = many && tool("auto", on ? "Remove auto layout" : "Use auto layout", "auto", () => setFlow(el, on ? "none" : "column"), { "aria-pressed": String(on) });
    if (toggleFlow) toggleFlow.classList.toggle("tint", on);
    return fold(on ? "Auto layout" : "Layout", toggleFlow, rows);
  }
  // Every space on its own, such as "Paragraph to box", below the auto layout box.
  const spacingSection = () => around.list.length > 0 && fold("Spacing", null, h("div", {}, ...spaceRows(selected)));

  // ---------- the colour tab ----------
  // A field that applies on Enter or when you leave it. A bad value goes back to the last good one.
  function field({ label, get, commit, step, cls }) {
    const input = h("input", { "aria-label": label, title: label, class: cls, spellcheck: "false", autocomplete: "off" });
    let shown = "", fresh = false;
    const reset = () => { shown = input.value = get(); };
    const apply = () => { if (input.value !== shown) commit(input.value); reset(); };
    input.cancel = reset;
    input.addEventListener("focus", () => { reset(); input.select(); fresh = true; });
    input.addEventListener("click", () => { if (fresh) input.select(); fresh = false; });
    input.addEventListener("blur", apply);
    input.addEventListener("keydown", (e) => {
      if (e.key === "Enter") { apply(); input.select(); }
      const dir = { ArrowUp: 1, ArrowDown: -1 }[e.key];
      if (!dir || !step) return;
      e.preventDefault();
      step(dir * (e.shiftKey ? 10 : 1));
      reset();
    });
    input.sync = () => { if (root.activeElement !== input) input.value = get(); };
    return input;
  }
  const percent = (text) => (/^\d+(\.\d+)?\s*%?$/.test(text.trim()) ? clamp(parseFloat(text) / 100) : null);
  const rowButton = (ic, title, k, onclick) => h("button", { class: "ib", title, "aria-label": title, "data-k": k, html: icon(I[ic]), onclick });

  function colourRow(paint) {
    const first = paint.uses[0], current = () => colourOf(first);
    const fill = h("u");
    const swatch = h("button", { class: "swatch", title: "Open the colour picker", "aria-label": `${paint.label} colour: open the picker`, "aria-haspopup": "dialog", "data-k": paint.id, onclick: () => (picker?.paint && samePaint(picker.paint, paint) ? closePicker() : openPicker(paint, swatch)) }, fill);
    const name = field({
      label: `${paint.label} colour, hex or token name`, cls: "name",
      get: () => { const c = current(); return labelFor(c) || c.hex.slice(1).toUpperCase(); },
      commit: (v) => { const c = parseColour(v); if (c) setColour(paint, cssOf({ hex: c.hex, a: c.token ? c.a : current().a || 1 })); },
    });
    const setAlpha = (a, key) => setColour(paint, cssOf({ hex: current().hex, a: round(a) }), key);
    const alpha = field({
      label: `${paint.label} opacity`, cls: "pct",
      get: () => String(Math.round(current().a * 100)),
      commit: (v) => { const a = percent(v); if (a !== null) setAlpha(a); },
      step: (n) => setAlpha(clamp(current().a + n / 100), `alpha-${paint.id}`),
    });
    const hidden = !!hiddenCss(first);
    const eye = rowButton(hidden ? "eyeOff" : "eye", hidden ? "Show" : "Hide", `eye-${paint.id}`, () => toggleHidden(paint));
    eye.setAttribute("aria-label", `${hidden ? "Show" : "Hide"} ${paint.label.toLowerCase()} colour`);
    const box = h("div", { class: "f paint" }, swatch, name, alpha, h("em", {}, "%"));
    const row = h("div", { class: `cr${hidden ? " off" : ""}` }, box, eye, paint.remove ? rowButton("minus", `Remove ${paint.label.toLowerCase()}`, `minus-${paint.id}`, paint.remove) : h("span"));
    if (paint.group) box.title = `Used in ${paint.uses.length} place${paint.uses.length > 1 ? "s" : ""}`;
    syncers.push(() => {
      fill.style.background = cssOf(current());
      name.sync();
      alpha.sync();
      name.title = `${labelFor(current()) ? `${labelFor(current())}, ` : ""}${current().hex.toUpperCase()}`;
      box.classList.toggle("chg", paint.uses.some((u) => u.prop in (edits.get(u.el)?.now || {})));
      box.classList.toggle("off", paint.uses.some((u) => isOff(u.el, u.prop)));
      swatch.setAttribute("aria-expanded", String(!!picker?.paint && samePaint(picker.paint, paint)));
    });
    rowPaints.push({ ...paint, focus: () => swatch.focus() });
    return row;
  }
  const imageRow = (img) => {
    const fill = h("u");
    fill.style.background = img;
    fill.style.backgroundSize = "cover";
    const label = /gradient\(/.test(img) ? "Gradient" : "Image";
    return h("div", { class: "cr" }, h("div", { class: "f paint view", title: `${label}: view only for now` }, h("span", { class: "swatch" }, fill), h("span", { class: "name" }, label)), h("span"), h("span"));
  };

  // ---------- the panel: one list of sections, chosen by what you selected ----------
  const section = (label, buttons, ...rows) => {
    const kids = rows.flat().filter(Boolean);
    return h("div", { class: `sec${kids.length ? "" : " none"}`, role: "group", "aria-label": label }, h("div", { class: "lab" }, label, h("span", { class: "acts" }, buttons)), ...kids);
  };
  // A section you can close: + when it is closed, − when it is open. It stays that way for the next element.
  const closed = new Set(["appearance", "selection colours"]);
  const fold = (label, buttons, ...rows) => {
    const id = label.replace("Auto layout", "Layout").toLowerCase(), shut = closed.has(id);
    const button = rowButton(shut ? "plus" : "minus", `${shut ? "Open" : "Close"} ${label.toLowerCase()}`, `fold-${id}`, () => { shut ? closed.delete(id) : closed.add(id); render(); });
    button.setAttribute("aria-expanded", String(!shut));
    const sec = section(label, [shut ? null : buttons, button].flat().filter(Boolean), ...rows);
    sec.classList.toggle("shut", shut);
    return sec;
  };
  const libButton = (title, k, onclick) => rowButton("lib", title, k, onclick);

  function appearanceSection() {
    const opacity = number({ label: "Opacity", ic: "opacity", unit: "%", min: 0, max: 100, props: ["opacity"], get: () => read(selected, "opacity") * 100, set: (n) => change({ opacity: String(n / 100) }) });
    const corners = mode === "box" && number({ label: "Corner radius", ic: "radius", min: 0, tokens: "radii", raw: () => px(getComputedStyle(selected).borderTopLeftRadius), props: ["border-radius"], get: () => px(read(selected, "border-radius")), set: (n) => change({ "border-radius": `${n}px` }) });
    return fold("Appearance", null, h("div", { class: "two" }, group("Opacity", opacity), corners && group("Corner radius", corners)));
  }
  function effectsSection() {
    const now = read(selected, "box-shadow"), before = edits.get(selected)?.before["box-shadow"];
    const setShadow = (v) => { transact(once(), selected, (set) => set(selected, "box-shadow", v)); render(); };
    // Tailwind and others write "no shadow" as a list of invisible ones.
    const visible = (v) => v !== "none" && (v.match(/(?:rgba?|oklab|oklch|lab|lch|hsla?|color)\([^()]*\)/g) || [v]).some((c) => toColor(c).a > 0);
    if (!visible(now)) return section("Effects", rowButton("plus", "Add shadow", "plus-shadow", () => setShadow(before && visible(before) ? before : SHADOWS[2][0])));
    const probe = h("div");
    root.append(probe);
    const options = SHADOWS.slice(1).map(([v, t]) => { probe.style.boxShadow = v; return [getComputedStyle(probe).boxShadow, `${t} shadow`]; });
    probe.remove();
    const original = before && visible(before) ? before : now;
    if (!options.some(([v]) => v === original)) options.unshift([original, "Shadow as it was"]);
    return section("Effects", null, h("div", { class: "cr" }, choice("Shadow", "box-shadow", options, () => read(selected, "box-shadow")), h("span"), rowButton("minus", "Remove shadow", "minus-shadow", () => setShadow("none"))));
  }

  function typeSection() {
    const el = selected;
    const glyph = h("span", { class: "ag" }, "Ag"), name = h("span", { class: "sn" }), size = h("span", { class: "sz" });
    const style = h("button", { class: "f pickrow", "data-k": "text-style", "aria-haspopup": "dialog", title: "Choose a text style", onclick: () => openType("Text styles", style) }, glyph, name, size);
    const fontName = h("span", { class: "sn" });
    const font = h("button", { class: "f pickrow", "data-k": "font", "aria-haspopup": "dialog", title: "Choose a font", onclick: () => openType("Fonts", font) }, fontName, h("span", { class: "car", html: icon(I.chevron, 12) }));
    const weights = { 300: "Light", 400: "Regular", 500: "Medium", 600: "Semibold", 700: "Bold", 800: "Extra bold" };
    const align = h("div", { class: "seg", role: "group", "aria-label": "Text alignment" }, ["left", "center", "right"].map((a) => h("button", { title: `Align ${a}`, "aria-label": `Align ${a}`, "data-a": a, html: icon(I[a]), onclick: () => change({ "text-align": a }) })));
    syncers.push(() => {
      const s = styleOf(el), now = edits.get(el)?.now || {};
      name.textContent = s ? s.name : "No text style";
      size.textContent = sizeLabel((p) => read(el, p));
      glyph.style.fontFamily = read(el, "font-family");
      glyph.style.fontWeight = read(el, "font-weight");
      fontName.textContent = familyName(read(el, "font-family"));
      style.classList.toggle("chg", TYPE.some((p) => p in now));
      font.classList.toggle("chg", "font-family" in now);
      font.classList.toggle("off", isOff(el, "font-family"));
      const v = read(el, "text-align").replace("start", "left").replace("end", "right");
      for (const b of align.children) b.setAttribute("aria-pressed", String(b.dataset.a === v));
    });
    return fold("Typography", libButton("Text styles on this site", "lib-type", () => openType("Text styles", style)),
      style, font,
      h("div", { class: "two" }, choice("Weight", "font-weight", Object.entries(weights), () => String(Math.min(800, Math.max(300, Math.round(read(el, "font-weight") / 100) * 100)))), pxField("Font size", "size", ["font-size"], { min: 1 })),
      h("div", { class: "two" }, group("Line height", pxField("Line height", "line", ["line-height"], { min: 0 })), group("Letter spacing", pxField("Letter spacing", "letter", ["letter-spacing"], { step: 0.1 }))),
      group("Alignment", align));
  }

  const fillPaint = () => ({ id: "background-color", label: "Fill", uses: [{ el: selected, prop: "background-color" }], remove: removeFill });
  const openLib = (paint) => () => { pickTab = "Design system"; openPicker(paint, pop.querySelector(`[data-k="${paint.id}"]`)); };
  function fillSection() {
    // As in Figma, the fill of a text is the colour of its letters.
    if (mode === "text") {
      const paint = { id: "color", label: "Fill", uses: [{ el: selected, prop: "color" }], text: true };
      return fold("Fill", libButton("Colours in the design system", "lib-fill", openLib(paint)), colourRow(paint));
    }
    const bg = getComputedStyle(selected).backgroundImage, img = bg === "none" ? null : bg, paint = fillPaint();
    if (!present(paint.uses[0])) return img ? fold("Fill", null, imageRow(img)) : section("Fill", rowButton("plus", "Add fill", "plus-fill", addFill));
    return section("Fill", libButton("Colours in the design system", "lib-fill", openLib(paint)), img && imageRow(img), colourRow(paint));
  }
  function strokeSection() {
    const el = selected, paint = { id: "border-color", label: "Stroke", uses: [{ el, prop: "border-color" }], remove: removeStroke };
    if (!present(paint.uses[0])) return section("Stroke", rowButton("plus", "Add stroke", "plus-stroke", addStroke));
    const props = strokeProps(el);
    const width = number({ label: "Stroke width", ic: "stroke", min: 0, props, get: () => px(getComputedStyle(el)[props[0] === "border-width" ? "border-top-width" : props[0]]), set: (n) => transact("stroke-width", el, (set) => { for (const p of props) set(el, p, `${n}px`); }) });
    width.firstChild.addEventListener("pointerdown", () => { gesture = ++gestures; }, true);
    return section("Stroke", libButton("Colours in the design system", "lib-stroke", openLib(paint)), colourRow(paint), h("div", { class: "cr" }, h("div", { class: "two" }, width)));
  }
  function selectionSection() {
    const el = selected;
    if (el.tagName.toLowerCase() !== "svg" && !el.children.length && !paintsText(el)) return null;
    const { groups, gradients } = coloursIn(el);
    const rows = groups.map((uses, i) => colourRow({ id: `sel-${i}`, label: "Selection", uses, group: true, text: uses.some((u) => u.prop === "color" && paintsText(u.el)) }));
    return rows.length + gradients.length > 0 && fold("Selection colours", null, rows, gradients.map(imageRow));
  }
  // A text that is also a box, like a button, keeps its box controls on the box.
  const sections = () => (mode === "text"
    ? [typeSection(), fillSection(), plain(selected) && layoutSection(), plain(selected) && spacingSection(), plain(selected) && appearanceSection()]
    : [layoutSection(), spacingSection(), appearanceSection(), fillSection(), strokeSection(), effectsSection(), selectionSection()]).filter(Boolean);

  // ---------- the pop-up beside the panel ----------
  let pickTab = "Design system";
  let typeTab = "Text styles";
  const popHead = (names, active, onpick) => {
    const tabs = h("div", { class: "pt", role: "tablist" }, names.map((n) => h("button", { role: "tab", "aria-selected": String(n === active), onclick: () => onpick(n) }, n)));
    return h("div", { class: "ph" }, tabs, h("button", { class: "ib", title: "Close (Esc)", "aria-label": "Close", html: icon(I.close), onclick: () => closePicker() }));
  };
  // Up and down move through a list, as in a menu.
  const menuList = (...kids) => {
    const list = h("div", { class: "list" }, ...kids);
    list.addEventListener("keydown", (e) => {
      const d = { ArrowDown: 1, ArrowUp: -1 }[e.key];
      if (!d) return;
      e.preventDefault();
      const all = [...list.querySelectorAll("button")];
      all[(all.indexOf(root.activeElement) + d + all.length) % all.length]?.focus();
    });
    return list;
  };
  const focusList = () => (pick.querySelector(".list [aria-pressed=true]") || pick.querySelector(".list button"))?.focus();

  // The design system's spaces or corner sizes by name, beside the number you clicked. You can keep typing.
  function openSizes({ label, tokens, box, props, space, now, set }) {
    if (picker?.box === box) return;
    hidePicker();
    const field = { props, space };
    const choose = (t, name) => {
      const st = stateOf(field);
      if (st.state === "linked" && tokenIn(tokens, st, now()) === name) return;
      gesture = ++gestures;
      set(t.px);
      linkField(field, name, t.px);
      gesture = 0;
      picker?.warn?.();
    };
    const rows = site[tokens].flatMap((t) => t.names.map((name) => {
      const shape = h("span", { class: `shape ${tokens}` }, h("u")), size = t.px > 999 ? "Full" : String(t.px);
      if (tokens === "radii") shape.firstChild.style.borderTopLeftRadius = `${Math.min(14, t.px / 2)}px`;
      else shape.firstChild.style.width = `${Math.max(2, Math.min(18, t.px / 3))}px`;
      const called = name.startsWith("--") ? name.slice(2) : t.label;
      return { t, name, called, size, b: h("button", { "data-n": t.px, title: called, onclick: () => choose(t, name) }, shape, h("span", { class: "sn" }, called), h("span", { class: "tick", html: icon(I.tick, 12) }), h("span", { class: "sz" }, size)) };
    }));
    const tip = h("div", { class: "note tip", role: "status" });
    pick.setAttribute("aria-label", `${label}: your tokens`);
    pick.replaceChildren(popHead(["Your tokens"], "Your tokens", () => {}), menuList(rows.map((r) => r.b)), tip);
    pick.style.display = "block";
    pick.scrollTop = 0;
    let said = null; // the number and state that the line under the list is about
    const say = (about, look, ...kids) => { said = about; tip.className = `note tip ${look}`; tip.replaceChildren(...kids.filter(Boolean)); };
    const plainTip = () => say(null, "", h("p", {}, "Pick one, or type any number."));
    const what = (st) => `${round(now(), 1)} ${st.state}`;
    picker = {
      light: true, box, field, top: box.getBoundingClientRect().top - 8,
      sync: () => {
        const n = now(), st = stateOf(field), t = sizeToken(tokens, n), mine = tokenIn(tokens, st, n);
        for (const r of rows) {
          const on = mine ? r.name === mine : !st.state && r.t === t;
          r.b.setAttribute("aria-pressed", String(on));
          r.b.setAttribute("aria-label", `${label}: ${r.t.px > 999 ? "fully round" : r.t.px}, ${r.called}${on && mine ? ", linked" : ""}`);
        }
        // Never keep a line, or its button, about a number that is no longer there.
        if (said !== null && said !== what(st)) plainTip();
      },
      // Said once the typing has paused. It takes the place of the card beside the panel.
      warn: () => {
        const n = round(now(), 1), st = stateOf(field), mine = tokenIn(tokens, st, n), plainly = (name) => called(name).replace(/^--/, "");
        const act = (text, run) => h("button", { onclick: () => { run(); picker?.warn?.(); } }, text);
        const shared = st.bits.some((b) => b.el !== selected && !b.edited && GAPS.includes(b.p));
        if (mine) {
          const picked = st.bits.some((b) => b.edited && choiceOf(b.el, b.key, n)?.name);
          say(what(st), "good", h("p", {}, h("b", {}, `Linked to ${plainly(mine)}. `), "If it changes, this changes too."),
            st.edited && !picked && act("Unlink", () => keepNumber(field, n)));
        } else if (/typed|kept/.test(st.state) && st.n === n) {
          const one = st.names.length === 1 && plainly(st.names[0]);
          if (!one) say(what(st), "careful", h("p", {}, h("b", {}, `${st.names.length === 2 ? "Two" : st.names.length} tokens are ${n}. `), "Pick one to link it."));
          else say(what(st), st.state === "kept" ? "" : "careful", h("p", {}, h("b", {}, "Not linked. "), `If ${one} changes later, this won’t.`),
            act(shared ? "Link all gaps" : "Link", () => linkField(field, st.names[0], n)));
        } else if (st.state === "off") {
          const near = rows.filter((r) => r.t.px <= 999).sort((a, b) => Math.abs(a.t.px - n) - Math.abs(b.t.px - n))[0];
          say(what(st), "careful", h("p", {}, h("b", {}, "Not in your design system. "), near && `Nearest is ${near.called} (${near.size}).`));
        } else plainTip();
        placePick();
      },
    };
    plainTip();
    picker.sync();
    drawTold();
    placePicker();
  }

  // Text styles and fonts this site already uses.
  function openType(which, anchor) {
    typeTab = which;
    const el = selected, back = anchor.dataset.k;
    const styles = menuList(site.styles.map((s) => {
      const ag = h("span", { class: "ag" }, "Ag");
      ag.style.fontFamily = s.props["font-family"];
      ag.style.fontWeight = s.props["font-weight"];
      return h("button", { "data-s": s.key, title: `${familyName(s.props["font-family"])} ${weightName(s.props["font-weight"])}, size ${px(s.props["font-size"])}, line height ${px(s.props["line-height"])}`, onclick: () => transact(once(), el, (set) => {
        for (const p of TYPE) remember(el, p);
        for (const p of TYPE) set(el, p, s.props[p]);
        set(el, "--pp-style", s.id);
      }) }, ag, h("span", { class: "sn" }, s.name), h("span", { class: "sz" }, sizeLabel((p) => s.props[p])));
    }));
    const fonts = menuList([...site.fonts].map(([n, v]) => {
      const label = h("span", { class: "sn" }, n);
      label.style.fontFamily = v;
      return h("button", { "data-f": n, onclick: () => transact(once(), el, (set) => set(el, "font-family", v)) }, label, h("span", { class: "tick", html: icon(I.tick, 12) }));
    }));
    const draw = () => {
      pick.setAttribute("aria-label", typeTab);
      pick.replaceChildren(popHead(["Text styles", "Fonts"], typeTab, (n) => { typeTab = n; draw(); }),
        ...(typeTab === "Fonts" ? [fonts, h("p", { class: "note tip" }, "Fonts already used on this site.")] : [styles, h("p", { class: "note tip" }, "Found on this page. Numbers are size and line height.")]));
      pick.style.display = "block";
      sync();
      placePicker();
      focusList();
    };
    picker = { top: anchor.getBoundingClientRect().top - 8, back, sync: () => {
      const key = typeKey((p) => read(el, p)), font = familyName(read(el, "font-family"));
      for (const b of styles.children) b.setAttribute("aria-pressed", String(b.dataset.s === key));
      for (const b of fonts.children) b.setAttribute("aria-pressed", String(b.dataset.f === font));
    } };
    draw();
  }

  // ---------- the colour picker ----------
  let picker = null;
  let rowPaints = [];
  let format = "Hex";
  const samePaint = (a, b) => !!a.group === !!b.group && b.uses.some((u) => u.el === a.uses[0].el && u.prop === a.uses[0].prop);

  function openPicker(paint, anchor) {
    const c0 = colourOf(paint.uses[0]);
    const st = { ...rgbToHsv(rgbOf(c0.hex)), a: c0.a };
    const hex = () => hexOf(hsvToRgb(st));
    const apply = (key) => setColour(paint, cssOf({ hex: hex(), a: round(st.a) }), key);
    const load = (c) => {
      const n = rgbToHsv(rgbOf(c.hex));
      // Greys have no hue and black has no saturation: keep the handles where they were.
      if (!n.s || !n.v) n.h = st.h;
      if (!n.v) n.s = st.s;
      Object.assign(st, n, { a: c.a });
    };
    const drag = (area, handle, inset, move) => area.addEventListener("pointerdown", (e) => {
      if (e.button) return;
      e.preventDefault();
      area.setPointerCapture(e.pointerId);
      handle.focus({ preventScroll: true });
      gesture = ++gestures;
      const at = (m) => {
        const r = area.getBoundingClientRect();
        move(clamp((m.clientX - r.left - inset) / (r.width - inset * 2)), clamp((m.clientY - r.top) / r.height));
        apply("drag");
      };
      at(e);
      area.addEventListener("pointermove", at);
      area.addEventListener("lostpointercapture", () => area.removeEventListener("pointermove", at), { once: true });
    });
    const keys = (handle, move) => handle.addEventListener("keydown", (e) => {
      const d = { ArrowRight: [1, 0], ArrowLeft: [-1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] }[e.key];
      if (!d) return;
      e.preventDefault();
      move(d[0] * (e.shiftKey ? 10 : 1), d[1] * (e.shiftKey ? 10 : 1));
      apply("arrows");
    });

    const dot = h("div", { class: "dot", role: "slider", tabindex: "0", "aria-label": "Saturation and brightness" });
    const square = h("div", { class: "square" }, dot);
    drag(square, dot, 0, (x, y) => { st.s = x; st.v = 1 - y; });
    keys(dot, (x, y) => { st.s = clamp(st.s + x / 100); st.v = clamp(st.v + y / 100); });
    const slider = (cls, label, max, move) => {
      const knob = h("div", { class: "dot", role: "slider", tabindex: "0", "aria-label": label, "aria-valuemin": "0", "aria-valuemax": String(max) });
      const rail = h("div", { class: `rail ${cls}` }, h("u"), knob);
      drag(rail, knob, 7, (x) => move(() => x));
      keys(knob, (x, y) => move((v) => clamp(v + (x + y) / max)));
      return rail;
    };
    const hue = slider("hue", "Hue", 360, (f) => { st.h = f(st.h / 360) * 360; });
    const alpha = slider("alpha", "Opacity", 100, (f) => { st.a = f(st.a); });
    const dropper = "EyeDropper" in window && h("button", { class: "ib", title: "Pick a colour from the screen", "aria-label": "Pick a colour from the screen", html: icon(I.dropper), onclick: async () => {
      let got;
      try { got = await new window.EyeDropper().open(); } catch { return; /* cancelled */ }
      if (picker?.paint === paint) setColour(paint, cssOf({ hex: toColor(got.sRGBHex).hex, a: st.a || 1 }));
    } });

    // Value fields. Each format has its own way in and out.
    const FORMATS = {
      Hex: { names: ["Hex"], get: () => [hex().slice(1).toUpperCase()] },
      RGB: { names: ["Red", "Green", "Blue"], max: [255, 255, 255], get: () => rgbOf(hex()), set: (v) => rgbToHsv(v) },
      HSL: { names: ["Hue", "Saturation", "Lightness"], max: [360, 100, 100], get: () => hsvToHsl(st), set: (v) => hslToHsv(v) },
    };
    const values = h("div", { class: "vals" });
    let inputs = [];
    const drawValues = () => {
      const F = FORMATS[format];
      const setPart = (i, n, key) => {
        const v = F.get();
        v[i] = clamp(n, 0, F.max[i]);
        const next = F.set(v);
        if (!next.s || !next.v) next.h = format === "HSL" ? v[0] : st.h;
        Object.assign(st, next);
        apply(key);
      };
      inputs = F.names.map((label, i) => field(!F.max
        ? { label, get: () => F.get()[0], commit: (t) => { const c = parseColour(t); if (c) { load({ hex: c.hex, a: c.token ? c.a : st.a || 1 }); apply(); } } }
        : { label, get: () => String(Math.round(F.get()[i])), commit: (t) => { if (/^\d+(\.\d+)?$/.test(t.trim())) setPart(i, +t); }, step: (n) => setPart(i, Math.round(F.get()[i]) + n, "arrows") }));
      inputs.push(field({ label: "Opacity %", get: () => `${Math.round(st.a * 100)}%`, commit: (t) => { const a = percent(t); if (a !== null) { st.a = a; apply(); } }, step: (n) => { st.a = clamp(st.a + n / 100); apply("arrows"); } }));
      values.replaceChildren(...inputs);
      for (const i of inputs) i.sync();
    };
    const menu = h("select", { "aria-label": "Colour format", onchange: () => { format = menu.value; drawValues(); } }, Object.keys(FORMATS).map((f) => h("option", { value: f, selected: f === format }, f)));
    drawValues();

    const contrast = paint.text && h("div", { class: "con" }, h("span", {}, "Contrast"), h("b"), h("span", { class: "aa" }));
    const pickButton = (c, title, ...kids) => h("button", { title, "aria-label": title, "data-c": keyOf(c), onclick: () => setColour(paint, cssOf(c)) }, ...kids);
    const chip = (c) => { const u = h("u"); u.style.background = cssOf(c); return h("span", { class: "swatch" }, u); };
    const tokens = menuList(site.tokens.map((t) => pickButton(t, `${t.label}, ${t.hex.toUpperCase()}`, chip(t), h("span", { class: "sn" }, t.label), h("span", { class: "sz" }, t.hex.slice(1).toUpperCase()))));
    const others = h("div", { class: "sw" }, site.others.map((c) => pickButton(c, `${c.hex.toUpperCase()}${c.a < 1 ? ` at ${Math.round(c.a * 100)}%` : ""}`, chip(c))));
    if (!site.tokens.length) pickTab = "Custom";
    const draw = () => {
      pick.setAttribute("aria-label", "Colour picker");
      pick.replaceChildren(...[
        popHead(["Design system", "Custom"], pickTab, (n) => { pickTab = n; draw(); }),
        ...(pickTab === "Custom"
          ? [square, h("div", { class: "pr" }, dropper, h("div", { class: "rails" }, hue, alpha)), h("div", { class: "pr" }, h("div", { class: "f fmt" }, menu), values), contrast]
          : [site.tokens.length ? tokens : h("p", { class: "note" }, "This site has no named colours yet."), contrast, site.others.length > 0 && h("div", { class: "lab page" }, "Other colours on this page"), site.others.length > 0 && others]),
      ].filter(Boolean));
      pick.style.display = "block";
      pick.scrollTop = 0;
      sync();
      placePicker();
      pickTab === "Custom" ? dot.focus({ preventScroll: true }) : focusList();
    };

    picker = { paint, top: (anchor || pop).getBoundingClientRect().top - 8, sync: () => {
      const c = colourOf(paint.uses[0]);
      // Changed from outside, by undo or by typing in the panel.
      if ((c.hex !== hex() || c.a !== round(st.a)) && (c.a || st.a)) load(c);
      const solid = hex();
      square.style.setProperty("--hue", `hsl(${st.h} 100% 50%)`);
      Object.assign(dot.style, { left: `${st.s * 100}%`, top: `${(1 - st.v) * 100}%`, background: solid });
      dot.setAttribute("aria-valuetext", `Saturation ${Math.round(st.s * 100)}%, brightness ${Math.round(st.v * 100)}%`);
      dot.setAttribute("aria-valuenow", String(Math.round(st.s * 100)));
      for (const [rail, v, max] of [[hue, st.h / 360, 360], [alpha, st.a, 100]]) {
        rail.lastChild.style.left = `calc(7px + (100% - 14px) * ${v})`;
        rail.lastChild.setAttribute("aria-valuenow", String(Math.round(v * max)));
      }
      hue.lastChild.style.background = `hsl(${st.h} 100% 50%)`;
      alpha.firstChild.style.background = `linear-gradient(90deg, transparent, ${solid})`;
      for (const i of inputs) i.sync();
      for (const b of [...tokens.children, ...others.children]) b.setAttribute("aria-pressed", String(b.dataset.c === keyOf(c)));
      if (contrast) {
        const r = contrastOf(paint.uses.filter((u) => u.prop === "color" && paintsText(u.el)));
        const [, ratio, badge] = contrast.children, ok = r && !r.unknown && r.ratio >= r.need;
        // Rounded down, so 4.49 never reads as a pass.
        ratio.textContent = !r || r.unknown ? "Can’t tell over an image" : `${(Math.floor(r.ratio * 100) / 100).toFixed(2)} : 1`;
        badge.textContent = !r || r.unknown ? "" : ok ? "AA pass" : "AA fail";
        badge.className = `aa ${ok ? "ok" : "bad"}`;
        contrast.title = r && !r.unknown ? `Needs ${r.need} : 1 at this text size${r.several ? ". Measured on the hardest part of the gradient" : ""}` : "";
      }
    } };
    draw();
  }
  function hidePicker() {
    // The card beside the panel takes over from the line in the list.
    if (picker?.light) { clearTimeout(telling); telling = setTimeout(drawTold, 0); }
    picker = null;
    pick.style.display = "none";
    pick.replaceChildren();
    placeTell();
  }
  function closePicker() {
    if (picker.light) {
      const back = pick.contains(root.activeElement) && picker.box?.querySelector(".more");
      hidePicker();
      return back && back.focus();
    }
    const { paint, back } = picker;
    hidePicker();
    if (!selected) return;
    render();
    // Back to the swatch it came from. A selection's rows may have merged since.
    if (paint) rowPaints.find((r) => samePaint(paint, r))?.focus();
    else pop.querySelector(`[data-k="${back}"]`)?.focus();
  }
  // Beside the panel, on the side that hides least of the element, and never off the screen.
  function placePicker() {
    placePick();
    placeTell();
  }
  function placePick() {
    if (!picker) return;
    const r = pop.getBoundingClientRect(), s = selected.getBoundingClientRect(), w = pick.offsetWidth, g = 8;
    const t = pick.offsetHeight, low = Math.max(8, innerHeight - t - 8), level = clamp(picker.top, 8, low);
    const covers = (x) => Math.max(0, Math.min(x + w, s.right) - Math.max(x, s.left));
    // The warning cards keep their place: the list opens on the other side of the panel, or under them.
    const k = tell.parentNode === root && tell.childElementCount && home.el === selected ? tell.getBoundingClientRect() : null;
    const hits = (x, y) => !!k && k.width > 0 && x < k.right + g && x + w > k.left - g && y < k.bottom + g && y + t > k.top - g;
    const spots = [r.right + g, r.left - g - w].filter((v) => v >= 8 && v + w <= innerWidth - 8).flatMap((x) => [[x, level], ...(k ? [[x, clamp(k.bottom + g, 8, low)]] : [])]);
    const [x, y] = spots.sort((m, n) => hits(...m) - hits(...n) || covers(m[0]) - covers(n[0]))[0] || [clamp(r.right + g, 8, Math.max(8, innerWidth - w - 8)), level];
    pick.style.left = `${x}px`;
    pick.style.top = `${y}px`;
  }

  const SHADOWS = [["none", "None"], ["0 1px 3px rgba(0,0,0,.16)", "Small"], ["0 6px 16px rgba(0,0,0,.16)", "Medium"], ["0 16px 40px rgba(0,0,0,.22)", "Large"]];
  // OLD DESIGN, switched off: the bodies of the four tabs
  //   const TABS = {
  //     layout: { label: "Layout", props: /^(padding|gap|--pp|display|flex-direction|align-items|justify)/, body: layoutBody },
  //     text: { label: "Text", props: /^(font|line|letter|text)/, body: () => {
  //       if (!hasOwnText(selected)) return [h("p", { class: "note" }, "This is a container. Click the text inside it to change its font.")];
  //       const fonts = new Map(site.fonts);
  //       const now = read(selected, "font-family");
  //       fonts.set(familyName(now), now);
  //       const weights = { 300: "Light", 400: "Regular", 500: "Medium", 600: "Semibold", 700: "Bold", 800: "Extra bold" };
  //       const align = h("div", { class: "seg", role: "group", "aria-label": "Text alignment" }, ["left", "center", "right"].map((a) => h("button", { title: `Align ${a}`, "data-a": a, html: icon(I[a]), onclick: () => change({ "text-align": a }) })));
  //       syncers.push(() => {
  //         const v = read(selected, "text-align").replace("start", "left").replace("end", "right");
  //         for (const b of align.children) b.setAttribute("aria-pressed", String(b.dataset.a === v));
  //       });
  //       return [
  //         choice("Font", "font-family", [...fonts].map(([n, v]) => [v, n]), () => read(selected, "font-family")),
  //         h("div", { class: "two" }, choice("Weight", "font-weight", Object.entries(weights), () => String(Math.min(800, Math.max(300, Math.round(read(selected, "font-weight") / 100) * 100)))), pxField("Font size", "size", ["font-size"], { min: 1 })),
  //         h("div", { class: "two" }, pxField("Line height", "line", ["line-height"], { min: 0 }), pxField("Letter spacing", "letter", ["letter-spacing"], { step: 0.1 })),
  //         align,
  //       ];
  //     } },
  //     color: { label: "Colour", props: /(color|^fill|^stroke|^border-(\w+-)?width)$/, body: colourBody },
  //     shape: { label: "Shape", props: /^(border-(radius|width)|box|opacity)/, body: () => {
  //       const cur = read(selected, "box-shadow");
  //       const probe = h("div");
  //       root.append(probe);
  //       const norm = SHADOWS.map(([v, t]) => { probe.style.boxShadow = v; return [getComputedStyle(probe).boxShadow, t]; });
  //       probe.remove();
  //       const original = edits.get(selected)?.before["box-shadow"] ?? cur;
  //       if (!norm.some(([v]) => v === original)) norm.unshift([original, "As it is now"]);
  //       return [
  //         h("div", { class: "two" },
  //           group("Corners", pxField("Corner radius", "radius", ["border-radius"], { min: 0 })),
  //           group("Border", pxField("Border width", "stroke", ["border-width"], { min: 0 }))),
  //         h("div", { class: "two" },
  //           group("Opacity", number({ label: "Opacity", ic: "opacity", unit: "%", min: 0, max: 100, props: ["opacity"], get: () => read(selected, "opacity") * 100, set: (n) => change({ opacity: String(n / 100) }) })),
  //           group("Shadow", choice("Shadow", "box-shadow", norm, () => read(selected, "box-shadow")))),
  //       ];
  //     } },
  //   };
  // ---------- hold for before ----------
  // OLD DESIGN, switched off: the preview picture's frame
  //   const prev = h("div", { class: "prev" });
  //   const stage = h("div", { class: "stage" });
  //   const cmp = h("button", { class: "cmp", title: "Hold to see how it was" }, "Hold for before");
  //   prev.append(stage, cmp);
  const cmp = h("button", { class: "ib", title: "Hold to see how it was before", "aria-label": "Hold to see how it was before", html: icon(I.before) });
  let peeking = false;
  const peek = (v) => {
    if (!selected || peeking === v) return;
    peeking = v;
    // Selection colours change things inside it too.
    for (const [el, e] of edits) if (selected.contains(el)) for (const p of Object.keys(e.now)) {
      if (v) { const [val, pr] = e.inline[p]; val ? el.style.setProperty(p, val, pr) : el.style.removeProperty(p); }
      else el.style.setProperty(p, e.now[p], "important");
    }
    cmp.classList.toggle("on", v);
    // cmp.textContent = v ? "Before" : "Hold for before"; // OLD DESIGN
    // drawPreview(); // OLD DESIGN
  };
  cmp.addEventListener("pointerdown", (e) => { cmp.setPointerCapture(e.pointerId); peek(true); });
  cmp.addEventListener("lostpointercapture", () => peek(false));
  cmp.addEventListener("keydown", (e) => (e.key === " " || e.key === "Enter") && peek(true));
  cmp.addEventListener("keyup", () => peek(false));
  cmp.addEventListener("blur", () => peek(false));

  // OLD DESIGN, switched off: drawing the preview picture
  //   // A picture of the element: a copy with its computed styles written in.
  //   function copyOf(el) {
  //     let left = 160;
  //     const walk = (node) => {
  //       if (node.nodeType === 3) return document.createTextNode(node.textContent);
  //       if (node.nodeType !== 1 || /^(SCRIPT|STYLE|IFRAME|VIDEO|CANVAS|NOSCRIPT|OBJECT|EMBED)$/.test(node.tagName) || left-- <= 0) return null;
  //       const c = node.cloneNode(false);
  //       for (const a of [...c.attributes]) if (/^(id|on.*|autoplay|loading|srcset|name)$/i.test(a.name)) c.removeAttribute(a.name);
  //       if (node.currentSrc) c.src = node.currentSrc;
  //       const s = getComputedStyle(node);
  //       let css = "";
  //       for (const p of s) if (!p.startsWith("--")) css += `${p}:${s.getPropertyValue(p)};`;
  //       c.style.cssText = css + "transition:none;animation:none;";
  //       for (const k of node.childNodes) { const kid = walk(k); if (kid) c.append(kid); }
  //       return c;
  //     };
  //     return walk(el);
  //   }
  //   const backdrop = (el) => {
  //     for (let n = el.parentElement; n; n = n.parentElement) {
  //       const bg = getComputedStyle(n).backgroundColor;
  //       if (toColor(bg).a === 1) return bg;
  //     }
  //     return "#fff";
  //   };
  //   function drawPreview() {
  //     if (!selected) return;
  //     const r = selected.getBoundingClientRect();
  //     const c = copyOf(selected);
  //     if (!c) return;
  //     // One spare pixel, so a rounded-down width can't wrap the text.
  //     let w = Math.ceil(r.width / (selected.offsetWidth ? r.width / selected.offsetWidth : 1)) + 1;
  //     const ht = selected.offsetHeight || r.height;
  //     const s = getComputedStyle(selected);
  //     // A plain text block is often far wider than its words: show just the words.
  //     if (hasOwnText(selected) && toColor(s.backgroundColor).a === 0 && !px(s.borderTopWidth) && !/right|end|center/.test(s.textAlign)) {
  //       const range = document.createRange();
  //       range.selectNodeContents(selected);
  //       w = Math.min(w, Math.ceil(range.getBoundingClientRect().width + px(s.paddingLeft) + px(s.paddingRight)) + 1);
  //     }
  //     c.style.position = "static";
  //     c.style.margin = "0";
  //     c.style.transform = "none";
  //     c.style.translate = "none";
  //     c.style.width = `${w}px`;
  //     c.style.height = `${ht}px`;
  //     c.style.boxSizing = "border-box";
  //     const scale = Math.min(1, 224 / w, 88 / ht);
  //     stage.replaceChildren(c);
  //     stage.style.width = `${w}px`;
  //     stage.style.transform = `scale(${scale}) translate(-50%,-50%)`;
  //     prev.style.background = backdrop(selected);
  //   }
  // ---------- changing the code ----------
  const KEY = window.__prettypleaseKey; // given by the plugin; without it there is only the prompt
  let job = null, canUndo = false, watching = false;
  const working = () => job?.state === "running" || job?.state === "stopping" || job?.state === "sending";
  async function ask(what, data) {
    const res = await fetch(`/__prettyplease/${what}`, { method: data ? "POST" : "GET", headers: { "x-prettyplease-key": KEY, "content-type": "application/json" }, body: data && JSON.stringify(data) });
    if (!res.ok && res.status !== 409) throw new Error(`Pretty Please answered ${res.status}`);
    return res.json();
  }
  const jobBox = h("div", { class: "job ui", role: "status" });
  root.append(jobBox);
  const seen = (id) => { try { if (id) sessionStorage.setItem("prettyplease-seen", id); return +sessionStorage.getItem("prettyplease-seen"); } catch { return 0; } };
  function drawJob() {
    const TITLE = { sending: "Making it pretty", running: "Making it pretty", stopping: "Stopping", done: "Done", nothing: "Nothing was changed", failed: "That didn’t work", stopped: "Stopped", undone: "Undone" };
    jobBox.style.display = job ? "block" : "none";
    if (!job) return;
    const about = [job.message, job.files?.join(", ")].filter(Boolean).join(" "), good = job.state === "done" || job.state === "undone";
    // Good news stays short, with the details folded away. Anything else shows its reason straight away.
    const more = !working() && about && h("p", { id: "job-more", hidden: good }, about);
    const fold = good && more && h("button", { class: "ib", title: "What changed", "aria-label": "What changed", "aria-expanded": "false", "aria-controls": "job-more", html: icon(I.chevron), onclick: () => {
      more.hidden = !more.hidden;
      fold.setAttribute("aria-expanded", String(!more.hidden));
    } });
    jobBox.className = `job ui ${job.state}`;
    jobBox.replaceChildren(...[h("div", {}, ...[working() && h("span", { class: "spin" }), h("b", {}, TITLE[job.state]), fold,
      job.state === "running" && h("button", { onclick: () => step("stop") }, "Stop"),
      job.state === "done" && h("button", { onclick: () => step("undo") }, "Undo"),
      !working() && h("button", { class: "ib", "aria-label": "Dismiss", html: icon(I.close), onclick: () => { seen(job.id); job = null; drawJob(); } })].filter(Boolean)), more].filter(Boolean));
  }
  function settle(now) {
    const was = job;
    ({ job, canUndo } = now);
    // The code now has the changes, so take the preview off the page.
    if (job?.state === "done" && was?.id === job.id && was.mine) { selected && select(null); resetAll(); site = null; }
    if (was?.mine && job && was.id === job.id) job.mine = true;
    drawJob();
    sync();
  }
  async function watch() {
    if (watching) return;
    watching = true;
    let misses = 0;
    while (working() && misses < 20) {
      await new Promise((r) => setTimeout(r, 600));
      try {
        const now = await ask("job");
        // Give the page a moment to load the new code before the preview goes.
        if (now.job?.state === "done") await new Promise((r) => setTimeout(r, 500));
        settle(now);
        misses = 0;
      } catch { misses++; }
    }
    if (working()) { job = { state: "failed", message: "The dev server stopped answering." }; drawJob(); sync(); }
    watching = false;
  }
  async function step(what) {
    try { settle(await ask(what, {})); } catch (e) { job = { state: "failed", message: e.message }; drawJob(); }
    // The page is about to change under it, so close what is selected before forgetting the styles it shows.
    if (what === "undo") { if (selected) select(null); site = null; }
    sync();
    watch();
  }
  async function applyNow() {
    if (working() || !countChanges()) return;
    root.activeElement?.blur();
    job = { state: "sending", mine: true };
    if (selected) select(null); // out of the way, so the page can be seen changing
    drawJob();
    sync();
    try {
      await findPlaces();
      const now = await ask("apply", { prompt: prompt(true) });
      now.job.mine = true;
      settle(now);
    } catch (e) { job = { state: "failed", message: e.message }; drawJob(); sync(); }
    watch();
  }
  // A reload in the middle must not lose track of it.
  if (KEY) ask("job").then((now) => { if (now.job && now.job.id !== seen()) { settle(now); watch(); } else canUndo = now.canUndo; }).catch(() => {});

  // ---------- drawing the pop-up ----------
  const undoBtn = h("button", { class: "ib", title: "Undo (⌘Z)", "aria-label": "Undo", html: icon(I.undo), onclick: undo });
  const mainBtn = h("button", { class: "main", onclick: () => (KEY ? applyNow() : copy(mainBtn)) });
  const copyBtn = h("button", { class: "ib", title: "Copy as a prompt instead", "aria-label": "Copy as a prompt instead", html: icon(I.copy), onclick: () => copy(copyBtn) });
  const which = h("div", { class: "seg which", role: "group", "aria-label": "Which copies to change" }, [false, true].map((v) => h("button", { onclick: () => { everywhere = v; sync(); } })));
  const tell = h("div", { class: "tell ui", role: "status" }), slot = h("div", { class: "slot" });
  root.append(tell);
  let twins = [], copiesNow = 0, shown = 0, telling = 0, told = "", home = {};
  // Two cards of their own beside the panel: what isn't in the design system, and what else is like this.
  function drawTold() {
    const off = selected ? strays() : [], n = selected && twins.length ? Math.max(1, copiesNow - 1) : 0;
    // One message at a time: what the open list says about its own number isn't said here too.
    const there = picker?.warn && selected ? stateOf(picker.field).bits : [], found = findings().filter((f) => !f.props.some((p) => there.some((b) => b.el === selected && b.p === p)));
    const typed = found.filter((f) => f.state === "typed"), strange = found.filter((f) => f.state === "off");
    for (const b of there) {
      const e = edits.get(b.el), x = b.state === "off" && b.edited && stray(b.el, e, b.key), i = x ? off.findIndex((o) => o.what === `${x.name} ${x.value}`) : -1;
      if (i >= 0) off.splice(i, 1);
    }
    picker?.warn?.();
    for (const f of strange) { const value = String(f.n), what = `${f.name} ${value}`; if (!off.some((x) => x.what === what)) off.push({ name: f.name, value, what }); }
    const now = JSON.stringify([off.map((x) => x.what), found, n, everywhere]);
    if (now !== told) {
      told = now;
      const title = (i, text) => h("h2", {}, h("i", { html: icon(i) }), text);
      const close = (list) => list.length > 0 && h("button", { class: "ib shutit", title: "Dismiss", "aria-label": "Dismiss", html: icon(I.close), onclick: () => dismiss(list) });
      tell.replaceChildren(
        ...typed.map((f) => h("section", { class: "warn" }, title(I.flag, `${f.name} is ${f.value}, but not linked to your token`), close([f]),
          h("div", { class: "row" }, h("span", {}, "Matches"), h("b", { class: "tok" }, f.names.length > 1 ? `${f.names.length} tokens` : called(f.names[0]))),
          h("p", {}, "If the token changes later, this won’t."),
          ...f.names.slice(0, 4).map((name) => h("button", { class: "link", onclick: () => linkTo(f.props, name) }, f.names.length > 1 ? `Link to ${called(name)}` : "Link to token")))),
        ...(off.length ? [h("section", { class: "warn" }, title(I.flag, off.length > 1 ? `${off.length} not in your design system` : "Not in your design system"), close(strange),
          ...off.map((x) => h("div", { class: "row" }, h("span", {}, x.name), h("b", {}, x.css && h("u", { style: `background:${x.css}` }), x.value))))] : []),
        ...(n ? [h("section", { class: "same" }, title(I.copies, everywhere ? `${n} other${n > 1 ? "s" : ""} will change too` : `${n} other${n > 1 ? "s" : ""} like this on the page`), which,
          h("button", { class: "go", onclick: () => { twins[shown++ % twins.length]?.scrollIntoView({ block: "center", behavior: "smooth" }); } }, n > 1 ? "Show me the next one" : "Show me"))] : []));
    }
    placeTell();
  }
  // Level with the top of the panel, on the side that hides least, and it stays on that side for as long as the
  // same element is selected. Where there is no room, such as on a phone, it goes back inside.
  function placeTell() {
    if (!selected || !tell.childElementCount) { tell.style.display = "none"; return; }
    tell.style.display = "grid";
    if (tell.parentNode !== root) root.append(tell);
    const r = pop.getBoundingClientRect(), w = tell.offsetWidth, t = tell.offsetHeight, g = 8;
    const k = picker && pick.getBoundingClientRect(), s = selected.getBoundingClientRect();
    const over = (x, b) => Math.max(0, Math.min(x + w, b.right) - Math.max(x, b.left)) * Math.max(0, Math.min(y + t, b.bottom) - Math.max(y, b.top));
    const y = clamp(r.top, 8, Math.max(8, innerHeight - t - 8)), at = (side) => (side ? r.left - g - w : r.right + g);
    const fits = (side) => at(side) >= 8 && at(side) + w <= innerWidth - 8;
    if (home.el !== selected || !fits(home.side)) {
      const others = twins.map((el) => el.getBoundingClientRect()), cost = (side) => over(at(side), s) * 3 + others.reduce((n, b) => n + over(at(side), b), 0);
      const [side] = [0, 1].filter((v) => fits(v) && !(k && over(at(v), k))).sort((a, b) => cost(a) - cost(b));
      home = side === undefined ? {} : { el: selected, side };
    }
    if (home.el && !(k && over(at(home.side), k))) {
      tell.style.left = `${at(home.side)}px`;
      tell.style.top = `${y}px`;
    } else if (k) tell.style.display = "none"; // the list that is open needs the room
    else {
      slot.append(tell);
      const low = pop.getBoundingClientRect().bottom - (innerHeight - 8);
      if (low > 0) pop.style.top = `${Math.max(8, r.top - low)}px`;
    }
  }
  function findTwins(n) {
    const els = KEY && n && selected ? [...blocks().keys()] : [], groups = els.map(alike);
    const most = groups.reduce((a, b) => (b.length > a.length ? b : a), []);
    twins = [...new Set(groups.flat())].filter((x) => !els.includes(x)).slice(0, 80);
    copiesNow = most.length;
    if (twinLayer.children.length !== twins.length) twinLayer.replaceChildren(...twins.map(() => h("div", { class: "box twin" })));
    for (const b of twinLayer.children) b.classList.toggle("also", everywhere);
  }
  function askBox() {
    const el = selected, t = h("textarea", { rows: 1, "data-k": "ask", placeholder: "Or say what to change…", "aria-label": "Say what to change" });
    const grow = () => { t.style.height = "32px"; t.style.height = `${Math.min(96, t.scrollHeight)}px`; };
    t.value = notes.get(el) || "";
    t.addEventListener("input", () => { t.value.trim() ? notes.set(el, t.value) : notes.delete(el); grow(); sync(); });
    t.addEventListener("keydown", (e) => { if (e.key === "Enter" && !e.shiftKey && !e.isComposing) { e.preventDefault(); KEY ? applyNow() : copy(mainBtn); } });
    return t;
  }

  function render() {
    if (picker?.light) hidePicker();
    const focused = root.activeElement?.dataset.k, body = pop.querySelector(".body"), scroll = body?.of === selected && body.mode === mode ? body.scrollTop : 0;
    syncers = [];
    rowPaints = [];
    around = pairsFor(selected);
    drawGaps();
    const d = describe(selected);
    const parent = selected.parentElement, atTop = mode === "box" && (!parent || parent === document.body);
    const head = h("div", { class: "head" },
      h("b", {}, mode === "text" && !plain(selected) ? "Text" : d.kind), h("span", {}, d.text),
      h("button", { class: "ib", title: "Select what it sits in (Shift+Enter)", "aria-label": "Select what it sits in", disabled: atTop, html: icon(I.up), onclick: goOut }),
      h("button", { class: "ib", title: "Close (Esc)", "aria-label": "Close", html: icon(I.close), onclick: () => select(null) }));
    head.addEventListener("pointerdown", (e) => {
      if (e.target.closest("button")) return;
      head.setPointerCapture(e.pointerId);
      const r = pop.getBoundingClientRect(), dx = e.clientX - r.left, dy = e.clientY - r.top;
      const move = (m) => { pop.style.left = `${Math.max(0, Math.min(innerWidth - r.width, m.clientX - dx))}px`; pop.style.top = `${Math.max(0, Math.min(innerHeight - 40, m.clientY - dy))}px`; placePicker(); };
      head.addEventListener("pointermove", move);
      head.addEventListener("lostpointercapture", () => head.removeEventListener("pointermove", move), { once: true });
    });
  // OLD DESIGN, switched off: the four tabs
  //     const tabs = h("div", { class: "tabs", role: "tablist" }, Object.entries(TABS).map(([k, t]) =>
  //       h("button", { role: "tab", "aria-selected": String(k === tab), "data-t": k, onclick: () => { tab = k; render(); root.querySelector(`[data-t=${k}]`).focus(); } }, t.label)));
  //     tabs.addEventListener("keydown", (e) => {
  //       const dir = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
  //       if (!dir) return;
  //       const ks = Object.keys(TABS);
  //       tab = ks[(ks.indexOf(tab) + dir + ks.length) % ks.length];
  //       render();
  //       root.querySelector(`[data-t=${tab}]`).focus();
  //     });
  //     syncers.push(() => {
  //       const now = Object.keys(edits.get(selected)?.now || {});
  //       for (const b of tabs.children) b.classList.toggle("has", now.some((p) => TABS[b.dataset.t].props.test(p)) || (b.dataset.t === "color" && [...edits.values()].some((e) => Object.entries(e.now).some(([p, v]) => e.via?.[`${p}|${v}`] === selected))));
  //     });
    // pop.replaceChildren(head, prev, tabs, h("div", { class: "body", role: "tabpanel" }, TABS[tab].body().filter(Boolean)), h("div", { class: "foot" }, undoBtn, mainBtn)); // OLD DESIGN
    const list = h("div", { class: "body" }, sections());
    const using = (e) => { const s = e.target.closest?.(".sec"); if (s) area = s.getAttribute("aria-label").toLowerCase().replace(/^(auto layout|spacing)$/, "layout"); };
    for (const t of ["pointerover", "focusin"]) list.addEventListener(t, using);
    list.addEventListener("focusin", (e) => picker?.light && !picker.box.contains(e.target) && hidePicker());
    pop.replaceChildren(head, list, h("div", { class: "asks" }, askBox(), slot), h("div", { class: "foot" }, undoBtn, cmp, KEY && copyBtn, mainBtn));
    sync();
    const fresh = pop.querySelector(".body");
    Object.assign(fresh, { of: selected, mode, scrollTop: scroll });
    if (focused) pop.querySelector(`[data-k="${focused}"]`)?.focus({ preventScroll: true });
    // Taller tabs mustn't run off the bottom.
    const over = pop.getBoundingClientRect().bottom - (innerHeight - 8);
    if (over > 0 && pop.style.top) pop.style.top = `${Math.max(8, parseFloat(pop.style.top) - over)}px`;
    if (picker?.paint && !picker.paint.uses.some(present)) hidePicker();
    placePicker();
  }
  // The pink spaces on the page: drag one, or click it to type.
  function drawGaps() {
    gapLayer.replaceChildren(...around.list.map((p, i) => {
      const g = h("div", { class: `gap ${p.axis}`, title: "Drag to change this space" }, h("span"));
      g.addEventListener("pointerdown", (e) => {
        e.preventDefault();
        g.setPointerCapture(e.pointerId);
        g.classList.add("on");
        const at = (m) => (p.axis === "v" ? m.clientY : m.clientX), from = at(e), was = Math.round(spaceOf(p));
        const move = (m) => at(m) !== from && setSpace(p, was + Math.round(at(m) - from));
        g.addEventListener("pointermove", move);
        g.addEventListener("lostpointercapture", () => {
          g.removeEventListener("pointermove", move);
          g.classList.remove("on");
          area = "layout";
          if (closed.delete("spacing")) render();
          root.querySelector(`[data-gap="${i}"]`)?.focus();
        }, { once: true });
      });
      return g;
    }));
  }
  function trackGaps() {
    const show = selected?.isConnected && area === "layout";
    gapLayer.style.display = show ? "" : "none";
    if (show) around.list.forEach((p, i) => {
      const g = gapLayer.children[i], a = p.a.getBoundingClientRect(), b = p.b.getBoundingClientRect(), v = p.axis === "v";
      if (!g) return;
      const space = v ? b.top - a.bottom : b.left - a.right;
      const thick = Math.max(space, 6), start = (v ? a.bottom : a.right) - (thick - space) / 2;
      const lo = v ? Math.min(a.left, b.left) : Math.min(a.top, b.top), hi = v ? Math.max(a.right, b.right) : Math.max(a.bottom, b.bottom);
      Object.assign(g.style, v ? { left: `${lo}px`, width: `${hi - lo}px`, top: `${start}px`, height: `${thick}px` } : { top: `${lo}px`, height: `${hi - lo}px`, left: `${start}px`, width: `${thick}px` });
      const label = isAuto(p) ? "Auto" : String(Math.round(space));
      if (g.firstChild.textContent !== label) g.firstChild.textContent = label;
    });
  }
  function sync() {
    if (selected && !selected.isConnected) return select(null);
    if (selected) { for (const s of syncers) s(); picker?.sync(); }
    const n = countChanges();
    undoBtn.disabled = working() || !(history.length || canUndo);
    undoBtn.title = history.length || !canUndo ? "Undo (⌘Z)" : "Undo the last change in your code (⌘Z)";
    mainBtn.disabled = !n || working();
    copyBtn.disabled = !n;
    findTwins(n);
    const same = copiesNow;
    if (!selected) tell.style.display = "none";
    // Wait for a pause in the typing or dragging, so the panel doesn't jump.
    clearTimeout(telling);
    telling = setTimeout(drawTold, picker?.warn ? 600 : 250);
    [...which.children].forEach((b, i) => { b.textContent = i ? `All ${same}` : "Only this one"; b.setAttribute("aria-pressed", String(everywhere === !!i)); });
    // The bar below the page says what Claude is doing, so the buttons don't say it again.
    if (KEY) mainBtn.textContent = n ? `Apply to code · ${n}` : "No changes yet";
    else if (!mainBtn.dataset.busy) mainBtn.textContent = n ? `Copy prompt · ${n} change${n > 1 ? "s" : ""}` : "Change something first";
    barCopy.style.display = n && !working() ? "" : "none";
    if (!barCopy.dataset.busy) barCopy.textContent = KEY ? `Apply to code · ${n}` : `Copy prompt · ${n}`;
    barCopy.disabled = working();
    editBtn.className = on ? "on" : "";
    editBtn.innerHTML = icon(on ? I.pointer : I.pencil);
    editBtn.title = on ? "Stop editing (Esc)" : "";
    on ? editBtn.setAttribute("aria-label", "Stop editing") : editBtn.removeAttribute("aria-label");
    if (!on) editBtn.append("Edit");
  }
  function place() {
    const r = selected.getBoundingClientRect();
    const w = 264, ht = pop.offsetHeight, g = 12;
    const fitsY = Math.max(8, Math.min(innerHeight - ht - 8, r.top + r.height / 2 - ht / 2));
    const fitsX = Math.max(8, Math.min(innerWidth - w - 8, r.left));
    const [x, y] =
      r.right + g + w < innerWidth ? [r.right + g, fitsY]
      : r.left - g - w > 0 ? [r.left - g - w, fitsY]
      : r.bottom + g + ht < innerHeight ? [fitsX, r.bottom + g]
      : r.top - g - ht > 0 ? [fitsX, r.top - g - ht]
      : [innerWidth - w - 16, Math.max(8, innerHeight - ht - 72)];
    pop.style.left = `${x}px`;
    pop.style.top = `${y}px`;
    placePicker();
  }
  function select(el, as = "box") {
    peek(false);
    const moved = el !== selected;
    if (moved || as !== mode) { hidePicker(); area = as === "text" ? "typography" : "layout"; }
    selected = el;
    mode = as;
    pop.style.display = el ? "block" : "none";
    bar.style.display = el ? "none" : "flex";
    if (el) {
      refresh();
      site ||= { ...siteColors(), fonts: siteFonts(), styles: siteStyles() };
      if (moved) look(el);
      render();
      if (moved) place();
      if (moved && KEY) lookUp([el]).then(() => selected === el && sync());
    } else sync();
  }
  async function copy(btn) {
    if (KEY) await findPlaces();
    const text = prompt();
    let ok = true;
    try { await navigator.clipboard.writeText(text); }
    catch {
      const t = h("textarea", { style: "position:fixed;opacity:0" });
      t.value = text;
      document.body.append(t);
      t.select();
      ok = document.execCommand("copy");
      t.remove();
    }
    btn.dataset.busy = "1";
    if (btn === copyBtn) btn.innerHTML = icon(ok ? I.tick : I.close);
    else btn.textContent = ok ? "Copied. Paste it to your AI" : "Couldn’t copy";
    setTimeout(() => { delete btn.dataset.busy; copyBtn.innerHTML = icon(I.copy); sync(); }, 1800);
  }

  // ---------- pointing at the page ----------
  let hovered = null;
  let hoveredAs = "box";
  // The letters or the box? A heading is all text; a button is a box with text in it.
  const partAt = (el, e) => (!hasOwnText(el) ? "box" : plain(el) || textRects(el).some((r) => e.clientX >= r.left - 2 && e.clientX <= r.right + 2 && e.clientY >= r.top - 2 && e.clientY <= r.bottom + 2) ? "text" : "box");
  const bounds = (el, as) => {
    const rects = as === "text" && !plain(el) ? textRects(el) : [];
    if (!rects.length) return el.getBoundingClientRect();
    const left = Math.min(...rects.map((r) => r.left)), top = Math.min(...rects.map((r) => r.top)), right = Math.max(...rects.map((r) => r.right)), bottom = Math.max(...rects.map((r) => r.bottom));
    return { left, top, right, bottom, width: right - left, height: bottom - top };
  };
  // As in Figma: Enter goes in, Shift+Enter goes out. A button's text sits inside the button.
  function goIn() {
    if (mode === "box" && paintsText(selected)) return select(selected, "text");
    const kid = selected.tagName.toLowerCase() !== "svg" && [...selected.children].find((n) => n.getClientRects().length && !/^(SCRIPT|STYLE)$/.test(n.tagName));
    if (kid) select(kid, hasOwnText(kid) && plain(kid) ? "text" : "box");
  }
  function goOut() {
    if (mode === "text") select(selected, "box");
    else if (selected.parentElement && selected.parentElement !== document.body) select(selected.parentElement);
  }
  const under = (e) => {
    // A card's link is often stretched over the whole card, unseen. What you see there is the card, so the link only counts where it is drawn.
    const drawn = (n) => [...n.getClientRects()].some((r) => e.clientX >= r.left - 1 && e.clientX <= r.right + 1 && e.clientY >= r.top - 1 && e.clientY <= r.bottom + 1);
    const all = document.elementsFromPoint(e.clientX, e.clientY).filter((n) => n !== host && n.tagName !== "NEXTJS-PORTAL" && n !== document.documentElement && n !== document.body);
    let el = all.find(drawn) || all[0];
    return el?.closest("svg") || el || null;
  };
  catcher.addEventListener("pointermove", (e) => { hovered = under(e); hoveredAs = hovered ? partAt(hovered, e) : "box"; });
  catcher.addEventListener("pointerleave", () => { hovered = null; });
  catcher.addEventListener("click", (e) => { const el = !working() && under(e); if (el) select(el, partAt(el, e)); });
  const fit = (box, r) => Object.assign(box.style, { display: "block", left: `${r.left}px`, top: `${r.top}px`, width: `${r.width}px`, height: `${r.height}px` });
  function track() {
    if (!on) return;
    if (hovered && (hovered !== selected || hoveredAs !== mode) && hovered.isConnected) fit(hoverBox, bounds(hovered, hoveredAs));
    else hoverBox.style.display = "none";
    if (selected?.isConnected) {
      const r = bounds(selected, mode);
      fit(selBox, r);
      const s = getComputedStyle(selected);
      if (area === "layout") { fit(padBox, r); padBox.style.borderWidth = SIDES.map((x) => s.getPropertyValue(`padding-${x}`)).join(" "); }
      else padBox.style.display = "none";
      sizeTag.textContent = `${Math.round(r.width)} × ${Math.round(r.height)}`;
      Object.assign(sizeTag.style, { display: "block", left: `${r.left + r.width / 2}px`, top: `${area === "layout" && !around.inside && around.list.some((p) => p.axis === "v" && p.a.contains(selected)) && r.top > 24 ? r.top - 22 : r.bottom + 6}px` });
    } else for (const b of [selBox, padBox, sizeTag]) b.style.display = "none";
    twins.forEach((t, i) => { const b = twinLayer.children[i]; if (b) selected && t.isConnected ? fit(b, t.getBoundingClientRect()) : (b.style.display = "none"); });
    trackGaps();
    requestAnimationFrame(track);
  }
  function toggle(v = !on) {
    on = v;
    catcher.hidden = !on;
    if (on && !edits.size) site = null; // the code may have changed since
    hovered = null;
    if (!on) { gapLayer.style.display = "none"; twinLayer.replaceChildren(); select(null); for (const b of [hoverBox, selBox, padBox, sizeTag]) b.style.display = "none"; }
    else requestAnimationFrame(track);
    sync();
  }
  addEventListener("keydown", (e) => {
    const mine = e.composedPath().includes(host);
    if (on && e.key === "Escape") { e.stopImmediatePropagation(); root.activeElement?.cancel?.(); picker ? closePicker() : selected ? select(null) : toggle(false); }
    else if (on && (e.metaKey || e.ctrlKey) && !e.shiftKey && e.key.toLowerCase() === "z" && root.activeElement?.tagName !== "TEXTAREA") { e.preventDefault(); e.stopImmediatePropagation(); root.activeElement?.blur(); undo(); }
    else if (on && selected && !mine && e.key === "Enter" && !e.metaKey && !e.ctrlKey && !e.altKey) { e.preventDefault(); e.stopImmediatePropagation(); e.shiftKey ? goOut() : goIn(); }
    else if (mine) return;
  }, true);
  // Keep the page's own shortcuts out of our fields.
  for (const t of ["keydown", "keyup", "keypress"]) host.addEventListener(t, (e) => e.stopPropagation());
  for (const t of ["pointerup", "pointercancel"]) addEventListener(t, () => { gesture = 0; }, true);
  addEventListener("resize", () => { if (selected) { place(); look(selected); } });

  document.documentElement.append(host);
  window.__prettyplease = { toggle, prompt, reset: resetAll };
  sync();
})();
