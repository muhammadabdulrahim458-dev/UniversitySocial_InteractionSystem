"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { Sun, Moon, Menu, Search, User, Settings, LogOut } from "lucide-react";
import { useTheme } from "next-themes";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  Sheet,
  SheetContent,
  SheetTrigger,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { LeftSidebar } from "./LeftSidebar";
import { api } from "@/app/lib/api";
import { toast } from "sonner";
import { NotificationPopover } from "../notifications/NotificationPopover";

export function TopNavbar() {
  const { theme, setTheme } = useTheme();
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState("");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [currentUser, setCurrentUser] = useState(null);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);


  // Avoid dark mode flickering on initial render
  useEffect(() => {
    setMounted(true);
    const fetchUser = async () => {
      try {
        const user = await api.getMe();
        setCurrentUser(user);
        localStorage.setItem("currentUser", JSON.stringify(user));
      } catch (err) {
        console.error(err);
        const cached = localStorage.getItem("currentUser");
        if (cached) setCurrentUser(JSON.parse(cached));
      }
    };
    fetchUser();
  }, []);

  const logoSrc = mounted
    ? theme === "dark"
      ? "/unishpere_dark_mode.svg"
      : "/unishpere_light_mode.svg"
    : "/unishpere_light_mode.svg";

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      router.push(`/search?q=${encodeURIComponent(searchQuery.trim())}`);
      setSearchQuery("");
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("userId");
    localStorage.removeItem("currentUser");
    router.push("/login");
    toast.success("Logged out successfully");
  };

  const getInitials = (name) => {
    if (!name) return "U";
    return name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2);
  };

  return (
    <header className="fixed top-0 left-0 right-0 z-50 bg-background/80 backdrop-blur-md border-b border-border">
      <div className="flex items-center justify-between px-4 h-16 max-w-7xl mx-auto gap-4">
        {/* Logo Left Section */}
        {/* Clip the oversized logo to navbar bounds */}
        <div className="h-16 overflow-hidden flex items-center">
          <Image
            src={logoSrc}
            alt="UniSphere Logo"
            width={200}
            height={64}
            priority
            className="w-auto object-contain dark:pt-4 pt-9" // 👈 adjusts padding based on theme
            style={{ height: "240px" }} // keep height fixed if needed
          />
        </div>

        {/* Desktop Centralized Search Input */}
        <form
          onSubmit={handleSearch}
          className="hidden md:block flex-1 max-w-md mx-auto"
        >
          <div className="relative group">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground group-focus-within:text-primary transition-colors" />
            <Input
              type="text"
              placeholder="Search posts, materials, updates..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9 pr-4 bg-muted/50 border-border rounded-full w-full h-10 transition-all focus:bg-background focus:ring-2 focus:ring-primary/20"
            />
          </div>
        </form>

        {/* Global Action Tools Right Side */}
        <div className="flex items-center gap-1.5">
          {/* Light/Dark Toggle Switcher */}
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
            className="rounded-full h-9 w-9 text-muted-foreground hover:text-foreground"
            aria-label="Toggle theme"
          >
            {mounted && theme === "dark" ? (
              <Sun size={18} />
            ) : (
              <Moon size={18} />
            )}
          </Button>

          {/* Core Notification Bell Popover */}
          <NotificationPopover />

          {/* Identity Dropdown Submenu Layout */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="ghost"
                className="relative h-9 w-9 rounded-full p-0 flex items-center justify-center focus-visible:ring-2 focus-visible:ring-primary"
              >
                <Avatar className="w-8 h-8 ring-1 ring-border/50 hover:ring-primary/50 transition-all">
                  <AvatarImage
                    src={currentUser?.profilePicUrl}
                    alt={currentUser?.fullName || "User Avatar"}
                  />
                  <AvatarFallback className="font-semibold text-xs">
                    {currentUser ? getInitials(currentUser.fullName) : "U"}
                  </AvatarFallback>
                </Avatar>
              </Button>
            </DropdownMenuTrigger>

            <DropdownMenuContent
              align="end"
              className="w-72 p-1.5 shadow-lg"
              sideOffset={8}
            >
              {/* Profile Card Summary Context Element */}
              <div className="flex items-center gap-3 p-3 bg-muted/40 rounded-lg mb-1">
                <Avatar className="w-10 h-10 border border-border">
                  <AvatarImage src={currentUser?.profilePicUrl} />
                  <AvatarFallback className="font-semibold text-sm">
                    {currentUser ? getInitials(currentUser.fullName) : "U"}
                  </AvatarFallback>
                </Avatar>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-foreground truncate">
                    {currentUser?.fullName || "User Name"}
                  </p>
                  <p className="text-xs text-muted-foreground truncate">
                    {currentUser?.email}
                  </p>
                  {(currentUser?.department || currentUser?.semester) && (
                    <div className="flex items-center gap-1.5 mt-0.5 text-[11px] text-primary font-medium bg-primary/5 px-1.5 py-0.5 rounded w-max">
                      {currentUser?.department && (
                        <span className="truncate">
                          {currentUser.department}
                        </span>
                      )}
                      {currentUser?.department && currentUser?.semester && (
                        <span>•</span>
                      )}
                      {currentUser?.semester && (
                        <span>Sem {currentUser.semester}</span>
                      )}
                    </div>
                  )}
                </div>
              </div>

              <DropdownMenuSeparator />

              <DropdownMenuItem
                className="cursor-pointer gap-2 py-2 rounded-md"
                onClick={() => router.push(`/profile/${currentUser?.userId}`)}
              >
                <User className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm">Profile</span>
              </DropdownMenuItem>

              <DropdownMenuItem
                className="cursor-pointer gap-2 py-2 rounded-md"
                onClick={() => router.push("/settings")}
              >
                <Settings className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm">Settings</span>
              </DropdownMenuItem>

              <DropdownMenuSeparator />

              <DropdownMenuItem
                className="cursor-pointer gap-2 py-2 rounded-md text-destructive focus:bg-destructive/10 focus:text-destructive"
                onClick={handleLogout}
              >
                <LogOut className="h-4 w-4" />
                <span className="text-sm">Logout</span>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>

          {/* Mobile Navigation Area Layout Screen */}
          <div className="md:hidden flex items-center gap-1">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => router.push("/search")}
              className="rounded-full h-9 w-9 text-muted-foreground"
              aria-label="Search page"
            >
              <Search size={18} />
            </Button>

            <Sheet open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
              <SheetTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  className="rounded-full h-9 w-9 text-muted-foreground"
                  aria-label="Open menu"
                >
                  <Menu size={20} />
                </Button>
              </SheetTrigger>
              <SheetContent
                side="left"
                className="w-72 p-0 bg-background border-r border-border"
              >
                {/* Maintain accessibility guidelines while hiding text structure */}
                <SheetHeader className="p-4 border-b border-border/50">
                  <SheetTitle className="text-left text-base font-bold">
                    Navigation Menu
                  </SheetTitle>
                </SheetHeader>
                <div className="h-[calc(100vh-4rem)] overflow-y-auto">
                  <LeftSidebar onClose={() => setMobileMenuOpen(false)} />
                </div>
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </div>
    </header>
  );
}
