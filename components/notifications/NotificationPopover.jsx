"use client";
import { useState, useEffect, useCallback } from "react";
import { Bell, Heart, MessageCircle, UserPlus, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { ScrollArea } from "@/components/ui/scroll-area";
import { api } from "@/app/lib/api";
import { toast } from "sonner";
import { useRouter } from "next/navigation";

export function NotificationPopover() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(false);

  const fetchNotifications = useCallback(async () => {
    setLoading(true);
    try {
      const data = await api.getNotifications(10, 0, false);
      setNotifications(data.notifications);
      setUnreadCount(data.unreadCount);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (open) {
      fetchNotifications();
    }
  }, [open, fetchNotifications]);

 const getNotificationText = (notif) => {
   switch (notif.type) {
     case "like":
       return `${notif.actor.fullName} liked your post.`;
     case "comment":
       return `${notif.actor.fullName} commented on your post.`;
     case "follow":
       return `${notif.actor.fullName} started following you.`;
     case "mention":
       return `${notif.actor.fullName} mentioned you in a post.`;
     case "warning":
       return `⚠️ ${notif.actor.fullName} issued a warning. ${notif.referenceId ? `Reference: ${notif.referenceId}` : ""}`;
     default:
       return `${notif.actor.fullName} interacted with you.`;
   }
 };

  const handleNotificationClick = async (notif) => {
    if (!notif.isRead) {
      await api.markNotificationsRead([notif.notifId]);
      setUnreadCount((prev) => Math.max(0, prev - 1));
      setNotifications((prev) =>
        prev.map((n) =>
          n.notifId === notif.notifId ? { ...n, isRead: true } : n,
        ),
      );
    }
    // Navigate based on type
    if (notif.referenceId) {
      router.push(`/feed?postId=${notif.referenceId}`);
    } else if (notif.type === "follow") {
      router.push(`/profile/${notif.actor.userId}`);
    }
    setOpen(false);
  };

  const markAllAsRead = async () => {
    try {
      await api.markNotificationsRead();
      setUnreadCount(0);
      setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
      toast.success("All notifications marked as read");
    } catch (err) {
      toast.error("Failed to mark as read");
    }
  };

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button variant="ghost" size="icon" className="rounded-full relative">
          <Bell size={18} />
          {unreadCount > 0 && (
            <span className="absolute -top-1 -right-1 h-5 w-5 rounded-full bg-destructive text-[10px] font-bold text-white flex items-center justify-center">
              {unreadCount > 9 ? "9+" : unreadCount}
            </span>
          )}
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-80 p-0" align="end">
        <div className="flex items-center justify-between p-3 border-b">
          <h4 className="font-semibold text-sm">Notifications</h4>
          {unreadCount > 0 && (
            <Button
              variant="ghost"
              size="sm"
              onClick={markAllAsRead}
              className="h-7 text-xs"
            >
              <Check className="mr-1 h-3 w-3" /> Mark all read
            </Button>
          )}
        </div>
        <ScrollArea className="h-96">
          {loading ? (
            <div className="p-4 text-center text-sm text-muted-foreground">
              Loading...
            </div>
          ) : notifications.length === 0 ? (
            <div className="p-8 text-center text-sm text-muted-foreground">
              No notifications yet.
            </div>
          ) : (
            <div className="divide-y">
              {notifications.map((notif) => (
                <div
                  key={notif.notifId}
                  className={`flex items-start gap-3 p-3 cursor-pointer hover:bg-muted/50 transition-colors ${!notif.isRead ? "bg-muted/30" : ""}`}
                  onClick={() => handleNotificationClick(notif)}
                >
                  <Avatar className="w-10 h-10">
                    <AvatarImage src={notif.actor.profilePicUrl} />
                    <AvatarFallback>
                      {notif.actor.fullName?.[0] || "U"}
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm">{getNotificationText(notif)}</p>
                    <p className="text-xs text-muted-foreground mt-1">
                      {new Date(notif.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                  {!notif.isRead && (
                    <div className="w-2 h-2 rounded-full bg-primary mt-2" />
                  )}
                </div>
              ))}
            </div>
          )}
        </ScrollArea>
      </PopoverContent>
    </Popover>
  );
}
