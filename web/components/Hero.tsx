import { Play } from "lucide-react";
import Jellyfish from "./Jellyfish";
import IconRain from "./IconRain";

const STATS = [
  { value: "120,000+", label: "Prompts Injection Blocked" },
  { value: "92%", label: "Sensitive Data Protected" },
  { value: "5200+", label: "AI Tools Monitored" },
  { value: "100%", label: "Agents Discovered & Governed" },
];

export default function Hero() {
  return (
    <section id="top" aria-labelledby="hero-title" className="relative isolate overflow-hidden">
      {/* Background: a soft violet light behind the jellyfish and a faint grid of depth. */}
      <div aria-hidden className="hero-backdrop absolute inset-0 -z-10" />

      <div className="container-page grid items-center gap-x-10 lg:min-h-[min(calc(100svh-72px),860px)] lg:grid-cols-[minmax(0,1.08fr)_minmax(0,0.92fr)]">
        <div className="relative z-10 pt-10 pb-4 sm:pt-16 lg:py-24" data-hero-copy>
          <h1
            id="hero-title"
            data-reveal
            className="text-balance text-[clamp(2.5rem,1.6rem+3.4vw,4.4rem)] font-medium leading-[1.04] tracking-[-0.028em] text-white"
          >
            Everyone&apos;s adopting AI. <span className="text-accent-text">We keep it under control.</span>
          </h1>
          <p data-reveal className="mt-6 max-w-[36rem] text-pretty text-[clamp(1.0625rem,0.95rem+0.4vw,1.25rem)] leading-relaxed text-ink-muted">
            Your employees use AI, your teams build with it and your agents act on it. LangProtect controls what data goes in,
            what comes out and what AI is allowed to do, in real time, from one platform.
          </p>
          <div data-reveal className="mt-9 flex flex-wrap gap-3">
            <a className="btn btn-primary btn-lg" href="#contact">
              Book a Demo
            </a>
            <a className="btn btn-ghost btn-lg pl-2.5" href="#">
              <span className="grid h-9 w-9 place-items-center rounded-full bg-white text-ocean-850">
                <Play aria-hidden className="ml-0.5 h-4 w-4 fill-current" />
              </span>
              Watch product video
            </a>
          </div>
        </div>

        {/* The jellyfish sits beside the copy, never behind it. */}
        <div
          className="relative -mx-5 h-[clamp(460px,118vw,640px)] sm:mx-0 lg:absolute lg:inset-y-0 lg:right-0 lg:h-auto lg:w-[50%] xl:w-[48%]"
          aria-hidden="true"
        >
          <div className="absolute inset-0 [mask-image:linear-gradient(to_bottom,transparent_0,#000_16%,#000_88%,transparent_100%)]">
            <Jellyfish bellBottom={0.8} maxRadius={155} />
            <IconRain />
          </div>
        </div>
      </div>

      <div className="relative z-10 border-y border-line bg-ocean-900/80">
        <ul className="container-page grid grid-cols-2 lg:grid-cols-4">
          {STATS.map((s, i) => (
            <li
              key={s.label}
              className={`flex flex-col gap-1.5 py-7 sm:py-9 ${i % 2 ? "pl-5 sm:pl-8" : "pr-5"} ${
                i > 0 ? "lg:border-l lg:border-line lg:pl-8" : ""
              } ${i % 2 ? "border-l border-line lg:border-l" : ""} ${i < 2 ? "border-b border-line lg:border-b-0" : ""}`}
            >
              <strong className="text-[clamp(1.875rem,1.4rem+1.6vw,2.75rem)] font-medium leading-none tracking-[-0.03em] text-lilac">
                {s.value}
              </strong>
              <span className="text-[15px] leading-snug text-ink-muted">{s.label}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
