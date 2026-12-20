import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "LangProtect | Everyone's adopting AI. We keep it under control.",
  description:
    "LangProtect controls what data goes into AI, what comes out and what AI is allowed to do, in real time, from one platform: visibility, governance and protection for AI tools, apps and agents.",
};

export const viewport: Viewport = {
  themeColor: "#19162f",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
