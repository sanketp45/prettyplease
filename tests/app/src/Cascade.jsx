import { createRoot } from "react-dom/client";
import "./tokens.css";
import "./cascade.css";
import mod from "./mod.module.css";

const theme = { radius: 12 };

function Page() {
  return (
    <main className="page">
      <div data-testid="layer" className="layer" />
      <div data-testid="unlayered" className="unlayered" />
      <div data-testid="important" className="important" />
      <div data-testid="media" className="media" />
      <div data-testid="media-on" className="media-on" />
      <div data-testid="supports" className="supports" />
      <div data-testid="special" id="special" className="special" />
      <div data-testid="where" id="where" className="where" />
      <div data-testid="inline" className="inline" style={{ borderRadius: "var(--radius-lg)" }} />
      <div className="holder"><div data-testid="container" className="container" /></div>
      <div data-testid="calc" className="calc" />
      <div data-testid="rem" className="rem" />
      <div data-testid="percent" className="percent" />
      <div data-testid="local" className="local" />
      <div data-testid="top" className="top" />
      <div data-testid="two" className="two" />
      <div data-testid="module" className={mod.box} />
      <div data-testid="imported" className="imported" />
      <div className="nest"><div data-testid="nested" className="nested" /></div>
      <div data-testid="constant" style={{ borderRadius: theme.radius }} />
      <div data-testid="mixed" className="mixed" />
      <div data-testid="logical" className="logical" />
      <div data-testid="gap" className="gap"><i /><i /></div>
      <div data-testid="bare" />
    </main>
  );
}

createRoot(document.getElementById("root")).render(<Page />);
