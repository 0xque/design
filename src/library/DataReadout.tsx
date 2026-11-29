"use client";

import { useLayoutEffect, useRef, useState } from "react";
import type { CSSProperties, ReactNode } from "react";
import { TooltipBox } from "../components/charts/tooltip/tooltip-box";
import { TooltipContent } from "../components/charts/tooltip/tooltip-content";
import "./chart-theme.css";
import "./data-readout.css";

export type DataReadoutRow = { id: string; label: string; value: ReactNode; color?: string };
export type DataReadoutProps = {
  title: ReactNode;
  rows: readonly DataReadoutRow[];
  anchor: { x: number; y: number };
  /** Anchor refers to the direct SVG child's viewBox, including letterboxing. */
  anchorViewBox?: boolean;
  /** Compact density keeps a small plot readable without scaling text. */
  size?: "default" | "compact";
  children?: ReactNode;
  className?: string;
  style?: CSSProperties;
};

type Geometry = { width: number; height: number; x: number; y: number; plotWidth: number; plotHeight: number };
const empty: Geometry = { width: 0, height: 0, x: 0, y: 0, plotWidth: 0, plotHeight: 0 };

/** Standalone adapter for the same Bklit TooltipBox and TooltipContent used by AreaChart.
 * The relative host owns the portal; coordinates are measured in its CSS pixels.
 */
export function DataReadout({ title, rows, anchor, anchorViewBox = false, size = "default", children, className = "", style }: DataReadoutProps) {
  const marker = useRef<HTMLSpanElement>(null);
  const host = useRef<HTMLDivElement>(null);
  const [geometry, setGeometry] = useState<Geometry>(empty);

  useLayoutEffect(() => {
    const parent = marker.current?.parentElement;
    if (!(parent instanceof HTMLDivElement)) return;
    host.current = parent;
    const plot = anchorViewBox ? parent.querySelector<SVGSVGElement>(":scope > svg") : null;
    const measure = () => {
      const width = parent.clientWidth, height = parent.clientHeight;
      let next: Geometry = { width, height, x: 0, y: 0, plotWidth: width, plotHeight: height };
      if (plot) {
        const matrix = plot.getScreenCTM(), viewBox = plot.viewBox.baseVal;
        if (matrix && viewBox.width && viewBox.height) {
          const bounds = parent.getBoundingClientRect();
          const a = new DOMPoint(viewBox.x, viewBox.y).matrixTransform(matrix);
          const b = new DOMPoint(viewBox.x + viewBox.width, viewBox.y + viewBox.height).matrixTransform(matrix);
          next = { width, height, x: a.x - bounds.left - parent.clientLeft, y: a.y - bounds.top - parent.clientTop, plotWidth: b.x - a.x, plotHeight: b.y - a.y };
        }
      }
      setGeometry(old => (Object.keys(next) as (keyof Geometry)[]).every(key => old[key] === next[key]) ? old : next);
    };
    const observer = new ResizeObserver(measure);
    observer.observe(parent);
    if (plot) observer.observe(plot);
    measure();
    return () => observer.disconnect();
  }, [anchorViewBox]);

  return <>
    <span ref={marker} hidden aria-hidden="true"/>
    <TooltipBox
      role="tooltip"
      className={"q-data-readout" + (size === "compact" ? " q-data-readout--compact " : " ") + className}
      offset={size === "compact" ? 9 : 16}
      visible={geometry.width > 0 && geometry.height > 0}
      containerRef={host}
      containerWidth={geometry.width}
      containerHeight={geometry.height}
      x={geometry.x + anchor.x * geometry.plotWidth}
      y={geometry.y + anchor.y * geometry.plotHeight}
      clampToContainer
      replayOnFlip={false}
      panelStyle={style}
    >
      <TooltipContent title={title} rows={rows.map(row => ({ ...row, value: typeof row.value === "number" ? String(row.value) : row.value }))}>
        {children}
      </TooltipContent>
    </TooltipBox>
  </>;
}
