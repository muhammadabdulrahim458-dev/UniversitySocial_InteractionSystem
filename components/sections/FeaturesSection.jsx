// components/sections/FeaturesSection.tsx
"use client";

import { useInView } from "framer-motion";
import { useRef } from "react";
import { FeatureCard } from "@/components/ui/FeatureCard";

const features = [
  {
    title: "Academic Posts",
    description: "Share notes, resources, announcements, and discussions.",
    icon: "📚",
  },
  {
    title: "Communities",
    description: "Join clubs, societies, departments, and student groups.",
    icon: "🌐",
  },
  {
    title: "Smart Feed",
    description: "Discover relevant posts from your university network.",
    icon: "✨",
  },
  {
    title: "Messaging",
    description: "Collaborate privately with classmates and teams.",
    icon: "💬",
  },
  {
    title: "Events",
    description: "Stay updated with workshops, hackathons, and seminars.",
    icon: "📅",
  },
  {
    title: "Safe Platform",
    description: "University-focused moderation and protected communities.",
    icon: "🛡️",
  },
];

export function FeaturesSection() {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, amount: 0.2 });

  return (
    <section ref={ref} className="mx-auto max-w-7xl px-6 py-20">
      <div className="mb-14 text-center">
        <h2 className="text-4xl font-bold tracking-tight">
          Everything Students Need
        </h2>
        <p className="mt-4 text-muted-foreground">
          Built for communication, collaboration, and academic engagement.
        </p>
      </div>
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {features.map((feature, idx) => (
          <FeatureCard
            key={idx}
            title={feature.title}
            description={feature.description}
            icon={feature.icon}
            index={idx}
            isInView={isInView}
          />
        ))}
      </div>
    </section>
  );
}
