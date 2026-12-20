"use client";

import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { Jellyfish as Engine, type JellyOptions } from "@/lib/jellyfish";

/** The coded jellyfish. Fills its parent; pauses when off screen or when the tab is hidden. */
export default function Jellyfish({ className = "", ...opts }: JellyOptions & { className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    let engine: Engine;
    try {
      engine = new Engine(canvas, { ...opts, still: reduce.matches });
    } catch {
      return;
    }

    let visible = true;
    let running = false;
    const start = performance.now();
    const tick = () => engine.render((performance.now() - start) / 1000);
    const sync = () => {
      const shouldRun = visible && !document.hidden && !reduce.matches;
      if (shouldRun && !running) gsap.ticker.add(tick);
      if (!shouldRun && running) gsap.ticker.remove(tick);
      running = shouldRun;
      if (!shouldRun) tick();
    };

    const size = () => {
      const r = canvas.getBoundingClientRect();
      if (r.width < 2 || r.height < 2) return;
      engine.resize(r.width, r.height);
      tick();
    };
    const ro = new ResizeObserver(size);
    ro.observe(canvas);
    size();

    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      sync();
    });
    io.observe(canvas);
    const onMotion = () => {
      engine.setOptions({ still: reduce.matches });
      sync();
    };
    reduce.addEventListener("change", onMotion);
    document.addEventListener("visibilitychange", sync);
    sync();

    return () => {
      gsap.ticker.remove(tick);
      ro.disconnect();
      io.disconnect();
      reduce.removeEventListener("change", onMotion);
      document.removeEventListener("visibilitychange", sync);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return <canvas ref={ref} className={`block h-full w-full ${className}`} aria-hidden="true" />;
}
