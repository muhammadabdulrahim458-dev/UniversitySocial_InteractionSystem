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

export function SmartFeed() {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchPosts = async () => {
      try {
        const data = await api.getFeed();
        console.log("API response:", data); // Debug: check CONTENT is string

        const mapped = (data.posts || []).map((post) => ({
          id: post.POST_ID,
          type: post.POST_TYPE,
          content: safeText(post.CONTENT),
          author: post.FULL_NAME,
          timestamp: post.CREATED_AT,
          likes: post.LIKE_COUNT,
          comments: post.COMMENT_COUNT,
          user_liked: post.user_liked,
          media: post.MEDIA,
          title: post.TITLE,
          semester: post.SEMESTER,
          deadline: post.DEADLINE,
          urgent: post.URGENT,
          eventDate: post.EVENT_DATE,
          location: post.LOCATION,
          pollQuestion: post.POLL_QUESTION,
          score: post.SCORE,
          solved: post.SOLVED,
          pollOptions: post.POLL_OPTIONS,
          userVotedOptionId: post.USER_VOTED_OPTION_ID,
        }));
        setPosts(mapped);
      } catch (err) {
        console.error(err);
        toast.error("Failed to load feed");
      } finally {
        setLoading(false);
      }
    };
    fetchPosts();
  }, []);

  const handleLike = async (postId, isLiked) => {
    // Optimistic update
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
      // Rollback on error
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
    const props = { data: post, onLike: handleLike };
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

  if (loading) {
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
      <div className="text-center py-20 text-white/50">
        No posts yet. Create the first post!
      </div>
    );
  }

  return <div className="space-y-6">{posts.map(renderCard)}</div>;
}
