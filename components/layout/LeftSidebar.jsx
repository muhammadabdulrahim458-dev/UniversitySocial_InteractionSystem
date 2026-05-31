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
  Plus,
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
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";

const navItems = [
  { icon: Home, label: "Home", href: "/feed" },
  { icon: Search, label: "Search", href: "/search" },
  { icon: Bookmark, label: "Saved", href: "/saved" },
  { icon: Gavel, label: "Appeals", href: "/appeals" },
  { icon: Settings, label: "Settings", href: "/settings" },
];

export function LeftSidebar({ onClose, onCreateClick }) {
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
  const handleLinkClick = () => onClose && onClose();

  // Helper to build consistent buttons
  const renderButton = (
    Icon,
    label,
    onClick,
    isActive = false,
    isMobile = false,
  ) => {
    const showLabel = isMobile || !collapsed;
    const buttonContent = (
      <Button
        variant={isActive ? "secondary" : "ghost"}
        className={`
          flex items-center gap-3 font-medium transition-all duration-200
          ${
            isActive
              ? "bg-secondary font-semibold text-secondary-foreground"
              : "text-muted-foreground hover:text-foreground"
          }
          ${
            showLabel
              ? "justify-start px-3 h-10 w-full"
              : "justify-center p-0 h-10 w-10 mx-auto"
          }
        `}
        onClick={onClick}
      >
        <Icon
          size={20}
          className={`flex-shrink-0 ${isActive ? "text-primary" : ""}`}
        />
        {showLabel && <span>{label}</span>}
      </Button>
    );

    if (!showLabel) {
      return (
        <TooltipProvider key={label} delayDuration={0}>
          <Tooltip side="right">
            <TooltipTrigger asChild>{buttonContent}</TooltipTrigger>
            <TooltipContent side="right" className="font-medium">
              {label}
            </TooltipContent>
          </Tooltip>
        </TooltipProvider>
      );
    }
    return buttonContent;
  };

  const renderNavLinks = (isMobile = false) => {
    const allItems = [...navItems];

    if (userId) {
      allItems.push({
        icon: User,
        label: "Profile",
        href: `/profile/${userId}`,
      });
    }
    if (isAdmin) {
      allItems.push({ icon: Shield, label: "Admin", href: "/admin" });
    }

    return (
      <nav className="flex flex-col space-y-1 px-2 py-3 flex-1">
        {/* Create button - always visible */}
        <div
          onClick={() => {
            if (onCreateClick) onCreateClick();
            handleLinkClick();
          }}
        >
          {renderButton(Plus, "Create", () => {}, false, isMobile)}
        </div>

        {/* Divider */}
        <div className="h-px bg-border/40 my-2" />

        {allItems.map((item) => {
          const isActive = pathname === item.href;
          return (
            <Link key={item.href} href={item.href} onClick={handleLinkClick}>
              {renderButton(
                item.icon,
                item.label,
                () => {},
                isActive,
                isMobile,
              )}
            </Link>
          );
        })}
      </nav>
    );
  };

  const logoutButton = (isMobile = false) => {
    return renderButton(
      LogOut,
      "Logout",
      () => setLogoutDialogOpen(true),
      false,
      isMobile,
    );
  };

  const logoutDialog = (
    <AlertDialog open={logoutDialogOpen} onOpenChange={setLogoutDialogOpen}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Are you sure you want to log out?</AlertDialogTitle>
          <AlertDialogDescription>
            You will be safely signed out and redirected back to the login
            screen.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
          <AlertDialogAction
            onClick={handleLogout}
            className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
          >
            Logout
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );

  // Desktop View
  if (!onClose) {
    return (
      <>
        <aside
          className={`hidden md:flex flex-col sticky top-16 h-[calc(100vh-4rem)] border-r border-border bg-background/60 backdrop-blur-md transition-all duration-300 z-20 ${
            collapsed ? "w-16" : "w-64"
          }`}
        >
          <div className="flex justify-end p-2 border-b border-border/40">
            <Button
              variant="ghost"
              size="icon"
              onClick={toggleSidebar}
              className="h-8 w-8 rounded-md hover:bg-accent text-muted-foreground hover:text-foreground"
              aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            >
              {collapsed ? (
                <ChevronRight size={16} />
              ) : (
                <ChevronLeft size={16} />
              )}
            </Button>
          </div>

          {renderNavLinks(false)}

          <div className="p-2 border-t border-border/40 mt-auto">
            {logoutButton(false)}
          </div>
        </aside>
        {logoutDialog}
      </>
    );
  }

  // Mobile View
  return (
    <div className="flex flex-col h-full bg-background">
      {renderNavLinks(true)}
      <div className="p-4 border-t border-border mt-auto">
        {logoutButton(true)}
      </div>
      {logoutDialog}
    </div>
  );
}
