"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, Bell } from "lucide-react";
import { FeedCard } from "@/components/ui/FeedCard";

const feedItems = [
  {
    name: "Ahmed Hassan",
    text: "Uploaded Database Systems notes.",
  },
  {
    name: "Sara Khan",
    text: "Joined UI/UX Design Community.",
  },
  {
    name: "Ali Raza",
    text: "Posted internship opportunity.",
  },
];

export function HeroSection() {
  return (
    <section className="relative overflow-hidden">
      {/* Background Glow */}
      <div className="absolute inset-0 -z-10">
        <div className="absolute left-0 top-0 h-96 w-96 rounded-full bg-primary/15 blur-3xl" />
        <div className="absolute bottom-0 right-0 h-96 w-96 rounded-full bg-primary/10 blur-3xl" />

        <div className="absolute inset-0 bg-[linear-gradient(to_right,hsl(var(--border))_1px,transparent_1px),linear-gradient(to_bottom,hsl(var(--border))_1px,transparent_1px)] bg-[size:64px_64px] opacity-[0.03]" />
      </div>

      <div className="mx-auto grid min-h-screen max-w-7xl items-center gap-16 px-6 pt-36 pb-20 lg:grid-cols-2">
        {/* Left Content */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border bg-background/50 px-4 py-2 text-sm text-muted-foreground backdrop-blur">
            <span className="h-2 w-2 animate-pulse rounded-full bg-primary" />
            Built for Modern Universities
          </div>

          <h1 className="max-w-3xl text-5xl font-extrabold tracking-tight md:text-6xl lg:text-7xl">
            Your Entire University.
            <span className="block bg-gradient-to-r from-primary to-primary/70 bg-clip-text text-transparent">
              Connected In One Sphere.
            </span>
          </h1>

          <p className="mt-6 max-w-xl text-lg leading-relaxed text-muted-foreground">
            Connect with classmates, join communities, discover events, share
            resources, and stay updated across campus—all from one beautiful
            platform.
          </p>

          <div className="mt-10 flex flex-wrap gap-4">
            <Link
              href="/register"
              className="group inline-flex items-center gap-2 rounded-md bg-primary px-6 py-3 font-medium text-primary-foreground shadow-lg shadow-primary/20 transition-all hover:scale-[1.02]"
            >
              Get Started
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </Link>

            <Link
              href="/login"
              className="inline-flex items-center rounded-md border bg-background/50 px-6 py-3 font-medium backdrop-blur transition-colors hover:bg-accent"
            >
              Sign In
            </Link>
          </div>

          {/* Stats */}
          <div className="mt-12 flex flex-wrap gap-10">
            <div>
              <p className="text-2xl font-bold">5K+</p>
              <p className="text-sm text-muted-foreground">Students</p>
            </div>

            <div>
              <p className="text-2xl font-bold">120+</p>
              <p className="text-sm text-muted-foreground">Communities</p>
            </div>

            <div>
              <p className="text-2xl font-bold">10K+</p>
              <p className="text-sm text-muted-foreground">Discussions</p>
            </div>
          </div>
        </motion.div>

        {/* Right Side */}
        <motion.div
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.7 }}
          className="relative"
        >
          {/* Floating Metric */}
          <div className="absolute -left-6 top-10 z-20 rounded-xl border bg-background/80 px-4 py-3 shadow-lg backdrop-blur">
            <p className="text-lg font-bold">120+</p>
            <p className="text-xs text-muted-foreground">Communities</p>
          </div>

          {/* Dashboard */}
          <div className="rounded-3xl border bg-card/70 p-6 shadow-2xl backdrop-blur-xl">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Student Feed</p>
                <h3 className="text-xl font-semibold">Campus Activity</h3>
              </div>

              <div className="rounded-xl bg-primary/10 p-3">
                <Bell className="h-5 w-5 text-primary" />
              </div>
            </div>

            <div className="mt-6 space-y-4">
              {feedItems.map((item, idx) => (
                <FeedCard key={idx} name={item.name} text={item.text} />
              ))}
            </div>
          </div>

          {/* Floating Metric */}
          <div className="absolute -right-4 bottom-10 z-20 rounded-xl border bg-background/80 px-4 py-3 shadow-lg backdrop-blur">
            <p className="text-lg font-bold">5000+</p>
            <p className="text-xs text-muted-foreground">Students</p>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
