"use client";

export function PostContent({ children }) {
  return (
    <div className="px-5 pb-4">
      <p className="text-sm leading-7 whitespace-pre-wrap text-foreground/90">
        {children}
      </p>
    </div>
  );
}
