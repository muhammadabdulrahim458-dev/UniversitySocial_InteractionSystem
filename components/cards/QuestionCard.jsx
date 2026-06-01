"use client";
import { useState } from "react";
import { MessageCircle, CheckCircle, ArrowUp, ArrowDown } from "lucide-react";
import { CommentSection } from "@/components/comments/CommentSection";
import { PostHeader, PostContent, PostActions } from "@/components/posts";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import { api } from "@/app/lib/api";
import { ReportModal } from "../ui/ReportModal";

export function QuestionCard({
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
  const [isFollowing, setIsFollowing] = useState(data.isFollowing || false);
  const [followLoading, setFollowLoading] = useState(false);
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [upvoted, setUpvoted] = useState(false);
  const [downvoted, setDownvoted] = useState(false);
  const [score, setScore] = useState(data.score || 0);
   const [reportModalOpen, setReportModalOpen] = useState(false);
  const [solved, setSolved] = useState(data.solved || false);
  const [showAnswerBox, setShowAnswerBox] = useState(false);
  const [answerText, setAnswerText] = useState("");
  const [submittingAnswer, setSubmittingAnswer] = useState(false);

  const isAuthor = currentUserId === data.authorId;

  const handleLike = () => {
    onLike(data.id, liked);
    setLiked(!liked);
    setLikes((prev) => (liked ? prev - 1 : prev + 1));
  };


  const handleReport = () => {
    setReportModalOpen(true);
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

  const handleUpvote = async () => {
    const newUpvoted = !upvoted;
    let delta = 0;
    if (!upvoted && !downvoted) delta = 1;
    else if (upvoted && !downvoted) delta = -1;
    else if (!upvoted && downvoted) delta = 2;
    setScore(score + delta);
    setUpvoted(newUpvoted);
    if (newUpvoted && downvoted) setDownvoted(false);
    try {
      await api.voteQuestion(data.id, "up");
    } catch (err) {
      setScore(score);
      setUpvoted(upvoted);
      setDownvoted(downvoted);
      toast.error("Failed to vote");
    }
  };

  const handleDownvote = async () => {
    const newDownvoted = !downvoted;
    let delta = 0;
    if (!upvoted && !downvoted) delta = -1;
    else if (!upvoted && downvoted) delta = 1;
    else if (upvoted && !downvoted) delta = -2;
    setScore(score + delta);
    setDownvoted(newDownvoted);
    if (newDownvoted && upvoted) setUpvoted(false);
    try {
      await api.voteQuestion(data.id, "down");
    } catch (err) {
      setScore(score);
      setDownvoted(downvoted);
      setUpvoted(upvoted);
      toast.error("Failed to vote");
    }
  };

  const handleMarkSolved = async () => {
    try {
      await api.markQuestionSolved(data.id);
      setSolved(true);
      toast.success("Marked as solved");
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleSubmitAnswer = async () => {
    if (!answerText.trim()) {
      toast.error("Answer cannot be empty");
      return;
    }
    setSubmittingAnswer(true);
    try {
      await api.createComment(data.id, answerText, null);
      toast.success("Answer posted");
      setAnswerText("");
      setShowAnswerBox(false);
      setLocalCommentCount((prev) => prev + 1);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSubmittingAnswer(false);
    }
  };

  const handleCommentAdded = () => {
    setLocalCommentCount((prev) => prev + 1);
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

      <div className="px-5 pb-2 flex items-center justify-between flex-wrap gap-2">
        <div className="flex flex-wrap gap-2">
          {data.tags?.map((tag) => (
            <Badge key={tag} variant="outline" className="text-xs">
              #{tag}
            </Badge>
          ))}
        </div>
        <div className="flex items-center gap-3 text-sm text-muted-foreground">
          <div className="flex items-center gap-1">
            <MessageCircle size={14} />
            <span>{localCommentCount} answers</span>
          </div>
          {solved && (
            <Badge
              variant="success"
              className="gap-1 bg-green-500/20 text-green-600 dark:text-green-400 border-green-500/30"
            >
              <CheckCircle size={12} /> Solved
            </Badge>
          )}
        </div>
      </div>

      <div className="px-5">
        <h3 className="text-lg font-semibold">{data.title}</h3>
      </div>

      <PostContent>{data.content}</PostContent>

      <div className="px-5 pb-3 flex items-center justify-between flex-wrap gap-2">
        <div className="flex items-center gap-1">
          <Button
            variant="ghost"
            size="sm"
            onClick={handleUpvote}
            className="gap-1"
          >
            <ArrowUp size={16} className={upvoted ? "text-primary" : ""} />
          </Button>
          <span className="font-medium min-w-[2rem] text-center">{score}</span>
          <Button
            variant="ghost"
            size="sm"
            onClick={handleDownvote}
            className="gap-1"
          >
            <ArrowDown
              size={16}
              className={downvoted ? "text-destructive" : ""}
            />
          </Button>
        </div>

        <div className="flex gap-2">
          {isAuthor && !solved && (
            <Button variant="outline" size="sm" onClick={handleMarkSolved}>
              <CheckCircle size={14} className="mr-1" /> Mark as Solved
            </Button>
          )}
          <Button
            variant="default"
            size="sm"
            onClick={() => setShowAnswerBox(!showAnswerBox)}
          >
            Write an Answer
          </Button>
        </div>
      </div>

      {showAnswerBox && (
        <div className="px-5 pb-3">
          <Textarea
            placeholder="Write your answer here..."
            value={answerText}
            onChange={(e) => setAnswerText(e.target.value)}
            rows={4}
            className="mb-2 bg-background/20 border-border"
          />
          <div className="flex justify-end gap-2">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setShowAnswerBox(false)}
            >
              Cancel
            </Button>
            <Button
              size="sm"
              onClick={handleSubmitAnswer}
              disabled={submittingAnswer}
            >
              {submittingAnswer ? "Posting..." : "Post Answer"}
            </Button>
          </div>
        </div>
      )}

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
