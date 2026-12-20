import Nav from "@/components/Nav";
import Hero from "@/components/Hero";
import AttackSurface from "@/components/AttackSurface";
import Meet from "@/components/Meet";
import Platform from "@/components/Platform";
import { CtaBand, Layers } from "@/components/Closing";
import Footer from "@/components/Footer";
import Reveal from "@/components/Reveal";

export default function Home() {
  return (
    <>
      <Nav />
      <main id="main">
        <Hero />
        <AttackSurface />
        <Meet />
        <Platform />
        <CtaBand />
        <Layers />
      </main>
      <Footer />
      <Reveal />
    </>
  );
}
