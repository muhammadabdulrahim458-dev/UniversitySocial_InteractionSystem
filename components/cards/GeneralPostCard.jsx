"use client";
import { useState } from "react";
import { CommentSection } from "@/components/comments/CommentSection";
import {
  PostHeader,
  PostContent,
  PostImage,
  PostVideo,
  PostPdf,
  PostActions,
} from "@/components/posts";

export function GeneralPostCard({ data, onLike, onSave }) {
  const [liked, setLiked] = useState(data.user_liked);
  const [likes, setLikes] = useState(data.likes);
  const [showComments, setShowComments] = useState(false);
  const [localCommentCount, setLocalCommentCount] = useState(data.comments);
  const [saved, setSaved] = useState(data.isSaved || false);

  const handleSave = () => {
    onSave?.(data.id, saved);
    setSaved(!saved);
  };

  const handleLike = () => {
    onLike(data.id, liked);
    setLiked(!liked);
    setLikes((prev) => (liked ? prev - 1 : prev + 1));
  };

  const handleCommentAdded = () => {
    setLocalCommentCount((prev) => prev + 1);
  };

  const imageMedia = data.media?.find((m) => m.type === "image");
  const pdfMedia = data.media?.find((m) => m.type === "pdf");
  const videoMedia = data.media?.find((m) => m.type === "video");

  return (
    <div className="rounded-3xl border bg-background/60 backdrop-blur-xl shadow-sm overflow-hidden transition-all hover:shadow-md">
      <PostHeader
        author={data.author}
        avatar={data.avatar}
        timestamp={data.timestamp}
        department={data.department}
        semester={data.semester}
        role={data.role}
      />
      <PostContent>{data.content}</PostContent>

      {imageMedia && <PostImage src={imageMedia.url} alt="Post image" />}
      {videoMedia && <PostVideo src={videoMedia.url} />}
      {pdfMedia && <PostPdf url={pdfMedia.url} name={pdfMedia.name} />}

      <PostActions
        likes={likes}
        liked={liked}
        onLike={handleLike}
        commentCount={localCommentCount}
        onCommentClick={() => setShowComments(!showComments)}
        onBookmark={handleSave}
        isBookmarked={saved}
      />

      {showComments && (
        <div className="border-t px-5 py-4">
          <CommentSection
            postId={data.id}
            commentCount={localCommentCount}
            onCommentAdded={handleCommentAdded}
            onClose={() => setShowComments(false)}
          />
        </div>
      )}
    </div>
  );
}
