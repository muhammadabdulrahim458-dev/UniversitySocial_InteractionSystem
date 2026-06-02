"use client";

import Link from "next/link";
import Image from "next/image";
import { motion } from "framer-motion";
import { ArrowRight, Users, MessageSquare, Layers } from "lucide-react";
import CountUp from "../CountUp";

const fadeUp = (delay = 0) => ({
  initial: { opacity: 0, y: 16 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.6, ease: [0.215, 0.61, 0.355, 1], delay },
});

const stats = [
  { icon: Users, numericValue: 5, suffix: "K+", label: "Students" },
  { icon: Layers, numericValue: 120, suffix: "+", label: "Communities" },
  { icon: MessageSquare, numericValue: 10, suffix: "K+", label: "Discussions" },
];

export function HeroSection() {
  return (
    <section className="relative min-h-screen flex items-center">
      {/* 
          A subtle radial mask that keeps the center transparent for DarkVeil 
          but gently softens the layout edges for text legibility.
      */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_0%,rgba(10,5,18,0.1)_100%)] pointer-events-none" />

      <div className="relative z-20 mx-auto w-full max-w-6xl px-5 sm:px-8 py-24">
        <div className="grid items-center gap-12 lg:grid-cols-2 lg:gap-16">
          {/* ── Left Content Panel ── */}
          <div className="flex flex-col">
            <motion.div {...fadeUp(0)}>
              <span className="mb-8 inline-flex items-center gap-2 rounded-full border border-primary/30 bg-black/40 backdrop-blur-md px-3 py-1.5 text-xs font-medium text-primary-foreground">
                <span className="h-1.5 w-1.5 rounded-full bg-primary animate-pulse" />
                Built for Modern Universities
              </span>
            </motion.div>

            <motion.h1
              {...fadeUp(0.08)}
              className="text-4xl font-bold tracking-tight text-white drop-shadow-sm sm:text-5xl lg:text-[3.25rem] lg:leading-[1.12]"
            >
              Your Entire University,{" "}
              <span className="relative inline-block bg-gradient-to-r from-primary via-primary/90 to-purple-400 bg-clip-text text-transparent">
                Connected.
                <motion.span
                  initial={{ scaleX: 0 }}
                  animate={{ scaleX: 1 }}
                  transition={{
                    duration: 0.6,
                    delay: 0.5,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                  className="absolute -bottom-1 left-0 h-[2px] w-full origin-left bg-gradient-to-r from-primary/60 to-transparent"
                />
              </span>
            </motion.h1>

            <motion.p
              {...fadeUp(0.15)}
              className="mt-5 max-w-md text-[0.9375rem] leading-relaxed text-zinc-200 font-medium drop-shadow-md"
            >
              Connect with classmates, join communities, discover events, share
              resources, and stay updated across campus — all from one platform.
            </motion.p>

            <motion.div
              {...fadeUp(0.22)}
              className="mt-8 flex flex-wrap items-center gap-3"
            >
              <Link
                href="/register"
                className="group inline-flex items-center gap-2 rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground shadow-md shadow-primary/20 transition-all hover:brightness-110 hover:shadow-lg hover:shadow-primary/25 active:scale-[0.98]"
              >
                Get Started
                <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
              </Link>

              <Link
                href="/login"
                className="inline-flex items-center rounded-lg border border-white/10 bg-white/5 backdrop-blur-md px-5 py-2.5 text-sm font-medium text-white transition-all hover:bg-white/10 active:scale-[0.98]"
              >
                Sign In
              </Link>
            </motion.div>

            {/* Stats section with glassmorphism + countup animations */}
            <motion.div
              {...fadeUp(0.3)}
              className="mt-10 flex flex-wrap gap-6 border-t border-white/10 pt-8"
            >
              {stats.map(({ icon: Icon, numericValue, suffix, label }) => (
                <div key={label} className="flex items-center gap-2.5">
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/20 text-white backdrop-blur-sm border border-white/5">
                    <Icon className="h-3.5 w-3.5" />
                  </div>
                  <div>
                    <div className="text-sm font-bold text-white leading-none flex items-center">
                      <CountUp
                        from={0}
                        to={numericValue}
                        separator=","
                        direction="up"
                        duration={1.5}
                        className="text-white font-bold"
                        delay={0.1}
                      />
                      <span>{suffix}</span>
                    </div>
                    <p className="mt-1 text-xs text-zinc-400">{label}</p>
                  </div>
                </div>
              ))}
            </motion.div>
          </div>

          {/* ── Right Side: Enhanced Mockup Image ── */}
          <motion.div
            initial={{ opacity: 0, x: 24 }}
            animate={{ opacity: 0.98, x: 0 }}
            transition={{
              duration: 0.75,
              ease: [0.16, 1, 0.3, 1],
              delay: 0.15,
            }}
            className="relative flex items-center justify-center lg:justify-end lg:pl-4"
          >
            {/* 1. INTENSE AMBIENT GLOW */}
            <div className="absolute inset-0 -z-10 rounded-full bg-gradient-to-tr from-purple-600/20 via-indigo-500/10 to-transparent blur-[120px] mix-blend-screen pointer-events-none" />

            {/* Interactive Wrapper with CSS perspective mapping */}
            <motion.div
              className="relative w-full max-w-2xl group perspective-1000"
              whileHover={{
                y: -6,
                rotateX: 2,
                rotateY: -2,
                scale: 1.01,
              }}
              transition={{ type: "spring", stiffness: 260, damping: 25 }}
            >
              {/* 2. LAYERED SPECULAR BORDER FRAME */}
              <div className="relative rounded-2xl border border-white/[0.08] bg-zinc-950/20 backdrop-blur-md overflow-hidden shadow-[0_25px_60px_-15px_rgba(0,0,0,0.9)] transition-all duration-300 group-hover:border-purple-500/20 group-hover:shadow-purple-950/20">
                {/* 3. REDESIGNED BROWSER HEADER BAR */}
                <div className="flex items-center justify-between border-b border-white/[0.06] bg-zinc-900/30 px-4 py-3">
                  <div className="flex items-center gap-2">
                    <span className="h-2.5 w-2.5 rounded-full bg-white/10 group-hover:bg-red-500 transition-colors duration-300" />
                    <span className="h-2.5 w-2.5 rounded-full bg-white/10 group-hover:bg-yellow-200 transition-colors duration-300" />
                    <span className="h-2.5 w-2.5 rounded-full bg-white/10 group-hover:bg-green-500 transition-colors duration-300" />
                  </div>
                  {/* Mock Minimalist Browser URL field */}
                  <div className="h-4 w-36 rounded bg-white/[0.04] text-[10px] text-zinc-600 flex items-center justify-center tracking-wider font-mono">
                    unisphere.edu
                  </div>
                  <div className="w-10" />
                </div>

                {/* 4. SCREENSHOT CANVAS ELEMENT */}
                <div className="relative w-full aspect-[16/10] bg-zinc-950 ">
                  <Image
                    src="/dashboard_image4.jpeg"
                    alt="UniSphere Dashboard View"
                    fill
                    sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 45vw"
                    priority
                    className="object-cover opacity-100 group-hover:opacity-100 transition-all duration-500 selection:bg-transparent brightness-110 contrast-110"
                  />
                  {/* Subtle glass shimmer reflection overlay across the actual dashboard layout */}
                  <div className="absolute inset-0 bg-gradient-to-tr from-transparent via-white/[0.01] to-white/[0.04] pointer-events-none" />
                </div>
              </div>

              {/* 5. PRECISION CORNER ACCENTS */}
              <div className="pointer-events-none absolute -bottom-3 -right-3 h-24 w-24 rounded-br-2xl border-b border-r border-purple-500/10 group-hover:border-purple-500/30 transition-all duration-300" />
              <div className="pointer-events-none absolute -top-3 -left-3 h-16 w-16 rounded-tl-2xl border-t border-l border-purple-500/5 group-hover:border-purple-500/20 transition-all duration-300" />
            </motion.div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}


