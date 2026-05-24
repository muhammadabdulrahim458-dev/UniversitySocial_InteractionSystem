"use client";
import { motion } from "framer-motion";
import { Megaphone, Calendar, Bell, Flag } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";

export function AnnouncementCard({ data }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -2 }}
      transition={{ type: "spring", stiffness: 400 }}
      className="bg-white/5 backdrop-blur-xl rounded-3xl border border-red-500/40 p-5 space-y-4 shadow-lg shadow-red-500/10 relative overflow-hidden"
    >
      <div className="absolute top-0 right-0 w-32 h-32 bg-red-500/10 rounded-full blur-3xl" />
      <div className="flex items-start justify-between">
        <div className="flex items-start gap-3">
          <Avatar>
            <AvatarImage src="/avatar.jpg" />
            <AvatarFallback>AD</AvatarFallback>
          </Avatar>
          <div>
            <p className="font-semibold text-red-400 flex items-center gap-2">
              <Megaphone size={16} /> Official Announcement
            </p>
            <p className="text-xs text-white/50">
              {data.author || "University Admin"}
            </p>
          </div>
        </div>
        {data.urgent && (
          <Badge className="bg-red-500/20 text-red-400 border-red-500/30 animate-pulse">
            URGENT
          </Badge>
        )}
      </div>

      <div>
        <h3 className="text-xl font-semibold mb-2">{data.title}</h3>
        <p className="text-white/70 leading-relaxed">{data.content}</p>
      </div>

      <div className="flex items-center justify-between pt-2 text-sm text-white/50">
        <div className="flex items-center gap-4">
          <span className="flex items-center gap-1">
            <Calendar size={14} /> {data.deadline}
          </span>
          <span className="flex items-center gap-1">
            <Bell size={14} /> Important
          </span>
        </div>
        <div className="flex gap-2">
          <Badge variant="outline" className="text-xs border-white/20">
            Official
          </Badge>
          <Flag
            size={16}
            className="text-white/40 cursor-pointer hover:text-red-400 transition"
          />
        </div>
      </div>
    </motion.div>
  );
}
