// app/page.tsx
"use client";

import { useState, useEffect } from "react";
import { Navbar } from "@/components/layout/Navbar";
import { HeroSection } from "@/components/sections/HeroSection";
import { FeaturesSection } from "@/components/sections/FeaturesSection";
import { Footer } from "@/components/layout/Footer";
import DarkVeil from "@/components/backgrounds/DarkVeil";

export default function LandingPage() {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) return null;

  return (
    <main className="relative min-h-screen overflow-x-hidden text-foreground">
      <div className="fixed inset-0 -z-10 h-screen w-screen">
        <DarkVeil speed={1.8} noiseIntensity={0.07} warpAmount={1} hueShift={336} />
      </div>

      <Navbar />
      <HeroSection />
      <FeaturesSection />
      <Footer />
    </main>
  );
}
