"use client";

import Link from "next/link";
import Image from "next/image";
import { motion } from "framer-motion";
import { ArrowRight, Users, MessageSquare, Layers } from "lucide-react";

const fadeUp = (delay = 0) => ({
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.55, ease: [0.22, 1, 0.36, 1], delay },
});

const stats = [
  { icon: Users, value: "5K+", label: "Students" },
  { icon: Layers, value: "120+", label: "Communities" },
  { icon: MessageSquare, value: "10K+", label: "Discussions" },
];

export function HeroSection() {
  return (
    <section className="relative min-h-screen flex items-center">
      <div className="absolute inset-0 z-10 bg-background/20 pointer-events-none" />

      <div className="relative z-10 mx-auto w-full max-w-6xl px-5 sm:px-8 py-24 lg:py-0">
        <div className="grid items-center gap-12 lg:grid-cols-2 lg:gap-16">
          {/* ── Left Content ── (unchanged) */}
          <div className="flex flex-col">
            <motion.div {...fadeUp(0)}>
              <span className="mb-8 inline-flex items-center gap-2 rounded-full border border-border/40 bg-background/10 backdrop-blur-sm px-3 mt-4 py-1.5 text-xs font-medium text-muted-foreground">
                <span className="h-1.5 w-1.5 rounded-full bg-primary animate-pulse" />
                Built for Modern Universities
              </span>
            </motion.div>

            <motion.h1
              {...fadeUp(0.08)}
              className="text-4xl font-bold tracking-tight text-foreground sm:text-5xl lg:text-[3.25rem] lg:leading-[1.12]"
            >
              Your Entire University,{" "}
              <span className="relative">
                <span className="bg-gradient-to-r from-primary via-primary/90 to-primary/60 bg-clip-text text-transparent">
                  Connected.
                </span>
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
              className="mt-5 max-w-md text-[0.9375rem] leading-relaxed text-muted-foreground"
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
                className="inline-flex items-center rounded-lg border border-border/50 bg-background/10 backdrop-blur-sm px-5 py-2.5 text-sm font-medium text-foreground transition-all hover:bg-background/20 active:scale-[0.98]"
              >
                Sign In
              </Link>
            </motion.div>

            <motion.div
              {...fadeUp(0.3)}
              className="mt-10 flex flex-wrap gap-6 border-t border-border/20 pt-8"
            >
              {stats.map(({ icon: Icon, value, label }) => (
                <div key={label} className="flex items-center gap-2.5">
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/10 text-primary">
                    <Icon className="h-3.5 w-3.5" />
                  </div>
                  <div>
                    <p className="text-sm font-bold text-foreground leading-none">
                      {value}
                    </p>
                    <p className="mt-0.5 text-xs text-muted-foreground">
                      {label}
                    </p>
                  </div>
                </div>
              ))}
            </motion.div>
          </div>

          {/* ── Right Side – Image with animations & enhanced glow ── */}
          <motion.div
            initial={{ opacity: 0, x: 24 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{
              duration: 0.65,
              ease: [0.22, 1, 0.36, 1],
              delay: 0.1,
            }}
            className="relative flex items-center justify-center lg:justify-end"
          >
            {/* Enhanced animated glow behind image */}
            <motion.div
              className="absolute inset-0 -z-10 rounded-3xl bg-primary/40 blur-[80px] scale-100"
              animate={{
                scale: [0.9, 1.05, 0.9],
                opacity: [0.6, 0.9, 0.6],
              }}
              transition={{
                duration: 4,
                repeat: Infinity,
                ease: "easeInOut",
              }}
            />

            {/* Image container with hover animation */}
            <motion.div
              className="relative w-full max-w-lg"
              whileHover={{ y: -6, scale: 1.01 }}
              transition={{ type: "spring", stiffness: 300, damping: 20 }}
            >
              {/* Image frame */}
              <div className="rounded-2xl border border-border/40 bg-transparent shadow-2xl shadow-black/20 overflow-hidden">
                {/* Browser chrome bar */}
                <div className="flex items-center gap-1.5 border-b border-border/30 bg-background/10 backdrop-blur-sm px-4 py-2.5">
                  <span className="h-2 w-2 rounded-full bg-red-500" />
                  <span className="h-2 w-2 rounded-full bg-yellow-400" />
                  <span className="h-2 w-2 rounded-full bg-green-500" />
                  <span className="ml-3 h-4 flex-1 max-w-[140px] rounded-sm bg-foreground/10 dark:bg-foreground/20" />
                </div>

                {/* Image */}
                <div className="relative w-full aspect-[16/10]">
                  <Image
                    src="/dashboard_image1.png"
                    alt="UniSphere Dashboard Preview"
                    fill
                    className="object-cover transition-transform duration-700 group-hover:scale-105"
                    sizes="(max-width: 768px) 100vw, 50vw"
                    priority
                  />
                </div>
              </div>

              {/* Corner accents (keep as is) */}
              <div className="pointer-events-none absolute -bottom-3 -right-3 h-24 w-24 rounded-br-2xl border-b-2 border-r-2 border-primary/20" />
              <div className="pointer-events-none absolute -top-3 -left-3 h-16 w-16 rounded-tl-2xl border-t-2 border-l-2 border-primary/15" />
            </motion.div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
