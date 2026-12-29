import { createRoot } from "react-dom/client";
import "./inline.css";

function Page() {
  return (
    <main className="flex w-80 flex-col gap-4 p-6">
      <div data-testid="utility" className="rounded-lg bg-indigo-100 p-4">utility</div>
      <div data-testid="applied" className="applied bg-indigo-100 px-4 py-2">@apply</div>
      <div data-testid="bracket" className="bg-indigo-100 p-[16px]">p-[16px]</div>
      <div data-testid="step" className="bg-indigo-100 p-[14px]">p-[14px], which is p-3.5</div>
    </main>
  );
}

createRoot(document.getElementById("root")).render(<Page />);
