import { createRoot } from "react-dom/client";
import "./tokens.css";
import "./rtl.css";

createRoot(document.getElementById("root")).render(
  <main className="page">
    <div data-testid="plain" className="plain" />
    <div data-testid="both" className="both" />
    <div data-testid="start" className="start" />
    <div data-testid="beaten" className="beaten" />
    <div data-testid="corner" className="corner" />
    <div data-testid="vertical" className="vertical" />
  </main>,
);
