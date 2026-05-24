"use client";

import Link from "next/link";
import { useState, useEffect } from "react";
import { useTheme } from "next-themes";
import {
  Bell,
  CalendarDays,
  MessageCircle,
  Users,
  ArrowRight,
  Moon,
  Sun,
} from "lucide-react";
import { Button } from "@/components/ui/button";

export default function LandingPage() {
  const [mounted, setMounted] = useState(false);
  const { theme, setTheme } = useTheme();

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) return null; // avoid hydration mismatch

  return (
    <main className="relative min-h-screen overflow-hidden bg-background text-foreground">
      {/* Ambient Background – using theme colors only */}
      <div className="absolute inset-0 -z-10">
        <div className="absolute left-[-10%] top-[-10%] h-[500px] w-[500px] rounded-full bg-primary/15 blur-3xl" />
        <div className="absolute bottom-[-10%] right-[-10%] h-[500px] w-[500px] rounded-full bg-primary/10 blur-3xl" />
        <div className="absolute inset-0 bg-[linear-gradient(to_right,hsl(var(--border))_1px,transparent_1px),linear-gradient(to_bottom,hsl(var(--border))_1px,transparent_1px)] bg-[size:60px_60px] opacity-[0.03]" />
      </div>

      {/* Navbar with theme toggle */}
      <header className="sticky top-0 z-50 border-b border-border/50 bg-background/70 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-primary text-primary-foreground shadow-lg shadow-primary/20">
              U
            </div>
            <div>
              <h2 className="font-semibold tracking-tight">UniConnect</h2>
              <p className="text-xs text-muted-foreground">
                University Social Platform
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {/* Theme Toggle */}
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
              className="rounded-full"
            >
              {theme === "dark" ? (
                <Sun className="h-5 w-5" />
              ) : (
                <Moon className="h-5 w-5" />
              )}
            </Button>

            <Link
              href="/login"
              className="rounded-xl border border-border bg-background/50 px-5 py-2 text-sm font-medium transition-all hover:bg-accent"
            >
              Sign In
            </Link>
            <Link
              href="/register"
              className="rounded-xl bg-primary px-5 py-2 text-sm font-medium text-primary-foreground shadow-lg shadow-primary/20 transition-all hover:scale-[1.02] hover:opacity-90"
            >
              Get Started
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative mx-auto grid min-h-[90vh] max-w-7xl items-center gap-16 px-6 py-20 lg:grid-cols-2">
        {/* Left Content */}
        <div className="relative">
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-border bg-card/60 px-4 py-2 text-sm text-muted-foreground backdrop-blur-xl">
            <span className="h-2 w-2 rounded-full bg-primary animate-pulse" />
            Trusted by modern university communities
          </div>
          <h1 className="max-w-2xl text-5xl font-black leading-tight tracking-tight md:text-7xl">
            Connect Your
            <span className="bg-gradient-to-r from-primary to-primary/60 bg-clip-text text-transparent">
              {" "}
              Campus{" "}
            </span>
            Digitally
          </h1>
          <p className="mt-6 max-w-xl text-lg leading-relaxed text-muted-foreground">
            A modern academic social platform where students collaborate, share
            ideas, discover communities, and stay connected with their
            university ecosystem.
          </p>
          <div className="mt-10 flex flex-wrap gap-4">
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
          </div>
        </div>

        {/* Right Visual Section */}
        <div className="relative flex h-[650px] items-center justify-center">
          {/* Floating Glass Card 1 */}
          <div className="absolute left-0 top-16 w-[280px] rounded-3xl border border-border/50 bg-card/60 p-5 shadow-2xl backdrop-blur-2xl">
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-3">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-primary/15">
                  <Users className="h-6 w-6 text-primary" />
                </div>
                <div>
                  <h3 className="font-semibold">AI Society</h3>
                  <p className="text-sm text-muted-foreground">
                    2.4k active students
                  </p>
                </div>
              </div>
              <span className="rounded-full bg-primary/10 px-3 py-1 text-xs text-primary">
                Live
              </span>
            </div>
            <div className="mt-5 space-y-3">
              <div className="rounded-xl bg-background/50 p-3">
                <p className="text-sm">
                  🚀 Hackathon registrations are now open
                </p>
              </div>
              <div className="rounded-xl bg-background/50 p-3">
                <p className="text-sm">💡 New discussion in Machine Learning</p>
              </div>
            </div>
          </div>

          {/* Center Main Card */}
          <div className="relative z-10 w-[340px] rounded-[2rem] border border-border/50 bg-card/70 p-6 shadow-2xl backdrop-blur-2xl">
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
              <FeedCard
                name="Ahmed Hassan"
                text="Uploaded Database Systems notes."
              />
              <FeedCard
                name="Sara Khan"
                text="Joined UI/UX Design Community."
              />
              <FeedCard name="Ali Raza" text="Posted internship opportunity." />
            </div>
          </div>

          {/* Floating Card 2 */}
          <div className="absolute bottom-12 right-0 w-[260px] rounded-3xl border border-border/50 bg-card/60 p-5 shadow-2xl backdrop-blur-2xl">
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

          {/* Floating Message Bubble */}
          <div className="absolute right-20 top-10 rounded-2xl border border-border/50 bg-card/70 px-4 py-3 shadow-xl backdrop-blur-xl">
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
      </section>

      {/* Features Section */}
      <section className="mx-auto max-w-7xl px-6 py-20">
        <div className="mb-14 text-center">
          <h2 className="text-4xl font-bold tracking-tight">
            Everything Students Need
          </h2>
          <p className="mt-4 text-muted-foreground">
            Built for communication, collaboration, and academic engagement.
          </p>
        </div>
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          <FeatureCard
            title="Academic Posts"
            description="Share notes, resources, announcements, and discussions."
            icon="📚"
          />
          <FeatureCard
            title="Communities"
            description="Join clubs, societies, departments, and student groups."
            icon="🌐"
          />
          <FeatureCard
            title="Smart Feed"
            description="Discover relevant posts from your university network."
            icon="✨"
          />
          <FeatureCard
            title="Messaging"
            description="Collaborate privately with classmates and teams."
            icon="💬"
          />
          <FeatureCard
            title="Events"
            description="Stay updated with workshops, hackathons, and seminars."
            icon="📅"
          />
          <FeatureCard
            title="Safe Platform"
            description="University-focused moderation and protected communities."
            icon="🛡️"
          />
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border/50 py-8 text-center text-sm text-muted-foreground">
        © {new Date().getFullYear()} UniConnect — University Social Platform
      </footer>
    </main>
  );
}

// Helper components
function FeedCard({ name, text }) {
  return (
    <div className="rounded-2xl border border-border/50 bg-background/50 p-4 transition-all hover:bg-accent">
      <div className="flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/15 font-semibold text-primary">
          {name.charAt(0)}
        </div>
        <div>
          <h4 className="font-medium">{name}</h4>
          <p className="text-sm text-muted-foreground">{text}</p>
        </div>
      </div>
    </div>
  );
}

function FeatureCard({ title, description, icon }) {
  return (
    <div className="group rounded-3xl border border-border/50 bg-card/50 p-6 backdrop-blur-xl transition-all hover:-translate-y-1 hover:bg-card">
      <div className="mb-4 text-4xl">{icon}</div>
      <h3 className="mb-2 text-xl font-semibold">{title}</h3>
      <p className="leading-relaxed text-muted-foreground">{description}</p>
    </div>
  );
}
