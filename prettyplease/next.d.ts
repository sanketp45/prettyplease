export interface PrettyPleaseOptions { model?: string; effort?: "low" | "medium" | "high" | "xhigh" | "max"; command?: string }
export default function withPrettyPlease<T>(config?: T, options?: PrettyPleaseOptions): T;
