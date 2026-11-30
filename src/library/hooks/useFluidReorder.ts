"use client";

import {useLayoutEffect, useRef, useState} from "react";

export type ReorderKey = string | number;
export type FluidReorderOptions<K extends ReorderKey> = {
  keys: readonly K[];
  onReorder: (keys: K[]) => void;
};

type Draft<K extends ReorderKey> = {key: K; original: readonly K[]; order: K[]};

function sameOrder<K extends ReorderKey>(a: readonly K[], b: readonly K[]) {
  return a.length === b.length && a.every((key, index) => key === b[index]);
}

function moveKey<K extends ReorderKey>(order: readonly K[], key: K, to: number) {
  const from = order.indexOf(key);
  const index = Number.isFinite(to) ? Math.min(order.length - 1, Math.max(0, Math.trunc(to))) : from;
  if (from < 0 || from === index) return null;
  const next = [...order];
  next.splice(from, 1);
  next.splice(index, 0, key);
  return next;
}

/** A controlled, stable-key reorder transaction. The caller provides slots and rendering. */
export function useFluidReorder<K extends ReorderKey>({keys, onReorder}: FluidReorderOptions<K>) {
  const current = useRef<Draft<K> | null>(null);
  const [draft, setDraft] = useState<Draft<K> | null>(null);

  function update(next: Draft<K> | null) {
    current.current = next;
    setDraft(next);
  }

  useLayoutEffect(() => {
    const active = current.current;
    if (active && !sameOrder(keys, active.original)) {
      current.current = null;
      setDraft(null);
    }
  }, [keys]);

  return {
    order: draft?.order ?? keys,
    active: draft?.key ?? null,
    start(key: K) {
      if (current.current || !keys.includes(key)) return false;
      const original = [...keys];
      update({key, original, order: original});
      return true;
    },
    preview(index: number) {
      const active = current.current;
      if (!active) return;
      const order = moveKey(active.order, active.key, index);
      if (order) update({...active, order});
    },
    commit() {
      const active = current.current;
      if (!active) return null;
      update(null);
      if (sameOrder(active.original, active.order)) return null;
      onReorder([...active.order]);
      return active.order;
    },
    cancel() { if (current.current) update(null); },
    move(key: K, index: number) {
      if (current.current) return false;
      const order = moveKey(keys, key, index);
      if (!order) return false;
      onReorder(order);
      return true;
    },
  };
}
