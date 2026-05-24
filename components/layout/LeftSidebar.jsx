"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "framer-motion";
import {
  Home,
  Search,
  Library,
  Calendar,
  MessageCircle,
  Bell,
  Bookmark,
  User,
  Settings,
  LogOut,
} from "lucide-react";
import { Button } from "@/components/ui/button";

const navItems = [
  { icon: Home, label: "Home", href: "/feed" },
  { icon: Search, label: "Search", href: "/search" },
  { icon: Library, label: "Notes", href: "/notes" },
  { icon: Calendar, label: "Events", href: "/events" },
  { icon: MessageCircle, label: "Messages", href: "/messages" },
  { icon: Bell, label: "Notifications", href: "/notifications" },
  { icon: Bookmark, label: "Saved", href: "/saved" },
  { icon: User, label: "Profile", href: "/profile" },
];

export function LeftSidebar() {
  const pathname = usePathname();

  const handleLogout = () => {
    localStorage.removeItem("token");
    window.location.href = "/login";
  };

  return (
    <aside className="hidden md:flex flex-col w-72 sticky top-16 h-[calc(100vh-4rem)] p-4 border-r border-white/10 bg-black/20 backdrop-blur-md">
      <div className="flex flex-col space-y-2 flex-1">
        {navItems.map((item) => {
          const isActive = pathname === item.href;
          return (
            <Link key={item.href} href={item.href}>
              <motion.div
                whileHover={{ x: 4 }}
                transition={{ type: "spring", stiffness: 400 }}
              >
                <Button
                  variant={isActive ? "secondary" : "ghost"}
                  className={`w-full justify-start gap-3 ${
                    isActive ? "bg-primary/20 text-primary" : ""
                  }`}
                >
                  <item.icon size={20} />
                  <span>{item.label}</span>
                  {isActive && (
                    <motion.div
                      layoutId="activeIndicator"
                      className="ml-auto w-1.5 h-1.5 rounded-full bg-primary"
                    />
                  )}
                </Button>
              </motion.div>
            </Link>
          );
        })}
      </div>
      <Button
        variant="ghost"
        className="justify-start gap-3"
        onClick={handleLogout}
      >
        <LogOut size={20} />
        <span>Logout</span>
      </Button>
    </aside>
  );
}
