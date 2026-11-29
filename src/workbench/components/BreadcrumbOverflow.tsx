import { useRef } from "react";
import { splitBreadcrumb } from "./editing-state";
import "./workbench.css";

export type BreadcrumbItem = { id: string; label: string; href?: string };
export type BreadcrumbOverflowProps = {
  path: readonly BreadcrumbItem[];
  onNavigate?: (item: BreadcrumbItem) => void;
  label?: string;
};

export function BreadcrumbOverflow({ path, onNavigate, label = "Breadcrumb" }: BreadcrumbOverflowProps) {
  const details = useRef<HTMLDetailsElement>(null);
  const toggle = useRef<HTMLElement>(null);
  const { root, middle, current } = splitBreadcrumb(path);
  function dismiss() {
    if (details.current?.open) {
      details.current.open = false;
      toggle.current?.focus({ preventScroll: true });
    }
  }
  function link(item: BreadcrumbItem) {
    const navigate = () => { dismiss(); onNavigate?.(item); };
    if (item.href) return <a href={item.href} onClick={onNavigate ? navigate : dismiss}>{item.label}</a>;
    if (onNavigate) return <button type="button" onClick={navigate}>{item.label}</button>;
    return <span>{item.label}</span>;
  }
  if (!root) return null;
  return <nav className="wb-control wb-breadcrumb" aria-label={label}
    onKeyDown={event => {
      if (event.key === "Escape" && details.current?.open) { event.stopPropagation(); dismiss(); }
    }}
    onBlur={event => {
      if (!event.currentTarget.contains(event.relatedTarget) && details.current) details.current.open = false;
    }}>
    <ol>
      <li>{current ? link(root) : <span aria-current="page">{root.label}</span>}</li>
      {middle.length === 1 && <li>{link(middle[0])}</li>}
      {middle.length > 1 && <li>
        <details ref={details}>
          <summary ref={toggle} aria-label={`Show ${middle.length} intermediate pages`}>…</summary>
          <ul aria-label="Intermediate pages">{middle.map(item => <li key={item.id}>{link(item)}</li>)}</ul>
        </details>
      </li>}
      {current && <li aria-current="page">{current.label}</li>}
    </ol>
  </nav>;
}
