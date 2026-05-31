// components/layout/Navbar.tsx
"use client";

import Link from "next/link";
import Image from "next/image";
import { useTheme } from "next-themes";
import { useState, useEffect } from "react";
import { Moon, Sun, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";

export function Navbar() {
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const logoSrc = mounted
    ? theme === "dark"
      ? "/unishpere_dark_mode.svg"
      : "/unishpere_light_mode.svg"
    : "/unishpere_light_mode.svg";

  return (
    <header className="fixed inset-x-0 top-4 z-50 flex justify-center px-4">
      <div className="w-full max-w-7xl">
        <div className="flex h-16 items-center justify-between rounded-2xl border border-border/50 bg-background/10 px-8 backdrop-blur-3xl shadow-lg shadow-black/5">
          {/* Logo - fixed height, auto width */}
          <Link href="/" className="flex shrink-0 items-center">
            <Image
              src={logoSrc}
              alt="UniSphere Logo"
              width={0}
              height={0}
              priority
              className="h-60 w-auto dark:pt-3 pt-9"
              style={{ width: "auto", height: "240px" }}
            />
          </Link>

          {/* Navigation (unchanged) */}
          <nav className="hidden md:flex items-center gap-8">
            {["Features", "Communities", "Events", "About"].map((item) => (
              <Link
                key={item}
                href={`#${item.toLowerCase()}`}
                className="relative text-sm font-medium text-muted-foreground transition-colors hover:text-foreground after:absolute after:left-0 after:-bottom-1 after:h-px after:w-0 after:bg-primary after:transition-all hover:after:w-full"
              >
                {item}
              </Link>
            ))}
          </nav>

          {/* Actions (unchanged) */}
          <div className="flex items-center gap-2">
            {/* <Button
              variant="ghost"
              size="icon"
              onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
              aria-label="Toggle theme"
              className="rounded-xl"
            >
              {mounted &&
                (theme === "dark" ? (
                  <Sun className="h-4 w-4" />
                ) : (
                  <Moon className="h-4 w-4" />
                ))}
            </Button> */}

            <Button
              variant="ghost"
              asChild
              className="hidden sm:flex rounded-xl"
            >
              <Link href="/login">Sign In</Link>
            </Button>

            <Button
              asChild
              className="rounded-xl shadow-lg shadow-primary/20 transition-all hover:scale-[1.02]"
            >
              <Link href="/register">
                Get Started
                <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
          </div>
        </div>
      </div>
    </header>
  );
}
