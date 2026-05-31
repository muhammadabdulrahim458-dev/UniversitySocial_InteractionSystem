"use client";

import { useState, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { LeftSidebar } from "@/components/layout/LeftSidebar";
import { RightSidebar } from "@/components/layout/RightSidebar";
import { TopNavbar } from "@/components/layout/TopNavbar";
import { MobileBottomNav } from "@/components/layout/MobileBottomNav";
import { SmartFeed } from "@/components/feed/SmartFeed";
import { CreatePost } from "@/components/feed/CreatePost";
import { FeedTabs } from "@/components/feed/FeedTabs";

export default function FeedPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [isLoading, setIsLoading] = useState(true);
  const [refreshKey, setRefreshKey] = useState(0);
  const highlightPostId = searchParams.get("postId");
  const [activeTab, setActiveTab] = useState("All");
  const [createModalOpen, setCreateModalOpen] = useState(false);

  const handlePostCreated = () => {
    setRefreshKey((prev) => prev + 1);
    setCreateModalOpen(false);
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
    <div className="your-feed-container min-h-screen bg-background">
      <TopNavbar />
      <div className="flex pt-16">
        <LeftSidebar onCreateClick={() => setCreateModalOpen(true)} />
        <main className=" flex-1 max-w-sm sm:max-w-3xl mx-auto px-4 py-6 space-y-6 ">
          {/* No inline CreatePost – just the tabs and feed */}
          <div className="sticky top-16 z-10 bg-background/95 backdrop-blur-sm pb-2 -mt-2 pt-2 mx-auto">
            <FeedTabs value={activeTab} onValueChange={setActiveTab} />
          </div>
          <SmartFeed
            filterType={activeTab}
            refreshKey={refreshKey}
            highlightPostId={highlightPostId}
          />
        </main>
        <RightSidebar />
      </div>
      <MobileBottomNav onCreateClick={() => setCreateModalOpen(true)} />

      {/* Controlled CreatePost modal */}
      <CreatePost
        open={createModalOpen}
        onOpenChange={setCreateModalOpen}
        onPostCreated={handlePostCreated}
      />
    </div>
  );
}
