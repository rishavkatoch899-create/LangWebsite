import { useId } from "react";

/** The LangProtect mark: four petals around a spark, redrawn from the Figma logo as clean vectors. */
export function LogoMark({ className = "h-9 w-9" }: { className?: string }) {
  const id = useId().replace(/:/g, "");
  const petal =
    "M32.1 32.69c.1-.02.19-.07.25-.13.07-.07.12-.16.13-.25.43-2.2 1.35-4.28 2.69-6.07.07-.1.1-.21.1-.33-.01-.12-.06-.23-.15-.31l-3.11-3.14c-2.7-2.71-6.26-3.08-10.59-1.15-.11.05-.2.14-.25.25-1.92 4.36-1.55 7.94 1.14 10.65l3.11 3.14c.09.08.2.13.31.14.12.01.24-.03.33-.1 1.78-1.35 3.85-2.27 6.04-2.7Z";
  return (
    <svg viewBox="0 0 40 40" className={className} aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id={`lp-${id}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#AFB5FF" />
          <stop offset="1" stopColor="#4E36FF" />
        </linearGradient>
      </defs>
      {[0, 90, 180, 270].map((r) => (
        <path key={r} d={petal} fill={`url(#lp-${id})`} transform={`rotate(${r} 19.65 19.65)`} />
      ))}
      <path
        d="M19.65 16.24l.13.48c.37 1.38 1.44 2.45 2.81 2.82l.47.13-.47.13c-1.37.37-2.44 1.45-2.81 2.82l-.13.49-.13-.49c-.37-1.37-1.44-2.45-2.81-2.82l-.47-.13.47-.13c1.37-.37 2.44-1.44 2.81-2.82l.13-.48Z"
        fill="#9795FF"
      />
    </svg>
  );
}

export function Logo() {
  return (
    <span className="flex items-center gap-2.5">
      <LogoMark />
      <span className="text-xl font-medium tracking-tight text-ink-soft">LangProtect</span>
    </span>
  );
}
