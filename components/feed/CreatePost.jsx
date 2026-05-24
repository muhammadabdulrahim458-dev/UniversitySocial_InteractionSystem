"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  FaPlus,
  FaImage,
  FaFileAlt,
  FaCalendarAlt,
  FaBookOpen,
  FaQuestionCircle,
  FaChartBar,
  FaBullhorn,
  FaTimes,
  FaUpload,
  FaTag,
  FaHeart,
  FaComment,
  FaSave,
  FaShareAlt,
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
  DialogTrigger,
  DialogDescription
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
  { value: "General", icon: FaImage, label: "General", color: "slate" },
  {
    value: "Study Material",
    icon: FaBookOpen,
    label: "Study Material",
    color: "blue",
  },
  {
    value: "Announcement",
    icon: FaBullhorn,
    label: "Announcement",
    color: "red",
  },
  { value: "Event", icon: FaCalendarAlt, label: "Event", color: "purple" },
  {
    value: "Question",
    icon: FaQuestionCircle,
    label: "Question",
    color: "amber",
  },
  { value: "Poll", icon: FaChartBar, label: "Poll", color: "green" },
];

const colorStyles = {
  slate: "border-slate-500/30 bg-slate-500/10 text-slate-400",
  blue: "border-blue-500/30 bg-blue-500/10 text-blue-400",
  red: "border-red-500/30 bg-red-500/10 text-red-400",
  purple: "border-purple-500/30 bg-purple-500/10 text-purple-400",
  amber: "border-amber-500/30 bg-amber-500/10 text-amber-400",
  green: "border-green-500/30 bg-green-500/10 text-green-400",
};

export function CreatePost({ onPostCreated }) {
  const [open, setOpen] = useState(false);
  const [postType, setPostType] = useState("General");
  const [formData, setFormData] = useState({
    content: "",
    title: "",
    semester: "",
    tags: [],
    deadline: "",
    urgent: false,
    date: "",
    location: "",
    question: "",
    options: ["", ""],
    mediaUrl: null,
  });
  const [loading, setLoading] = useState(false);
  const [tagInput, setTagInput] = useState("");

  const handleChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const addTag = () => {
    if (tagInput.trim() && !formData.tags.includes(tagInput.trim())) {
      setFormData((prev) => ({
        ...prev,
        tags: [...prev.tags, tagInput.trim()],
      }));
      setTagInput("");
    }
  };
  const removeTag = (tag) => {
    setFormData((prev) => ({
      ...prev,
      tags: prev.tags.filter((t) => t !== tag),
    }));
  };

  const addPollOption = () => {
    setFormData((prev) => ({ ...prev, options: [...prev.options, ""] }));
  };
  const removePollOption = (idx) => {
    setFormData((prev) => ({
      ...prev,
      options: prev.options.filter((_, i) => i !== idx),
    }));
  };
  const updatePollOption = (idx, value) => {
    setFormData((prev) => ({
      ...prev,
      options: prev.options.map((opt, i) => (i === idx ? value : opt)),
    }));
  };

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
        mediaUrl: formData.mediaUrl,
      };
      if (postType === "Study Material") {
        payload = {
          ...payload,
          title: formData.title,
          semester: formData.semester,
          tags: formData.tags,
        };
      }
      if (postType === "Announcement") {
        payload = {
          ...payload,
          title: formData.title,
          deadline: formData.deadline,
          urgent: formData.urgent,
        };
      }
      if (postType === "Event") {
        payload = {
          ...payload,
          title: formData.title,
          date: formData.date,
          location: formData.location,
        };
      }
      if (postType === "Question") {
        payload = { ...payload, title: formData.title, tags: formData.tags };
      }
      if (postType === "Poll") {
        payload = {
          ...payload,
          question: formData.question,
          options: formData.options.filter((o) => o.trim()),
        };
      }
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
      date: "",
      location: "",
      question: "",
      options: ["", ""],
      mediaUrl: null,
    });
    setTagInput("");
  };

  const currentType = postTypes.find((t) => t.value === postType);
  const supportsMedia =
    postType === "General" ||
    postType === "Study Material" ||
    postType === "Event";

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <motion.div
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          className="cursor-pointer"
        >
          <div className="flex items-center gap-4 bg-white/5 backdrop-blur-xl rounded-2xl p-4 border border-white/10">
            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-purple-500 to-indigo-600 flex items-center justify-center">
              <FaPlus className="text-white" size={20} />
            </div>
            <span className="text-white/60">
              Share something with your campus...
            </span>
          </div>
        </motion.div>
      </DialogTrigger>
      <DialogContent className="bg-black/90 backdrop-blur-xl border-white/10 text-white sm:max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Create a new post</DialogTitle>

          <DialogDescription>
            Share updates, study material, events, and discussions.
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-6">
          {/* Type Selection */}
          <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
            {postTypes.map((type) => (
              <button
                key={type.value}
                onClick={() => setPostType(type.value)}
                className={`flex items-center gap-2 px-3 py-2 rounded-xl border transition-all ${
                  postType === type.value
                    ? `bg-${type.color}-500/20 border-${type.color}-500/50 text-${type.color}-400`
                    : "bg-white/5 border-white/10 text-white/60 hover:bg-white/10"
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
              {/* Title */}
              {["Study Material", "Announcement", "Event", "Question"].includes(
                postType,
              ) && (
                <div className="space-y-2">
                  <Label>Title</Label>
                  <Input
                    placeholder="Enter a descriptive title"
                    value={formData.title}
                    onChange={(e) => handleChange("title", e.target.value)}
                    className="bg-white/5 border-white/10"
                  />
                </div>
              )}

              {/* Poll question */}
              {postType === "Poll" && (
                <div className="space-y-2">
                  <Label>Question</Label>
                  <Input
                    placeholder="What do you want to ask?"
                    value={formData.question}
                    onChange={(e) => handleChange("question", e.target.value)}
                    className="bg-white/5 border-white/10"
                  />
                </div>
              )}

              {/* Content */}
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
                  className="bg-white/5 border-white/10"
                />
              </div>

              {/* Study Material fields */}
              {postType === "Study Material" && (
                <>
                  <div className="space-y-2">
                    <Label>Semester</Label>
                    <Select
                      value={formData.semester}
                      onValueChange={(v) => handleChange("semester", v)}
                    >
                      <SelectTrigger className="bg-white/5 border-white/10">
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
                        className="bg-white/5 border-white/10 flex-1"
                      />
                      <Button type="button" variant="outline" onClick={addTag}>
                        Add
                      </Button>
                    </div>
                    <div className="flex flex-wrap gap-2 mt-2">
                      {formData.tags.map((tag) => (
                        <Badge key={tag} variant="secondary" className="gap-1">
                          <FaTag size={10} /> {tag}
                          <IoMdClose
                            className="cursor-pointer"
                            onClick={() => removeTag(tag)}
                          />
                        </Badge>
                      ))}
                    </div>
                  </div>
                </>
              )}

              {/* Event fields */}
              {postType === "Event" && (
                <>
                  <div className="space-y-2">
                    <Label>Date</Label>
                    <Input
                      type="date"
                      value={formData.date}
                      onChange={(e) => handleChange("date", e.target.value)}
                      className="bg-white/5 border-white/10"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Location</Label>
                    <Input
                      placeholder="Venue, online link..."
                      value={formData.location}
                      onChange={(e) => handleChange("location", e.target.value)}
                      className="bg-white/5 border-white/10"
                    />
                  </div>
                </>
              )}

              {/* Announcement fields */}
              {postType === "Announcement" && (
                <>
                  <div className="space-y-2">
                    <Label>Deadline (optional)</Label>
                    <Input
                      type="date"
                      value={formData.deadline}
                      onChange={(e) => handleChange("deadline", e.target.value)}
                      className="bg-white/5 border-white/10"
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

              {/* Poll options */}
              {postType === "Poll" && (
                <div className="space-y-2">
                  <Label>Options</Label>
                  {formData.options.map((opt, idx) => (
                    <div key={idx} className="flex gap-2 mb-2">
                      <Input
                        placeholder={`Option ${idx + 1}`}
                        value={opt}
                        onChange={(e) => updatePollOption(idx, e.target.value)}
                        className="bg-white/5 border-white/10 flex-1"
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

              {/* Media upload */}
              {supportsMedia && (
                <div className="space-y-2">
                  <Label>Media (optional)</Label>
                  <MediaUploader
                    value={formData.mediaUrl}
                    onUpload={(url) => handleChange("mediaUrl", url)}
                    onRemove={() => handleChange("mediaUrl", null)}
                    disabled={loading}
                  />
                </div>
              )}
            </motion.div>
          </AnimatePresence>

          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleSubmit} disabled={loading}>
              {loading ? "Posting..." : "Post"}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
