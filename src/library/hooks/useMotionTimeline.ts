"use client";

import {useLayoutEffect, useState} from "react";
import {browserFrameClock, createFrameLoop, type FrameClock} from "./core/frame";
import {clamp} from "./core/elastic";
import {prefersReducedMotion, useReducedMotion} from "./useReducedMotion";

export type MotionTimelineOptions = {clock?: FrameClock; reducedMotion?: boolean};
export type TimelineSnapshot = Readonly<{progress: number; playing: boolean}>;
export type TimelinePlayOptions = {duration: number; to?: number; ease?: (progress: number) => number};

export type MotionTimeline = {
  get(): TimelineSnapshot;
  subscribe(listener: (snapshot: TimelineSnapshot) => void): () => void;
  seek(progress: number): void;
  play(options: TimelinePlayOptions): void;
  pause(): void;
};

const linear = (value: number) => value;
const unit = (value: number) => Number.isFinite(value) ? clamp(value, 0, 1) : 0;

/** A normalized playhead with timed playback and immediate scrubbing. Duration is milliseconds. */
export function useMotionTimeline(initial = 0, {clock = browserFrameClock, reducedMotion}: MotionTimelineOptions = {}): MotionTimeline {
  const reduced = useReducedMotion(reducedMotion);
  const [controller] = useState(() => {
    let snapshot: TimelineSnapshot = {progress: unit(initial), playing: false};
    let loop = createFrameLoop(clock);
    let currentClock = clock;
    let skip = false;
    let target = snapshot.progress;
    const listeners = new Set<(snapshot: TimelineSnapshot) => void>();

    function publish(progress: number, playing: boolean) {
      if (snapshot.progress === progress && snapshot.playing === playing) return;
      snapshot = {progress, playing};
      const next = snapshot;
      listeners.forEach(listener => listener(next));
    }

    const timeline: MotionTimeline = {
      get: () => snapshot,
      subscribe(listener) {
        listeners.add(listener);
        return () => { listeners.delete(listener); };
      },
      seek(progress) {
        loop.stop();
        publish(unit(progress), false);
      },
      play({duration, to = 1, ease = linear}) {
        target = unit(to);
        const from = snapshot.progress;
        if (skip || !Number.isFinite(duration) || duration <= 0 || target === from) {
          timeline.seek(target);
          return;
        }
        let elapsed = 0;
        const end = target;
        loop.start(dt => {
          elapsed += dt * 1000;
          const progress = Math.min(1, elapsed / duration);
          publish(progress === 1 ? end : unit(from + (end - from) * ease(progress)), progress < 1);
          return progress < 1;
        });
        publish(from, true);
      },
      pause() { timeline.seek(snapshot.progress); },
    };
    return {
      timeline,
      configure(next: FrameClock, reduced: boolean) {
        skip = reduced;
        if (skip && snapshot.playing) timeline.seek(target);
        if (currentClock !== next) {
          timeline.pause();
          currentClock = next;
          loop = createFrameLoop(next);
        }
      },
    };
  });

  useLayoutEffect(() => {
    controller.configure(clock, reducedMotion ?? (reduced || prefersReducedMotion()));
  }, [controller, clock, reducedMotion, reduced]);
  useLayoutEffect(() => controller.timeline.pause, [controller]);
  return controller.timeline;
}
