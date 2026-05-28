"use client";
import { useState, useEffect } from "react";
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { MediaUploader } from "@/components/ui/media-uploader";
import { toast } from "sonner";

export function EditProfileModal({ open, onOpenChange, profile, onUpdate }) {
  const [departments, setDepartments] = useState([]);
  const [fullName, setFullName] = useState(profile.fullName);
  const [bio, setBio] = useState(profile.bio || "");
  const [profilePicUrl, setProfilePicUrl] = useState(profile.profilePicUrl);
  const [semester, setSemester] = useState(profile.semester || "");
  const [deptId, setDeptId] = useState(profile.deptId?.toString() || "");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetch("/api/departments")
      .then((res) => res.json())
      .then(setDepartments)
      .catch(console.error);
  }, []);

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
      const semesterToSend = semester === "none" ? null : semester;
      await api.updateUserProfile(profile.userId, {
        full_name: fullName,
        bio: bio,
        profile_pic_url: profilePicUrl,
        semester: semesterToSend,
        dept_id: deptId ? parseInt(deptId) : null,
      });
      onUpdate({
        fullName,
        bio,
        profilePicUrl,
        semester,
        deptId: deptId ? parseInt(deptId) : null,
      });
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
          <div className="space-y-2">
            <Label>Department</Label>
            <Select value={deptId} onValueChange={setDeptId}>
              <SelectTrigger>
                <SelectValue placeholder="Select department" />
              </SelectTrigger>
              <SelectContent>
                {departments.map((dept) => (
                  <SelectItem
                    key={dept.DEPT_ID}
                    value={dept.DEPT_ID.toString()}
                  >
                    {dept.DEPT_NAME}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label>Current Semester (if student)</Label>
            <Select value={semester} onValueChange={setSemester}>
              <SelectTrigger>
                <SelectValue placeholder="Select semester" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="none">Not applicable</SelectItem>
                <SelectItem value="1st">1st Semester</SelectItem>
                <SelectItem value="2nd">2nd Semester</SelectItem>
                <SelectItem value="3rd">3rd Semester</SelectItem>
                <SelectItem value="4th">4th Semester</SelectItem>
                <SelectItem value="5th">5th Semester</SelectItem>
                <SelectItem value="6th">6th Semester</SelectItem>
                <SelectItem value="7th">7th Semester</SelectItem>
                <SelectItem value="8th">8th Semester</SelectItem>
              </SelectContent>
            </Select>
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
