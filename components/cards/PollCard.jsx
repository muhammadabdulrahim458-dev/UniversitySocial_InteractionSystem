"use client";
import { useState } from "react";
import { motion } from "framer-motion";
import { CommentSection } from "@/components/comments/CommentSection";
import { PostHeader, PostContent, PostActions } from "@/components/posts";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { toast } from "sonner";
import { api } from "@/app/lib/api";
import { ReportModal } from "../ui/ReportModal";

export function PollCard({ data, onLike, onSave, onDelete, currentUserId }) {
  const [liked, setLiked] = useState(data.user_liked);
  const [likes, setLikes] = useState(data.likes);
  const [showComments, setShowComments] = useState(false);
  const [localCommentCount, setLocalCommentCount] = useState(data.comments);
  const [saved, setSaved] = useState(data.isSaved || false);
  const [isFollowing, setIsFollowing] = useState(data.isFollowing || false);
  const [followLoading, setFollowLoading] = useState(false);
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [voted, setVoted] = useState(!!data.userVotedOptionId);
  const [selectedOptionId, setSelectedOptionId] = useState(
    data.userVotedOptionId,
  );
  const [options, setOptions] = useState(data.pollOptions || []);
  const [submitting, setSubmitting] = useState(false);

    const [reportModalOpen, setReportModalOpen] = useState(false);

  const totalVotes = options.reduce((sum, opt) => sum + opt.votes, 0);

  const handleLike = () => {
    onLike(data.id, liked);
    setLiked(!liked);
    setLikes((prev) => (liked ? prev - 1 : prev + 1));
  };

  const handleSave = () => {
    onSave?.(data.id, saved);
    setSaved(!saved);
  };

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

  const handleReport = () => {
    setReportModalOpen(true);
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

  const handleVote = async (optionId) => {
    if (voted) {
      toast.error("You have already voted");
      return;
    }
    setSubmitting(true);
    try {
      const res = await api.votePoll(data.id, optionId);
      if (res.success) {
        setOptions(res.options);
        setSelectedOptionId(optionId);
        setVoted(true);
        toast.success("Vote recorded");
      }
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleCommentAdded = () => {
    setLocalCommentCount((prev) => prev + 1);
  };

  const getPercentage = (votes) => {
    if (totalVotes === 0) return 0;
    return (votes / totalVotes) * 100;
  };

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
        currentUserId={currentUserId}
        authorId={data.authorId}
        isFollowing={isFollowing}
        onFollow={handleFollowToggle}
        onDelete={handleDelete}
      />

      <div className="px-5 pb-2">
        <h3 className="text-lg font-semibold">{data.pollQuestion}</h3>
      </div>

      <PostContent>{data.content}</PostContent>

      <div className="px-5 pb-3 space-y-4">
        {options.map((option) => {
          const percentage = getPercentage(option.votes);
          const isSelected = selectedOptionId === option.id;
          return (
            <div key={option.id} className="space-y-1">
              <button
                onClick={() => handleVote(option.id)}
                disabled={voted || submitting}
                className={`w-full text-left px-4 py-3 rounded-xl border transition-all ${
                  isSelected
                    ? "border-primary bg-primary/10 text-primary font-medium"
                    : "border-border hover:bg-muted/50"
                } ${voted || submitting ? "cursor-default" : "cursor-pointer"}`}
              >
                <span className="text-sm">{option.text}</span>
              </button>
              {voted && (
                <div className="space-y-1">
                  <div className="flex justify-between text-xs text-muted-foreground">
                    <span>{percentage.toFixed(1)}%</span>
                    <span>{option.votes} votes</span>
                  </div>
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${percentage}%` }}
                    transition={{ duration: 0.5, ease: "easeOut" }}
                  >
                    <Progress value={percentage} className="h-2" />
                  </motion.div>
                </div>
              )}
            </div>
          );
        })}
        {voted && (
          <p className="text-xs text-muted-foreground text-center pt-2">
            Total votes: {totalVotes}
          </p>
        )}
      </div>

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
