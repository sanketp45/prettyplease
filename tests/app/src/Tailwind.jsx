import { createRoot } from "react-dom/client";
import "./tailwind.css";

function Page() {
  return (
    <main className="flex w-80 flex-col gap-4 p-6">
      <div data-testid="I" className="rounded-lg bg-indigo-100 p-4">I rounded-lg</div>
      <div data-testid="J" className="rounded-[12px] bg-indigo-100 p-4">J rounded-[12px]</div>
    </main>
  );
}

createRoot(document.getElementById("root")).render(<Page />);
