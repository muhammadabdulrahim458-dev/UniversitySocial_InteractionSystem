"use client";
import { useState } from "react";
import { Heart, MessageCircle, Share2, Bookmark } from "lucide-react";
import { motion } from "framer-motion";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";

export function GeneralPostCard({ data }) {
  const [liked, setLiked] = useState(false);
  const [likes, setLikes] = useState(data.likes || 0);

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
      className="bg-white/5 backdrop-blur-xl rounded-3xl border border-white/10 p-5 space-y-4"
    >
      <div className="flex items-start gap-3">
        <Avatar>
          <AvatarImage src="/avatar.jpg" />
          <AvatarFallback>{data.author?.[0] || "U"}</AvatarFallback>
        </Avatar>
        <div className="flex-1">
          <div className="flex justify-between items-start">
            <div>
              <p className="font-semibold">{data.author || "UniSphere User"}</p>
              <p className="text-xs text-white/50">
                {new Date(data.timestamp).toLocaleString()}
              </p>
            </div>
            <span className="text-xs bg-white/10 px-2 py-1 rounded-full">
              General
            </span>
          </div>
          <p className="mt-2 text-white/90">{data.content}</p>
          {data.image && (
            <div className="mt-3 rounded-2xl overflow-hidden">
              <img
                src={data.image}
                alt="post"
                className="w-full object-cover"
              />
            </div>
          )}
        </div>
      </div>
      <div className="flex justify-between pt-2">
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
        <Button variant="ghost" size="sm">
          <Bookmark size={18} />
        </Button>
        <Button variant="ghost" size="sm">
          <Share2 size={18} />
        </Button>
      </div>
    </motion.div>
  );
}
