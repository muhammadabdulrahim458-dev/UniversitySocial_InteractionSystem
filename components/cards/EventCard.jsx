"use client";
import { useState } from "react";
import { motion } from "framer-motion";
import {
  Calendar,
  MapPin,
  Users,
  Clock,
  Heart,
  Share2,
  Bookmark,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";

export function EventCard({ data }) {
  const [rsvped, setRsvped] = useState(false);
  const [attendees, setAttendees] = useState(data.attendees || 0);

  const handleRSVP = () => {
    setRsvped(!rsvped);
    setAttendees((prev) => (rsvped ? prev - 1 : prev + 1));
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -2 }}
      transition={{ type: "spring", stiffness: 400 }}
      className="bg-white/5 backdrop-blur-xl rounded-3xl border border-purple-500/30 p-5 space-y-4 shadow-lg shadow-purple-500/10"
    >
      <div className="flex items-start gap-4">
        <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-purple-500 to-indigo-600 flex flex-col items-center justify-center text-white">
          <span className="text-xl font-bold">
            {data.date?.split(" ")[0]?.slice(0, 2)}
          </span>
          <span className="text-xs">{data.date?.split(" ")[1]}</span>
        </div>
        <div className="flex-1">
          <h3 className="text-xl font-semibold">{data.title}</h3>
          <div className="flex flex-wrap gap-3 mt-1 text-sm text-white/50">
            <span className="flex items-center gap-1">
              <MapPin size={14} /> {data.location}
            </span>
            <span className="flex items-center gap-1">
              <Clock size={14} /> 6:00 PM
            </span>
          </div>
        </div>
      </div>

      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="flex -space-x-2">
            {[...Array(3)].map((_, i) => (
              <Avatar key={i} className="w-6 h-6 border-2 border-white/10">
                <AvatarFallback>A{i}</AvatarFallback>
              </Avatar>
            ))}
          </div>
          <span className="text-sm text-white/60">{attendees} attending</span>
        </div>
        <Button
          onClick={handleRSVP}
          variant={rsvped ? "default" : "outline"}
          className={
            rsvped
              ? "bg-purple-600 hover:bg-purple-700"
              : "border-purple-500/50"
          }
        >
          {rsvped ? "Going ✓" : "RSVP"}
        </Button>
      </div>

      <div className="flex justify-between pt-2 border-t border-white/10">
        <div className="flex gap-2">
          <Button variant="ghost" size="sm">
            <Heart size={18} className="text-white/60" />
          </Button>
          <Button variant="ghost" size="sm">
            <Bookmark size={18} className="text-white/60" />
          </Button>
          <Button variant="ghost" size="sm">
            <Share2 size={18} className="text-white/60" />
          </Button>
        </div>
        <Badge variant="outline" className="text-xs border-white/20">
          Free Event
        </Badge>
      </div>
    </motion.div>
  );
}
