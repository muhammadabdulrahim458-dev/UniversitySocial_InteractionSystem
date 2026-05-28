"use client";
import { useState, useEffect, useMemo } from "react";
import { useRouter } from "next/navigation";
import { api } from "@/app/lib/api";
import { GeneralPostCard } from "@/components/cards/GeneralPostCard";
import { StudyMaterialCard } from "@/components/cards/StudyMaterialCard";
import { AnnouncementCard } from "@/components/cards/AnnouncementCard";
import { EventCard } from "@/components/cards/EventCard";
import { QuestionCard } from "@/components/cards/QuestionCard";
import { PollCard } from "@/components/cards/PollCard";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "sonner";
import { BookmarkIcon, ArchiveX, FilterX } from "lucide-react";

const safeText = (value) => {
  if (!value) return "";
  if (typeof value === "string") return value;
  if (value && typeof value.getData === "function") return value.getData();
  return String(value);
};

// Define categories matching the POST_TYPE values precisely
const CATEGORIES = [
  "All",
  "Study Material",
  "Announcement",
  "Event",
  "Question",
  "Poll",
];

export default function SavedPostsPage() {
  const router = useRouter();
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeCategory, setActiveCategory] = useState("All");

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) router.push("/login");
    else fetchSavedPosts();
  }, []);

  const fetchSavedPosts = async () => {
    try {
      const data = await api.getSavedPosts();
      const mapped = (data || []).map((post) => ({
        id: post.POST_ID,
        type: post.POST_TYPE,
        content: safeText(post.CONTENT),
        author: post.FULL_NAME,
        avatar: post.PROFILE_PIC_URL,
        timestamp: post.CREATED_AT,
        likes: post.LIKE_COUNT,
        comments: post.COMMENT_COUNT,
        user_liked: post.user_liked || false,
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
        isSaved: true,
      }));
      setPosts(mapped);
    } catch (err) {
      console.error(err);
      toast.error("Failed to load saved posts");
    } finally {
      setLoading(false);
    }
  };

  const handleUnsave = async (postId) => {
    setPosts((prev) => prev.filter((p) => p.id !== postId));
    try {
      await api.unsavePost(postId);
      toast.success("Removed from bookmarks");
    } catch (err) {
      fetchSavedPosts();
      toast.error("Failed to unsave");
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

  // Client-side filtering optimization
  const filteredPosts = useMemo(() => {
    if (activeCategory === "All") return posts;
    return posts.filter((post) => post.type === activeCategory);
  }, [posts, activeCategory]);

  const renderCard = (post) => {
    const props = { data: post, onLike: handleLike, onSave: handleUnsave };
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
      <div className="container max-w-2xl mx-auto py-10 px-4 space-y-8">
        <div className="space-y-2">
          <Skeleton className="h-10 w-48" />
          <Skeleton className="h-4 w-64" />
        </div>
        {[1, 2, 3].map((i) => (
          <div key={i} className="space-y-4 p-4 border rounded-3xl">
            <div className="flex items-center gap-3">
              <Skeleton className="h-12 w-12 rounded-full" />
              <div className="space-y-2">
                <Skeleton className="h-4 w-32" />
                <Skeleton className="h-3 w-20" />
              </div>
            </div>
            <Skeleton className="h-48 w-full rounded-2xl" />
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header Sticky Component */}
      <div className="sticky top-0 z-10 bg-background/80 backdrop-blur-md border-b">
        <div className="container max-w-2xl mx-auto pt-4 pb-2 px-4">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h1 className="text-2xl font-bold tracking-tight">Saved Posts</h1>
              <p className="text-sm text-muted-foreground">
                {posts.length} {posts.length === 1 ? "item" : "items"} saved
                overall
              </p>
            </div>
            <div className="p-2 bg-muted rounded-full">
              <BookmarkIcon className="w-5 h-5 text-primary" />
            </div>
          </div>

          {/* Horizontal Pill Filters */}
          {posts.length > 0 && (
            <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-none -mx-4 px-4 mask-image">
              {CATEGORIES.map((category) => {
                const count =
                  category === "All"
                    ? posts.length
                    : posts.filter((p) => p.type === category).length;

                // Only show categories that have items, keeping "All" always visible
                if (count === 0 && category !== "All") return null;

                const isActive = activeCategory === category;

                return (
                  <button
                    key={category}
                    onClick={() => setActiveCategory(category)}
                    className={`px-4 py-1.5 rounded-full text-xs font-medium tracking-wide transition-all whitespace-nowrap border ${
                      isActive
                        ? "bg-primary text-primary-foreground border-primary shadow-sm"
                        : "bg-secondary text-secondary-foreground border-transparent hover:bg-muted"
                    }`}
                  >
                    {category}{" "}
                    <span className={`ml-1 opacity-60 font-normal`}>
                      ({count})
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Main Content Area */}
      <div className="container max-w-2xl mx-auto py-6 pb-20 px-4">
        {posts.length === 0 ? (
          /* Global Empty State */
          <div className="flex flex-col items-center justify-center py-20 text-center space-y-4">
            <div className="p-6 bg-muted rounded-full">
              <ArchiveX className="w-12 h-12 text-muted-foreground/50" />
            </div>
            <div className="space-y-1">
              <h3 className="text-xl font-semibold">No saved posts yet</h3>
              <p className="text-muted-foreground max-w-xs">
                Items you bookmark across the platform will appear here.
              </p>
            </div>
          </div>
        ) : filteredPosts.length === 0 ? (
          /* Filter Specific Empty State */
          <div className="flex flex-col items-center justify-center py-16 text-center space-y-4 border border-dashed rounded-3xl p-8">
            <div className="p-4 bg-muted rounded-full">
              <FilterX className="w-8 h-8 text-muted-foreground/60" />
            </div>
            <div className="space-y-1">
              <h3 className="text-lg font-medium">
                No saved {activeCategory}s
              </h3>
              <p className="text-sm text-muted-foreground max-w-xs">
                You haven't added any posts categorized under "{activeCategory}"
                yet.
              </p>
              <button
                onClick={() => setActiveCategory("All")}
                className="mt-2 text-xs font-semibold text-primary underline underline-offset-4"
              >
                View all bookmarks
              </button>
            </div>
          </div>
        ) : (
          /* Items Feed Grid */
          <div className="grid grid-cols-1 gap-6">
            {filteredPosts.map(renderCard)}
          </div>
        )}
      </div>
    </div>
  );
}
