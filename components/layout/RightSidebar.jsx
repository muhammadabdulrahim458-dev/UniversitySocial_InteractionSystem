"use client";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import {
  CalendarClock,
  BellRing,
  Flame,
  Users,
  MapPin,
  Clock,
  TrendingUp,
  Award,
  Eye,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "sonner";
import { api } from "@/app/lib/api";

// Staggered animation variants for list items
const itemVariants = {
  hidden: { opacity: 0, y: 8 },
  visible: (i) => ({
    opacity: 1,
    y: 0,
    transition: { delay: i * 0.03, duration: 0.2 },
  }),
};

export function RightSidebar() {
  const router = useRouter();
  const [upcomingEvents, setUpcomingEvents] = useState([]);
  const [announcements, setAnnouncements] = useState([]);
  const [trendingHashtags, setTrendingHashtags] = useState([]);
  const [popularUsers, setPopularUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [followLoading, setFollowLoading] = useState({});

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [events, ann, hashtags, users] = await Promise.all([
          fetch("/api/events/upcoming", {
            headers: {
              Authorization: `Bearer ${localStorage.getItem("token")}`,
            },
          }).then((res) => res.json()),
          fetch("/api/announcements/latest", {
            headers: {
              Authorization: `Bearer ${localStorage.getItem("token")}`,
            },
          }).then((res) => res.json()),
          fetch("/api/trending/hashtags", {
            headers: {
              Authorization: `Bearer ${localStorage.getItem("token")}`,
            },
          }).then((res) => res.json()),
          fetch("/api/users/popular", {
            headers: {
              Authorization: `Bearer ${localStorage.getItem("token")}`,
            },
          }).then((res) => res.json()),
        ]);
        setUpcomingEvents(events);
        setAnnouncements(ann);
        setTrendingHashtags(hashtags);
        setPopularUsers(users);
      } catch (err) {
        console.error(err);
        toast.error("Failed to load sidebar data");
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const handleFollow = async (userId, currentFollowing) => {
    setFollowLoading((prev) => ({ ...prev, [userId]: true }));
    try {
      if (currentFollowing) {
        await api.unfollowUser(userId);
        setPopularUsers((prev) =>
          prev.map((u) =>
            u.userId === userId
              ? { ...u, isFollowing: false, followerCount: u.followerCount - 1 }
              : u,
          ),
        );
        toast.success("Unfollowed");
      } else {
        await api.followUser(userId);
        setPopularUsers((prev) =>
          prev.map((u) =>
            u.userId === userId
              ? { ...u, isFollowing: true, followerCount: u.followerCount + 1 }
              : u,
          ),
        );
        toast.success("Followed");
      }
    } catch (err) {
      toast.error("Action failed");
    } finally {
      setFollowLoading((prev) => ({ ...prev, [userId]: false }));
    }
  };

  const getInitials = (name) =>
    name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2);

  // Realistic skeleton loaders for each section
  if (loading) {
    return (
      <aside className="hidden lg:block w-80 p-4">
        <div className="">
          {/* Events skeleton */}
          <Card className="bg-card/70 backdrop-blur-xl border-border/60 shadow-sm rounded-2xl overflow-hidden">
            <CardHeader className="pb-3">
              <Skeleton className="h-5 w-32" />
            </CardHeader>
            <CardContent className="space-y-3">
              {[...Array(3)].map((_, i) => (
                <div key={i} className="space-y-2">
                  <Skeleton className="h-4 w-full" />
                  <Skeleton className="h-3 w-2/3" />
                </div>
              ))}
            </CardContent>
          </Card>
          {/* Announcements skeleton */}
          <Card className="bg-card/70 backdrop-blur-xl border-border/60 shadow-sm rounded-2xl overflow-hidden">
            <CardHeader className="pb-3">
              <Skeleton className="h-5 w-32" />
            </CardHeader>
            <CardContent className="space-y-3">
              {[...Array(2)].map((_, i) => (
                <div key={i} className="space-y-2">
                  <Skeleton className="h-4 w-3/4" />
                  <Skeleton className="h-3 w-full" />
                </div>
              ))}
            </CardContent>
          </Card>
          {/* Hashtags skeleton */}
          <Card className="bg-card/70 backdrop-blur-xl border-border/60 shadow-sm rounded-2xl overflow-hidden">
            <CardHeader className="pb-3">
              <Skeleton className="h-5 w-32" />
            </CardHeader>
            <CardContent className="flex flex-wrap gap-2">
              {[...Array(4)].map((_, i) => (
                <Skeleton key={i} className="h-6 w-16 rounded-full" />
              ))}
            </CardContent>
          </Card>
          {/* Users skeleton */}
          <Card className="bg-card/70 backdrop-blur-xl border-border/60 shadow-sm rounded-2xl overflow-hidden">
            <CardHeader className="pb-3">
              <Skeleton className="h-5 w-32" />
            </CardHeader>
            <CardContent className="space-y-3">
              {[...Array(3)].map((_, i) => (
                <div key={i} className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <Skeleton className="h-10 w-10 rounded-full" />
                    <div className="space-y-1">
                      <Skeleton className="h-4 w-24" />
                      <Skeleton className="h-3 w-16" />
                    </div>
                  </div>
                  <Skeleton className="h-7 w-16 rounded-md" />
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      </aside>
    );
  }

  return (
    // FIX: removed fixed height & overflow to eliminate double scrollbars
    <aside className="hidden lg:block w-80 p-4">
      <div className="space-y-5">
        {/* ========== UPCOMING EVENTS ========== */}
        <Card className="bg-card/70 backdrop-blur-xl border-border/60 shadow-sm rounded-2xl overflow-hidden transition-all hover:shadow-md">
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
              <CardTitle className="flex items-center gap-2 text-sm font-medium">
                <CalendarClock className="size-4 text-primary" />
                Upcoming Events
              </CardTitle>
              <Badge variant="secondary" className="text-[10px] px-2">
                {upcomingEvents.length}
              </Badge>
            </div>
          </CardHeader>
          <CardContent className="pt-0">
            {upcomingEvents.length === 0 ? (
              <div className="flex flex-col items-center py-6 text-center">
                <CalendarClock className="size-8 text-muted-foreground/50 mb-2" />
                <p className="text-sm font-medium">Nothing scheduled yet</p>
                <p className="text-xs text-muted-foreground mt-1">
                  Events will appear here
                </p>
              </div>
            ) : (
              <div className="relative pl-4">
                <div className="absolute left-0 top-0 bottom-0 w-px bg-border" />
                <div className="space-y-3">
                  {upcomingEvents.map((event, idx) => (
                    <motion.div
                      key={event.id}
                      custom={idx}
                      initial="hidden"
                      animate="visible"
                      variants={itemVariants}
                    >
                      <div className="relative">
                        <div className="absolute -left-[19px] top-2 size-2 rounded-full bg-primary ring-2 ring-background" />
                        <div
                          onClick={() =>
                            router.push(`/feed?postId=${event.id}`)
                          }
                          className="group rounded-xl p-3 hover:bg-muted/50 transition-all duration-200 hover:shadow-md hover:-translate-y-0.5 cursor-pointer"
                        >
                          <p className="text-sm font-medium group-hover:text-primary transition-colors">
                            {event.title}
                          </p>
                          <div className="flex items-center gap-3 mt-1 text-xs text-muted-foreground">
                            <span className="flex items-center gap-1">
                              <Clock size={12} />
                              {new Date(event.date).toLocaleDateString()}
                            </span>
                            {event.location && (
                              <span className="flex items-center gap-1">
                                <MapPin size={12} />
                                {event.location}
                              </span>
                            )}
                          </div>
                        </div>
                        {idx < upcomingEvents.length - 1 && (
                          <Separator className="my-2" />
                        )}
                      </div>
                    </motion.div>
                  ))}
                </div>
              </div>
            )}
            {upcomingEvents.length > 0 && (
              <Button
                variant="ghost"
                size="sm"
                className="mt-3 w-full justify-center text-xs h-8"
                onClick={() => router.push("/search?postType=Event")}
              >
                View all <Eye className="ml-1 size-3" />
              </Button>
            )}
          </CardContent>
        </Card>

        {/* ========== LATEST ANNOUNCEMENTS ========== */}
        <Card className="bg-card/70 backdrop-blur-xl border-border/60 shadow-sm rounded-2xl overflow-hidden transition-all hover:shadow-md">
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
              <CardTitle className="flex items-center gap-2 text-sm font-medium">
                <BellRing className="size-4 text-destructive" />
                Announcements
              </CardTitle>
              <Badge variant="secondary" className="text-[10px] px-2">
                {announcements.length}
              </Badge>
            </div>
          </CardHeader>
          <CardContent className="pt-0">
            {announcements.length === 0 ? (
              <div className="flex flex-col items-center py-6 text-center">
                <BellRing className="size-8 text-muted-foreground/50 mb-2" />
                <p className="text-sm font-medium">No announcements</p>
                <p className="text-xs text-muted-foreground mt-1">
                  Check back later
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {announcements.map((ann, idx) => (
                  <motion.div
                    key={ann.id}
                    custom={idx}
                    initial="hidden"
                    animate="visible"
                    variants={itemVariants}
                  >
                    <div
                      onClick={() => router.push(`/feed?postId=${ann.id}`)}
                      className="group rounded-xl p-3 border hover:bg-muted/50 transition-all duration-200 hover:shadow-md hover:-translate-y-0.5 cursor-pointer"
                    >
                      <div className="flex items-center gap-2 mb-1">
                        {ann.urgent && (
                          <Badge
                            variant="destructive"
                            className="text-[10px] px-1.5 py-0"
                          >
                            URGENT
                          </Badge>
                        )}
                      </div>
                      <p className="text-sm font-medium group-hover:text-primary transition-colors">
                        {ann.title}
                      </p>
                      <p className="text-xs text-muted-foreground mt-1 line-clamp-2">
                        {ann.content}
                      </p>
                    </div>
                    {idx < announcements.length - 1 && (
                      <Separator className="my-2" />
                    )}
                  </motion.div>
                ))}
              </div>
            )}
            {announcements.length > 0 && (
              <Button
                variant="ghost"
                size="sm"
                className="mt-3 w-full justify-center text-xs h-8"
                onClick={() => router.push("/search?postType=Announcement")}
              >
                View all <Eye className="ml-1 size-3" />
              </Button>
            )}
          </CardContent>
        </Card>

        {/* ========== TRENDING HASHTAGS ========== */}
        <Card className="bg-card/70 backdrop-blur-xl border-border/60 shadow-sm rounded-2xl overflow-hidden transition-all hover:shadow-md">
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
              <CardTitle className="flex items-center gap-2 text-sm font-medium">
                <Flame className="size-4 text-orange-500" />
                Trending Hashtags
              </CardTitle>
              <Badge variant="secondary" className="text-[10px] px-2">
                {trendingHashtags.length}
              </Badge>
            </div>
          </CardHeader>
          <CardContent className="pt-0">
            {trendingHashtags.length === 0 ? (
              <div className="flex flex-col items-center py-6 text-center">
                <Flame className="size-8 text-muted-foreground/50 mb-2" />
                <p className="text-sm font-medium">No trending tags</p>
                <p className="text-xs text-muted-foreground mt-1">
                  Start using hashtags
                </p>
              </div>
            ) : (
              <div className="flex flex-wrap gap-2">
                {trendingHashtags.map((tag, idx) => (
                  <motion.div
                    key={tag.TAG}
                    custom={idx}
                    initial="hidden"
                    animate="visible"
                    variants={itemVariants}
                  >
                    <Badge
                      variant="secondary"
                      className="flex items-center gap-1 cursor-pointer hover:bg-primary/20 transition-colors px-2.5 py-1 text-xs"
                      onClick={() =>
                        router.push(`/search?hashtag=${tag.TAG.slice(1)}`)
                      }
                    >
                      <TrendingUp className="size-3" />
                      {tag.TAG}
                      <span className="text-muted-foreground text-[10px] ml-1">
                        {tag.COUNT}
                      </span>
                    </Badge>
                  </motion.div>
                ))}
              </div>
            )}
            {trendingHashtags.length > 0 && (
              <Button
                variant="ghost"
                size="sm"
                className="mt-3 w-full justify-center text-xs h-8"
                onClick={() => router.push("/search")}
              >
                Explore all <Eye className="ml-1 size-3" />
              </Button>
            )}
          </CardContent>
        </Card>

        {/* ========== POPULAR USERS ========== */}
        <Card className="bg-card/70 backdrop-blur-xl border-border/60 shadow-sm rounded-2xl overflow-hidden transition-all hover:shadow-md">
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
              <CardTitle className="flex items-center gap-2 text-sm font-medium">
                <Users className="size-4 text-primary" />
                Popular Users
              </CardTitle>
              <Badge variant="secondary" className="text-[10px] px-2">
                {popularUsers.length}
              </Badge>
            </div>
          </CardHeader>
          <CardContent className="pt-0">
            {popularUsers.length === 0 ? (
              <div className="flex flex-col items-center py-6 text-center">
                <Users className="size-8 text-muted-foreground/50 mb-2" />
                <p className="text-sm font-medium">No suggestions</p>
                <p className="text-xs text-muted-foreground mt-1">
                  More people will appear here
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {popularUsers.map((user, idx) => (
                  <motion.div
                    key={user.userId}
                    custom={idx}
                    initial="hidden"
                    animate="visible"
                    variants={itemVariants}
                  >
                    <div className="group flex items-center justify-between rounded-xl p-2 hover:bg-muted/50 transition-all duration-200 hover:shadow-sm">
                      <div
                        onClick={() => router.push(`/profile/${user.userId}`)}
                        className="flex items-center gap-3 cursor-pointer flex-1"
                      >
                        <Avatar className="size-10 ring-2 ring-background">
                          <AvatarImage src={user.profilePicUrl} />
                          <AvatarFallback>
                            {getInitials(user.fullName)}
                          </AvatarFallback>
                        </Avatar>
                        <div>
                          <div className="flex items-center gap-1.5">
                            <p className="text-sm font-medium">
                              {user.fullName}
                            </p>
                            {user.followerCount > 1000 && (
                              <Badge
                                variant="outline"
                                className="text-[9px] px-1 py-0"
                              >
                                <Award className="size-2.5 mr-0.5" />
                                Top
                              </Badge>
                            )}
                          </div>
                          <p className="text-xs text-muted-foreground">
                            {user.followerCount} followers
                          </p>
                        </div>
                      </div>
                      <Button
                        variant={user.isFollowing ? "outline" : "default"}
                        size="sm"
                        className="h-7 px-3 text-xs rounded-full"
                        disabled={followLoading[user.userId]}
                        onClick={() =>
                          handleFollow(user.userId, user.isFollowing)
                        }
                      >
                        {user.isFollowing ? "Unfollow" : "Follow"}
                      </Button>
                    </div>
                    {idx < popularUsers.length - 1 && (
                      <Separator className="my-2" />
                    )}
                  </motion.div>
                ))}
              </div>
            )}
            {popularUsers.length > 0 && (
              <Button
                variant="ghost"
                size="sm"
                className="mt-3 w-full justify-center text-xs h-8"
                onClick={() => router.push("/search?type=users")}
              >
                Discover more <Eye className="ml-1 size-3" />
              </Button>
            )}
          </CardContent>
        </Card>
      </div>
    </aside>
  );
}
