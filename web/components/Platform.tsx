import { Eye, ShieldCheck, SlidersHorizontal } from "lucide-react";
import SectionHead from "./SectionHead";

const PRODUCTS = [
  {
    icon: Eye,
    name: "Visibility",
    claim: "Know where AI is being used.",
    body: "Understand which AI tools, applications and agents operate within your organisation.",
  },
  {
    icon: SlidersHorizontal,
    name: "Governance",
    claim: "Decide what AI is allowed to do.",
    body: "Translate organisational policies into enforceable rules, permissions and security decisions.",
  },
  {
    icon: ShieldCheck,
    name: "Protection",
    claim: "Prevent exposure at the source",
    body: "Identify sensitive information and malicious activity before an unsafe interaction is completed.",
  },
];

/** A shield outline drawn in code, used as the backdrop of each product card. */
function Shield() {
  return (
    <svg viewBox="0 0 120 140" className="h-full w-full" aria-hidden="true">
      <defs>
        <linearGradient id="shield-stroke" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#b2a8ff" stopOpacity="0.7" />
          <stop offset="1" stopColor="#533dff" stopOpacity="0.05" />
        </linearGradient>
        <radialGradient id="shield-fill" cx="0.5" cy="0.3" r="0.8">
          <stop offset="0" stopColor="#533dff" stopOpacity="0.28" />
          <stop offset="1" stopColor="#533dff" stopOpacity="0" />
        </radialGradient>
      </defs>
      <path
        d="M60 4 L110 22 C110 70 96 108 60 136 C24 108 10 70 10 22 Z"
        fill="url(#shield-fill)"
        stroke="url(#shield-stroke)"
        strokeWidth="1"
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  );
}

export default function Platform() {
  return (
    <section id="platform" aria-labelledby="platform-title" className="relative py-24 sm:py-32">
      <div className="container-page">
        <SectionHead
          id="platform-title"
          eyebrow="The platform"
          title="Three products. One set of rules."
          lede="DLP, CASB and SASE inspect files and network sessions. None of them parse natural-language prompts, retrieved context or agent tool calls, which is where generative AI risk now sits."
        />

        <div className="relative mt-16">
          {/* The shared rule line that ties the three products together. */}
          <div aria-hidden className="absolute left-[16%] right-[16%] top-[76px] hidden h-px bg-gradient-to-r from-transparent via-accent-text/50 to-transparent md:block" />
          <ul className="relative grid gap-5 md:grid-cols-3">
            {PRODUCTS.map(({ icon: Icon, name, claim, body }) => (
              <li key={name} data-reveal className="relative flex flex-col items-center rounded-3xl border border-line bg-ocean-900/70 px-7 pb-9 pt-8 text-center">
                <div className="relative grid h-[104px] w-[90px] place-items-center">
                  <div className="absolute inset-0">
                    <Shield />
                  </div>
                  <Icon aria-hidden className="relative -mt-2 h-8 w-8 text-white" strokeWidth={1.5} />
                </div>
                <h3 className="mt-6 text-2xl font-medium tracking-[-0.02em] text-white">{name}</h3>
                <p className="mt-2 text-base font-medium text-lilac">{claim}</p>
                <p className="mt-3 max-w-xs text-[15px] leading-relaxed text-ink-muted">{body}</p>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
