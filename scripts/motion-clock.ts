import type {FrameClock} from "../public/library/hooks/useSpring";

export function mockClock() {
  let now = 0;
  let nextId = 0;
  const pending = new Map<number, (time: number) => void>();
  const clock: FrameClock = {
    now: () => now,
    request(callback) {
      const id = nextId++;
      pending.set(id, callback);
      return id;
    },
    cancel(id) { pending.delete(id); },
  };
  return {
    clock,
    get pending() { return pending.size; },
    step(time: number) {
      now = Math.max(time, now);
      const callbacks = [...pending];
      for (const [id, callback] of callbacks) {
        if (pending.delete(id)) callback(time);
      }
    },
  };
}
