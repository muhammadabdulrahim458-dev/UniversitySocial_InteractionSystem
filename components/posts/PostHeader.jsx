"use client";
// Add useRouter import at the top
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  MoreHorizontal,
  GraduationCap,
  Briefcase,
  ShieldCheck,
  Award,
  Building2,
  Star,
  Calendar,
  Flag,
  Link,
  Trash2,
  UserPlus,
  UserMinus,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";
import { toast } from "sonner";
import { useRouter } from "next/navigation";


export function PostHeader({
  author = "Anonymous",
  avatar,
  timestamp,
  department,
  semester,
  role,
  postId,
  currentUserId,
  authorId,
  isFollowing,
  onReport,
  onDelete,
  onFollow,
}) {

  const router = useRouter(); 
  const formatDate = (dateStr) => {
    if (!dateStr) return "Just now";
    const date = new Date(dateStr);
    if (isNaN(date.getTime())) return "Just now";
    const day = date.getDate();
    const month = date.toLocaleDateString(undefined, { month: "short" });
    const time = date.toLocaleTimeString(undefined, {
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    });
    return `${day} ${month}, ${time}`;
  };

  const getInitials = (name) => {
    return name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2);
  };

  const getRoleDetails = () => {
    switch (role?.toLowerCase()) {
      case "faculty":
        return {
          label: "Faculty",
          icon: <Award className="w-3.5 h-3.5 text-primary" />,
          className: "bg-primary/10 text-primary border-primary/20",
        };
      case "teacher":
        return {
          label: "Teacher",
          icon: <Star className="w-3.5 h-3.5 text-amber-500" />,
          className:
            "bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20",
        };
      case "dept_head":
        return {
          label: "Dept Head",
          icon: <Building2 className="w-3.5 h-3.5 text-foreground" />,
          className: "bg-foreground/10 text-foreground border-foreground/20",
        };
      case "staff":
        return {
          label: "Staff",
          icon: <Briefcase className="w-3.5 h-3.5 text-muted-foreground" />,
          className: "bg-muted text-muted-foreground border-border",
        };
      case "alumni":
        return {
          label: "Alumni",
          icon: <GraduationCap className="w-3.5 h-3.5 text-primary" />,
          className: "bg-primary/5 text-primary/90 border-primary/10",
        };
      case "admin":
        return {
          label: "Admin",
          icon: <ShieldCheck className="w-3.5 h-3.5 text-destructive" />,
          className: "bg-destructive/10 text-destructive border-destructive/20",
        };
      default:
        return null;
    }
  };

  const copyLink = () => {
    if (postId) {
      const url = `${window.location.origin}/feed?postId=${postId}`;
      navigator.clipboard.writeText(url);
      toast.success("Link copied to clipboard");
    }
  };

  const handleFollowToggle = () => {
    onFollow(authorId, isFollowing);
  };

  const roleDetails = getRoleDetails();
  const isOwnPost = currentUserId === authorId;

  return (
    <div className="p-5 mb-4 border-b border-border/40 bg-card">
      <div className="flex items-start justify-between gap-4">
        <div
          onClick={() => router.push(`/profile/${authorId}`)}
          className="flex items-center gap-4 min-w-0 cursor-pointer"
        >
          <Avatar className="w-12 h-12 ring-2 ring-border/40 shrink-0 shadow-sm">
            <AvatarImage src={avatar} alt={author} />
            <AvatarFallback className="bg-primary/10 text-primary text-sm font-semibold">
              {getInitials(author)}
            </AvatarFallback>
          </Avatar>

          <div className="min-w-0 space-y-1.5">
            <div className="flex flex-wrap items-center gap-2.5">
              <h3 className="font-semibold text-base sm:text-lg text-foreground tracking-tight truncate max-w-[200px] sm:max-w-[320px]">
                {author}
              </h3>
              {roleDetails && (
                <span
                  className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold border uppercase tracking-wider shadow-sm transition-colors ${roleDetails.className}`}
                >
                  {roleDetails.icon}
                  {roleDetails.label}
                </span>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs text-muted-foreground">
              <div className="flex items-center gap-1 font-medium text-foreground/90 bg-muted px-2 py-0.5 rounded-md">
                <Calendar className="w-3 h-3 text-muted-foreground" />
                <time>{formatDate(timestamp)}</time>
              </div>
              {department && (
                <span
                  className="font-medium text-muted-foreground/90 tracking-wide truncate max-w-[150px] sm:max-w-[240px]"
                  title={department}
                >
                  {department}
                </span>
              )}
              {semester && (
                <span className="inline-flex items-center px-2 py-0.5 bg-secondary text-secondary-foreground text-[11px] font-medium rounded">
                  {semester} Semester
                </span>
              )}
            </div>
          </div>
        </div>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant="ghost"
              size="icon"
              className="w-9 h-9 rounded-full text-muted-foreground hover:text-foreground shrink-0 transition-colors"
              aria-label="More options"
            >
              <MoreHorizontal className="w-5 h-5" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-48">
            {/* Follow/Unfollow – only if not own post */}
            {!isOwnPost && (
              <DropdownMenuItem onClick={handleFollowToggle}>
                {isFollowing ? (
                  <>
                    <UserMinus className="mr-2 h-4 w-4" />
                    Unfollow {author}
                  </>
                ) : (
                  <>
                    <UserPlus className="mr-2 h-4 w-4" />
                    Follow {author}
                  </>
                )}
              </DropdownMenuItem>
            )}
            <DropdownMenuItem onClick={onReport}>
              <Flag className="mr-2 h-4 w-4" />
              Report post
            </DropdownMenuItem>
            <DropdownMenuItem onClick={copyLink}>
              <Link className="mr-2 h-4 w-4" />
              Copy link
            </DropdownMenuItem>
            {isOwnPost && (
              <>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  onClick={onDelete}
                  className="text-destructive focus:text-destructive"
                >
                  <Trash2 className="mr-2 h-4 w-4" />
                  Delete post
                </DropdownMenuItem>
              </>
            )}
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </div>
  );
}
