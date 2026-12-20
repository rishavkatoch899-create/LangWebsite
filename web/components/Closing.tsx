import { Bot, Code2, Users } from "lucide-react";
import SectionHead from "./SectionHead";

const ENVIRONMENTS = [
  { icon: Users, label: "Employees using AI" },
  { icon: Code2, label: "Developers building AI" },
  { icon: Bot, label: "Agents acting autonomously" },
];

export function CtaBand() {
  return (
    <section id="contact" aria-labelledby="cta-title" className="relative py-8 sm:py-12">
      <div className="container-page">
        <div
          data-reveal
          className="relative overflow-hidden rounded-[32px] border border-accent/40 bg-[radial-gradient(120%_140%_at_50%_0%,#3a2d9c_0%,#221c4a_45%,#151229_100%)] px-6 py-16 text-center sm:px-12 sm:py-20"
        >
          <div aria-hidden className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/40 to-transparent" />
          <h2 id="cta-title" className="mx-auto max-w-3xl text-balance text-[clamp(1.75rem,1.2rem+2vw,2.75rem)] font-medium leading-[1.12] tracking-[-0.025em] text-white">
            Security shouldn&apos;t be the reason your business stops innovating.
          </h2>
          <div className="mt-9 flex flex-wrap justify-center gap-3">
            <a className="btn btn-primary btn-lg bg-white text-ocean-850 shadow-none hover:bg-ink-soft" href="#platform">
              Discover the Platform
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}

export function Layers() {
  return (
    <section id="layers" aria-labelledby="layers-title" className="relative py-24 sm:py-32">
      <div className="container-page">
        <SectionHead
          id="layers-title"
          eyebrow="Three Layers of protection. One Platform"
          title="Whenever AI works, LangProtect works with it"
          lede="Whether your employees are using AI, your developers are building it or your agents are acting autonomously, secure each environment with controls designed for its unique risks."
        />
        <ul className="mx-auto mt-14 grid max-w-4xl gap-3 sm:grid-cols-3">
          {ENVIRONMENTS.map(({ icon: Icon, label }) => (
            <li key={label} data-reveal className="flex items-center gap-3 rounded-2xl border border-line bg-ocean-900/70 px-5 py-4">
              <Icon aria-hidden className="h-5 w-5 shrink-0 text-accent-text" strokeWidth={1.7} />
              <span className="text-[15px] text-white">{label}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
