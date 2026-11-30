"use client";

import {useMemo} from "react";

export type ProximityOptions = {
  radius: number;
  /** Standard deviation as a fraction of radius. */
  spread?: number;
};

/** Weights for fixed centers on one axis. Coordinates use the same units as radius. */
export function useProximity(centers: readonly number[], focal: number | null, {radius, spread = .43}: ProximityOptions) {
  return useMemo(() => {
    let nearest = -1;
    let distance = Infinity;
    const deviation = Math.max(1, radius * spread);
    const weights = centers.map((center, index) => {
      if (focal === null) return 0;
      const gap = Math.abs(center - focal);
      if (gap < distance) {
        distance = gap;
        nearest = index;
      }
      return Math.exp(-.5 * (gap / deviation) ** 2);
    });
    return {weights, nearest};
  }, [centers, focal, radius, spread]);
}
