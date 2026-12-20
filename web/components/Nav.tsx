"use client";

import { useEffect, useRef, useState } from "react";
import { ChevronDown, Menu, X } from "lucide-react";
import { Logo } from "./Logo";

type Item = { label: string; href: string; note?: string };
type Group = { label: string; items?: Item[]; href?: string };

// The Figma nav has dropdowns for Product, Solutions and Resources but no menu contents yet,
// so these point to the matching parts of this page until the real pages exist.
const NAV: Group[] = [
  {
    label: "Product",
    items: [
      { label: "Visibility", href: "#platform", note: "Know where AI is being used" },
      { label: "Governance", href: "#platform", note: "Decide what AI is allowed to do" },
      { label: "Protection", href: "#platform", note: "Prevent exposure at the source" },
    ],
  },
  {
    label: "Solutions",
    items: [
      { label: "Employees using AI", href: "#layers" },
      { label: "Developers building AI", href: "#layers" },
      { label: "AI agents", href: "#layers" },
    ],
  },
  {
    label: "Resources",
    items: [
      { label: "The AI attack surface", href: "#attack-surface" },
      { label: "Meet LangProtect", href: "#meet" },
    ],
  },
  { label: "About us", href: "#meet" },
];

function Dropdown({ group }: { group: Group }) {
  const [open, setOpen] = useState(false);
  const wrap = useRef<HTMLDivElement>(null);
  const id = `menu-${group.label.toLowerCase()}`;

  useEffect(() => {
    if (!open) return;
    const close = (e: MouseEvent | KeyboardEvent) => {
      if (e instanceof KeyboardEvent ? e.key === "Escape" : !wrap.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", close);
    document.addEventListener("keydown", close);
    return () => {
      document.removeEventListener("mousedown", close);
      document.removeEventListener("keydown", close);
    };
  }, [open]);

  return (
    <div
      ref={wrap}
      className="relative"
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
      onBlur={(e) => {
        if (!wrap.current?.contains(e.relatedTarget as Node)) setOpen(false);
      }}
    >
      <button
        type="button"
        className="flex min-h-11 items-center gap-1 rounded-lg px-3 text-[15px] text-ink-soft transition-colors hover:text-white"
        aria-expanded={open}
        aria-controls={id}
        onClick={() => setOpen((v) => !v)}
      >
        {group.label}
        <ChevronDown aria-hidden className={`h-4 w-4 transition-transform duration-200 ${open ? "rotate-180" : ""}`} />
      </button>
      <div
        id={id}
        className={`absolute left-0 top-full pt-2 transition-all duration-200 ${
          open ? "visible translate-y-0 opacity-100" : "invisible -translate-y-1 opacity-0"
        }`}
      >
        <ul className="min-w-64 rounded-2xl border border-line bg-ocean-900/95 p-2 shadow-2xl shadow-black/40 backdrop-blur-xl">
          {group.items!.map((item) => (
            <li key={item.label}>
              <a
                href={item.href}
                onClick={() => setOpen(false)}
                className="block rounded-xl px-3 py-2.5 transition-colors hover:bg-white/6 focus-visible:bg-white/6"
              >
                <span className="block text-[15px] text-white">{item.label}</span>
                {item.note && <span className="mt-0.5 block text-[13px] text-ink-dim">{item.note}</span>}
              </a>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

export default function Nav() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <header
      className={`sticky top-0 z-50 transition-[background-color,border-color] duration-300 ${
        scrolled || open ? "border-b border-line bg-ocean-850/85 backdrop-blur-xl" : "border-b border-transparent bg-transparent"
      }`}
    >
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-3 focus:z-50 focus:rounded-lg focus:bg-accent focus:px-4 focus:py-2"
      >
        Skip to content
      </a>
      <div className="container-page flex h-[72px] items-center gap-6">
        <a href="#top" aria-label="LangProtect home" className="shrink-0">
          <Logo />
        </a>

        <nav aria-label="Main" className="ml-4 hidden items-center lg:flex">
          {NAV.map((g) =>
            g.items ? (
              <Dropdown key={g.label} group={g} />
            ) : (
              <a key={g.label} href={g.href} className="flex min-h-11 items-center rounded-lg px-3 text-[15px] text-ink-soft hover:text-white">
                {g.label}
              </a>
            ),
          )}
        </nav>

        <div className="ml-auto hidden items-center gap-3 lg:flex">
          <a className="btn btn-outline" href="#contact">
            Start free trial
          </a>
          <a className="btn btn-primary" href="#contact">
            Book a Demo
          </a>
        </div>

        <button
          type="button"
          className="ml-auto grid h-11 w-11 place-items-center rounded-xl text-white hover:bg-white/8 lg:hidden"
          aria-expanded={open}
          aria-controls="mobile-menu"
          aria-label={open ? "Close menu" : "Open menu"}
          onClick={() => setOpen((v) => !v)}
        >
          {open ? <X aria-hidden className="h-6 w-6" /> : <Menu aria-hidden className="h-6 w-6" />}
        </button>
      </div>

      <div
        id="mobile-menu"
        hidden={!open}
        className="h-[calc(100dvh-72px)] overflow-y-auto border-t border-line bg-ocean-850 lg:hidden"
      >
        <nav aria-label="Mobile" className="container-page flex flex-col gap-1 py-6">
          {NAV.map((g) => (
            <div key={g.label} className="border-b border-line py-3">
              {g.items ? (
                <>
                  <p className="eyebrow mb-2">{g.label}</p>
                  <ul>
                    {g.items.map((item) => (
                      <li key={item.label}>
                        <a href={item.href} onClick={() => setOpen(false)} className="flex min-h-11 items-center text-lg text-white">
                          {item.label}
                        </a>
                      </li>
                    ))}
                  </ul>
                </>
              ) : (
                <a href={g.href} onClick={() => setOpen(false)} className="flex min-h-11 items-center text-lg text-white">
                  {g.label}
                </a>
              )}
            </div>
          ))}
          <div className="mt-6 grid gap-3">
            <a className="btn btn-outline btn-lg" href="#contact" onClick={() => setOpen(false)}>
              Start free trial
            </a>
            <a className="btn btn-primary btn-lg" href="#contact" onClick={() => setOpen(false)}>
              Book a Demo
            </a>
          </div>
        </nav>
      </div>
    </header>
  );
}
