"use client";
import { useState } from "react";
import { motion } from "framer-motion";
import {
  Download,
  Bookmark,
  Heart,
  MessageCircle,
  Share2,
  FileText,
} from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

export function StudyMaterialCard({ data }) {
  const [liked, setLiked] = useState(false);
  const [likes, setLikes] = useState(data.likes || 0);
  const [saved, setSaved] = useState(false);

  const handleLike = () => {
    setLiked(!liked);
    setLikes((prev) => (liked ? prev - 1 : prev + 1));
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -2 }}
      transition={{ type: "spring", stiffness: 400 }}
      className="bg-white/5 backdrop-blur-xl rounded-3xl border border-blue-500/30 p-5 space-y-4 shadow-lg shadow-blue-500/10"
    >
      <div className="flex items-start justify-between">
        <div className="flex items-start gap-3">
          <Avatar>
            <AvatarImage src="/avatar.jpg" />
            <AvatarFallback>{data.author?.[0] || "U"}</AvatarFallback>
          </Avatar>
          <div>
            <p className="font-semibold text-blue-400">
              {data.author || "UniSphere User"}
            </p>
            <div className="flex flex-wrap gap-1 mt-1">
              {data.tags?.map((tag) => (
                <Badge
                  key={tag}
                  variant="outline"
                  className="text-xs bg-blue-500/10 text-blue-400 border-blue-500/30"
                >
                  {tag}
                </Badge>
              ))}
            </div>
          </div>
        </div>
        <Badge className="bg-blue-500/20 text-blue-400 border-blue-500/30">
          Semester {data.semester}
        </Badge>
      </div>

      <div className="space-y-3">
        <h3 className="text-xl font-semibold">{data.title}</h3>
        <div className="flex items-center gap-2 text-sm text-white/50">
          <FileText size={14} />
          <span>PDF Document</span>
        </div>
        <div className="bg-blue-500/5 rounded-2xl p-4 border border-blue-500/20">
          <p className="text-white/60 text-sm">
            Preview: Database normalization concepts explained with examples...
          </p>
        </div>
      </div>

      <div className="flex justify-between pt-2">
        <div className="flex gap-1">
          <Button
            variant="ghost"
            size="sm"
            onClick={handleLike}
            className="gap-1"
          >
            <Heart
              size={18}
              className={liked ? "fill-red-500 text-red-500" : ""}
            />
            <span>{likes}</span>
          </Button>
          <Button variant="ghost" size="sm" className="gap-1">
            <MessageCircle size={18} />
            <span>{data.comments || 0}</span>
          </Button>
        </div>
        <div className="flex gap-1">
          <Button variant="ghost" size="sm" onClick={() => setSaved(!saved)}>
            <Bookmark
              size={18}
              className={saved ? "fill-blue-500 text-blue-500" : ""}
            />
          </Button>
          <Button variant="ghost" size="sm">
            <Download size={18} />
          </Button>
          <Button variant="ghost" size="sm">
            <Share2 size={18} />
          </Button>
        </div>
      </div>
    </motion.div>
  );
}
