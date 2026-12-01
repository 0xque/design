"use client";

import {useCallback, useLayoutEffect, useRef} from "react";
import type {PointerEvent} from "react";

export type GesturePoint = Readonly<{x: number; y: number}>;
export type GestureSample = Readonly<{
  pointerId: number;
  pointerType: string;
  point: GesturePoint;
  delta: GesturePoint;
  /** Largest absolute displacement seen on each axis during this gesture. */
  maxDelta: GesturePoint;
  velocity: GesturePoint;
}>;
export type GestureEnd = "release" | "pointercancel" | "lostcapture" | "cancel";

export type GestureOptions<T extends Element, Context> = {
  onStart?: (sample: GestureSample, context: Context, event: PointerEvent<T>) => boolean | void;
  onMove?: (sample: GestureSample, context: Context, event: PointerEvent<T>) => void;
  onEnd?: (sample: GestureSample, context: Context, reason: GestureEnd) => void;
  /** Weight of the latest velocity sample. */
  smoothing?: number;
  minSampleMs?: number;
  idleMs?: number;
  now?: () => number;
};

type ActiveGesture<T extends Element, Context> = {
  owner: T;
  context: Context;
  origin: GesturePoint;
  time: number;
  sample: GestureSample;
};
const zero = {x: 0, y: 0};
const nowDefault = () => performance.now();

function releaseCapture(owner: Element, id: number) {
  if (owner.hasPointerCapture?.(id)) owner.releasePointerCapture(id);
}

/** Single primary pointer, scoped to the element that captured it. */
export function useGesture<T extends Element, Context = undefined>(options: GestureOptions<T, Context>) {
  const active = useRef<ActiveGesture<T, Context> | null>(null);
  const latest = useRef(options);
  useLayoutEffect(() => { latest.current = options; }, [options]);

  const finish = useCallback((reason: GestureEnd) => {
    const gesture = active.current;
    if (!gesture) return;
    active.current = null;
    const {now = nowDefault, idleMs = 100, onEnd} = latest.current;
    const sample = gesture.sample;
    const velocity = reason === "release" && now() - gesture.time <= idleMs ? sample.velocity : zero;
    releaseCapture(gesture.owner, sample.pointerId);
    onEnd?.({...sample, velocity}, gesture.context, reason);
  }, []);

  useLayoutEffect(() => () => {
    const gesture = active.current;
    active.current = null;
    if (gesture) releaseCapture(gesture.owner, gesture.sample.pointerId);
  }, []);

  function bind(context: Context) {
    const owns = (event: PointerEvent<T>) => {
      const gesture = active.current;
      return gesture?.sample.pointerId === event.pointerId && gesture.owner === event.currentTarget
        ? gesture : null;
    };

    return {
      onPointerDown(event: PointerEvent<T>) {
        if (event.defaultPrevented || !event.isPrimary || event.button !== 0 || active.current) return;
        const owner = event.currentTarget;
        const point = {x: event.clientX, y: event.clientY};
        const sample = {pointerId: event.pointerId, pointerType: event.pointerType, point, delta: zero, maxDelta: zero, velocity: zero};
        const {now = nowDefault, onStart} = latest.current;
        try {
          owner.setPointerCapture(event.pointerId);
        } catch {
          return;
        }
        const gesture = {owner, context, origin: point, time: now(), sample};
        active.current = gesture;
        if (onStart?.(sample, context, event) === false && active.current === gesture) {
          active.current = null;
          releaseCapture(owner, event.pointerId);
        }
      },
      onPointerMove(event: PointerEvent<T>) {
        const gesture = owns(event);
        if (!gesture) return;
        const {now = nowDefault, smoothing = .4, minSampleMs = 8, onMove} = latest.current;
        const time = Math.max(gesture.time, now());
        const dt = Math.max(1, minSampleMs, time - gesture.time) / 1000;
        const mix = Math.max(0, Math.min(1, smoothing));
        const point = {x: event.clientX, y: event.clientY};
        const before = gesture.sample;
        const delta = {x: point.x - gesture.origin.x, y: point.y - gesture.origin.y};
        const sample = {
          ...before,
          point,
          delta,
          maxDelta: {x: Math.max(before.maxDelta.x, Math.abs(delta.x)), y: Math.max(before.maxDelta.y, Math.abs(delta.y))},
          velocity: {
            x: (1 - mix) * before.velocity.x + mix * (point.x - before.point.x) / dt,
            y: (1 - mix) * before.velocity.y + mix * (point.y - before.point.y) / dt,
          },
        };
        gesture.time = time;
        gesture.sample = sample;
        onMove?.(sample, gesture.context, event);
      },
      onPointerUp(event: PointerEvent<T>) { if (owns(event)) finish("release"); },
      onPointerCancel(event: PointerEvent<T>) { if (owns(event)) finish("pointercancel"); },
      onLostPointerCapture(event: PointerEvent<T>) { if (owns(event)) finish("lostcapture"); },
    };
  }

  const cancel = useCallback(() => finish("cancel"), [finish]);
  return {bind, cancel};
}
