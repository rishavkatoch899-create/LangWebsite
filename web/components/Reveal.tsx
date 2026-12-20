"use client";

import { useEffect } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

/** Fades sections in as they scroll into view. Content stays visible without JavaScript or with reduced motion. */
export default function Reveal() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    gsap.registerPlugin(ScrollTrigger);
    const ctx = gsap.context(() => {
      // The hero copy comes in on load, one line after another.
      gsap.from("[data-hero-copy] [data-reveal]", { y: 18, opacity: 0, duration: 0.9, ease: "power3.out", stagger: 0.09, delay: 0.1 });
      const items = gsap.utils.toArray<HTMLElement>("main [data-reveal]").filter((el) => !el.closest("[data-hero-copy]"));
      items.forEach((el) => {
        gsap.from(el, {
          y: 24,
          opacity: 0,
          duration: 0.9,
          ease: "power3.out",
          scrollTrigger: { trigger: el, start: "top 88%", once: true },
        });
      });
    });
    return () => ctx.revert();
  }, []);
  return null;
}
