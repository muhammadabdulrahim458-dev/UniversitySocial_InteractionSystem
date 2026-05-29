"use client";

import { useState, useEffect } from "react";
import { api } from "@/app/lib/api";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import { formatDistanceToNow } from "date-fns";
import { FaReply, FaTrash, FaTimes, FaFlag } from "react-icons/fa";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { ReportModal } from "../ui/ReportModal";

export function CommentSection({
  postId,
  commentCount,
  onCommentAdded,
  onClose,
}) {
  const [comments, setComments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [newComment, setNewComment] = useState("");
  const [replyTo, setReplyTo] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [reportCommentId, setReportCommentId] = useState(null);

  const fetchComments = async () => {
    try {
      const data = await api.getComments(postId);
      const normalized = (data || []).map((c) => ({
        comment_id: c.COMMENT_ID,
        user_name: c.FULL_NAME || "Anonymous",
        content: c.CONTENT,
        created_at: c.CREATED_AT,
        parent_comment_id: c.PARENT_COMMENT_ID || null,
        can_delete: false,
      }));

      const commentMap = new Map();
      normalized.forEach((c) => commentMap.set(c.comment_id, c));
      const validComments = normalized.filter((c) => {
        if (!c.parent_comment_id) return true;
        if (c.parent_comment_id === c.comment_id) return false;
        if (!commentMap.has(c.parent_comment_id)) return false;
        return true;
      });
      setComments(validComments);
    } catch (err) {
      console.error(err);
      toast.error("Failed to load comments");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchComments();
  }, [postId]);

  const handleSubmit = async () => {
    if (!newComment.trim()) return;
    setSubmitting(true);
    try {
      await api.createComment(postId, newComment, replyTo?.commentId);
      toast.success("Comment added");
      setNewComment("");
      setReplyTo(null);
      await fetchComments();
      if (onCommentAdded) onCommentAdded();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (commentId) => {
    try {
      await api.deleteComment(commentId);
      toast.success("Comment deleted");
      await fetchComments();
      if (onCommentAdded) onCommentAdded();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleReport = (commentId) => {
    setReportCommentId(commentId);
  };

  const formatTime = (dateStr) => {
    if (!dateStr) return "recently";
    const date = new Date(dateStr);
    if (isNaN(date.getTime())) return "recently";
    return formatDistanceToNow(date, { addSuffix: true });
  };

  const buildCommentTree = (parentId = null, depth = 0) => {
    if (depth > 10) return [];
    const children = comments.filter((c) => c.parent_comment_id === parentId);
    return children.map((comment) => ({
      ...comment,
      children: buildCommentTree(comment.comment_id, depth + 1),
    }));
  };

  const commentTree = buildCommentTree(null);

  const renderComment = (comment, depth = 0) => {
    if (depth > 10) return null;
    return (
      <div
        key={comment.comment_id}
        className="relative"
        style={{ marginLeft: depth * 18 }}
      >
        <div className="flex gap-3">
          <Avatar className="h-9 w-9 border">
            <AvatarImage src="/avatar.jpg" />
            <AvatarFallback>{comment.user_name?.[0] || "U"}</AvatarFallback>
          </Avatar>
          <div className="flex-1 space-y-2">
            <div className="rounded-2xl border bg-background/60 p-4 shadow-sm">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h5 className="text-sm font-semibold leading-none">
                    {comment.user_name}
                  </h5>
                  <p className="mt-1 text-xs text-muted-foreground">
                    {formatTime(comment.created_at)}
                  </p>
                </div>
                <div className="flex items-center gap-1">
                  {comment.can_delete && (
                    <button
                      onClick={() => handleDelete(comment.comment_id)}
                      className="rounded-full p-2 transition-colors hover:bg-muted"
                      aria-label="Delete comment"
                    >
                      <FaTrash size={12} />
                    </button>
                  )}
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <button
                        className="rounded-full p-2 transition-colors hover:bg-muted"
                        aria-label="More options"
                      >
                        <FaFlag size={12} />
                      </button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem
                        onClick={() => handleReport(comment.comment_id)}
                      >
                        <FaFlag className="mr-2 h-3 w-3" />
                        Report comment
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              </div>
              <p className="mt-3 text-sm leading-6 text-foreground/90 whitespace-pre-wrap">
                {comment.content}
              </p>
            </div>
            <button
              onClick={() =>
                setReplyTo({
                  commentId: comment.comment_id,
                  author: comment.user_name,
                })
              }
              className="flex items-center gap-2 pl-1 text-xs text-muted-foreground transition-colors hover:text-foreground"
            >
              <FaReply size={10} /> Reply
            </button>
          </div>
        </div>
        {comment.children?.length > 0 && (
          <div className="mt-4 space-y-4 border-l pl-4">
            {comment.children.map((child) => renderComment(child, depth + 1))}
          </div>
        )}
      </div>
    );
  };

  if (loading) {
    return (
      <div className="py-6 text-center text-sm text-muted-foreground">
        Loading comments...
      </div>
    );
  }

  return (
    <>
      <div className="mt-6 border-t pt-6">
        <div className="mb-5 flex items-center justify-between">
          <h4 className="text-sm font-semibold">Comments ({commentCount})</h4>
          {onClose && (
            <button
              onClick={onClose}
              className="rounded-full p-1 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
              aria-label="Close comments"
            >
              <FaTimes size={16} />
            </button>
          )}
        </div>

        <div className="space-y-5 max-h-[500px] overflow-y-auto pr-1">
          {commentTree.length > 0 ? (
            commentTree.map((c) => renderComment(c))
          ) : (
            <div className="rounded-2xl border border-dashed p-6 text-center">
              <p className="text-sm text-muted-foreground">
                No comments yet. Start the discussion.
              </p>
            </div>
          )}
        </div>

        <div className="mt-6 space-y-3">
          {replyTo && (
            <div className="flex items-center justify-between rounded-xl border px-3 py-2 text-xs">
              <span className="text-muted-foreground">
                Replying to{" "}
                <span className="font-medium text-foreground">
                  {replyTo.author}
                </span>
              </span>
              <button
                onClick={() => setReplyTo(null)}
                className="text-muted-foreground hover:text-foreground"
              >
                Cancel
              </button>
            </div>
          )}
          <Textarea
            placeholder={replyTo ? "Write a reply..." : "Write a comment..."}
            value={newComment}
            onChange={(e) => setNewComment(e.target.value)}
            rows={3}
            className="resize-none rounded-2xl"
          />
          <div className="flex justify-end">
            <Button onClick={handleSubmit} disabled={submitting}>
              {submitting ? "Posting..." : replyTo ? "Reply" : "Comment"}
            </Button>
          </div>
        </div>
      </div>

      <ReportModal
        open={!!reportCommentId}
        onOpenChange={() => setReportCommentId(null)}
        targetType="comment"
        targetId={reportCommentId}
      />
    </>
  );
}
