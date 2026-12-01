"use client";

import {useLayoutEffect, useRef, useState} from "react";
import type {PointerEvent} from "react";
import {clamp, resist} from "./core/elastic";
import {useGesture, type GestureEnd, type GestureSample} from "./useGesture";
import {useSpring, type SpringOptions} from "./useSpring";

export type ElasticRelease = Readonly<{
  position: number;
  velocity: number;
  projected: number;
  sample: GestureSample;
}>;

export type ElasticDragOptions<T extends Element> = SpringOptions & {
  target: number;
  bounds: readonly [min: number, max: number];
  axis?: "x" | "y";
  unitsPerPixel?: number;
  resistance?: number;
  overshootBounds?: readonly [min: number, max: number];
  projectionSeconds?: number;
  velocityLimit?: number;
  smoothing?: number;
  minSampleMs?: number;
  idleMs?: number;
  onPress?: (event: PointerEvent<T>) => boolean | void;
  resolveTarget?: (release: ElasticRelease) => number;
  onTargetChange?: (target: number, reason: GestureEnd) => void;
};

/** Map a captured pointer to one elastic coordinate, then hand velocity to its spring. */
export function useElasticDrag<T extends Element>(options: ElasticDragOptions<T>) {
  const {
    target, bounds: [min, max], axis = "x", unitsPerPixel = 1, resistance = .2,
    overshootBounds, projectionSeconds = .18, velocityLimit = Infinity,
    smoothing, minSampleMs, idleMs, onPress, resolveTarget, onTargetChange, clock,
  } = options;
  const spring = useSpring(target, options);
  const start = useRef<number | null>(null);
  const [held, setHeld] = useState(false);

  useLayoutEffect(() => {
    if (start.current === null) spring.animateTo(target);
  }, [spring, target]);

  const gesture = useGesture<T>({
    smoothing, minSampleMs, idleMs, now: clock ? () => clock.now() : undefined,
    onStart(_, __, event) {
      if (onPress?.(event) === false) return false;
      spring.stop();
      start.current = spring.get().position;
      setHeld(true);
    },
    onMove(sample) {
      if (start.current === null) return;
      const raw = start.current + sample.delta[axis] * unitsPerPixel;
      const elastic = resist(raw, min, max, resistance);
      const position = overshootBounds ? clamp(elastic, ...overshootBounds) : elastic;
      spring.set(position, sample.velocity[axis] * unitsPerPixel);
    },
    onEnd(sample, _, reason) {
      start.current = null;
      setHeld(false);
      const position = spring.get().position;
      const velocity = clamp(sample.velocity[axis] * unitsPerPixel, -velocityLimit, velocityLimit);
      const projected = position + velocity * projectionSeconds;
      const next = reason === "release"
        ? resolveTarget?.({position, velocity, projected, sample}) ?? clamp(projected, min, max)
        : target;
      onTargetChange?.(next, reason);
      spring.animateTo(next, {velocity});
    },
  });

  return {spring, held, bind: gesture.bind(undefined), cancel: gesture.cancel};
}
