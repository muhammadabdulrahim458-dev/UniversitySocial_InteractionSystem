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

// ✅ Proper components outside the parent — stable references, no remount issues
function NavLink({ icon: Icon, label, href, isActive, collapsed, onClick }) {
  const button = (
    <Button
      variant={isActive ? "secondary" : "ghost"}
      className={`
        flex items-center gap-3 font-medium transition-all duration-200 w-full
        ${isActive ? "bg-secondary font-semibold text-secondary-foreground" : "text-muted-foreground hover:text-foreground"}
        ${collapsed ? "justify-center px-0 h-10 w-10 mx-auto" : "justify-start px-3 h-10"}
      `}
      asChild
    >
      <Link href={href} onClick={onClick}>
        <Icon
          size={20}
          className={`flex-shrink-0 ${isActive ? "text-primary" : ""}`}
        />
        {!collapsed && <span>{label}</span>}
      </Link>
    </Button>
  );

  if (collapsed) {
    return (
      <TooltipProvider delayDuration={0}>
        <Tooltip>
          <TooltipTrigger asChild>{button}</TooltipTrigger>
          <TooltipContent side="right" className="font-medium">
            {label}
          </TooltipContent>
        </Tooltip>
      </TooltipProvider>
    );
  }
  return button;
}

function ActionButton({
  icon: Icon,
  label,
  onClick,
  isActive = false,
  isDestructive = false,
  collapsed,
}) {
  const button = (
    <Button
      variant={isActive ? "secondary" : "ghost"}
      className={`
        flex items-center gap-3 font-medium transition-all duration-200 w-full
        ${isActive ? "bg-secondary font-semibold text-secondary-foreground" : "text-muted-foreground hover:text-foreground"}
        ${isDestructive ? "hover:bg-destructive/10 hover:text-destructive" : ""}
        ${collapsed ? "justify-center px-0 h-10 w-10 mx-auto" : "justify-start px-3 h-10"}
      `}
      onClick={onClick}
    >
      <Icon size={20} className="flex-shrink-0" />
      {!collapsed && <span>{label}</span>}
    </Button>
  );

  if (collapsed) {
    return (
      <TooltipProvider delayDuration={0}>
        <Tooltip>
          <TooltipTrigger asChild>{button}</TooltipTrigger>
          <TooltipContent side="right" className="font-medium">
            {label}
          </TooltipContent>
        </Tooltip>
      </TooltipProvider>
    );
  }
  return button;
}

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
        .then((r) => r.json())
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

  const handleLinkClick = () => onClose?.();

  const allNavItems = [
    ...navItems,
    ...(userId
      ? [{ icon: User, label: "Profile", href: `/profile/${userId}` }]
      : []),
    ...(isAdmin ? [{ icon: Shield, label: "Admin", href: "/admin" }] : []),
  ];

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

  // ── Desktop ───────────────────────────────────────────────────────────────
  if (!onClose) {
    return (
      <>
        <aside
          className={`hidden md:flex flex-col sticky top-16 h-[calc(100vh-4rem)] border-r border-border bg-background/60 backdrop-blur-md transition-all duration-300 z-20 ${
            collapsed ? "w-16" : "w-64"
          }`}
        >
          {/* Collapse toggle */}
          <div className="flex justify-end p-2 border-b border-border/40">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setCollapsed((c) => !c)}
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

          {/* Nav */}
          <nav className="flex flex-col space-y-1 px-2 py-3 flex-1">
            <ActionButton
              icon={Plus}
              label="Create"
              onClick={onCreateClick}
              collapsed={collapsed}
            />
            <div className="h-px bg-border/40 my-2" />
            {allNavItems.map((item) => (
              <NavLink
                key={item.href}
                icon={item.icon}
                label={item.label}
                href={item.href}
                isActive={pathname === item.href}
                collapsed={collapsed}
                onClick={handleLinkClick}
              />
            ))}
          </nav>

          {/* Logout */}
          <div className="p-2 border-t border-border/40 mt-auto">
            <ActionButton
              icon={LogOut}
              label="Logout"
              onClick={() => setLogoutDialogOpen(true)}
              isDestructive
              collapsed={collapsed}
            />
          </div>
        </aside>
        {logoutDialog}
      </>
    );
  }

  // ── Mobile (inside Sheet) ─────────────────────────────────────────────────
  return (
    <div className="flex flex-col h-full bg-background">
      <nav className="flex flex-col space-y-1 px-2 py-3 flex-1">
        <ActionButton
          icon={Plus}
          label="Create"
          onClick={() => {
            onCreateClick?.();
            handleLinkClick();
          }}
          collapsed={false}
        />
        <div className="h-px bg-border/40 my-2" />
        {allNavItems.map((item) => (
          <NavLink
            key={item.href}
            icon={item.icon}
            label={item.label}
            href={item.href}
            isActive={pathname === item.href}
            collapsed={false}
            onClick={handleLinkClick}
          />
        ))}
      </nav>
      <div className="p-4 border-t border-border mt-auto">
        <ActionButton
          icon={LogOut}
          label="Logout"
          onClick={() => setLogoutDialogOpen(true)}
          isDestructive
          collapsed={false}
        />
      </div>
      {logoutDialog}
    </div>
  );
}
