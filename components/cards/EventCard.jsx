"use client";
import { useState } from "react";
import { Calendar, MapPin, Users } from "lucide-react";
import { CommentSection } from "@/components/comments/CommentSection";
import {
  PostHeader,
  PostContent,
  PostImage,
  PostVideo,
  PostPdf,
  PostActions,
} from "@/components/posts";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

export function EventCard({ data, onLike }) {
  const [liked, setLiked] = useState(data.user_liked);
  const [likes, setLikes] = useState(data.likes);
  const [showComments, setShowComments] = useState(false);
  const [localCommentCount, setLocalCommentCount] = useState(data.comments);
  const [rsvpStatus, setRsvpStatus] = useState(null); // 'going', 'interested', null
  const [attendees, setAttendees] = useState(data.attendees || 0);

  const handleLike = () => {
    onLike(data.id, liked);
    setLiked(!liked);
    setLikes((prev) => (liked ? prev - 1 : prev + 1));
  };

  const handleCommentAdded = () => {
    setLocalCommentCount((prev) => prev + 1);
  };

  const handleRsvp = (status) => {
    // TODO: call API to update RSVP
    setRsvpStatus(status);
    if (status === "going") setAttendees((prev) => prev + 1);
    else if (status === "interested") setAttendees((prev) => prev + 1);
    // (simplified – in real scenario you'd call an endpoint)
  };

  const imageMedia = data.media?.find((m) => m.type === "image");
  const videoMedia = data.media?.find((m) => m.type === "video");
  const pdfMedia = data.media?.find((m) => m.type === "pdf");

  return (
    <div className="rounded-3xl border bg-background/60 backdrop-blur-xl shadow-sm overflow-hidden transition-all hover:shadow-md">
      <PostHeader
        author={data.author}
        avatar={data.avatar}
        timestamp={data.timestamp}
      />

      {/* Event details */}
      <div className="px-5 pb-2 space-y-3">
        <h3 className="text-lg font-semibold">{data.title}</h3>
        <div className="flex flex-wrap gap-4 text-sm text-muted-foreground">
          <div className="flex items-center gap-1.5">
            <Calendar size={14} />
            <span>
              {data.eventDate
                ? new Date(data.eventDate).toLocaleDateString()
                : "TBD"}
            </span>
          </div>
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

      {/* Media */}
      {imageMedia && <PostImage src={imageMedia.url} alt="Event image" />}
      {videoMedia && <PostVideo src={videoMedia.url} />}
      {pdfMedia && <PostPdf url={pdfMedia.url} name={pdfMedia.name} />}

      {/* RSVP Buttons */}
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
        onBookmark={() => {}}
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
    </div>
  );
}
