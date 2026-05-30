"use client";

import { motion } from "framer-motion";
import {
  LayoutGrid,
  BookOpen,
  CalendarDays,
  CircleHelp,
  BellRing,
  BarChart3,
} from "lucide-react";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { cn } from "@/lib/utils";

const tabs = [
  { value: "All", label: "All", icon: LayoutGrid },
  { value: "Study Material", label: "Materials", icon: BookOpen }, // shortened
  { value: "Events", label: "Events", icon: CalendarDays },
  { value: "Questions", label: "Questions", icon: CircleHelp },
  { value: "Announcements", label: "Announcements", icon: BellRing },
  { value: "Polls", label: "Polls", icon: BarChart3 },
];

const tabStyles = {
  All: `data-[state=active]:bg-primary/10 data-[state=active]:text-primary data-[state=active]:border-primary/20`,
  "Study Material": `data-[state=active]:bg-emerald-500/10 data-[state=active]:text-emerald-600 dark:data-[state=active]:text-emerald-400 data-[state=active]:border-emerald-500/20`,
  Events: `data-[state=active]:bg-blue-500/10 data-[state=active]:text-blue-600 dark:data-[state=active]:text-blue-400 data-[state=active]:border-blue-500/20`,
  Questions: `data-[state=active]:bg-orange-500/10 data-[state=active]:text-orange-600 dark:data-[state=active]:text-orange-400 data-[state=active]:border-orange-500/20`,
  Announcements: `data-[state=active]:bg-red-500/10 data-[state=active]:text-red-600 dark:data-[state=active]:text-red-400 data-[state=active]:border-red-500/20`,
  Polls: `data-[state=active]:bg-violet-500/10 data-[state=active]:text-violet-600 dark:data-[state=active]:text-violet-400 data-[state=active]:border-violet-500/20`,
};

export function FeedTabs({ value, onValueChange }) {
  return (
    <div className="w-full overflow-x-auto no-scrollbar">
      <Tabs
        value={value}
        defaultValue="All"
        onValueChange={onValueChange}
        className="w-full"
      >
        <TabsList
          className="
            h-auto
            w-max
            min-w-full
            justify-start
            gap-1
            bg-transparent
            p-0.5
          "
        >
          {tabs.map((tab, index) => {
            const Icon = tab.icon;
            return (
              <motion.div
                key={tab.value}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.2, delay: index * 0.05 }}
              >
                <TabsTrigger
                  value={tab.value}
                  className={cn(
                    `
                    group
                    h-8
                    rounded-md
                    border
                    border-transparent
                    bg-background
                    px-2.5
                    py-0.5
                    text-muted-foreground
                    shadow-sm
                    transition-all
                    duration-200
                    hover:bg-muted
                    hover:text-foreground
                    hover:shadow
                    data-[state=active]:shadow-sm
                    `,
                    tabStyles[tab.value],
                  )}
                >
                  <motion.div
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    className="flex items-center gap-1"
                  >
                    <Icon className="h-3 w-3" />
                    <span className="whitespace-nowrap text-xs font-medium">
                      {tab.label}
                    </span>
                  </motion.div>
                </TabsTrigger>
              </motion.div>
            );
          })}
        </TabsList>
      </Tabs>
    </div>
  );
}
