"use client";
import { motion } from "framer-motion";
import { CalendarDays, Users, Flame, BellRing } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";

const trendingTopics = [
  "#AIWorkshop",
  "#DesignThinking",
  "Career Fair 2026",
  "Research Symposium",
];

const upcomingEvents = [
  { name: "Hackathon 2026", date: "May 30", attendees: 245 },
  { name: "Tech Talk: LLMs", date: "June 2", attendees: 128 },
];

const activeSocieties = [
  { name: "AI Society", members: "1.2k", active: true },
  { name: "Blockchain Club", members: "890", active: true },
  { name: "Design Guild", members: "560", active: false },
];

export function RightSidebar() {
  return (
    <aside className="hidden lg:block w-80 p-4 space-y-6">
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <Card className="bg-white/5 backdrop-blur-xl border-white/10">
          <CardHeader>
            <CardTitle className="text-sm font-medium text-white/70 flex items-center gap-2">
              <Flame size={16} className="text-orange-400" /> Trending
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {trendingTopics.map((topic) => (
              <div
                key={topic}
                className="text-sm text-white/80 hover:text-white cursor-pointer"
              >
                {topic}
              </div>
            ))}
          </CardContent>
        </Card>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
      >
        <Card className="bg-white/5 backdrop-blur-xl border-white/10">
          <CardHeader>
            <CardTitle className="text-sm font-medium text-white/70 flex items-center gap-2">
              <CalendarDays size={16} /> Upcoming Events
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {upcomingEvents.map((event) => (
              <div
                key={event.name}
                className="flex justify-between items-center"
              >
                <div>
                  <p className="text-sm font-medium">{event.name}</p>
                  <p className="text-xs text-white/50">{event.date}</p>
                </div>
                <div className="text-xs bg-primary/20 px-2 py-1 rounded-full">
                  {event.attendees} going
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
      >
        <Card className="bg-white/5 backdrop-blur-xl border-white/10">
          <CardHeader>
            <CardTitle className="text-sm font-medium text-white/70 flex items-center gap-2">
              <Users size={16} /> Active Societies
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {activeSocieties.map((society) => (
              <div
                key={society.name}
                className="flex justify-between items-center"
              >
                <div className="flex items-center gap-2">
                  <Avatar className="w-6 h-6">
                    <AvatarFallback>{society.name[0]}</AvatarFallback>
                  </Avatar>
                  <span className="text-sm">{society.name}</span>
                </div>
                <span className="text-xs text-white/50">{society.members}</span>
              </div>
            ))}
          </CardContent>
        </Card>
      </motion.div>
    </aside>
  );
}
