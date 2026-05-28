"use client";
import { useState, useEffect, useCallback, useRef } from "react";
import { useParams, useRouter } from "next/navigation";
import { api } from "@/app/lib/api";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { EditProfileModal } from "@/components/profile/EditProfileModal";
import { PostCard } from "@/components/feed/PostCard";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "sonner";
import {
  Users,
  CalendarDays,
  FileText,
  Bookmark,
  ShieldCheck,
  Mail,
  ArrowLeft,
  Inbox,
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export default function ProfilePage() {
  const params = useParams();
  const router = useRouter();
  const userId = params.userId;

  const [profile, setProfile] = useState(null);
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isFollowing, setIsFollowing] = useState(false);
  const [followersCount, setFollowersCount] = useState(0);
  const [followingCount, setFollowingCount] = useState(0);
  const [currentUserId, setCurrentUserId] = useState(null);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [followLoading, setFollowLoading] = useState(false);

  // Authenticate and fetch logged in configuration session parameters safely
  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) {
      router.push("/login");
      return;
    }
    const storedUserId = localStorage.getItem("userId");
    if (storedUserId) {
      setCurrentUserId(parseInt(storedUserId));
    } else {
      try {
        const payload = JSON.parse(atob(token.split(".")[1]));
        setCurrentUserId(payload.userId);
        localStorage.setItem("userId", payload.userId);
      } catch (e) {
        console.error("Failed to decode token", e);
      }
    }
  }, [router]);

  const fetchProfile = useCallback(async () => {
    if (!userId) return;
    try {
      const data = await api.getUserProfile(userId);
      setProfile({
        userId: data.USER_ID,
        fullName: data.FULL_NAME,
        email: data.EMAIL,
        deptId: data.DEPT_ID,
        profilePicUrl: data.PROFILE_PIC_URL,
        bio: data.BIO,
        role: data.ROLE,
        createdAt: data.CREATED_AT,
        followersCount: data.FOLLOWERS_COUNT || 0,
        followingCount: data.FOLLOWING_COUNT || 0,
        isFollowing: data.IS_FOLLOWING || false,
      });
      setIsFollowing(data.IS_FOLLOWING === 1 || data.IS_FOLLOWING === true);
      setFollowersCount(data.FOLLOWERS_COUNT || 0);
      setFollowingCount(data.FOLLOWING_COUNT || 0);
    } catch (err) {
      toast.error("Failed to load profile parameters");
    }
  }, [userId]);

  const fetchUserPosts = useCallback(async () => {
    if (!userId) return;
    try {
      const data = await api.getUserPosts(userId);
      setPosts(data.posts || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [userId]);

  useEffect(() => {
    if (!userId) return;
    fetchProfile();
    fetchUserPosts();
  }, [userId, fetchProfile, fetchUserPosts]);

  const handleFollow = async () => {
    if (followLoading) return;
    setFollowLoading(true);
    try {
      if (isFollowing) {
        await api.unfollowUser(userId);
        setFollowersCount((prev) => Math.max(0, prev - 1));
      } else {
        await api.followUser(userId);
        setFollowersCount((prev) => prev + 1);
      }
      setIsFollowing(!isFollowing);
      toast.success(
        isFollowing ? "Unfollowed user profile" : "Successfully followed user!",
      );
    } catch (err) {
      toast.error("Action configuration parameters failed");
    } finally {
      setFollowLoading(false);
    }
  };

  const handleProfileUpdate = (updatedData) => {
    setProfile((prev) => ({ ...prev, ...updatedData }));
  };

  // Wireframe structural layout representation for accurate UI Skeleton
  if (loading) {
    return (
      <div className="container max-w-4xl mx-auto py-6 px-4 space-y-8 animate-fade-in">
        <div className="h-32 md:h-40 bg-muted/60 rounded-2xl w-full relative" />
        <div className="flex flex-col md:flex-row items-center md:items-start gap-6 -mt-20 px-6 relative z-10">
          <Skeleton className="w-32 h-32 rounded-full border-4 border-background" />
          <div className="flex-1 space-y-3 pt-12 md:pt-20 w-full text-center md:text-left">
            <Skeleton className="h-8 w-48 mx-auto md:mx-0" />
            <Skeleton className="h-4 w-32 mx-auto md:mx-0" />
            <div className="flex gap-4 justify-center md:justify-start mt-4">
              <Skeleton className="h-4 w-24" />
              <Skeleton className="h-4 w-24" />
            </div>
          </div>
        </div>
        <div className="space-y-4 pt-6">
          <Skeleton className="h-10 w-full rounded-xl" />
          <Skeleton className="h-48 w-full rounded-2xl" />
        </div>
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="flex flex-col items-center justify-center py-24 text-center px-4">
        <Inbox className="w-12 h-12 text-muted-foreground/50 mb-3" />
        <h3 className="text-lg font-semibold">User Profile Not Found</h3>
        <p className="text-sm text-muted-foreground mt-1 max-w-sm">
          The structural identity profile you parameters requested does not
          exist or has been removed.
        </p>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => router.back()}
          className="mt-4 gap-2"
        >
          <ArrowLeft className="w-4 h-4" /> Go Back
        </Button>
      </div>
    );
  }

  const isOwnProfile = currentUserId === profile.userId;

  return (
    <div className="container max-w-4xl mx-auto py-6 px-4">
      {/* Profile Header Block Card */}
      <Card className="overflow-hidden border shadow-sm rounded-2xl bg-card">
        {/* Modern Graphic Backdrop Accent Banner */}
        <div className="h-28 md:h-36 bg-gradient-to-r from-primary/10 via-secondary/20 to-primary/5 border-b" />

        <CardContent className="px-6 pb-6 relative">
          {/* Avatar Placement Shift Layout */}
          <div className="flex flex-col md:flex-row items-center md:items-end gap-5 -mt-16 mb-5 text-center md:text-left">
            <Avatar className="w-32 h-32 border-4 border-background shadow-md bg-background">
              <AvatarImage src={profile.profilePicUrl} alt={profile.fullName} />
              <AvatarFallback className="text-4xl bg-primary/5 text-primary font-bold">
                {profile.fullName?.charAt(0).toUpperCase()}
              </AvatarFallback>
            </Avatar>

            {/* Title Identity Layout Row */}
            <div className="flex-1 space-y-1 pb-1">
              <div className="flex flex-wrap items-center justify-center md:justify-start gap-2.5">
                <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight">
                  {profile.fullName}
                </h1>
                {profile.role && (
                  <Badge
                    variant="secondary"
                    className="px-2.5 py-0.5 rounded-lg text-xs font-semibold uppercase tracking-wider gap-1 bg-primary/10 text-primary border-none"
                  >
                    <ShieldCheck className="w-3.5 h-3.5" /> {profile.role}
                  </Badge>
                )}
              </div>
              <p className="text-sm text-muted-foreground flex items-center justify-center md:justify-start gap-1.5 font-medium">
                <Mail className="w-3.5 h-3.5 text-muted-foreground/70" /> @
                {profile.email?.split("@")[0]}
              </p>
            </div>

            {/* Action Controller Elements Panel */}
            <div className="mt-4 md:mt-0 flex items-center justify-end">
              {isOwnProfile ? (
                <Button
                  onClick={() => setEditModalOpen(true)}
                  className="rounded-xl shadow-sm h-10 px-5 font-medium transition-all"
                >
                  Edit Profile
                </Button>
              ) : (
                <Button
                  onClick={handleFollow}
                  disabled={followLoading}
                  variant={isFollowing ? "outline" : "default"}
                  className="rounded-xl shadow-sm h-10 px-6 font-medium transition-all"
                >
                  {isFollowing ? "Unfollow" : "Follow"}
                </Button>
              )}
            </div>
          </div>

          {/* User Biography Subsection */}
          {profile.bio && (
            <div className="max-w-2xl text-center md:text-left mt-3">
              <p className="text-sm text-foreground/90 leading-relaxed bg-muted/30 p-3 rounded-xl border">
                {profile.bio}
              </p>
            </div>
          )}

          {/* Shared Connection Metadata Analytics */}
          <div className="flex flex-wrap items-center justify-center md:justify-start gap-x-6 gap-y-2 mt-5 pt-4 border-t text-sm text-muted-foreground">
            <div className="flex items-center gap-1.5 hover:text-foreground transition-colors cursor-pointer">
              <Users className="w-4 h-4 text-muted-foreground/80" />
              <span className="font-bold text-foreground tracking-tight">
                {followersCount}
              </span>{" "}
              followers
            </div>
            <div className="flex items-center gap-1.5 hover:text-foreground transition-colors cursor-pointer">
              <Users className="w-4 h-4 text-muted-foreground/80" />
              <span className="font-bold text-foreground tracking-tight">
                {followingCount}
              </span>{" "}
              following
            </div>
            <div className="flex items-center gap-1.5 text-muted-foreground/80 ml-auto md:ml-0">
              <CalendarDays className="w-4 h-4" />
              <span>
                Joined{" "}
                {new Date(profile.createdAt).toLocaleDateString(undefined, {
                  year: "numeric",
                  month: "long",
                })}
              </span>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Tabs Layout Feeds System Panel */}
      <Tabs defaultValue="posts" className="mt-8">
        <TabsList className="grid w-full grid-cols-2 max-w-sm mx-auto md:mx-0 p-1 bg-muted/60 border rounded-xl">
          <TabsTrigger
            value="posts"
            className="rounded-lg gap-2 text-xs font-semibold uppercase tracking-wider"
          >
            <FileText className="w-3.5 h-3.5" /> Posts
          </TabsTrigger>
          <TabsTrigger
            value="saved"
            className="rounded-lg gap-2 text-xs font-semibold uppercase tracking-wider"
          >
            <Bookmark className="w-3.5 h-3.5" /> Saved
          </TabsTrigger>
        </TabsList>

        <TabsContent value="posts" className="space-y-5 mt-5 outline-none">
          {posts.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 text-center border border-dashed rounded-2xl bg-muted/10 p-6">
              <FileText className="w-8 h-8 text-muted-foreground/40 mb-2" />
              <h4 className="text-sm font-semibold">No publications found</h4>
              <p className="text-xs text-muted-foreground max-w-xs mt-0.5">
                This account hasn&apos;t shared any campus timeline posts yet.
              </p>
            </div>
          ) : (
            posts.map((post) => (
              <PostCard
                key={post.POST_ID}
                post={post}
                onLike={() => {}}
                currentUserId={currentUserId}
              />
            ))
          )}
        </TabsContent>

        <TabsContent value="saved" className="space-y-5 mt-5 outline-none">
          <div className="flex flex-col items-center justify-center py-16 text-center border border-dashed rounded-2xl bg-muted/10 p-6">
            <Bookmark className="w-8 h-8 text-muted-foreground/40 mb-2" />
            <h4 className="text-sm font-semibold">Saved Collections</h4>
            <p className="text-xs text-muted-foreground max-w-xs mt-0.5">
              Bookmark feature logic is currently under development
              optimization.
            </p>
          </div>
        </TabsContent>
      </Tabs>

      {/* Profile Modification Overlay Window */}
      <EditProfileModal
        open={editModalOpen}
        onOpenChange={setEditModalOpen}
        profile={profile}
        onUpdate={handleProfileUpdate}
      />
    </div>
  );
}
