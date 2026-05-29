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
import { Badge } from "@/components/ui/badge";
import { ReportModal } from "../ui/ReportModal";

export function AnnouncementCard({ data, onLike ,onSave}) {
  const [liked, setLiked] = useState(data.user_liked);
  const [likes, setLikes] = useState(data.likes);
  const [showComments, setShowComments] = useState(false);
  const [localCommentCount, setLocalCommentCount] = useState(data.comments);
  const [saved, setSaved] = useState(data.isSaved || false);
  const [reportModalOpen, setReportModalOpen] = useState(false);
  const handleReport = () => {
    setReportModalOpen(true);
  };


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
  const videoMedia = data.media?.find((m) => m.type === "video");
  const pdfMedia = data.media?.find((m) => m.type === "pdf");

  const isUrgent = data.urgent;
  const hasDeadline = data.deadline;

  return (
    <div
      className={`rounded-3xl border shadow-sm overflow-hidden transition-all hover:shadow-md ${
        isUrgent
          ? "border-destructive bg-destructive/5 backdrop-blur-xl"
          : "bg-background/60 backdrop-blur-xl"
      }`}
    >
      <PostHeader
        author={data.author}
        avatar={data.avatar}
        timestamp={data.timestamp}
        department={data.department}
        semester={data.semester}
        role={data.role}
        onReport={handleReport}
        postId={data.id}
      />

      {/* Announcement extra fields */}
      <div className="px-5 pb-2 space-y-2">
        <div className="flex items-center justify-between gap-3 flex-wrap">
          <h3 className="text-lg font-semibold">{data.title}</h3>
          {isUrgent && (
            <Badge
              variant="destructive"
              className="shadow-[0_0_8px_hsl(var(--destructive))] animate-pulse"
            >
              URGENT
            </Badge>
          )}
        </div>
        {hasDeadline && (
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <span className="font-medium">Deadline:</span>
            <span>{new Date(data.deadline).toLocaleDateString()}</span>
          </div>
        )}
      </div>

      <PostContent>{data.content}</PostContent>

      {/* Media */}
      {imageMedia && (
        <PostImage src={imageMedia.url} alt="Announcement image" />
      )}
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
      <ReportModal
                    open={reportModalOpen}
                    onOpenChange={setReportModalOpen}
                    targetType="post"
                    targetId={data.id}
                  />
    </div>
  );
}
