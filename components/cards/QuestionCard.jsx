"use client";
import { useState } from "react";
import { motion } from "framer-motion";
import {
  ArrowUp,
  ArrowDown,
  MessageCircle,
  Bookmark,
  Share2,
  CheckCircle,
} from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

export function QuestionCard({ data }) {
  const [upvoted, setUpvoted] = useState(false);
  const [downvoted, setDownvoted] = useState(false);
  const [score, setScore] = useState(42); // Mock score

  const handleUpvote = () => {
    if (upvoted) {
      setScore(score - 1);
      setUpvoted(false);
    } else {
      if (downvoted) {
        setScore(score + 2);
        setDownvoted(false);
      } else {
        setScore(score + 1);
      }
      setUpvoted(true);
    }
  };

  const handleDownvote = () => {
    if (downvoted) {
      setScore(score + 1);
      setDownvoted(false);
    } else {
      if (upvoted) {
        setScore(score - 2);
        setUpvoted(false);
      } else {
        setScore(score - 1);
      }
      setDownvoted(true);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -2 }}
      transition={{ type: "spring", stiffness: 400 }}
      className="bg-white/5 backdrop-blur-xl rounded-3xl border border-amber-500/30 p-5 space-y-4 shadow-lg shadow-amber-500/10"
    >
      <div className="flex gap-4">
        <div className="flex flex-col items-center gap-1">
          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8"
            onClick={handleUpvote}
          >
            <ArrowUp size={18} className={upvoted ? "text-amber-500" : ""} />
          </Button>
          <span className="font-bold text-lg">{score}</span>
          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8"
            onClick={handleDownvote}
          >
            <ArrowDown
              size={18}
              className={downvoted ? "text-amber-500" : ""}
            />
          </Button>
        </div>
        <div className="flex-1">
          <div className="flex items-start justify-between">
            <h3 className="text-xl font-semibold">{data.title}</h3>
            {data.solved && (
              <Badge className="bg-green-500/20 text-green-400 border-green-500/30">
                <CheckCircle size={12} className="mr-1" /> Solved
              </Badge>
            )}
          </div>
          <div className="flex flex-wrap gap-2 mt-2">
            {data.tags?.map((tag) => (
              <Badge
                key={tag}
                variant="outline"
                className="text-xs border-white/20"
              >
                {tag}
              </Badge>
            ))}
          </div>
          <div className="flex items-center gap-4 mt-4 text-sm text-white/50">
            <span>Asked by {data.author}</span>
            <span className="flex items-center gap-1">
              <MessageCircle size={14} /> {data.answersCount} answers
            </span>
          </div>
        </div>
      </div>
      <div className="flex justify-end gap-2 pt-2 border-t border-white/10">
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
