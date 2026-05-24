// components/feed/SmartFeed.jsx
"use client";
import { useState, useEffect, useCallback, useRef } from "react";
import { api } from "@/app/lib/api";
import { StudyMaterialCard } from "@/components/cards/StudyMaterialCard";
import { AnnouncementCard } from "@/components/cards/AnnouncementCard";
import { EventCard } from "@/components/cards/EventCard";
import { QuestionCard } from "@/components/cards/QuestionCard";
import { PollCard } from "@/components/cards/PollCard";
import { GeneralPostCard } from "@/components/cards/GeneralPostCard";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "sonner";

export function SmartFeed() {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [hasMore, setHasMore] = useState(true);
  const [cursor, setCursor] = useState(null);
  const observerTarget = useRef(null);

  const fetchPosts = useCallback(async () => {
    if (loading) return;
    setLoading(true);
    try {
      const data = await api.getFeed(cursor);
      // Convert API response to card format
      const newPosts = data.posts.map((post) => ({
        id: post.POST_ID,
        type: post.POST_TYPE || "General",
        author: post.FULL_NAME || "Unknown",
        content: post.CONTENT,
        likes: post.LIKE_COUNT || 0,
        comments: post.COMMENT_COUNT || 0,
        timestamp: post.CREATED_AT,
        user_liked: post.user_liked || false,
        // Additional fields for specific card types
        title:
          post.POST_TYPE === "Question"
            ? post.CONTENT?.slice(0, 100)
            : undefined,
        // ... add other needed fields based on post type
      }));
      setPosts((prev) => (cursor ? [...prev, ...newPosts] : newPosts));
      setCursor(data.nextCursor);
      setHasMore(!!data.nextCursor);
    } catch (err) {
      console.error(err);
      toast.error("Failed to load feed");
    } finally {
      setLoading(false);
    }
  }, [cursor, loading]);

  useEffect(() => {
    fetchPosts();
  }, []);

  // Infinite scroll
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && hasMore && !loading) {
          fetchPosts();
        }
      },
      { threshold: 1 },
    );
    if (observerTarget.current) observer.observe(observerTarget.current);
    return () => observer.disconnect();
  }, [hasMore, loading, fetchPosts]);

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
      if (isLiked) {
        await api.unlikePost(postId);
      } else {
        await api.likePost(postId);
      }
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
    const cardProps = { data: post, onLike: handleLike };
    switch (post.type) {
      case "Study Material":
        return <StudyMaterialCard key={post.id} {...cardProps} />;
      case "Announcement":
        return <AnnouncementCard key={post.id} {...cardProps} />;
      case "Event":
        return <EventCard key={post.id} {...cardProps} />;
      case "Question":
        return <QuestionCard key={post.id} {...cardProps} />;
      case "Poll":
        return <PollCard key={post.id} {...cardProps} />;
      default:
        return <GeneralPostCard key={post.id} {...cardProps} />;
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

  return (
    <>
      {posts.map(renderCard)}
      {loading && <Skeleton className="h-80 w-full rounded-3xl" />}
      <div ref={observerTarget} className="h-10" />
    </>
  );
}
