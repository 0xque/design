import { useCallback, useRef, type ReactNode } from "react";
import { rememberScroll, restoreScroll, type ScrollOffsets } from "./lookup-state";
import "./workbench.css";

export type ScrollRestorationRegionProps = {
  label: string;
  regionKey: string;
  offsets?: ScrollOffsets;
  height?: number | string;
  children: ReactNode;
};

export function ScrollRestorationRegion({ label, regionKey, offsets, height = 200, children }: ScrollRestorationRegionProps) {
  const local = useRef<ScrollOffsets>(new Map());
  const attach = useCallback((element: HTMLDivElement | null) => {
    if (!element) return;
    const store = offsets ?? local.current;
    element.scrollTop = restoreScroll(store, regionKey);
    const remember = () => rememberScroll(store, regionKey, element.scrollTop);
    element.addEventListener("scroll", remember, { passive: true });
    return () => {
      remember();
      element.removeEventListener("scroll", remember);
    };
  }, [offsets, regionKey]);

  return <div className="wb-control wb-scroll-region" key={regionKey} ref={attach} role="region" aria-label={label}
    tabIndex={0} data-lenis-prevent style={{ height }}>{children}</div>;
}
