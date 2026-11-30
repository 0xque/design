"use client";

import {useCallback, useLayoutEffect, useRef} from "react";
import {useReducedMotion} from "./useReducedMotion";

type LayoutElement = HTMLElement | SVGElement;
type Box = Pick<DOMRectReadOnly, "left" | "top" | "width" | "height">;

export type SharedLayoutOptions<K> = {
  elements: () => Iterable<readonly [K, LayoutElement]>;
  duration?: number;
  easing?: string;
  /** Include width and height changes. Translation-only by default. */
  scale?: boolean;
  reducedMotion?: boolean;
};

/** Explicit FLIP for one scope of stable keys, including keys that move to a new element. */
export function useSharedLayout<K>({elements, duration = 220, easing = "cubic-bezier(.2,.8,.2,1)", scale = false, reducedMotion}: SharedLayoutOptions<K>) {
  const before = useRef<Map<K, Box> | null>(null);
  const running = useRef(new Map<K, Animation>());
  const reduced = useReducedMotion(reducedMotion);

  const cancel = useCallback(() => {
    for (const animation of running.current.values()) animation.cancel();
    running.current.clear();
  }, []);

  useLayoutEffect(() => cancel, [cancel]);
  useLayoutEffect(() => { if (reduced) cancel(); }, [cancel, reduced]);

  function capture() {
    before.current = new Map(Array.from(elements(), ([key, node]) => [key, node.getBoundingClientRect()]));
  }

  function play() {
    const first = before.current;
    before.current = null;
    if (!first) return;
    cancel();
    if (reduced || duration <= 0) return;

    const moves = Array.from(elements(), ([key, node]) => ({key, node, old: first.get(key), next: node.getBoundingClientRect()}));
    for (const {key, node, old, next} of moves) {
      if (!old || !node.animate) continue;
      const x = old.left - next.left;
      const y = old.top - next.top;
      const sx = scale && next.width > 0 ? old.width / next.width : 1;
      const sy = scale && next.height > 0 ? old.height / next.height : 1;
      if (Math.abs(x) <= .5 && Math.abs(y) <= .5 && sx === 1 && sy === 1) continue;
      const transform = `translate(${x}px,${y}px)`;
      const animation = node.animate([
        {transform: scale ? `${transform} scale(${sx},${sy})` : transform, transformOrigin: scale ? "0 0" : undefined},
        {transform: "translate(0,0)", transformOrigin: scale ? "0 0" : undefined},
      ], {duration, easing});
      running.current.set(key, animation);
      const clear = () => { if (running.current.get(key) === animation) running.current.delete(key); };
      void animation.finished.then(clear, clear);
    }
  }

  return {capture, play, cancel};
}
