"use client";
import { useState, useEffect } from "react";
import { api } from "@/app/lib/api";
import { GeneralPostCard } from "@/components/cards/GeneralPostCard";
import { StudyMaterialCard } from "@/components/cards/StudyMaterialCard";
import { AnnouncementCard } from "@/components/cards/AnnouncementCard";
import { EventCard } from "@/components/cards/EventCard";
import { QuestionCard } from "@/components/cards/QuestionCard";
import { PollCard } from "@/components/cards/PollCard";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "sonner";

const safeText = (value) => {
  if (!value) return "";
  if (typeof value === "string") return value;
  if (value && typeof value.getData === "function") return value.getData();
  return String(value);
};

export function SmartFeed({ refreshKey }) {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [currentUserId, setCurrentUserId] = useState(null);

  useEffect(() => {
    // Get current user ID from localStorage (set after login)
    const userId = localStorage.getItem("userId");
    if (userId) setCurrentUserId(parseInt(userId));
  }, []);

  const handleDeletePost = (postId) => {
    setPosts((prev) => prev.filter((p) => p.id !== postId));
    toast.success("Post deleted");
  };

  const fetchPosts = async () => {
    setLoading(true);
    try {
      const data = await api.getFeed();
      const mapped = (data.posts || []).map((post) => ({
        id: post.POST_ID,
        type: post.POST_TYPE,
        content: safeText(post.CONTENT),
        author: post.FULL_NAME,
        avatar: post.PROFILE_PIC_URL,
        timestamp: post.CREATED_AT,
        likes: post.LIKE_COUNT,
        comments: post.COMMENT_COUNT,
        user_liked: post.user_liked,
        media: post.MEDIA,
        title: post.TITLE,
        deadline: post.DEADLINE,
        urgent: post.URGENT,
        eventDate: post.EVENT_DATE,
        location: post.LOCATION,
        pollQuestion: post.POLL_QUESTION,
        score: post.SCORE,
        solved: post.SOLVED,
        pollOptions: post.POLL_OPTIONS,
        userVotedOptionId: post.USER_VOTED_OPTION_ID,
        userSemester: post.USER_SEMESTER,
        role: post.ROLE,
        department: post.DEPT_NAME,
        authorId: post.AUTHOR_ID, // ✅ added
        isFollowing: post.IS_FOLLOWING === 1, // ✅ added
        isSaved: false,
      }));
      setPosts(mapped);
    } catch (err) {
      console.error(err);
      toast.error("Failed to load feed");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPosts();
  }, [refreshKey]);

  const handleSave = async (postId, currentSaved) => {
    try {
      if (currentSaved) {
        await api.unsavePost(postId);
      } else {
        await api.savePost(postId);
      }
      setPosts((prev) =>
        prev.map((p) =>
          p.id === postId ? { ...p, isSaved: !currentSaved } : p,
        ),
      );
      toast.success(currentSaved ? "Removed from saved" : "Saved");
    } catch (err) {
      toast.error("Failed to save post");
    }
  };

  const handleLike = async (postId, isLiked) => {
    setPosts((prev) =>
      prev.map((post) =>
        post.id === postId
          ? {
              ...post,
              likes: post.likes + (isLiked ? -1 : 1),
              user_liked: !isLiked,
            }
          : post,
      ),
    );
    try {
      if (isLiked) await api.unlikePost(postId);
      else await api.likePost(postId);
    } catch (err) {
      setPosts((prev) =>
        prev.map((post) =>
          post.id === postId
            ? {
                ...post,
                likes: post.likes + (isLiked ? 1 : -1),
                user_liked: isLiked,
              }
            : post,
        ),
      );
      toast.error("Failed to update like");
    }
  };

  const renderCard = (post) => {
    const props = {
      data: post,
      onLike: handleLike,
      onSave: handleSave,
      onDelete: handleDeletePost,
      currentUserId,
    };
    switch (post.type) {
      case "Study Material":
        return <StudyMaterialCard key={post.id} {...props} />;
      case "Announcement":
        return <AnnouncementCard key={post.id} {...props} />;
      case "Event":
        return <EventCard key={post.id} {...props} />;
      case "Question":
        return <QuestionCard key={post.id} {...props} />;
      case "Poll":
        return <PollCard key={post.id} {...props} />;
      default:
        return <GeneralPostCard key={post.id} {...props} />;
    }
  };

  if (loading && posts.length === 0) {
    return (
      <div className="space-y-6">
        {[1, 2, 3].map((i) => (
          <Skeleton key={i} className="h-80 w-full rounded-3xl" />
        ))}
      </div>
    );
  }

  if (posts.length === 0) {
    return (
      <div className="text-center py-20 text-muted-foreground">
        No posts yet. Create the first post!
      </div>
    );
  }

  return <div className="space-y-6">{posts.map(renderCard)}</div>;
}
