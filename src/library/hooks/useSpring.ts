"use client";

import {useLayoutEffect, useState} from "react";
import {createSpring, type SpringOptions, type SpringSignal} from "./core/spring";
import {prefersReducedMotion, useReducedMotion} from "./useReducedMotion";

export type {SpringConfig, SpringState} from "../spring-physics";
export type {SpringOptions, SpringSignal, SpringTargetOptions} from "./core/spring";
export type {FrameClock} from "./core/frame";

/** A number, its velocity and a subscription that does not render React on each frame. */
export function useSpring(initial: number, options: SpringOptions = {}): SpringSignal {
  const {spring, epsilon, maxStep, clock, reducedMotion} = options;
  const reduced = useReducedMotion(reducedMotion);
  const [controller] = useState(() => createSpring(initial, options));
  const {signal} = controller;

  useLayoutEffect(() => {
    controller.configure({
      spring, epsilon, maxStep, clock,
      reducedMotion: reducedMotion ?? (reduced || prefersReducedMotion()),
    });
  }, [controller, spring, epsilon, maxStep, clock, reduced, reducedMotion]);

  useLayoutEffect(() => signal.stop, [signal]);
  return signal;
}
