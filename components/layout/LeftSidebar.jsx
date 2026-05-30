"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState, useEffect } from "react";
import { Home, Search, User, LogOut,Bookmark,Gavel } from "lucide-react";
import { Button } from "@/components/ui/button";

const navItems = [
  { icon: Home, label: "Home", href: "/feed" },
  { icon: Search, label: "Search", href: "/search" },
  { icon: Bookmark, label: "Saved", href: "/saved" },
  { icon: Gavel, label: "Appeals", href: "/appeal" },
  // Profile link is dynamic – we'll handle it separately
];

export function LeftSidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const [userId, setUserId] = useState(null);

  useEffect(() => {
    // Get userId from localStorage (set during login)
    const storedUserId = localStorage.getItem("userId");
    if (storedUserId) setUserId(storedUserId);
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("userId");
    router.push("/login");
  };

  return (
    <aside className="hidden md:flex flex-col w-72 sticky top-16 h-[calc(100vh-4rem)] p-4 border-r border-border bg-background/50 backdrop-blur-md">
      <div className="flex flex-col space-y-2 flex-1">
        {navItems.map((item) => {
          const isActive = pathname === item.href;
          return (
            <Link key={item.href} href={item.href}>
              <Button
                variant={isActive ? "secondary" : "ghost"}
                className={`w-full justify-start gap-3 ${isActive ? "bg-primary/20 text-primary" : ""}`}
              >
                <item.icon size={20} />
                <span>{item.label}</span>
              </Button>
            </Link>
          );
        })}

        {/* Profile link – dynamic */}
        {userId && (
          <Link href={`/profile/${userId}`}>
            <Button
              variant={
                pathname === `/profile/${userId}` ? "secondary" : "ghost"
              }
              className={`w-full justify-start gap-3 ${pathname === `/profile/${userId}` ? "bg-primary/20 text-primary" : ""}`}
            >
              <User size={20} />
              <span>Profile</span>
            </Button>
          </Link>
        )}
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
