"use client";
import { useState } from "react";
import { Heart, MessageCircle, FileText } from "lucide-react";
import Image from "next/image"; // ✅ This is the Next.js Image component

export function GeneralPostCard({ data, onLike }) {
  const [liked, setLiked] = useState(data.user_liked);
  const [likes, setLikes] = useState(data.likes);

  const handleLike = () => {
    onLike(data.id, liked);
    setLiked(!liked);
    setLikes((prev) => (liked ? prev - 1 : prev + 1));
  };

  const imageMedia = data.media?.find((m) => m.type === "image");
  const pdfMedia = data.media?.find((m) => m.type === "pdf");
  const videoMedia = data.media?.find((m) => m.type === "video");

  return (
    <div className="bg-white/5 backdrop-blur-xl rounded-3xl p-5 space-y-3">
      <div className="flex items-start gap-3">
        <div className="flex-1">
          <div className="flex justify-between">
            <p className="font-semibold">{data.author}</p>
            <p className="text-xs text-white/50">
              {new Date(data.timestamp).toLocaleString()}
            </p>
          </div>
          <p className="mt-2 text-white/90 whitespace-pre-wrap">
            {data.content}
          </p>
        </div>
      </div>

      {imageMedia && (
        <div className="relative w-full h-64 rounded-xl overflow-hidden mt-3">
          <Image
            src={imageMedia.url}
            alt="Post image"
            fill
            className="object-cover"
            sizes="(max-width: 768px) 100vw, 50vw"
          />
        </div>
      )}

      {pdfMedia && (
        <a
          href={pdfMedia.url}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 mt-2 text-blue-400 hover:underline"
        >
          <FileText size={16} /> View PDF
        </a>
      )}

      {videoMedia && (
        <video
          src={videoMedia.url}
          controls
          className="w-full rounded-xl mt-3"
        />
      )}

      <div className="flex gap-4 pt-2">
        <button
          onClick={handleLike}
          className="flex items-center gap-1 text-white/70 hover:text-red-500"
        >
          <Heart
            size={18}
            className={liked ? "fill-red-500 text-red-500" : ""}
          />
          <span>{likes}</span>
        </button>
        <button className="flex items-center gap-1">
          <MessageCircle size={18} />
          <span>{data.comments}</span>
        </button>
      </div>
    </div>
  );
}
