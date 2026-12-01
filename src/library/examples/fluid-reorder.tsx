import {useRef, useState} from "react";
import type {KeyboardEvent} from "react";
import {useFluidReorder, type ReorderKey} from "../hooks/useFluidReorder";
import {useGesture} from "../hooks/useGesture";
import "./examples.css";

function useOrder<K extends ReorderKey>(initial: readonly K[], axis: "x" | "y", name: (key: K) => string) {
  const [keys, setKeys] = useState(initial);
  const [status, setStatus] = useState("");
  const reorder = useFluidReorder({keys, onReorder: setKeys});
  const list = useRef<HTMLElement>(null);
  const gesture = useGesture<HTMLButtonElement, K>({
    onStart(_, key, event) {
      if (!reorder.start(key)) return false;
      event.preventDefault();
      event.currentTarget.focus();
    },
    onMove({point}) {
      const box = list.current?.getBoundingClientRect();
      if (!box) return;
      const ratio = axis === "x" ? (point.x - box.left) / box.width : (point.y - box.top) / box.height;
      reorder.preview(Math.floor(ratio * keys.length));
    },
    onEnd(_, key, reason) {
      if (reason !== "release") { reorder.cancel(); return; }
      const next = reorder.commit();
      if (next) setStatus(`${name(key)} moved to position ${next.indexOf(key) + 1}`);
    },
  });
  function keyboard(event: KeyboardEvent<HTMLButtonElement>, key: K) {
    if (event.key === "Escape") gesture.cancel();
    const index = reorder.order.indexOf(key);
    const to = ["ArrowUp", "ArrowLeft"].includes(event.key) ? index - 1
      : ["ArrowDown", "ArrowRight"].includes(event.key) ? index + 1
      : event.key === "Home" ? 0 : event.key === "End" ? keys.length - 1 : undefined;
    if (to === undefined) return;
    event.preventDefault();
    if (reorder.move(key, to)) setStatus(`${name(key)} moved to position ${to + 1}`);
  }
  return {keys, order: reorder.order, active: reorder.active, status, list, bind: gesture.bind, keyboard};
}

const chapters = ["Prelude", "Process", "Appendix"];
const swatches = [1, 2, 3];
const names: Readonly<Record<number, string>> = {1: "Sand", 2: "Clay", 3: "Fern"};

export function RunningOrder() {
  const list = useOrder(chapters, "y", key => key);
  return <section className="hook-example hook-running-order" ref={list.list}>
    <ol aria-label="Running order">{list.keys.map(key => <li key={key} style={{order: list.order.indexOf(key)}}><button type="button" data-held={key === list.active}
      {...list.bind(key)} onKeyDown={event => list.keyboard(event, key)}><span aria-hidden="true">⋮⋮</span>{key}</button></li>)}</ol>
    <span className="hook-example-status" role="status">{list.status}</span>
  </section>;
}

export function Palette() {
  const list = useOrder(swatches, "x", key => names[key]);
  return <section className="hook-example hook-palette" ref={list.list} aria-label="Color sequence">
    {list.keys.map(key => <button type="button" key={key} style={{order: list.order.indexOf(key)}} data-color={key} data-held={key === list.active}
      {...list.bind(key)} onKeyDown={event => list.keyboard(event, key)}>{names[key]}</button>)}
    <span className="hook-example-status" role="status">{list.status}</span>
  </section>;
}
