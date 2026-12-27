// Puts the panel on the page in `next dev`, once the page itself has loaded.
if (process.env.NODE_ENV === "development" && typeof window !== "undefined") {
  const start = async () => {
    const res = await fetch("/__prettyplease/key").catch(() => null);
    if (!res?.ok || window.__prettyplease) return;
    window.__prettypleaseKey = (await res.json()).key;
    const script = document.createElement("script");
    script.src = "/__prettyplease/panel.js";
    document.head.append(script);
  };
  if (document.readyState === "complete") start();
  else window.addEventListener("load", start, { once: true });
}
