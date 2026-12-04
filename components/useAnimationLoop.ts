"use client";

import { useEffect, useRef, useSyncExternalStore, type RefObject } from "react";

const reducedQuery = "(prefers-reduced-motion: reduce)";

function subscribeReduced(onChange: () => void) {
  const query = window.matchMedia(reducedQuery);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}

/** True when the visitor asked for reduced motion. False during server rendering. */
export function useReducedMotion() {
  return useSyncExternalStore(
    subscribeReduced,
    () => window.matchMedia(reducedQuery).matches,
    () => false,
  );
}

/**
 * Calls `frame(seconds)` on every animation frame, but only while the element is on screen, the
 * tab is visible and reduced motion is off. Frames write to the DOM directly, so the meters don't
 * re-render React 60 times a second, and nothing runs while the visitor reads another section.
 */
export function useAnimationLoop(ref: RefObject<HTMLElement | null>, frame: (seconds: number) => void) {
  const frameRef = useRef(frame);
  useEffect(() => {
    frameRef.current = frame;
  });

  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    const motion = window.matchMedia(reducedQuery);
    let visible = false;
    let raf = 0;

    const tick = (now: number) => {
      frameRef.current(now / 1000);
      raf = requestAnimationFrame(tick);
    };
    const update = () => {
      cancelAnimationFrame(raf);
      raf = 0;
      if (visible && !document.hidden && !motion.matches) raf = requestAnimationFrame(tick);
    };

    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      update();
    });
    observer.observe(element);
    document.addEventListener("visibilitychange", update);
    motion.addEventListener("change", update);
    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", update);
      motion.removeEventListener("change", update);
      cancelAnimationFrame(raf);
    };
  }, [ref]);
}

/**
 * A made-up but plausible programme level in dB, so meters move like real audio: music has a
 * steady beat, speech comes in bursts. Deterministic, so server and client agree.
 */
export function wobble(seed: number, t: number, speech: boolean): number {
  const tau = 2 * Math.PI;
  const fast = Math.sin(t * tau * (5.1 + seed * 0.7) + seed * 2);
  if (speech) {
    const syllables = Math.max(0, Math.sin(t * tau * (3.1 + seed * 0.2) + seed));
    const phrases = Math.max(0, Math.sin(t * tau * 0.45 + seed * 1.7));
    return -9 + 10 * syllables * (0.4 + 0.6 * phrases) + 1.5 * fast;
  }
  const beat = Math.max(0, Math.sin(t * tau * (1.95 + seed * 0.05)));
  const swell = Math.sin(t * tau * (0.21 + seed * 0.03) + seed);
  return -2 + 4 * beat ** 3 + 2 * swell + 0.8 * fast;
}

/** Maps a level in dBFS to a meter fraction: -54 dB is empty, 0 dB is full. */
export function meterFraction(db: number): number {
  return Math.min(Math.max((db + 54) / 54, 0), 1);
}
