import { createRoot } from "react-dom/client";
import "./tokens.css";
import "./spacing.css";

const Pair = ({ id, className, second = "" }) => (
  <section className={`stack ${className}`}>
    <div data-testid={`${id}-1`} className="block">{id} 1</div>
    <div data-testid={`${id}-2`} className={`block ${second}`}>{id} 2</div>
  </section>
);

createRoot(document.getElementById("root")).render(
  <main className="page">
    <Pair id="gap-token" className="gap-token" />
    <Pair id="gap-raw" className="gap-raw" />
    <Pair id="margin-raw" className="" second="margin-raw" />
    <Pair id="margin-token" className="" second="margin-token" />
    <Pair id="both" className="gap-half" second="margin-half" />
    <section className="plain"><div className="block">One</div><div className="block margin-token">Two</div></section>
  </main>,
);
