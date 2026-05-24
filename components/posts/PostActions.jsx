"use client";
import { Heart, MessageCircle, Bookmark } from "lucide-react";

export function PostActions({
  likes,
  liked,
  onLike,
  commentCount,
  onCommentClick,
  onBookmark,
}) {
  return (
    <div className="flex items-center justify-between border-t px-5 py-3">
      <div className="flex items-center gap-2">
        <button
          onClick={onLike}
          className="flex items-center gap-2 rounded-full px-3 py-2 text-sm hover:bg-muted transition-colors"
        >
          <Heart
            size={18}
            className={liked ? "fill-current text-red-500" : ""}
          />
          <span>{likes}</span>
        </button>
        <button
          onClick={onCommentClick}
          className="flex items-center gap-2 rounded-full px-3 py-2 text-sm hover:bg-muted transition-colors"
        >
          <MessageCircle size={18} />
          <span>{commentCount}</span>
        </button>
      </div>
      <button
        onClick={onBookmark}
        className="rounded-full p-2 hover:bg-muted transition-colors"
      >
        <Bookmark size={18} />
      </button>
    </div>
  );
}
