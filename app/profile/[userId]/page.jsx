"use client";
import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { api } from "@/app/lib/api";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { EditProfileModal } from "@/components/profile/EditProfileModal";
import { PostCard } from "@/components/feed/PostCard";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "sonner";
import { Users, CalendarDays } from "lucide-react";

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

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) router.push("/login");
    else {
      const storedUserId = localStorage.getItem("userId");
      setCurrentUserId(storedUserId ? parseInt(storedUserId) : null);
    }
  }, []);

  useEffect(() => {
    if (!userId) return;
    fetchProfile();
    fetchUserPosts();
  }, [userId]);

  const fetchProfile = async () => {
    try {
      const data = await api.getUserProfile(userId);
      // API returns uppercase keys, convert to camelCase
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
      setIsFollowing(data.IS_FOLLOWING || false);
      setFollowersCount(data.FOLLOWERS_COUNT || 0);
      setFollowingCount(data.FOLLOWING_COUNT || 0);
    } catch (err) {
      toast.error("Failed to load profile");
    }
  };

  const fetchUserPosts = async () => {
    try {
      const data = await api.getUserPosts(userId);
      setPosts(data.posts || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleFollow = async () => {
    try {
      if (isFollowing) {
        await api.unfollowUser(userId);
        setFollowersCount((prev) => prev - 1);
      } else {
        await api.followUser(userId);
        setFollowersCount((prev) => prev + 1);
      }
      setIsFollowing(!isFollowing);
      toast.success(isFollowing ? "Unfollowed" : "Followed");
    } catch (err) {
      toast.error("Action failed");
    }
  };

  const handleProfileUpdate = (updatedData) => {
    setProfile((prev) => ({ ...prev, ...updatedData }));
    // If you update the current user's own profile, also update localStorage? Not needed.
  };

  if (loading) {
    return (
      <div className="container max-w-4xl mx-auto py-8 space-y-6">
        <Skeleton className="h-32 w-full" />
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }

  if (!profile) return <div className="text-center py-20">User not found</div>;

  const isOwnProfile = currentUserId === profile.userId;

  return (
    <div className="container max-w-4xl mx-auto py-8 px-4">
      <div className="flex flex-col md:flex-row gap-8 items-center md:items-start mb-8">
        <Avatar className="w-32 h-32 border-4 border-primary/20">
          <AvatarImage src={profile.profilePicUrl} alt={profile.fullName} />
          <AvatarFallback className="text-4xl bg-primary/10">
            {profile.fullName?.charAt(0).toUpperCase()}
          </AvatarFallback>
        </Avatar>

        <div className="flex-1 text-center md:text-left">
          <div className="flex flex-col md:flex-row md:items-center gap-4 justify-between">
            <div>
              <h1 className="text-3xl font-bold">{profile.fullName}</h1>
              <p className="text-muted-foreground">
                @{profile.email?.split("@")[0]}
              </p>
              {profile.role && (
                <p className="text-sm text-muted-foreground capitalize">
                  {profile.role}
                </p>
              )}
            </div>
            <div className="flex gap-2">
              {isOwnProfile ? (
                <Button onClick={() => setEditModalOpen(true)}>
                  Edit Profile
                </Button>
              ) : (
                <Button
                  onClick={handleFollow}
                  variant={isFollowing ? "outline" : "default"}
                >
                  {isFollowing ? "Unfollow" : "Follow"}
                </Button>
              )}
            </div>
          </div>

          {profile.bio && (
            <p className="mt-3 text-foreground/80">{profile.bio}</p>
          )}

          <div className="flex gap-6 mt-4 text-sm text-muted-foreground">
            <div className="flex items-center gap-1">
              <Users size={16} />
              <span className="font-semibold text-foreground">
                {followersCount}
              </span>{" "}
              followers
            </div>
            <div className="flex items-center gap-1">
              <Users size={16} />
              <span className="font-semibold text-foreground">
                {followingCount}
              </span>{" "}
              following
            </div>
            <div className="flex items-center gap-1">
              <CalendarDays size={16} />
              Joined {new Date(profile.createdAt).toLocaleDateString()}
            </div>
          </div>
        </div>
      </div>

      <Tabs defaultValue="posts" className="mt-8">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="posts">Posts</TabsTrigger>
          <TabsTrigger value="saved">Saved</TabsTrigger>
        </TabsList>
        <TabsContent value="posts" className="space-y-4 mt-4">
          {posts.length === 0 ? (
            <p className="text-center text-muted-foreground">No posts yet.</p>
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
        <TabsContent value="saved" className="space-y-4 mt-4">
          <p className="text-center text-muted-foreground">Coming soon</p>
        </TabsContent>
      </Tabs>

      <EditProfileModal
        open={editModalOpen}
        onOpenChange={setEditModalOpen}
        profile={profile}
        onUpdate={handleProfileUpdate}
      />
    </div>
  );
}
