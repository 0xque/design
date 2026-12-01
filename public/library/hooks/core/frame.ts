/** Millisecond timestamps share an origin with now(). Requests run asynchronously. */
export interface FrameClock {
  now(): number;
  request(callback: (time: number) => void): number;
  cancel(id: number): void;
}

export const browserFrameClock: FrameClock = {
  now: () => performance.now(),
  request: callback => requestAnimationFrame(callback),
  cancel: id => cancelAnimationFrame(id),
};

/** A demand-driven loop whose callback receives nonnegative elapsed seconds. */
export function createFrameLoop(clock: FrameClock, maxStep = Infinity) {
  const stepLimit = maxStep > 0 ? maxStep : Infinity;
  let handle: number | undefined;
  let generation = 0;

  function stop() {
    generation++;
    if (handle !== undefined) clock.cancel(handle);
    handle = undefined;
  }

  function start(step: (seconds: number) => boolean) {
    stop();
    const run = generation;
    let last = clock.now();

    function tick(time: number) {
      if (run !== generation) return;
      handle = undefined;
      const next = Number.isFinite(time) ? Math.max(last, time) : last;
      const dt = (next - last) / 1000;
      last = next;
      if (step(Math.min(dt, stepLimit)) && run === generation) handle = clock.request(tick);
    }

    handle = clock.request(tick);
  }

  return {start, stop};
}
