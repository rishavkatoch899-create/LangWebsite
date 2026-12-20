import type { ReactNode } from "react";

export default function SectionHead({
  id,
  eyebrow,
  title,
  lede,
  align = "center",
}: {
  id: string;
  eyebrow: string;
  title: ReactNode;
  lede?: ReactNode;
  align?: "center" | "left";
}) {
  const center = align === "center";
  return (
    <div className={center ? "mx-auto max-w-3xl text-center" : "max-w-2xl"} data-reveal>
      <p className="eyebrow">{eyebrow}</p>
      <h2
        id={id}
        className="mt-4 text-balance text-[clamp(2rem,1.4rem+2.4vw,3.25rem)] font-medium leading-[1.08] tracking-[-0.03em] text-white"
      >
        {title}
      </h2>
      {lede && (
        <p className={`mt-5 text-pretty text-[clamp(1rem,0.95rem+0.25vw,1.125rem)] leading-relaxed text-ink-muted ${center ? "mx-auto max-w-2xl" : ""}`}>
          {lede}
        </p>
      )}
    </div>
  );
}
