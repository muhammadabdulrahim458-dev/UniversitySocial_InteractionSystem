"use client";
import { useState } from "react";
import { motion } from "framer-motion";
import { BarChart2, Users, Share2, Bookmark } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";

export function PollCard({ data }) {
  const [voted, setVoted] = useState(false);
  const [selectedOption, setSelectedOption] = useState(null);
  const [votes, setVotes] = useState(data.votes || [0, 0, 0, 0]);
  const totalVotes = votes.reduce((a, b) => a + b, 0);

  const handleVote = (index) => {
    if (!voted) {
      const newVotes = [...votes];
      newVotes[index] += 1;
      setVotes(newVotes);
      setSelectedOption(index);
      setVoted(true);
    }
  };

  const percentages = votes.map((v) =>
    totalVotes === 0 ? 0 : (v / totalVotes) * 100,
  );

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -2 }}
      transition={{ type: "spring", stiffness: 400 }}
      className="bg-white/5 backdrop-blur-xl rounded-3xl border border-green-500/30 p-5 space-y-4 shadow-lg shadow-green-500/10"
    >
      <div className="flex items-start gap-3">
        <div className="p-2 rounded-xl bg-green-500/20">
          <BarChart2 size={20} className="text-green-400" />
        </div>
        <div className="flex-1">
          <h3 className="text-xl font-semibold">{data.question}</h3>
          <p className="text-sm text-white/50 mt-1 flex items-center gap-2">
            <Users size={14} /> {totalVotes} votes •{" "}
            {data.author || "Anonymous"}
          </p>
        </div>
      </div>

      <div className="space-y-3">
        {data.options.map((option, idx) => (
          <div key={idx} className="space-y-1">
            <div
              className={`flex justify-between text-sm cursor-pointer transition-all ${!voted ? "hover:text-green-400" : ""}`}
              onClick={() => handleVote(idx)}
            >
              <span>{option}</span>
              {voted && <span>{percentages[idx].toFixed(1)}%</span>}
            </div>
            {voted && (
              <div className="h-2 bg-white/10 rounded-full overflow-hidden">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${percentages[idx]}%` }}
                  transition={{ duration: 0.5, ease: "easeOut" }}
                  className="h-full bg-gradient-to-r from-green-500 to-emerald-500 rounded-full"
                />
              </div>
            )}
          </div>
        ))}
      </div>

      <div className="flex justify-between pt-2">
        <div className="flex gap-2">
          <Button variant="ghost" size="sm" disabled={voted}>
            Vote
          </Button>
          <Button variant="ghost" size="sm">
            <Share2 size={18} />
          </Button>
        </div>
        <Button variant="ghost" size="sm">
          <Bookmark size={18} />
        </Button>
      </div>
    </motion.div>
  );
}
