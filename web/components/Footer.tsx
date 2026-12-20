import { Logo } from "./Logo";

const LINKS = [
  { label: "Platform", href: "#platform" },
  { label: "AI attack surface", href: "#attack-surface" },
  { label: "About us", href: "#meet" },
  { label: "Book a Demo", href: "#contact" },
];

export default function Footer() {
  return (
    <footer className="border-t border-line bg-ocean-950">
      <div className="container-page flex flex-col gap-8 py-12 md:flex-row md:items-center md:justify-between">
        <div className="max-w-sm">
          <Logo />
          <p className="mt-3 text-[15px] leading-relaxed text-ink-dim">Everyone&apos;s adopting AI. We keep it under control.</p>
        </div>
        <nav aria-label="Footer">
          <ul className="flex flex-wrap gap-x-6 gap-y-2">
            {LINKS.map((l) => (
              <li key={l.label}>
                <a href={l.href} className="flex min-h-11 items-center text-[15px] text-ink-muted hover:text-white">
                  {l.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </div>
      <div className="container-page border-t border-line py-6 text-sm text-ink-dim">© {new Date().getFullYear()} LangProtect. All rights reserved.</div>
    </footer>
  );
}
