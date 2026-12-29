# 🍒 Pretty Please

**Make it pretty, please.** Click anything on your running website, change it in a panel that works like your design tool, and Claude Code writes the change into your code.

![The Pretty Please panel changing the padding of one card](https://cdn.jsdelivr.net/npm/@sanketp45/prettyplease@0.6.0/screenshot.jpg)

It's for designers who can see that the padding is off, and don't want to hunt through files or write a paragraph to an AI to fix it. Pick the thing, nudge the number, press **Apply to code**.

Works with React on **Vite 6 or later** and **Next.js 15.3 or later**. It only runs while you're working on the site, so none of it reaches your visitors.

## Install

In your website's folder:

```sh
npx @sanketp45/prettyplease
```

It finds out whether you use Vite or Next.js, installs itself and updates your settings file. Then start your site the way you always do and click **Edit**. If the site was already running, restart it.

You need Node.js 20 or later, and [Claude Code](https://claude.com/claude-code) installed and signed in.

Changed your mind? `npx @sanketp45/prettyplease remove` takes it all out again.

## How it works

1. **Click** a card, a button or some text.
2. **Change it.** You see it on the page straight away, and nothing is saved yet.
3. **Press Apply to code.** Claude Code finds the right line and edits it, usually in about ten seconds.
4. **Not right?** Press **Undo** and your files go back.

## What you can change

| | |
| --- | --- |
| **Layout** | Direction, size, alignment, gaps and padding |
| **Spacing** | The space between two things, in plain words: "Heading to paragraph" |
| **Type** | Text style, font, size, weight and alignment |
| **Colour** | Fill, stroke, text, and every colour inside what you picked |
| **Finish** | Corner radius, opacity and shadow |
| **Anything else** | Type it: "make this heading shorter" |

- **Your own sizes and colours come first.** Click a padding, gap or corner and you see the ones your project defines, by name.
- **Numbers follow your design system.** Type 16 when `space-md` is 16 and it's linked: the code gets the name, so when `space-md` changes later, this changes too. Want just the number? Press **Unlink**.
- **It finds loose numbers already in your code.** Click something whose corner radius is a plain 12 that matches your token, and it tells you. Press **Link to token** to fix it.
- **It tells you when something is off your system.** Type a corner radius of 4 when your project only has 6, 12 and 20, and it says so, with the nearest one. You can still keep yours.
- **It shows what else is affected.** Change one card and the others like it are outlined on the page. Choose **Only this one** or **All 3**.

## Keys

| Key | What it does |
| --- | --- |
| **Enter** / **Shift+Enter** | Select what's inside / what it sits in |
| **↑ ↓** in a number | Change it by 1, or by 10 with **Shift** |
| Drag a number's icon | Change it by sliding |
| **Enter** in the text box | Apply to code (**Shift+Enter** for a new line) |
| **⌘Z** | Undo your last change, then the last change in your code |
| **Esc** | Close, one step at a time |

On Windows and Linux, use **Ctrl** instead of **⌘**.

## Privacy and safety

- There's no tracking. Pretty Please sends nothing to its maker.
- Your request, and the code Claude reads for it, go to Anthropic through your own Claude Code account and count towards its usage.
- If your site keeps its own Anthropic key in an `.env` file, Pretty Please doesn't use it. It uses your Claude Code login.
- Claude can read and edit files in your project. It can't run commands or browse the web, and it's blocked from `.env` files.
- Only the page on your own computer can ask for changes.
- Undo only puts back what Claude wrote. If you've edited the same file since, it's left alone and you're told.

## Known limits

- This is an early version, tested on a Mac with Chrome. Windows, other browsers, and pnpm, yarn and bun haven't been tested yet.
- A change can apply to phones and desktop together. If you only want one, say so in the text box: "only on desktop".
- It checks your design system by reading the CSS variables on the page, such as `--radius-small`. If your project has none, nothing is flagged.
- It only calls a number loose when it can find it in your CSS or JSX. Numbers written in Sass, Less or CSS-in-JS aren't flagged, because they may come from a variable there.
- It outlines what's affected on the page you're looking at. If the same component is used on other pages, those can change too.
- Undo is forgotten when you restart the site, so commit your work before a long session.
- It doesn't work with Astro, SvelteKit, Remix, React Router's framework mode or TanStack Start yet.

## Set it up by hand

```sh
npm install --save-dev @sanketp45/prettyplease
```

```js
// vite.config.js
import prettyPlease from "@sanketp45/prettyplease/vite";
export default defineConfig({ plugins: [prettyPlease(), react()] });
```

```js
// next.config.mjs
import withPrettyPlease from "@sanketp45/prettyplease/next";
export default withPrettyPlease({ /* your settings */ });
```

Next.js 15 also needs a file called `instrumentation-client.js` with `import "@sanketp45/prettyplease/next-client";` in it.

To use a different Claude model: `prettyPlease({ model: "opus", effort: "medium" })`, or `withPrettyPlease(settings, { model: "opus" })`. It uses Sonnet at low effort unless you change it.

## Licence

MIT, © 2026 Sanket Sugaonkar. An independent project, not made by Anthropic.
