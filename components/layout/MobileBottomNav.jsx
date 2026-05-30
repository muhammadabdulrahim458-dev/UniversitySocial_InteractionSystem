"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, useEffect } from "react";
import { Home, Search, Bookmark, User } from "lucide-react";

export function MobileBottomNav() {
  const pathname = usePathname();
  const [userId, setUserId] = useState(null);

  useEffect(() => {
    const storedUserId = localStorage.getItem("userId");
    if (storedUserId) setUserId(storedUserId);
  }, []);

  const items = [
    { icon: Home, href: "/feed", label: "Home" },
    { icon: Search, href: "/search", label: "Search" },
    { icon: Bookmark, href: "/saved", label: "Saved" },
  ];

  return (
    <div className="fixed bottom-0 left-0 right-0 bg-background/80 backdrop-blur-xl border-t border-border p-2 flex justify-around md:hidden z-50">
      {items.map((item) => {
        const isActive = pathname === item.href;
        return (
          <Link key={item.href} href={item.href}>
            <div
              className={`flex flex-col items-center p-2 rounded-xl transition-all ${
                isActive ? "text-primary" : "text-muted-foreground"
              }`}
            >
              <item.icon size={22} />
              <span className="text-xs mt-1">{item.label}</span>
            </div>
          </Link>
        );
      })}
      {/* Profile link - dynamic */}
      {userId && (
        <Link href={`/profile/${userId}`}>
          <div
            className={`flex flex-col items-center p-2 rounded-xl transition-all ${
              pathname === `/profile/${userId}`
                ? "text-primary"
                : "text-muted-foreground"
            }`}
          >
            <User size={22} />
            <span className="text-xs mt-1">Profile</span>
          </div>
        </Link>
      )}
    </div>
  );
}
