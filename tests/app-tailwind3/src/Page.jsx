import { createRoot } from "react-dom/client";
import "./page.css";

createRoot(document.getElementById("root")).render(
  <main className="flex w-80 flex-col gap-4 p-6">
    <div data-testid="flat" className="rounded-lg bg-indigo-100 p-md">rounded-lg</div>
    <div data-testid="odd" className="rounded-odd bg-indigo-100 p-md">rounded-odd</div>
    <div data-testid="token" className="rounded-token bg-indigo-100 p-md">rounded-token</div>
    <div data-testid="applied" className="applied bg-indigo-100">@apply</div>
    <div data-testid="themed" className="themed bg-indigo-100 p-md">theme()</div>
    <div data-testid="bracket" className="rounded-[12px] bg-indigo-100 p-md">rounded-[12px]</div>
    <div data-testid="by-hand" className="by-hand bg-indigo-100 p-md">by hand</div>
  </main>,
);
