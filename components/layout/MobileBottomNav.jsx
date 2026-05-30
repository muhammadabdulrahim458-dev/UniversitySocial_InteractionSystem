"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, useEffect } from "react";
import { Home, Search, Bookmark, User, Plus } from "lucide-react";

export function MobileBottomNav({ onCreateClick }) {
  const pathname = usePathname();
  const [userId, setUserId] = useState(null);

  useEffect(() => {
    const storedUserId = localStorage.getItem("userId");
    if (storedUserId) setUserId(storedUserId);
  }, []);

  const leftItems = [
    { icon: Home, href: "/feed", label: "Home" },
    { icon: Search, href: "/search", label: "Search" },
  ];

  const rightItems = [
    { icon: Bookmark, href: "/saved", label: "Saved" },
    ...(userId
      ? [{ icon: User, href: `/profile/${userId}`, label: "Profile" }]
      : []),
  ];

  return (
    <div className="fixed bottom-0 left-0 right-0 bg-background/80 backdrop-blur-xl border-t border-border px-2 py-2 flex items-center justify-evenly md:hidden z-50">
      {/* Left items */}
      {leftItems.map((item) => {
        const isActive = pathname === item.href;
        return (
          <Link key={item.href} href={item.href}>
            <div
              className={`flex flex-col items-center transition-all ${
                isActive ? "text-primary" : "text-muted-foreground"
              }`}
            >
              <item.icon size={24} />
              <span className="text-xs mt-0.5">{item.label}</span>
            </div>
          </Link>
        );
      })}

      {/* Center Create button - premium style, inline */}
      <button
        onClick={onCreateClick}
        className="flex items-center justify-center w-12 h-12 rounded-full bg-gradient-to-tr from-primary to-primary/80 shadow-lg shadow-primary/30 hover:scale-105 active:scale-95 transition-all duration-200"
        aria-label="Create post"
      >
        <Plus size={26} className="text-white" strokeWidth={2.5} />
      </button>

      {/* Right items */}
      {rightItems.map((item) => {
        const isActive = pathname === item.href;
        return (
          <Link key={item.href} href={item.href}>
            <div
              className={`flex flex-col items-center transition-all ${
                isActive ? "text-primary" : "text-muted-foreground"
              }`}
            >
              <item.icon size={24} />
              <span className="text-xs mt-0.5">{item.label}</span>
            </div>
          </Link>
        );
      })}
    </div>
  );
}
