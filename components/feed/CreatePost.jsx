"use client";

import { api } from "@/app/lib/api";
import { MediaUploader } from "@/components/ui/media-uploader";
import { useState } from "react";
import { motion } from "framer-motion";
import {
  Plus,
  FileText,
  Calendar,
  BookOpen,
  HelpCircle,
  BarChart,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { toast } from "sonner";

const postTypes = [
  { value: "General", icon: FileText, label: "General", supportsMedia: true },
  {
    value: "Study Material",
    icon: BookOpen,
    label: "Study Material",
    supportsMedia: true,
  },
  {
    value: "Announcement",
    icon: Calendar,
    label: "Announcement",
    supportsMedia: false,
  },
  { value: "Event", icon: Calendar, label: "Event", supportsMedia: false },
  {
    value: "Question",
    icon: HelpCircle,
    label: "Question",
    supportsMedia: false,
  },
  { value: "Poll", icon: BarChart, label: "Poll", supportsMedia: false },
];

export function CreatePost({ onPostCreated }) {
  const [open, setOpen] = useState(false);
  const [postType, setPostType] = useState("General");
  const [content, setContent] = useState("");
  const [loading, setLoading] = useState(false);
  const [mediaUrl, setMediaUrl] = useState(null);
  const [isUploading, setIsUploading] = useState(false); // NEW: track widget open state

  const handleMediaUpload = (url) => {
    setMediaUrl(url);
    toast.success("Media uploaded successfully");
  };

  const handleMediaRemove = () => {
    setMediaUrl(null);
  };

  const handleSubmit = async () => {
    if (!content.trim()) {
      toast.error("Post content cannot be empty");
      return;
    }

    setLoading(true);
    try {
      // Replace mock with real API call when ready
      console.log("Post data:", {
        content,
        postType,
        mediaUrl:
          postType === "General" || postType === "Study Material"
            ? mediaUrl
            : null,
      });
      await new Promise((resolve) => setTimeout(resolve, 1000));
      toast.success("Post created (mock)");
      setOpen(false);
      setContent("");
      setMediaUrl(null);
      if (onPostCreated) onPostCreated();
    } catch (err) {
      toast.error(err.message || "Failed to create post");
    } finally {
      setLoading(false);
    }
  };

  const currentTypeSupportsMedia = postTypes.find(
    (t) => t.value === postType,
  )?.supportsMedia;

  return (
    <Dialog
      open={open}
      onOpenChange={(newOpen) => {
        // Prevent closing the dialog while the upload widget is active
        if (!isUploading) {
          setOpen(newOpen);
        }
      }}
    >
      <DialogTrigger asChild>
        <motion.div
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          className="cursor-pointer"
        >
          <div className="flex items-center gap-4 bg-white/5 backdrop-blur-xl rounded-2xl p-4 border border-white/10">
            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-purple-500 to-indigo-600 flex items-center justify-center">
              <Plus size={20} className="text-white" />
            </div>
            <span className="text-white/60">
              Share something with your campus...
            </span>
          </div>
        </motion.div>
      </DialogTrigger>
      <DialogContent className="bg-black/90 backdrop-blur-xl border-white/10 text-white sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Create a new post</DialogTitle>
        </DialogHeader>
        <div className="space-y-4">
          <Select value={postType} onValueChange={setPostType}>
            <SelectTrigger className="border-white/10 bg-white/5">
              <SelectValue placeholder="Post type" />
            </SelectTrigger>
            <SelectContent>
              {postTypes.map((type) => (
                <SelectItem key={type.value} value={type.value}>
                  <div className="flex items-center gap-2">
                    <type.icon size={16} /> {type.label}
                  </div>
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Textarea
            placeholder={
              postType === "General"
                ? "What's on your mind?"
                : postType === "Study Material"
                  ? "Describe your study material..."
                  : "Write your post..."
            }
            value={content}
            onChange={(e) => setContent(e.target.value)}
            rows={4}
            className="bg-white/5 border-white/10"
          />

          {currentTypeSupportsMedia && (
            <div className="space-y-2">
              <label className="text-sm text-white/60">Media (optional)</label>
              <MediaUploader
                value={mediaUrl}
                onUpload={handleMediaUpload}
                onRemove={handleMediaRemove}
                disabled={loading}
                onOpenChange={setIsUploading} // NEW: pass callback to track widget open/close
              />
            </div>
          )}

          <Button onClick={handleSubmit} disabled={loading} className="w-full">
            {loading ? "Posting..." : "Post"}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
