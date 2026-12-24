import type { CSSProperties } from "react";

/** How far along: `value` of `target`. Only for the eye, the numbers stand next to it. */
export function Bar({ value, target }: { value: number; target: number }) {
  return <span className="bar" aria-hidden="true" style={{ "--part": Math.min(1, value / target) } as CSSProperties} />;
}
