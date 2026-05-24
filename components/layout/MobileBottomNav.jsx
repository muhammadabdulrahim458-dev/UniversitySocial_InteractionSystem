"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, Search, Library, Calendar, User } from "lucide-react";

export function MobileBottomNav() {
  const pathname = usePathname();

  const items = [
    { icon: Home, href: "/feed", label: "Home" },
    { icon: Search, href: "/search", label: "Search" },
    { icon: Library, href: "/notes", label: "Notes" },
    { icon: Calendar, href: "/events", label: "Events" },
    { icon: User, href: "/profile", label: "Profile" },
  ];

  return (
    <div className="fixed bottom-0 left-0 right-0 bg-black/80 backdrop-blur-xl border-t border-white/10 p-2 flex justify-around md:hidden z-50">
      {items.map((item) => {
        const isActive = pathname === item.href;
        return (
          <Link key={item.href} href={item.href}>
            <div
              className={`flex flex-col items-center p-2 rounded-xl transition-all ${isActive ? "text-primary" : "text-white/60"}`}
            >
              <item.icon size={22} />
              <span className="text-xs mt-1">{item.label}</span>
            </div>
          </Link>
        );
      })}
    </div>
  );
}
