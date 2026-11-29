import { useId, useRef, useState, type ReactNode } from "react";
import { visibleWindow } from "./capture-state";
import "./workbench.css";

export type VirtualListProps<T> = {
  label: string;
  items: readonly T[];
  getId: (item: T) => string;
  renderItem: (item: T) => ReactNode;
  selected: string | null;
  onSelect: (id: string) => void;
  rowHeight?: number;
  height?: number;
};

export function VirtualList<T>({ label, items, getId, renderItem, selected, onSelect, rowHeight = 36, height = 218 }: VirtualListProps<T>) {
  const id = useId();
  const view = useRef<HTMLDivElement>(null);
  const [scrollTop, setScrollTop] = useState(0);
  const [active, setActive] = useState<string | null>(null);
  const current = active ?? selected;
  const activeIndex = current === null ? -1 : items.findIndex(item => getId(item) === current);
  const { start, end } = visibleWindow({ count: items.length, rowHeight, height, scrollTop, overscan: 3 });
  const firstVisible = Math.min(Math.floor(scrollTop / rowHeight), Math.max(0, items.length - 1));
  const focusIndex = activeIndex >= start && activeIndex < end ? activeIndex : firstVisible;
  const activeVisible = focusIndex >= start && focusIndex < end;

  function move(index: number) {
    const item = items[index];
    const root = view.current;
    if (item === undefined || !root) return;
    const top = index * rowHeight;
    if (top < root.scrollTop) root.scrollTop = top;
    if (top + rowHeight > root.scrollTop + root.clientHeight) root.scrollTop = top + rowHeight - root.clientHeight;
    setScrollTop(root.scrollTop);
    setActive(getId(item));
  }

  return <div className="wb-control">
    <div className="wb-toolbar"><strong>{label}</strong><small className="wb-muted">{items.length.toLocaleString("en-US")} items</small></div>
    <div className="wb-virtual" ref={view} role="listbox" aria-label={label} tabIndex={0} style={{ height }}
      data-lenis-prevent aria-activedescendant={activeVisible ? `${id}-${focusIndex}` : undefined}
      onScroll={event => setScrollTop(event.currentTarget.scrollTop)} onKeyDown={event => {
        if (!items.length) return;
        const page = Math.max(1, Math.floor(height / rowHeight));
        const baseline = focusIndex;
        const steps: Record<string, number> = { ArrowDown: baseline + 1, ArrowUp: baseline - 1,
          PageDown: baseline + page, PageUp: baseline - page, Home: 0, End: items.length - 1 };
        if (event.key === " " || event.key === "Enter") {
          event.preventDefault();
          const item = items[baseline];
          if (item !== undefined) { move(baseline); onSelect(getId(item)); }
        } else if (Object.hasOwn(steps, event.key)) {
          event.preventDefault();
          move(Math.max(0, Math.min(items.length - 1, steps[event.key])));
        }
      }}>
      {items.length === 0 && <p className="wb-muted">No items</p>}
      <div style={{ height: items.length * rowHeight }}>
        {items.slice(start, end).map((item, offset) => {
          const index = start + offset;
          const key = getId(item);
          return <div key={key} id={`${id}-${index}`} className="wb-virtual-row" role="option"
            aria-selected={selected === key} aria-posinset={index + 1} aria-setsize={items.length}
            data-active={activeVisible && index === focusIndex} style={{ top: index * rowHeight, height: rowHeight }}
            onClick={() => { view.current?.focus({ preventScroll: true }); move(index); onSelect(key); }}>{renderItem(item)}</div>;
        })}
      </div>
    </div>
  </div>;
}
