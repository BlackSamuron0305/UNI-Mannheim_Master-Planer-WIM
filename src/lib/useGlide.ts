import { useLayoutEffect, useRef } from "react";

const EASE = "cubic-bezier(.2, .8, .2, 1)";
const reducedMotion = () => window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? true;

/**
 * Lets everything marked `data-glide="<id>"` inside `ref` move to its new place instead of jumping there.
 * Call `remember` right before a change; `from` is where `id` comes from if it was not in the list
 * (its row in the catalogue, or the pointer that let go of it).
 */
export function useGlide<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  const before = useRef<{ places: Map<string, DOMRect>; id: string } | null>(null);

  const items = () => [...(ref.current?.querySelectorAll<HTMLElement>("[data-glide]") ?? [])];

  const remember = (id: string, from?: DOMRect) => {
    if (reducedMotion()) return;
    // An item that is still moving is measured where it is right now, so a second change picks it up there.
    const places = new Map(items().map((el) => [el.dataset.glide!, el.getBoundingClientRect()]));
    if (from) places.set(id, from);
    before.current = { places, id };
  };

  useLayoutEffect(() => {
    if (!before.current) return;
    const { places, id } = before.current;
    before.current = null;

    const moved = items();
    for (const el of moved) for (const running of el.getAnimations()) running.cancel();
    const goals = moved.map((el) => el.getBoundingClientRect());

    moved.forEach((el, i) => {
      const old = places.get(el.dataset.glide!);
      if (!old || goals[i].width === 0) return;
      const x = old.left - goals[i].left;
      const y = old.top - goals[i].top;
      if (x === 0 && y === 0) return;
      const main = el.dataset.glide === id;
      const zIndex = main ? 2 : 1;
      el.animate(
        [{ transform: `translate(${x}px, ${y}px)`, zIndex }, { transform: "none", zIndex }],
        { duration: main ? 400 : 240, easing: EASE },
      );
    });
  });

  return { ref, remember };
}
