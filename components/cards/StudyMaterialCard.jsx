"use client";
import { useState } from "react";
import { CommentSection } from "@/components/comments/CommentSection";
import {
  PostHeader,
  PostContent,
  PostPdf,
  PostActions,
} from "@/components/posts";
import { Badge } from "@/components/ui/badge";
import { ReportModal } from "../ui/ReportModal";

export function StudyMaterialCard({ data, onLike, onSave }) {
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

  const pdfMedia = data.media?.find((m) => m.type === "pdf");

  return (
    <div className="rounded-3xl border bg-background/60 backdrop-blur-xl shadow-sm overflow-hidden transition-all hover:shadow-md">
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

      {/* Study Material extra fields */}
      <div className="px-5 pb-2">
        <h3 className="text-lg font-semibold">{data.title}</h3>
        <div className="flex flex-wrap gap-2 mt-2">
          <Badge variant="secondary">Semester {data.semester}</Badge>
          {data.tags?.map((tag) => (
            <Badge key={tag} variant="outline">
              #{tag}
            </Badge>
          ))}
        </div>
      </div>

      <PostContent>{data.content}</PostContent>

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
