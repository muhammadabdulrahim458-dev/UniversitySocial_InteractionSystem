// components/layout/LeftSidebar.jsx
"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState, useEffect } from "react";
import {
  Home,
  Search,
  User,
  LogOut,
  Bookmark,
  Gavel,
  Settings,
  Shield,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

const navItems = [
  { icon: Home, label: "Home", href: "/feed" },
  { icon: Search, label: "Search", href: "/search" },
  { icon: Bookmark, label: "Saved", href: "/saved" },
  { icon: Gavel, label: "Appeals", href: "/appeals" },
  { icon: Settings, label: "Settings", href: "/settings" },
];

export function LeftSidebar({ onClose }) {
  const pathname = usePathname();
  const router = useRouter();
  const [userId, setUserId] = useState(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const [logoutDialogOpen, setLogoutDialogOpen] = useState(false);

  useEffect(() => {
    const storedUserId = localStorage.getItem("userId");
    if (storedUserId) setUserId(storedUserId);
    const storedRole = localStorage.getItem("userRole");
    if (storedRole === "admin") setIsAdmin(true);
    else {
      fetch("/api/auth/me", {
        headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
      })
        .then((res) => res.json())
        .then((data) => {
          if (data.role === "admin") {
            setIsAdmin(true);
            localStorage.setItem("userRole", "admin");
          }
        })
        .catch(() => {});
    }
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("userId");
    localStorage.removeItem("userRole");
    router.push("/login");
  };

  const toggleSidebar = () => setCollapsed(!collapsed);

  const handleLinkClick = () => {
    if (onClose) onClose(); // close mobile sheet
  };

  const linkClasses = (isActive) =>
    `w-full justify-start gap-3 transition-all ${
      collapsed ? "justify-center px-2" : ""
    } ${isActive ? "bg-primary/20 text-primary" : ""}`;

  // Desktop view (with collapse)
  if (!onClose) {
    return (
      <>
        <aside
          className={`hidden md:flex flex-col sticky top-16 h-[calc(100vh-4rem)] border-r border-border bg-background/50 backdrop-blur-md transition-all duration-300 ${
            collapsed ? "w-20" : "w-72"
          }`}
        >
          <div className="flex justify-end p-2 border-b border-border/50">
            <Button
              variant="ghost"
              size="icon"
              onClick={toggleSidebar}
              className="rounded-full"
              aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            >
              {collapsed ? (
                <ChevronRight size={18} />
              ) : (
                <ChevronLeft size={18} />
              )}
            </Button>
          </div>

          <div className="flex flex-col space-y-2 flex-1 p-4">
            {navItems.map((item) => {
              const isActive = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={handleLinkClick}
                >
                  <Button
                    variant={isActive ? "secondary" : "ghost"}
                    className={linkClasses(isActive)}
                    title={collapsed ? item.label : undefined}
                  >
                    <item.icon size={20} />
                    {!collapsed && <span>{item.label}</span>}
                  </Button>
                </Link>
              );
            })}

            {userId && (
              <Link href={`/profile/${userId}`} onClick={handleLinkClick}>
                <Button
                  variant={
                    pathname === `/profile/${userId}` ? "secondary" : "ghost"
                  }
                  className={linkClasses(pathname === `/profile/${userId}`)}
                  title={collapsed ? "Profile" : undefined}
                >
                  <User size={20} />
                  {!collapsed && <span>Profile</span>}
                </Button>
              </Link>
            )}

            {isAdmin && (
              <Link href="/admin" onClick={handleLinkClick}>
                <Button
                  variant={pathname === "/admin" ? "secondary" : "ghost"}
                  className={linkClasses(pathname === "/admin")}
                  title={collapsed ? "Admin" : undefined}
                >
                  <Shield size={20} />
                  {!collapsed && <span>Admin</span>}
                </Button>
              </Link>
            )}
          </div>

          <div className="p-4 border-t border-border/50">
            <Button
              variant="ghost"
              className={`justify-start gap-3 w-full ${collapsed ? "justify-center" : ""}`}
              onClick={() => setLogoutDialogOpen(true)}
              title={collapsed ? "Logout" : undefined}
            >
              <LogOut size={20} />
              {!collapsed && <span>Logout</span>}
            </Button>
          </div>
        </aside>

        <AlertDialog open={logoutDialogOpen} onOpenChange={setLogoutDialogOpen}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>
                Are you sure you want to log out?
              </AlertDialogTitle>
              <AlertDialogDescription>
                You will be redirected to the login page.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancel</AlertDialogCancel>
              <AlertDialogAction onClick={handleLogout}>
                Logout
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </>
    );
  }

  // Mobile view (full list, no collapse, closes on click)
  return (
    <div className="flex flex-col h-full">
      <div className="flex flex-col space-y-2 flex-1 p-4">
        {navItems.map((item) => {
          const isActive = pathname === item.href;
          return (
            <Link key={item.href} href={item.href} onClick={handleLinkClick}>
              <Button
                variant={isActive ? "secondary" : "ghost"}
                className="w-full justify-start gap-3"
              >
                <item.icon size={20} />
                <span>{item.label}</span>
              </Button>
            </Link>
          );
        })}

        {userId && (
          <Link href={`/profile/${userId}`} onClick={handleLinkClick}>
            <Button
              variant={
                pathname === `/profile/${userId}` ? "secondary" : "ghost"
              }
              className="w-full justify-start gap-3"
            >
              <User size={20} />
              <span>Profile</span>
            </Button>
          </Link>
        )}

        {isAdmin && (
          <Link href="/admin" onClick={handleLinkClick}>
            <Button
              variant={pathname === "/admin" ? "secondary" : "ghost"}
              className="w-full justify-start gap-3"
            >
              <Shield size={20} />
              <span>Admin</span>
            </Button>
          </Link>
        )}
      </div>

      <div className="p-4 border-t border-border mt-auto">
        <Button
          variant="ghost"
          className="w-full justify-start gap-3"
          onClick={() => setLogoutDialogOpen(true)}
        >
          <LogOut size={20} />
          <span>Logout</span>
        </Button>
      </div>

      <AlertDialog open={logoutDialogOpen} onOpenChange={setLogoutDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              Are you sure you want to log out?
            </AlertDialogTitle>
            <AlertDialogDescription>
              You will be redirected to the login page.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleLogout}>Logout</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
