import type { Plugin } from "vite";
export interface PrettyPleaseOptions { model?: string; effort?: "low" | "medium" | "high" | "xhigh" | "max"; command?: string }
export default function prettyPlease(options?: PrettyPleaseOptions): Plugin;
