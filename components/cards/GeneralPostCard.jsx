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
import { ReportModal } from "@/components/ui/ReportModal";
import { api } from "@/app/lib/api";
import { toast } from "sonner";

export function GeneralPostCard({
  data,
  onLike,
  onSave,
  onDelete,
  currentUserId,
}) {
  const [liked, setLiked] = useState(data.user_liked);
  const [likes, setLikes] = useState(data.likes);
  const [showComments, setShowComments] = useState(false);
  const [localCommentCount, setLocalCommentCount] = useState(data.comments);
  const [saved, setSaved] = useState(data.isSaved || false);
  const [reportModalOpen, setReportModalOpen] = useState(false);
  const [isFollowing, setIsFollowing] = useState(data.isFollowing || false);
  const [followLoading, setFollowLoading] = useState(false);
  const [deleteLoading, setDeleteLoading] = useState(false);

  const handleDelete = async () => {
    if (
      !confirm(
        "Are you sure you want to delete this post? This action cannot be undone.",
      )
    )
      return;
    setDeleteLoading(true);
    try {
      await api.deletePost(data.id);
      toast.success("Post deleted");
      if (onDelete) onDelete(data.id);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setDeleteLoading(false);
    }
  };

  const handleFollowToggle = async () => {
    setFollowLoading(true);
    try {
      if (isFollowing) {
        await api.unfollowUser(data.authorId);
        setIsFollowing(false);
        toast.success(`Unfollowed ${data.author}`);
      } else {
        await api.followUser(data.authorId);
        setIsFollowing(true);
        toast.success(`Following ${data.author}`);
      }
    } catch (err) {
      toast.error(err.message);
    } finally {
      setFollowLoading(false);
    }
  };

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
  const pdfMedia = data.media?.find((m) => m.type === "pdf");
  const videoMedia = data.media?.find((m) => m.type === "video");

  return (
    <>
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
          currentUserId={currentUserId}
          authorId={data.authorId}
          isFollowing={isFollowing}
          onFollow={handleFollowToggle}
          onDelete={handleDelete}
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

      <ReportModal
        open={reportModalOpen}
        onOpenChange={setReportModalOpen}
        targetType="post"
        targetId={data.id}
      />
    </>
  );
}
