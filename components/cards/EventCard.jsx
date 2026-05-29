"use client";
import { useState } from "react";
import { Calendar, MapPin, Users, Clock } from "lucide-react";
import { CommentSection } from "@/components/comments/CommentSection";
import {
  PostHeader,
  PostContent,
  PostImage,
  PostVideo,
  PostPdf,
  PostActions,
} from "@/components/posts";
import { Button } from "@/components/ui/button";
import { ReportModal } from "../ui/ReportModal";

export function EventCard({ data, onLike,onSave }) {
  const [liked, setLiked] = useState(data.user_liked);
  const [likes, setLikes] = useState(data.likes);
  const [showComments, setShowComments] = useState(false);
  const [localCommentCount, setLocalCommentCount] = useState(data.comments);
  const [rsvpStatus, setRsvpStatus] = useState(null);
  const [attendees, setAttendees] = useState(data.attendees || 0);
  const [reportModalOpen, setReportModalOpen] = useState(false);
  const handleReport = () => {
    setReportModalOpen(true);
  };


  const [saved, setSaved] = useState(data.isSaved || false);

  const handleSave = () => {
    onSave?.(data.id, saved);
    setSaved(!saved);
  };

  const handleLike = () => {
    onLike(data.id, liked);
    setLiked(!liked);
    setLikes((prev) => (liked ? prev - 1 : prev + 1));
  };

  const handleCommentAdded = () => {
    setLocalCommentCount((prev) => prev + 1);
  };

  const handleRsvp = (status) => {
    setRsvpStatus(status);
    if (status === "going") setAttendees((prev) => prev + 1);
    else if (status === "interested") setAttendees((prev) => prev + 1);
  };

  const formatEventDateTime = (dateStr) => {
    if (!dateStr) return { date: "TBD", time: "" };
    const date = new Date(dateStr);
    if (isNaN(date.getTime())) return { date: "Invalid", time: "" };
    return {
      date: date.toLocaleDateString(),
      time: date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    };
  };

  const { date: eventDate, time: eventTime } = formatEventDateTime(
    data.eventDate,
  );

  const imageMedia = data.media?.find((m) => m.type === "image");
  const videoMedia = data.media?.find((m) => m.type === "video");
  const pdfMedia = data.media?.find((m) => m.type === "pdf");

  return (
    <div className="rounded-3xl border bg-background/60 backdrop-blur-xl shadow-sm overflow-hidden transition-all hover:shadow-md">
      <PostHeader
        author={data.author}
        avatar={data.avatar}
        timestamp={data.timestamp}
        department={data.department}
        semester={data.semester}
        role={data.role}
        onReport={handleReport}
        postId={data.id}
      />

      <div className="px-5 pb-2 space-y-3">
        <h3 className="text-lg font-semibold">{data.title}</h3>
        <div className="flex flex-wrap gap-4 text-sm text-muted-foreground">
          <div className="flex items-center gap-1.5">
            <Calendar size={14} />
            <span>{eventDate}</span>
          </div>
          {eventTime && (
            <div className="flex items-center gap-1.5">
              <Clock size={14} />
              <span>{eventTime}</span>
            </div>
          )}
          <div className="flex items-center gap-1.5">
            <MapPin size={14} />
            <span>{data.location || "Online"}</span>
          </div>
          <div className="flex items-center gap-1.5">
            <Users size={14} />
            <span>{attendees} attending</span>
          </div>
        </div>
      </div>

      <PostContent>{data.content}</PostContent>

      {imageMedia && <PostImage src={imageMedia.url} alt="Event image" />}
      {videoMedia && <PostVideo src={videoMedia.url} />}
      {pdfMedia && <PostPdf url={pdfMedia.url} name={pdfMedia.name} />}

      <div className="px-5 pb-3 flex flex-wrap gap-2">
        <Button
          variant={rsvpStatus === "going" ? "default" : "outline"}
          size="sm"
          onClick={() => handleRsvp("going")}
          className="rounded-full"
        >
          Going
        </Button>
        <Button
          variant={rsvpStatus === "interested" ? "secondary" : "outline"}
          size="sm"
          onClick={() => handleRsvp("interested")}
          className="rounded-full"
        >
          Interested
        </Button>
      </div>

      <PostActions
        likes={likes}
        liked={liked}
        onLike={handleLike}
        commentCount={localCommentCount}
        onCommentClick={() => setShowComments(!showComments)}
        onBookmark={handleSave}
        isBookmarked={saved}
      />

      {showComments && (
        <div className="border-t px-5 py-4">
          <CommentSection
            postId={data.id}
            commentCount={localCommentCount}
            onCommentAdded={handleCommentAdded}
            onClose={() => setShowComments(false)}
          />
        </div>
      )}
      <ReportModal
                    open={reportModalOpen}
                    onOpenChange={setReportModalOpen}
                    targetType="post"
                    targetId={data.id}
                  />
    </div>
  );
}
