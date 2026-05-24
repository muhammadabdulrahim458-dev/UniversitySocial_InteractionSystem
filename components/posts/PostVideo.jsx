"use client";

export function PostVideo({ src }) {
  return (
    <div className="px-5 pb-4">
      <video src={src} controls className="w-full rounded-2xl border" />
    </div>
  );
}
