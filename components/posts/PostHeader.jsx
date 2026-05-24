"use client";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { MoreHorizontal } from "lucide-react";

export function PostHeader({ author, avatar, timestamp }) {
  const formatDate = (dateStr) => {
    if (!dateStr) return "recently";
    const date = new Date(dateStr);
    if (isNaN(date.getTime())) return "recently";
    return date.toLocaleString();
  };

  const getInitials = (name) => {
    return name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2);
  };

  return (
    <div className="flex items-start justify-between p-5">
      <div className="flex items-center gap-3">
        <Avatar className="w-11 h-11">
          <AvatarImage src={avatar} alt={author} />
          <AvatarFallback className="bg-primary/10 text-primary">
            {getInitials(author)}
          </AvatarFallback>
        </Avatar>
        <div>
          <h3 className="font-semibold text-sm leading-none">{author}</h3>
          <p className="text-xs text-muted-foreground mt-1">
            {formatDate(timestamp)}
          </p>
        </div>
      </div>
      <button className="p-2 rounded-full hover:bg-muted transition-colors">
        <MoreHorizontal size={18} />
      </button>
    </div>
  );
}
