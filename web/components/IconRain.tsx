"use client";

import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { siClaude, siDeepseek, siGithubcopilot, siGooglegemini, siMeta, siMistralai, siPerplexity, siHuggingface } from "simple-icons";

// AI tools drifting down towards the jellyfish, fading out before they reach the head:
// every tool your people use flows into one place. Logos are from Simple Icons (CC0);
// the marks themselves belong to their owners.
const TOOLS = [siClaude, siGooglegemini, siDeepseek, siGithubcopilot, siPerplexity, siMistralai, siMeta, siHuggingface];

// Lanes across the jellyfish area, as % of its width, kept clear of the bell's centre line.
const LANES = [14, 30, 70, 86, 22, 78, 38, 62];

export default function IconRain() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = ref.current;
    if (!root) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const tiles = Array.from(root.querySelectorAll<HTMLElement>("[data-tile]"));
    const ctx = gsap.context(() => {
      tiles.forEach((tile, i) => {
        const drift = (i % 2 ? 1 : -1) * gsap.utils.random(8, 22);
        const tl = gsap.timeline({ repeat: -1, delay: i * 1.35, repeatDelay: gsap.utils.random(0.6, 2.2) });
        tl.fromTo(
          tile,
          { yPercent: 0, y: -40, x: 0, opacity: 0, scale: 0.9, rotate: gsap.utils.random(-8, 8) },
          { y: () => root.clientHeight * gsap.utils.random(0.42, 0.58), x: drift, scale: 0.72, rotate: 0, duration: gsap.utils.random(7.5, 10), ease: "none" },
        )
          .to(tile, { opacity: 1, duration: 1.2, ease: "sine.out" }, 0)
          .to(tile, { opacity: 0, duration: 2.2, ease: "sine.in" }, ">-2.4");
      });
    }, root);
    return () => ctx.revert();
  }, []);

  return (
    <div ref={ref} className="pointer-events-none absolute inset-0" aria-hidden="true">
      {TOOLS.map((icon, i) => (
        <div
          key={icon.slug}
          data-tile
          className="absolute top-[6%] grid h-11 w-11 place-items-center rounded-xl border border-white/12 bg-[#2a2550]/70 opacity-0 shadow-[0_8px_30px_-12px_rgba(120,96,255,0.6)] motion-reduce:opacity-60"
          style={{ left: `calc(${LANES[i]}% - 22px)`, top: i >= 4 ? "16%" : undefined }}
        >
          <svg viewBox="0 0 24 24" className="h-5 w-5 fill-[#e4defc]" focusable="false">
            <path d={icon.path} />
          </svg>
        </div>
      ))}
    </div>
  );
}
