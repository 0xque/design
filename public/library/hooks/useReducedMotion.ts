"use client";

import {useSyncExternalStore} from "react";

function media() {
  return typeof window === "undefined" ? undefined : window.matchMedia?.("(prefers-reduced-motion: reduce)");
}

function subscribe(update: () => void) {
  const query = media();
  query?.addEventListener("change", update);
  return () => query?.removeEventListener("change", update);
}

export function prefersReducedMotion() {
  return media()?.matches ?? false;
}

const serverPreference = () => false;

export function useReducedMotion(override?: boolean) {
  const preference = useSyncExternalStore(subscribe, prefersReducedMotion, serverPreference);
  return override ?? preference;
}
