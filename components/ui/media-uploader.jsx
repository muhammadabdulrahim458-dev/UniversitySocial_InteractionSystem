"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { ImagePlus, X, Loader2 } from "lucide-react";
import Image from "next/image";
import { toast } from "sonner";

export function MediaUploader({ onUpload, onRemove, value, disabled }) {
  const [uploading, setUploading] = useState(false);

  const handleFileChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    const formData = new FormData();
    formData.append("file", file);

    try {
      const res = await fetch("/api/media/upload", {
        method: "POST",
        body: formData,
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Upload failed");
      onUpload(data.url);
      toast.success("Uploaded successfully");
    } catch (err) {
      toast.error(err.message);
    } finally {
      setUploading(false);
      e.target.value = ""; // allow re-upload same file
    }
  };

  if (value) {
    return (
      <div className="relative w-full h-48 rounded-lg overflow-hidden">
        {/* <Image src={value} alt="Uploaded media" fill className="object-cover" /> */}
        <Image
          src={value}
          alt="Uploaded media"
          fill
          sizes="(max-width: 768px) 100vw, 50vw"
          className="object-cover"
        />
        <button
          type="button"
          onClick={onRemove}
          className="absolute top-2 right-2 bg-black/50 rounded-full p-1 hover:bg-black/70 transition"
        >
          <X className="h-4 w-4 text-white" />
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-2">
      <Button
        type="button"
        variant="outline"
        disabled={uploading || disabled}
        onClick={() => document.getElementById("fileInput").click()}
        className="w-full"
      >
        {uploading ? (
          <>
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            Uploading...
          </>
        ) : (
          <>
            <ImagePlus className="mr-2 h-4 w-4" />
            Upload Image / PDF / Video
          </>
        )}
      </Button>
      <input
        id="fileInput"
        type="file"
        accept="image/*,application/pdf,video/*"
        className="hidden"
        onChange={handleFileChange}
      />
    </div>
  );
}
