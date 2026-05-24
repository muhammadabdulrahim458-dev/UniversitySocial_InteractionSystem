"use client";

import { motion } from "framer-motion";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";

const tabs = [
  { value: "for-you", label: "For You", icon: "✨" },
  { value: "following", label: "Following", icon: "👥" },
  { value: "trending", label: "Trending", icon: "🔥" },
  { value: "saved", label: "Saved", icon: "📌" },
];

export function FeedTabs() {
  return (
    <div className="w-full overflow-x-auto no-scrollbar">
      <Tabs defaultValue="for-you" className="w-full">
        <TabsList className="w-full justify-start gap-1 bg-transparent p-0">
          {tabs.map((tab) => (
            <TabsTrigger
              key={tab.value}
              value={tab.value}
              className="data-[state=active]:bg-primary/20 data-[state=active]:text-primary rounded-full px-6 py-2 text-white/60 transition-all duration-300"
            >
              <motion.span
                whileHover={{ scale: 1.05 }}
                transition={{ type: "spring", stiffness: 400, damping: 10 }}
                className="flex items-center gap-2"
              >
                <span>{tab.icon}</span>
                {tab.label}
              </motion.span>
            </TabsTrigger>
          ))}
        </TabsList>
      </Tabs>
    </div>
  );
}
