"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  FaPlus,
  FaImage,
  FaCalendarAlt,
  FaBookOpen,
  FaQuestionCircle,
  FaChartBar,
  FaBullhorn,
  FaTimes,
  FaTag,
} from "react-icons/fa";
import { IoMdClose } from "react-icons/io";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { api } from "@/app/lib/api";
import { MediaUploader } from "@/components/ui/media-uploader";

const postTypes = [
  { value: "General", icon: FaImage, label: "General" },
  { value: "Study Material", icon: FaBookOpen, label: "Study Material" },
  { value: "Announcement", icon: FaBullhorn, label: "Announcement" },
  { value: "Event", icon: FaCalendarAlt, label: "Event" },
  { value: "Question", icon: FaQuestionCircle, label: "Question" },
  { value: "Poll", icon: FaChartBar, label: "Poll" },
];

export function CreatePost({
  onPostCreated,
  open: externalOpen,
  onOpenChange: externalOnOpenChange,
}) {
  const [internalOpen, setInternalOpen] = useState(false);
  const open = externalOpen !== undefined ? externalOpen : internalOpen;
  const setOpen = (value) => {
    if (externalOnOpenChange) externalOnOpenChange(value);
    else setInternalOpen(value);
  };

  const [postType, setPostType] = useState("General");
  const [formData, setFormData] = useState({
    content: "",
    title: "",
    semester: "",
    tags: [],
    deadline: "",
    urgent: false,
    datetime: "",
    location: "",
    question: "",
    options: ["", ""],
  });
  const [loading, setLoading] = useState(false);
  const [tagInput, setTagInput] = useState("");
  const [media, setMedia] = useState(null);

  const handleMediaUpload = (mediaObj) => setMedia(mediaObj);
  const handleMediaRemove = () => setMedia(null);
  const handleChange = (field, value) =>
    setFormData((prev) => ({ ...prev, [field]: value }));
  const addTag = () => {
    if (tagInput.trim() && !formData.tags.includes(tagInput.trim())) {
      setFormData((prev) => ({
        ...prev,
        tags: [...prev.tags, tagInput.trim()],
      }));
      setTagInput("");
    }
  };
  const removeTag = (tag) =>
    setFormData((prev) => ({
      ...prev,
      tags: prev.tags.filter((t) => t !== tag),
    }));
  const addPollOption = () =>
    setFormData((prev) => ({ ...prev, options: [...prev.options, ""] }));
  const removePollOption = (idx) =>
    setFormData((prev) => ({
      ...prev,
      options: prev.options.filter((_, i) => i !== idx),
    }));
  const updatePollOption = (idx, value) =>
    setFormData((prev) => ({
      ...prev,
      options: prev.options.map((opt, i) => (i === idx ? value : opt)),
    }));

  const handleSubmit = async () => {
    if (postType === "General" && !formData.content.trim()) {
      toast.error("Post content cannot be empty");
      return;
    }
    if (postType === "Study Material" && !formData.title.trim()) {
      toast.error("Title is required for study material");
      return;
    }
    setLoading(true);
    try {
      let payload = {
        postType,
        content: formData.content,
        mediaUrl: media?.url || null,
        mediaType: media?.type || null,
      };
      if (postType === "Study Material")
        payload = {
          ...payload,
          title: formData.title,
          semester: formData.semester,
          tags: formData.tags,
        };
      if (postType === "Announcement")
        payload = {
          ...payload,
          title: formData.title,
          deadline: formData.deadline,
          urgent: formData.urgent,
        };
      if (postType === "Event")
        payload = {
          ...payload,
          title: formData.title,
          eventDate: formData.datetime ? new Date(formData.datetime) : null,
          location: formData.location,
        };
      if (postType === "Question")
        payload = { ...payload, title: formData.title, tags: formData.tags };
      if (postType === "Poll")
        payload = {
          ...payload,
          pollQuestion: formData.question,
          options: formData.options.filter((o) => o.trim()),
        };
      await api.createPost(payload);
      toast.success("Post created!");
      setOpen(false);
      resetForm();
      if (onPostCreated) onPostCreated();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setPostType("General");
    setFormData({
      content: "",
      title: "",
      semester: "",
      tags: [],
      deadline: "",
      urgent: false,
      datetime: "",
      location: "",
      question: "",
      options: ["", ""],
    });
    setTagInput("");
    setMedia(null);
  };

  const supportsMedia = ["General", "Study Material", "Event"].includes(
    postType,
  );
  const renderTrigger = externalOpen === undefined;

  return (
    <Dialog open={open} onOpenChange={setOpen} modal>
      {renderTrigger && (
        <DialogTrigger asChild>
          <motion.div
            whileHover={{ y: -2 }}
            whileTap={{ scale: 0.99 }}
            className="cursor-pointer"
          >
            <div className="group relative overflow-hidden rounded-2xl border bg-card p-4 transition-all duration-300 hover:shadow-md hover:border-primary/20">
              <div className="flex items-center gap-4">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-primary/10 transition-all duration-300 group-hover:bg-primary/15 group-hover:scale-105">
                  <FaPlus
                    className="text-primary transition-transform duration-300 group-hover:rotate-90"
                    size={18}
                  />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-sm">Create Post</p>
                  <p className="text-xs text-muted-foreground truncate">
                    Share updates, study material, events and discussions
                  </p>
                </div>
                <div className="hidden sm:flex items-center gap-2">
                  <div className="rounded-full border px-2.5 py-1 text-[10px] text-muted-foreground">
                    Post
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </DialogTrigger>
      )}

      {/* KEY FIX: overflow-hidden on DialogContent, overflow-y-auto on inner div */}
      <DialogContent
        className="flex flex-col p-0 sm:max-w-2xl bg-background/90 backdrop-blur-xl border-border text-foreground overflow-hidden"
        style={{ maxHeight: "90vh", height: "90vh" }}
      >
        {/* Scrollable inner container */}
        <div className="flex flex-col flex-1 overflow-hidden">
          {/* Sticky header */}
          <div className="px-6 pt-6 pb-2 shrink-0">
            <DialogHeader>
              <DialogTitle>Create a new post</DialogTitle>
              <DialogDescription>
                Share updates, study material, events, and discussions.
              </DialogDescription>
            </DialogHeader>
          </div>

          {/* Scrollable body */}
          <div className="overflow-y-auto flex-1 px-6 pb-2  dialog-scroll-area">
            <div className="space-y-6 mt-4">
              {/* Type Selection */}
              <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                {postTypes.map((type) => (
                  <button
                    key={type.value}
                    onClick={() => setPostType(type.value)}
                    className={`flex items-center gap-2 px-3 py-2 rounded-xl border transition-all ${
                      postType === type.value
                        ? "bg-primary/10 border-primary/30 text-primary"
                        : "bg-background/20 border-border text-muted-foreground hover:bg-muted/20"
                    }`}
                  >
                    <type.icon size={16} />
                    <span className="text-sm">{type.label}</span>
                  </button>
                ))}
              </div>

              <AnimatePresence mode="wait">
                <motion.div
                  key={postType}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.2 }}
                  className="space-y-4"
                >
                  {[
                    "Study Material",
                    "Announcement",
                    "Event",
                    "Question",
                  ].includes(postType) && (
                    <div className="space-y-2">
                      <Label>Title</Label>
                      <Input
                        placeholder="Enter a descriptive title"
                        value={formData.title}
                        onChange={(e) => handleChange("title", e.target.value)}
                        className="bg-background/20 border-border"
                      />
                    </div>
                  )}
                  {postType === "Poll" && (
                    <div className="space-y-2">
                      <Label>Question</Label>
                      <Input
                        placeholder="What do you want to ask?"
                        value={formData.question}
                        onChange={(e) =>
                          handleChange("question", e.target.value)
                        }
                        className="bg-background/20 border-border"
                      />
                    </div>
                  )}
                  <div className="space-y-2">
                    <Label>Content</Label>
                    <Textarea
                      placeholder={
                        postType === "General"
                          ? "What's on your mind?"
                          : postType === "Study Material"
                            ? "Describe your study material..."
                            : "Write your post..."
                      }
                      rows={4}
                      value={formData.content}
                      onChange={(e) => handleChange("content", e.target.value)}
                      className="bg-background/20 border-border"
                    />
                  </div>
                  {postType === "Study Material" && (
                    <>
                      <div className="space-y-2">
                        <Label>Semester</Label>
                        <Select
                          value={formData.semester}
                          onValueChange={(v) => handleChange("semester", v)}
                        >
                          <SelectTrigger className="bg-background/20 border-border">
                            <SelectValue placeholder="Select semester" />
                          </SelectTrigger>
                          <SelectContent>
                            {[
                              "1st",
                              "2nd",
                              "3rd",
                              "4th",
                              "5th",
                              "6th",
                              "7th",
                              "8th",
                            ].map((s) => (
                              <SelectItem key={s} value={s}>
                                {s}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="space-y-2">
                        <Label>Tags</Label>
                        <div className="flex gap-2">
                          <Input
                            placeholder="e.g., SQL, Normalization"
                            value={tagInput}
                            onChange={(e) => setTagInput(e.target.value)}
                            onKeyDown={(e) => e.key === "Enter" && addTag()}
                            className="bg-background/20 border-border flex-1"
                          />
                          <Button
                            type="button"
                            variant="outline"
                            onClick={addTag}
                          >
                            Add
                          </Button>
                        </div>
                        <div className="flex flex-wrap gap-2 mt-2">
                          {formData.tags.map((tag) => (
                            <Badge
                              key={tag}
                              variant="secondary"
                              className="gap-1 pr-1"
                            >
                              <FaTag size={10} />
                              {tag}
                              <button
                                type="button"
                                onClick={() => removeTag(tag)}
                                className="ml-1 rounded-full hover:bg-muted p-0.5"
                              >
                                <IoMdClose size={12} />
                              </button>
                            </Badge>
                          ))}
                        </div>
                      </div>
                    </>
                  )}
                  {postType === "Event" && (
                    <>
                      <div className="space-y-2">
                        <Label>Date & Time</Label>
                        <Input
                          type="datetime-local"
                          value={formData.datetime}
                          onChange={(e) =>
                            handleChange("datetime", e.target.value)
                          }
                          className="bg-background/20 border-border"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label>Location</Label>
                        <Input
                          placeholder="Venue, online link..."
                          value={formData.location}
                          onChange={(e) =>
                            handleChange("location", e.target.value)
                          }
                          className="bg-background/20 border-border"
                        />
                      </div>
                    </>
                  )}
                  {postType === "Announcement" && (
                    <>
                      <div className="space-y-2">
                        <Label>Deadline (optional)</Label>
                        <Input
                          type="date"
                          value={formData.deadline}
                          onChange={(e) =>
                            handleChange("deadline", e.target.value)
                          }
                          className="bg-background/20 border-border"
                        />
                      </div>
                      <div className="flex items-center gap-2">
                        <Switch
                          checked={formData.urgent}
                          onCheckedChange={(v) => handleChange("urgent", v)}
                        />
                        <Label>Mark as urgent</Label>
                      </div>
                    </>
                  )}
                  {postType === "Poll" && (
                    <div className="space-y-2">
                      <Label>Options</Label>
                      {formData.options.map((opt, idx) => (
                        <div key={idx} className="flex gap-2 mb-2">
                          <Input
                            placeholder={`Option ${idx + 1}`}
                            value={opt}
                            onChange={(e) =>
                              updatePollOption(idx, e.target.value)
                            }
                            className="bg-background/20 border-border flex-1"
                          />
                          {formData.options.length > 2 && (
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => removePollOption(idx)}
                            >
                              <FaTimes size={14} />
                            </Button>
                          )}
                        </div>
                      ))}
                      <Button
                        variant="outline"
                        type="button"
                        onClick={addPollOption}
                        className="w-full"
                      >
                        + Add option
                      </Button>
                    </div>
                  )}
                  {supportsMedia && (
                    <div className="space-y-2">
                      <Label>Media (optional)</Label>
                      <MediaUploader
                        value={media?.url}
                        onUpload={handleMediaUpload}
                        onRemove={handleMediaRemove}
                        disabled={loading}
                      />
                    </div>
                  )}
                </motion.div>
              </AnimatePresence>
            </div>
          </div>

          {/* Sticky footer with action buttons */}
          <div className="px-6 py-4 shrink-0 border-t border-border bg-background/80 backdrop-blur-sm">
            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setOpen(false)}>
                Cancel
              </Button>
              <Button onClick={handleSubmit} disabled={loading}>
                {loading ? "Posting..." : "Post"}
              </Button>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
