"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { LeftSidebar } from "@/components/layout/LeftSidebar";
import { RightSidebar } from "@/components/layout/RightSidebar";
import { TopNavbar } from "@/components/layout/TopNavbar";
import { MobileBottomNav } from "@/components/layout/MobileBottomNav";
import { SmartFeed } from "@/components/feed/SmartFeed";
import { CreatePost } from "@/components/feed/CreatePost";
import { FeedTabs } from "@/components/feed/FeedTabs";
// import { StoriesCarousel } from "@/components/feed/StoriesCarousel";

export default function FeedPage() {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(true);
  const [refreshKey, setRefreshKey] = useState(0);

  const handlePostCreated = () => {
    setRefreshKey((prev) => prev + 1);
  };


  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) router.push("/login");
    else setIsLoading(false);
  }, [router]);

  if (isLoading)
    return (
      <div className="flex items-center justify-center h-screen">
        Loading UniSphere...
      </div>
    );

  return (
    <div className="min-h-screen bg-transparent">
      <TopNavbar />
      <div className="flex pt-16">
        <LeftSidebar />
        <main className="flex-1 max-w-2xl mx-auto px-4 py-6 space-y-6">
          {/* <StoriesCarousel /> */}
          {/* <CreatePost /> */}
          <CreatePost onPostCreated={handlePostCreated} />
          <FeedTabs />
          <SmartFeed refreshKey={refreshKey} />
          {/* <SmartFeed /> */}
        </main>
        <RightSidebar />
      </div>
      <MobileBottomNav />
    </div>
  );
}
