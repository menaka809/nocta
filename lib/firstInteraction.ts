"use client";

const EVENTS = ["pointerdown", "keydown", "touchstart", "wheel", "scroll"] as const;

/**
 * Calls `run` once, on the visitor's first tap, key press, wheel or scroll,
 * or after `fallbackMs` if none happens. Used to keep work that only matters
 * once someone interacts (smooth scrolling, animation features) out of the
 * initial page load. Returns a cancel function.
 */
export function onFirstInteraction(run: () => void, fallbackMs = 8000): () => void {
  let done = false;
  const fire = () => {
    if (done) return;
    done = true;
    cancel();
    run();
  };
  const timer = window.setTimeout(fire, fallbackMs);
  EVENTS.forEach((e) => window.addEventListener(e, fire, { capture: true, passive: true }));
  function cancel() {
    window.clearTimeout(timer);
    EVENTS.forEach((e) => window.removeEventListener(e, fire, { capture: true }));
  }
  return () => {
    done = true;
    cancel();
  };
}
