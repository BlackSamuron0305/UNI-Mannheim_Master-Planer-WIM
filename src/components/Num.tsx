import type { CSSProperties } from "react";

/** A whole number that runs to its new value (`.num` in global.css). The real text stays in the page. */
export function Num({ value }: { value: number }) {
  return <span className="num" style={{ "--num": value } as CSSProperties}>{value}</span>;
}
