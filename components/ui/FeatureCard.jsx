// components/ui/FeatureCard.tsx
"use client";

import { motion } from "framer-motion";



export function FeatureCard({ title, description, icon, index, isInView }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 40 }}
      animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 40 }}
      transition={{ duration: 0.5, delay: index * 0.1 }}
      className="group rounded-3xl border border-border/50 bg-card/50 p-6 backdrop-blur-xl transition-all hover:-translate-y-1 hover:bg-card hover:shadow-xl"
    >
      <div className="mb-4 text-4xl transition-transform group-hover:scale-110">{icon}</div>
      <h3 className="mb-2 text-xl font-semibold">{title}</h3>
      <p className="leading-relaxed text-muted-foreground">{description}</p>
    </motion.div>
  );
}