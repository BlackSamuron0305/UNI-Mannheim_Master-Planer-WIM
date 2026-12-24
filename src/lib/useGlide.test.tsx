import { act, render } from "@testing-library/react";
import { useState } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { useGlide } from "./useGlide";

// Each item is 10 px high, so its place follows from its index.
function rectOf(this: HTMLElement) {
  const top = [...this.parentElement!.children].indexOf(this) * 10;
  return { left: 0, top, width: 100, height: 10 } as DOMRect;
}

let change: (id: string, next: string[], from?: DOMRect) => void;
function List() {
  const [items, setItems] = useState(["a", "b"]);
  const { ref, remember } = useGlide<HTMLUListElement>();
  change = (id, next, from) => { remember(id, from); setItems(next); };
  return <ul ref={ref}>{items.map((i) => <li key={i} data-glide={i}>{i}</li>)}</ul>;
}

describe("useGlide", () => {
  const animate = vi.fn();
  const reduce = (matches: boolean) => vi.stubGlobal("matchMedia", () => ({ matches }));

  beforeEach(() => {
    vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockImplementation(rectOf);
    Object.assign(HTMLElement.prototype, { animate, getAnimations: () => [] });
    animate.mockClear();
  });
  afterEach(() => { vi.restoreAllMocks(); vi.unstubAllGlobals(); });

  const starts = () => animate.mock.calls.map(([frames], i) => `${(animate.mock.instances[i] as unknown as HTMLElement).textContent}: ${frames[0].transform}`);

  it("starts every moved item from its old place, a new one from where it came from", () => {
    reduce(false);
    render(<List />);
    act(() => change("new", ["new", "a", "b"], { left: -300, top: 40, width: 100 } as DOMRect));
    expect(starts()).toEqual(["new: translate(-300px, 40px)", "a: translate(0px, -10px)", "b: translate(0px, -10px)"]);
    expect(animate.mock.calls.map(([, { duration }]) => duration)).toEqual([400, 240, 240]);
  });

  it("leaves alone what stays in its place", () => {
    reduce(false);
    render(<List />);
    act(() => change("c", ["a", "b", "c"], { left: 0, top: 90, width: 100 } as DOMRect));
    expect(starts()).toEqual(["c: translate(0px, 70px)"]);
  });

  it("moves nothing for people who asked for less movement", () => {
    reduce(true);
    render(<List />);
    act(() => change("a", ["b", "a"]));
    expect(animate).not.toHaveBeenCalled();
  });
});
