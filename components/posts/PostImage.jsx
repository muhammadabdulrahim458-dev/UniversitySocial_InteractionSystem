"use client";
import { useState } from "react";
import { ImageOff } from "lucide-react";
import { CldImage } from "next-cloudinary";

export function PostImage({ src, alt }) {
  const [error, setError] = useState(false);

  if (error) {
    return (
      <div className="flex items-center justify-center w-full h-48 rounded-2xl border bg-muted text-muted-foreground">
        <ImageOff size={32} />
        <span className="ml-2 text-sm">Image not available</span>
      </div>
    );
  }

  // Extract public ID from full Cloudinary URL
  const getPublicId = (url) => {
    if (!url || !url.includes("cloudinary.com")) return null;
    const parts = url.split("/image/upload/");
    if (parts.length < 2) return null;
    let publicId = parts[1];
    // Remove version prefix (e.g., v123456/)
    if (publicId.startsWith("v")) {
      const slashIndex = publicId.indexOf("/");
      if (slashIndex !== -1) {
        publicId = publicId.substring(slashIndex + 1);
      }
    }
    return publicId;
  };

  const publicId = getPublicId(src);
  if (!publicId) {
    // Fallback for non‑Cloudinary URLs
    return (
      <div className="w-full px-3 pb-3">
        <div className="relative w-full overflow-hidden rounded-2xl border bg-muted">
          <img
            src={src}
            alt={alt}
            className="w-full h-auto object-contain"
            onError={() => setError(true)}
          />
        </div>
      </div>
    );
  }

  return (
    <div className="w-full px-3 pb-3">
      <div className="relative w-full overflow-hidden rounded-2xl border bg-muted">
        <CldImage
          src={publicId}
          width={800}
          height={800}
          alt={alt}
          sizes="(max-width: 768px) 100vw, 50vw"
          className="w-full h-auto object-contain"
          onError={() => setError(true)}
        />
      </div>
    </div>
  );
}
