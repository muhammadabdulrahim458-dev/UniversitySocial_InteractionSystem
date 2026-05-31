// components/sections/HeroSection.tsx
"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, Users, Bell, CalendarDays, MessageCircle } from "lucide-react";
import { FeedCard } from "@/components/ui/FeedCard";

const fadeUpVariants = {
  hidden: { opacity: 0, y: 30 },
  visible: (i) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.6, delay: i * 0.1, ease: "easeOut" },
  }),
};

const feedItems = [
  { name: "Ahmed Hassan", text: "Uploaded Database Systems notes." },
  { name: "Sara Khan", text: "Joined UI/UX Design Community." },
  { name: "Ali Raza", text: "Posted internship opportunity." },
];

export function HeroSection() {
  return (
    <section className="relative mx-auto grid min-h-[90vh] max-w-7xl items-center gap-12 px-6 py-20 lg:grid-cols-2 lg:gap-16">
      {/* Left Content */}
      <motion.div
        initial="hidden"
        animate="visible"
        variants={{ visible: { transition: { staggerChildren: 0.1 } } }}
        className="relative"
      >
        <motion.div
          custom={0}
          variants={fadeUpVariants}
          className="mb-6 inline-flex items-center gap-2 rounded-full border border-border bg-card/60 px-4 py-2 text-sm text-muted-foreground backdrop-blur-xl"
        >
          <span className="h-2 w-2 rounded-full bg-primary animate-pulse" />
          Trusted by modern university communities
        </motion.div>
        <motion.h1
          custom={1}
          variants={fadeUpVariants}
          className="max-w-2xl text-5xl font-black leading-tight tracking-tight md:text-7xl"
        >
          Connect Your
          <span className="bg-gradient-to-r from-primary to-primary/60 bg-clip-text text-transparent">
            {" "}
            Campus{" "}
          </span>
          Digitally
        </motion.h1>
        <motion.p
          custom={2}
          variants={fadeUpVariants}
          className="mt-6 max-w-xl text-lg leading-relaxed text-muted-foreground"
        >
          A modern academic social platform where students collaborate, share ideas,
          discover communities, and stay connected with their university ecosystem.
        </motion.p>
        <motion.div
          custom={3}
          variants={fadeUpVariants}
          className="mt-10 flex flex-wrap gap-4"
        >
          <Link
            href="/register"
            className="group flex items-center gap-2 rounded-2xl bg-primary px-7 py-4 font-medium text-primary-foreground shadow-xl shadow-primary/20 transition-all hover:scale-[1.02]"
          >
            Create Account
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
          </Link>
          <Link
            href="/login"
            className="rounded-2xl border border-border bg-card/50 px-7 py-4 font-medium backdrop-blur-xl transition-all hover:bg-accent"
          >
            Explore Platform
          </Link>
        </motion.div>
      </motion.div>

      {/* Right Visual Section - Desktop */}
      <div className="relative hidden h-[650px] items-center justify-center md:flex">
        {/* Floating Glass Card 1 */}
        <motion.div
          initial={{ opacity: 0, x: -40, y: 20 }}
          animate={{ opacity: 1, x: 0, y: 0 }}
          transition={{ duration: 0.7, delay: 0.2 }}
          className="absolute left-0 top-16 w-[280px] rounded-3xl border border-border/50 bg-card/60 p-5 shadow-2xl backdrop-blur-2xl"
        >
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-primary/15">
                <Users className="h-6 w-6 text-primary" />
              </div>
              <div>
                <h3 className="font-semibold">AI Society</h3>
                <p className="text-sm text-muted-foreground">2.4k active students</p>
              </div>
            </div>
            <span className="rounded-full bg-primary/10 px-3 py-1 text-xs text-primary shadow-glow">
              Live
            </span>
          </div>
          <div className="mt-5 space-y-3">
            <div className="rounded-xl bg-background/50 p-3 transition-all hover:bg-background/80">
              <p className="text-sm">🚀 Hackathon registrations are now open</p>
            </div>
            <div className="rounded-xl bg-background/50 p-3 transition-all hover:bg-background/80">
              <p className="text-sm">💡 New discussion in Machine Learning</p>
            </div>
          </div>
        </motion.div>

        {/* Center Main Card */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.4 }}
          className="relative z-10 w-[340px] rounded-[2rem] border border-border/50 bg-card/70 p-6 shadow-2xl backdrop-blur-2xl"
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground">Student Feed</p>
              <h3 className="text-xl font-bold">Campus Activity</h3>
            </div>
            <div className="rounded-2xl bg-primary/15 p-3">
              <Bell className="h-5 w-5 text-primary" />
            </div>
          </div>
          <div className="mt-6 space-y-4">
            {feedItems.map((item, idx) => (
              <FeedCard key={idx} name={item.name} text={item.text} />
            ))}
          </div>
        </motion.div>

        {/* Floating Card 2 */}
        <motion.div
          initial={{ opacity: 0, x: 40, y: 20 }}
          animate={{ opacity: 1, x: 0, y: 0 }}
          transition={{ duration: 0.7, delay: 0.5 }}
          className="absolute bottom-12 right-0 w-[260px] rounded-3xl border border-border/50 bg-card/60 p-5 shadow-2xl backdrop-blur-2xl"
        >
          <div className="flex items-center gap-3">
            <div className="rounded-2xl bg-primary/15 p-3">
              <CalendarDays className="h-5 w-5 text-primary" />
            </div>
            <div>
              <h3 className="font-semibold">Upcoming Event</h3>
              <p className="text-sm text-muted-foreground">Tech Fest 2026</p>
            </div>
          </div>
          <div className="mt-5 rounded-2xl border border-border/50 bg-background/40 p-4">
            <p className="text-sm text-muted-foreground">
              Tomorrow • Main Auditorium
            </p>
            <p className="mt-2 text-sm">
              Join developers, designers, and innovators from across campus.
            </p>
          </div>
        </motion.div>

        {/* Floating Message Bubble */}
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5, delay: 0.6 }}
          className="absolute right-20 top-10 rounded-2xl border border-border/50 bg-card/70 px-4 py-3 shadow-xl backdrop-blur-xl"
        >
          <div className="flex items-center gap-3">
            <div className="rounded-full bg-primary/15 p-2">
              <MessageCircle className="h-4 w-4 text-primary" />
            </div>
            <div>
              <p className="text-sm font-medium">New Message</p>
              <p className="text-xs text-muted-foreground">
                “See you at the workshop”
              </p>
            </div>
          </div>
        </motion.div>
      </div>

      {/* Mobile Visual Section */}
      <div className="flex flex-col gap-5 md:hidden">
        <div className="rounded-[2rem] border border-border/50 bg-card/70 p-6 shadow-2xl backdrop-blur-2xl">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground">Student Feed</p>
              <h3 className="text-xl font-bold">Campus Activity</h3>
            </div>
            <div className="rounded-2xl bg-primary/15 p-3">
              <Bell className="h-5 w-5 text-primary" />
            </div>
          </div>
          <div className="mt-6 space-y-4">
            {feedItems.map((item, idx) => (
              <FeedCard key={idx} name={item.name} text={item.text} />
            ))}
          </div>
        </div>
        <div className="grid grid-cols-1 gap-4">
          <div className="rounded-3xl border border-border/50 bg-card/60 p-5 shadow-2xl backdrop-blur-2xl">
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-3">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-primary/15">
                  <Users className="h-6 w-6 text-primary" />
                </div>
                <div>
                  <h3 className="font-semibold">AI Society</h3>
                  <p className="text-sm text-muted-foreground">2.4k active students</p>
                </div>
              </div>
              <span className="rounded-full bg-primary/10 px-3 py-1 text-xs text-primary">
                Live
              </span>
            </div>
            <div className="mt-5 space-y-3">
              <div className="rounded-xl bg-background/50 p-3">
                <p className="text-sm">🚀 Hackathon registrations are now open</p>
              </div>
              <div className="rounded-xl bg-background/50 p-3">
                <p className="text-sm">💡 New discussion in Machine Learning</p>
              </div>
            </div>
          </div>
          <div className="rounded-3xl border border-border/50 bg-card/60 p-5 shadow-2xl backdrop-blur-2xl">
            <div className="flex items-center gap-3">
              <div className="rounded-2xl bg-primary/15 p-3">
                <CalendarDays className="h-5 w-5 text-primary" />
              </div>
              <div>
                <h3 className="font-semibold">Upcoming Event</h3>
                <p className="text-sm text-muted-foreground">Tech Fest 2026</p>
              </div>
            </div>
            <div className="mt-5 rounded-2xl border border-border/50 bg-background/40 p-4">
              <p className="text-sm text-muted-foreground">
                Tomorrow • Main Auditorium
              </p>
              <p className="mt-2 text-sm">
                Join developers, designers, and innovators from across campus.
              </p>
            </div>
          </div>
          <div className="rounded-2xl border border-border/50 bg-card/70 px-4 py-3 shadow-xl backdrop-blur-xl">
            <div className="flex items-center gap-3">
              <div className="rounded-full bg-primary/15 p-2">
                <MessageCircle className="h-4 w-4 text-primary" />
              </div>
              <div>
                <p className="text-sm font-medium">New Message</p>
                <p className="text-xs text-muted-foreground">
                  “See you at the workshop”
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}