import { createRoot } from "react-dom/client";
import "./tokens.css";
import "./cards.css";

const Chip = ({ n }) => <div data-testid={`chip-${n}`} className="card linked">Chip {n}</div>;

function Page() {
  return (
    <main className="page">
      <div data-testid="A" className="card linked">A linked</div>
      <div data-testid="B" className="card typed">B typed</div>
      <div data-testid="C" className="card odd">C off system</div>
      <div data-testid="D" className="card" style={{ borderRadius: 12 }}>D inline</div>
      <div data-testid="E" className="card chain">E chain</div>
      <div data-testid="F" className="card was-typed now-linked">F overridden by the token</div>
      <div data-testid="G" className="card was-linked now-typed">G overridden by hand</div>
      <div data-testid="H" className="tight">H padding</div>
      {[1, 2, 3].map((n) => <Chip key={n} n={n} />)}
    </main>
  );
}

createRoot(document.getElementById("root")).render(<Page />);
