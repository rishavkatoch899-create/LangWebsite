import { AppWindow, Bot, MessageSquareWarning } from "lucide-react";
import SectionHead from "./SectionHead";

const RISKS = [
  {
    icon: AppWindow,
    title: "AI tools nobody approved",
    body: "Employees use AI apps and browser add-ons that security never signed off. Customer data and source code get pasted in, with no record of where it went.",
  },
  {
    icon: MessageSquareWarning,
    title: "Your chatbot can be tricked",
    body: "Attackers send crafted messages, known as prompt injection, to make your AI apps reveal private data or ignore your rules.",
  },
  {
    icon: Bot,
    title: "Agents with too much access",
    body: "AI agents send emails, update records and move data on their own. One bad instruction can trigger an action nobody approved.",
  },
];

export default function AttackSurface() {
  return (
    <section id="attack-surface" aria-labelledby="attack-title" className="relative py-24 sm:py-32">
      <div className="container-page">
        <SectionHead
          id="attack-title"
          eyebrow="The AI attack surface"
          title="AI traffic now bypass your existing control"
          lede="DLP, CASB and SASE inspect files and network sessions. None of them parse natural-language prompts, retrieved context or agent tool calls, which is where generative AI risk now sits."
        />
        <ul className="mt-16 grid gap-5 md:grid-cols-3">
          {RISKS.map(({ icon: Icon, title, body }, i) => (
            <li
              key={title}
              data-reveal
              className="group relative overflow-hidden rounded-3xl border border-line bg-gradient-to-b from-ocean-800/80 to-ocean-900/60 p-7 transition-colors hover:border-white/20 sm:p-8"
            >
              <div aria-hidden className="absolute -right-16 -top-16 h-44 w-44 rounded-full bg-[radial-gradient(closest-side,rgba(83,63,255,0.25),transparent)] opacity-60 transition-opacity group-hover:opacity-100" />
              <div className="flex items-center justify-between">
                <span className="grid h-12 w-12 place-items-center rounded-2xl border border-white/10 bg-white/5 text-accent-text">
                  <Icon aria-hidden className="h-6 w-6" strokeWidth={1.6} />
                </span>
                <span className="font-mono text-sm text-ink-dim">0{i + 1}</span>
              </div>
              <h3 className="mt-8 text-[1.375rem] font-medium leading-tight tracking-[-0.02em] text-white">{title}</h3>
              <p className="mt-3 text-[15px] leading-relaxed text-ink-muted">{body}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
