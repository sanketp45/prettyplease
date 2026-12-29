import { createRoot } from "react-dom/client";
import "./sass.scss";

function Page() {
  return (
    <main className="page">
      <div data-testid="K" className="card">K flattened by Sass</div>
    </main>
  );
}

createRoot(document.getElementById("root")).render(<Page />);
