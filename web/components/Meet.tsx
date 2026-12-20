import { Bot, Check, Code2, Sparkles, Users } from "lucide-react";
import { LogoMark } from "./Logo";

const SOURCES = [
  { icon: Users, label: "Your people" },
  { icon: Code2, label: "Your apps" },
  { icon: Bot, label: "Your agents" },
];
const OUTCOMES = ["You see everything", "It stops what shouldn’t get through", "Work keeps flowing"];

/** Connector lines with light travelling along them, drawn to fit between the columns. */
function Fan({ single = false }: { single?: boolean }) {
  const ys = single ? [50] : [16.7, 50, 83.3];
  return (
    <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="h-full w-full" aria-hidden="true">
      {ys.map((y, i) => (
        <g key={y}>
          <path d={`M0 ${y} C 55 ${y}, 45 50, 100 50`} fill="none" stroke="rgba(178,168,255,0.28)" strokeWidth="1" vectorEffect="non-scaling-stroke" />
          <path
            d={`M0 ${y} C 55 ${y}, 45 50, 100 50`}
            fill="none"
            stroke="#e8dcff"
            strokeWidth="2"
            strokeLinecap="round"
            vectorEffect="non-scaling-stroke"
            pathLength={100}
            strokeDasharray="10 90"
            className="flow-dash"
            style={{ animationDelay: `${i * 0.5}s` }}
          />
        </g>
      ))}
    </svg>
  );
}

export default function Meet() {
  return (
    <section id="meet" aria-labelledby="meet-title" className="relative overflow-hidden bg-ocean-900 py-24 sm:py-32">
      <div aria-hidden className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/15 to-transparent" />
      <div className="container-page">
        <p data-reveal className="max-w-4xl text-balance text-[clamp(1.75rem,1.2rem+2vw,2.75rem)] font-medium leading-[1.15] tracking-[-0.025em] text-white">
          Block AI and people find workarounds. <span className="text-accent-text">Allow it unchecked and data walks out the door.</span>
        </p>

        <div className="mt-16 grid gap-6 border-t border-line pt-10 lg:mt-24 lg:grid-cols-[220px_1fr] lg:gap-12">
          <h2 id="meet-title" data-reveal className="font-mono text-base font-light uppercase tracking-[0.08em] text-ink-soft">
            Meet LangProtect
          </h2>
          <p data-reveal className="max-w-3xl text-pretty text-[clamp(1.375rem,1rem+1.5vw,2.25rem)] leading-[1.25] tracking-[-0.02em] text-lilac">
            LangProtect sits between your people, your apps, your agents and every AI model.{" "}
            <span className="text-ink-muted">You see everything. It stops what shouldn’t get through. Work keeps flowing.</span>
          </p>
        </div>

        {/* Where LangProtect sits: a simple flow from your side to the AI models. */}
        <figure data-reveal className="mt-16 lg:mt-20" aria-label="Your people, apps and agents connect to every AI model through LangProtect">
          <div className="grid items-center gap-4 lg:grid-cols-[minmax(0,1fr)_110px_minmax(0,1.15fr)_110px_minmax(0,1fr)] lg:gap-0">
            <ul className="grid gap-3">
              {SOURCES.map(({ icon: Icon, label }) => (
                <li key={label} className="flex items-center gap-3 rounded-2xl border border-line bg-ocean-850/80 px-4 py-3.5">
                  <Icon aria-hidden className="h-5 w-5 text-accent-text" strokeWidth={1.7} />
                  <span className="text-[15px] text-white">{label}</span>
                </li>
              ))}
            </ul>
            <div className="hidden h-full lg:block">
              <Fan />
            </div>
            <div className="mx-auto h-8 w-px bg-gradient-to-b from-white/5 via-accent-text/60 to-white/5 lg:hidden" aria-hidden />
            <div className="relative rounded-3xl border border-accent/50 bg-gradient-to-b from-[#2a2260] to-ocean-850 p-6 shadow-[0_0_80px_-20px_rgba(83,61,255,0.8)]">
              <div className="flex items-center gap-3">
                <LogoMark className="h-10 w-10" />
                <span className="text-lg font-medium text-white">LangProtect</span>
              </div>
              <ul className="mt-5 grid gap-2.5">
                {OUTCOMES.map((o) => (
                  <li key={o} className="flex items-start gap-2.5 text-[15px] leading-snug text-ink-soft">
                    <Check aria-hidden className="mt-0.5 h-4 w-4 shrink-0 text-lilac" strokeWidth={2.2} />
                    {o}
                  </li>
                ))}
              </ul>
            </div>
            <div className="mx-auto h-8 w-px bg-gradient-to-b from-white/5 via-accent-text/60 to-white/5 lg:hidden" aria-hidden />
            <div className="hidden h-full lg:block">
              <Fan single />
            </div>
            <div className="flex items-center gap-3 rounded-2xl border border-line bg-ocean-850/80 px-4 py-3.5">
              <Sparkles aria-hidden className="h-5 w-5 text-accent-text" strokeWidth={1.7} />
              <span className="text-[15px] text-white">Every AI model</span>
            </div>
          </div>
        </figure>
      </div>
    </section>
  );
}
