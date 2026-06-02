"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight, Menu, X } from "lucide-react";
import { Button } from "@/components/ui/button";

export function Navbar() {
  const [isOpen, setIsOpen] = useState(false);

  const navItems = [
    { label: "Features", href: "#features" },
    { label: "Communities", href: "#communities" },
    { label: "Events", href: "#events" },
    { label: "About", href: "#about" },
  ];

  return (
    <header className="fixed inset-x-0 top-4 z-50 flex justify-center px-4">
      <div className="w-full max-w-7xl relative">
        <div className="flex h-16 items-center justify-between rounded-2xl border border-white/10 bg-black/20 px-6 sm:px-8 backdrop-blur-md shadow-xl shadow-black/20">
          {/* Logo */}
          <Link href="/" className="flex shrink-0 items-center">
            <Image
              src="/unishpere_dark_mode.svg"
              alt="UniSphere Logo"
              width={140}
              height={32}
              priority
              className="h-60 pt-4 w-auto object-contain"
            />
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center gap-8">
            {navItems.map((item) => (
              <Link
                key={item.label}
                href={item.href}
                className="relative text-sm font-medium text-zinc-400 transition-colors hover:text-white after:absolute after:left-0 after:-bottom-1 after:h-px after:w-0 after:bg-primary after:transition-all hover:after:w-full"
              >
                {item.label}
              </Link>
            ))}
          </nav>

          {/* Actions Desk & Hamburger Controls */}
          <div className="flex items-center gap-3">
            <Button
              variant="ghost"
              asChild
              className="hidden sm:flex rounded-xl text-zinc-300 hover:text-white hover:bg-white/5"
            >
              <Link href="/login">Sign In</Link>
            </Button>

            <Button
              asChild
              className="hidden md:flex rounded-xl bg-primary text-primary-foreground shadow-lg shadow-primary/20 transition-all hover:scale-[1.01] active:scale-[0.99]"
            >
              <Link href="/register">
                Get Started
                <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>

            {/* Mobile Menu Button Toggle */}
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setIsOpen(!isOpen)}
              className="md:hidden rounded-xl text-zinc-300 hover:text-white hover:bg-white/5"
              aria-label="Toggle Menu"
            >
              {isOpen ? (
                <X className="h-5 w-5" />
              ) : (
                <Menu className="h-5 w-5" />
              )}
            </Button>
          </div>
        </div>

        {/* Mobile Dropdown Menu Drawer */}
        {isOpen && (
          <div className="absolute top-20 left-0 right-0 md:hidden z-50 flex flex-col p-6 rounded-2xl border border-white/10 bg-zinc-950/90 backdrop-blur-xl shadow-2xl animate-in fade-in slide-in-from-top-4 duration-200">
            <nav className="flex flex-col gap-4">
              {navItems.map((item) => (
                <Link
                  key={item.label}
                  href={item.href}
                  onClick={() => setIsOpen(false)}
                  className="text-base font-medium text-zinc-300 transition-colors hover:text-white py-1"
                >
                  {item.label}
                </Link>
              ))}

              <div className="h-px bg-white/10 my-2" />

              <div className="flex flex-col sm:flex-row gap-3 pt-2">
                <Button
                  variant="outline"
                  asChild
                  onClick={() => setIsOpen(false)}
                  className="w-full rounded-xl border-white/10 bg-white/5 text-white hover:bg-white/10"
                >
                  <Link href="/login" className="justify-center">
                    Sign In
                  </Link>
                </Button>

                <Button
                  asChild
                  onClick={() => setIsOpen(false)}
                  className="w-full rounded-xl bg-primary text-primary-foreground"
                >
                  <Link href="/register" className="justify-center">
                    Get Started
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </Link>
                </Button>
              </div>
            </nav>
          </div>
        )}
      </div>
    </header>
  );
}
