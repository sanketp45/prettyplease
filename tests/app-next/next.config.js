import path from "node:path";
import withPrettyPlease from "@sanketp45/prettyplease/next";

export default withPrettyPlease({ devIndicators: false, turbopack: { root: path.resolve("../..") } });
