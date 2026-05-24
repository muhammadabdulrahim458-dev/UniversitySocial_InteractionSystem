"use client";
import { useState } from "react";
import { api } from "@/app/lib/api";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { MediaUploader } from "@/components/ui/media-uploader";
import { toast } from "sonner";

export function EditProfileModal({ open, onOpenChange, profile, onUpdate }) {
  const [fullName, setFullName] = useState(profile.fullName);
  const [bio, setBio] = useState(profile.bio || "");
  const [profilePicUrl, setProfilePicUrl] = useState(profile.profilePicUrl);
  const [loading, setLoading] = useState(false);

  const handleMediaUpload = (mediaObj) => {
    setProfilePicUrl(mediaObj.url);
  };

  const handleMediaRemove = () => {
    setProfilePicUrl(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await api.updateUserProfile(profile.userId, {
        full_name: fullName,
        bio,
        profile_pic_url: profilePicUrl,
      });
      onUpdate({ fullName, bio, profilePicUrl });
      toast.success("Profile updated");
      onOpenChange(false);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Edit Profile</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label>Profile Picture</Label>
            <MediaUploader
              value={profilePicUrl}
              onUpload={handleMediaUpload}
              onRemove={handleMediaRemove}
              disabled={loading}
            />
          </div>
          <div className="space-y-2">
            <Label>Full Name</Label>
            <Input
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              required
            />
          </div>
          <div className="space-y-2">
            <Label>Bio</Label>
            <Textarea
              rows={3}
              value={bio}
              onChange={(e) => setBio(e.target.value)}
            />
          </div>
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={loading}>
              Save Changes
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
