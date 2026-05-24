"use client";
import { useState } from "react";
import {
  FileText,
  Download,
  ExternalLink,
  ChevronUp,
  ChevronDown,
} from "lucide-react";

export function PostPdf({ url, name = "Document.pdf" }) {
  const [expanded, setExpanded] = useState(false);

  const getGoogleViewerUrl = (pdfUrl) =>
    `https://docs.google.com/viewer?url=${encodeURIComponent(pdfUrl)}&embedded=true`;

  const handleDownload = async (pdfUrl, fileName) => {
    try {
      const res = await fetch(pdfUrl);
      const blob = await res.blob();
      const blobUrl = URL.createObjectURL(
        new Blob([blob], { type: "application/pdf" }),
      );
      const a = document.createElement("a");
      a.href = blobUrl;
      a.download = fileName?.endsWith(".pdf")
        ? fileName
        : `${fileName || "document"}.pdf`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(blobUrl);
    } catch {
      window.open(pdfUrl, "_blank");
    }
  };

  return (
    <div className="px-4 pb-4">
      <div className="rounded-2xl border overflow-hidden">
        {/* Toolbar */}
        <div className="flex items-center justify-between bg-muted/60 px-4 py-2.5 border-b">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="p-1.5 rounded-lg bg-red-100 dark:bg-red-900/40 shrink-0">
              <FileText size={16} className="text-red-600 dark:text-red-400" />
            </div>
            <span className="text-sm font-medium truncate">{name}</span>
          </div>

          <div className="flex items-center gap-1.5 shrink-0 ml-3">
            <button
              onClick={() => handleDownload(url, name)}
              title="Download PDF"
              className="flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium text-muted-foreground hover:bg-background hover:text-foreground transition-colors border border-transparent hover:border-border"
            >
              <Download size={14} />
              <span className="hidden sm:inline">Download</span>
            </button>

            <a
              href={getGoogleViewerUrl(url)}
              target="_blank"
              rel="noopener noreferrer"
              title="Open in browser"
              className="flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium text-muted-foreground hover:bg-background hover:text-foreground transition-colors border border-transparent hover:border-border"
            >
              <ExternalLink size={14} />
              <span className="hidden sm:inline">Open</span>
            </a>

            <button
              onClick={() => setExpanded((v) => !v)}
              title={expanded ? "Collapse preview" : "Expand preview"}
              className="flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium text-muted-foreground hover:bg-background hover:text-foreground transition-colors border border-transparent hover:border-border"
            >
              {expanded ? (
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

        {/* Preview area */}
        {expanded && (
          <div className="relative w-full" style={{ height: "520px" }}>
            <iframe
              key={url}
              src={getGoogleViewerUrl(url)}
              className="w-full h-full"
              title="PDF Preview"
            />
          </div>
        )}

        {!expanded && (
          <button
            onClick={() => setExpanded(true)}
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
  );
}
