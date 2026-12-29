import { createRoot } from "react-dom/client";
import "./less.less";

createRoot(document.getElementById("root")).render(
  <main className="page">
    <div data-testid="less-flat" className="flat">flat</div>
    <div data-testid="less-odd" className="odd">odd</div>
    <div data-testid="less-linked" className="linked">linked</div>
  </main>,
);
