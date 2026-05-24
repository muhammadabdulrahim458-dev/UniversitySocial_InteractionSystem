"use client";

import { useState } from "react";
import {
  Heart,
  MessageCircle,
  FileText,
  Bookmark,
  MoreHorizontal,
  Download,
  ExternalLink,
  ChevronDown,
  ChevronUp,
  X,
} from "lucide-react";
import Image from "next/image";
import { CommentSection } from "@/components/comments/CommentSection";
import { Button } from "@/components/ui/button";

export function GeneralPostCard({ data, onLike }) {
  const [liked, setLiked] = useState(data.user_liked);
  const [likes, setLikes] = useState(data.likes);
  const [showComments, setShowComments] = useState(false);
  const [localCommentCount, setLocalCommentCount] = useState(data.comments);
  const [pdfExpanded, setPdfExpanded] = useState(false);

  const handleLike = () => {
    onLike(data.id, liked);
    setLiked(!liked);
    setLikes((prev) => (liked ? prev - 1 : prev + 1));
  };

  const handleCommentAdded = () => {
    setLocalCommentCount((prev) => prev + 1);
  };

  const formatDate = (dateStr) => {
    if (!dateStr) return "recently";
    const date = new Date(dateStr);
    if (isNaN(date.getTime())) return "recently";
    return date.toLocaleString();
  };

  const getGoogleViewerUrl = (url) =>
    `https://docs.google.com/viewer?url=${encodeURIComponent(url)}&embedded=true`;

  const handleDownload = async (url, name) => {
    try {
      const res = await fetch(url);
      const blob = await res.blob();
      const blobUrl = URL.createObjectURL(
        new Blob([blob], { type: "application/pdf" }),
      );
      const a = document.createElement("a");
      a.href = blobUrl;
      a.download = name?.endsWith(".pdf") ? name : `${name || "document"}.pdf`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(blobUrl);
    } catch {
      // fallback: open in new tab if fetch fails (e.g. CORS)
      window.open(url, "_blank");
    }
  };

  const imageMedia = data.media?.find((m) => m.type === "image");
  const pdfMedia = data.media?.find((m) => m.type === "pdf");
  const videoMedia = data.media?.find((m) => m.type === "video");

  return (
    <div className="rounded-3xl border bg-background/60 backdrop-blur-xl shadow-sm overflow-hidden transition-all hover:shadow-md">
      {/* Header */}
      <div className="flex items-start justify-between p-5">
        <div className="flex items-center gap-3">
          <div className="relative w-11 h-11 rounded-full overflow-hidden border">
            <Image
              src={data.avatar || "/avatar.jpg"}
              alt={data.author}
              fill
              className="object-cover"
            />
          </div>
          <div>
            <h3 className="font-semibold text-sm leading-none">
              {data.author}
            </h3>
            <p className="text-xs text-muted-foreground mt-1">
              {formatDate(data.timestamp)}
            </p>
          </div>
        </div>
        <button className="p-2 rounded-full hover:bg-muted transition-colors">
          <MoreHorizontal size={18} />
        </button>
      </div>

      {/* Content */}
      <div className="px-5 pb-4">
        <p className="text-sm leading-7 whitespace-pre-wrap text-foreground/90">
          {data.content}
        </p>
      </div>

      {/* Image */}
      {imageMedia && (
        <div className="w-full px-3 pb-3">
          <div className="relative w-full overflow-hidden rounded-2xl border bg-muted">
            <Image
              src={imageMedia.url}
              alt="Post image"
              width={800}
              height={800}
              loading="eager"
              className="w-full h-auto object-contain"
              sizes="100vw"
            />
          </div>
        </div>
      )}

      {/* Video */}
      {videoMedia && (
        <div className="px-5 pb-4">
          <video
            src={videoMedia.url}
            controls
            className="w-full rounded-2xl border"
          />
        </div>
      )}

      {/* PDF — inline LinkedIn-style preview */}
      {pdfMedia && (
        <div className="px-4 pb-4">
          <div className="rounded-2xl border overflow-hidden">
            {/* PDF toolbar */}
            <div className="flex items-center justify-between bg-muted/60 px-4 py-2.5 border-b">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="p-1.5 rounded-lg bg-red-100 dark:bg-red-900/40 shrink-0">
                  <FileText
                    size={16}
                    className="text-red-600 dark:text-red-400"
                  />
                </div>
                <span className="text-sm font-medium truncate">
                  {pdfMedia.name || "Document.pdf"}
                </span>
              </div>

              <div className="flex items-center gap-1.5 shrink-0 ml-3">
                {/* Download */}
                <button
                  onClick={() => handleDownload(pdfMedia.url, pdfMedia.name)}
                  title="Download PDF"
                  className="flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium text-muted-foreground hover:bg-background hover:text-foreground transition-colors border border-transparent hover:border-border"
                >
                  <Download size={14} />
                  <span className="hidden sm:inline">Download</span>
                </button>

                {/* Open in browser (Google Docs Viewer) */}
                <a
                  href={getGoogleViewerUrl(pdfMedia.url)}
                  target="_blank"
                  rel="noopener noreferrer"
                  title="Open in browser"
                  className="flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium text-muted-foreground hover:bg-background hover:text-foreground transition-colors border border-transparent hover:border-border"
                >
                  <ExternalLink size={14} />
                  <span className="hidden sm:inline">Open</span>
                </a>

                {/* Expand / Collapse toggle */}
                <button
                  onClick={() => setPdfExpanded((v) => !v)}
                  title={pdfExpanded ? "Collapse preview" : "Expand preview"}
                  className="flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium text-muted-foreground hover:bg-background hover:text-foreground transition-colors border border-transparent hover:border-border"
                >
                  {pdfExpanded ? (
                    <>
                      <ChevronUp size={14} />
                      <span className="hidden sm:inline">Collapse</span>
                    </>
                  ) : (
                    <>
                      <ChevronDown size={14} />
                      <span className="hidden sm:inline">Preview</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* Inline iframe preview — shown when expanded */}
            {pdfExpanded && (
              <div className="relative w-full" style={{ height: "520px" }}>
                <iframe
                  key={pdfMedia.url}
                  src={getGoogleViewerUrl(pdfMedia.url)}
                  className="w-full h-full"
                  title="PDF Preview"
                />
              </div>
            )}

            {/* Collapsed placeholder — click to expand */}
            {!pdfExpanded && (
              <button
                onClick={() => setPdfExpanded(true)}
                className="w-full flex flex-col items-center justify-center gap-2 py-8 bg-muted/30 hover:bg-muted/50 transition-colors"
              >
                <FileText size={32} className="text-muted-foreground/50" />
                <span className="text-xs text-muted-foreground">
                  Click to preview PDF
                </span>
              </button>
            )}
          </div>
        </div>
      )}

      {/* Actions */}
      <div className="flex items-center justify-between border-t px-5 py-3">
        <div className="flex items-center gap-2">
          <button
            onClick={handleLike}
            className="flex items-center gap-2 rounded-full px-3 py-2 text-sm hover:bg-muted transition-colors"
          >
            <Heart
              size={18}
              className={liked ? "fill-current text-red-500" : ""}
            />
            <span>{likes}</span>
          </button>
          <button
            onClick={() => setShowComments(!showComments)}
            className="flex items-center gap-2 rounded-full px-3 py-2 text-sm hover:bg-muted transition-colors"
          >
            <MessageCircle size={18} />
            <span>{localCommentCount}</span>
          </button>
        </div>
        <button className="rounded-full p-2 hover:bg-muted transition-colors">
          <Bookmark size={18} />
        </button>
      </div>

      {/* Comments Section */}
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
