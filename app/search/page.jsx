"use client";
import { useState, useEffect, useCallback, useRef } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { debounce } from "lodash";
import {
  Search,
  Filter,
  X,
  Clock,
  HelpCircle,
  Inbox,
  Calendar,
  User,
  Tag,
  Building2,
  SlidersHorizontal,
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "sonner";
import { GeneralPostCard } from "@/components/cards/GeneralPostCard";
import { StudyMaterialCard } from "@/components/cards/StudyMaterialCard";
import { AnnouncementCard } from "@/components/cards/AnnouncementCard";
import { EventCard } from "@/components/cards/EventCard";
import { QuestionCard } from "@/components/cards/QuestionCard";
import { PollCard } from "@/components/cards/PollCard";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";

const postTypes = [
  { value: "all", label: "All Types" },
  { value: "Study Material", label: "Study Material" },
  { value: "Announcement", label: "Announcement" },
  { value: "Event", label: "Event" },
  { value: "General", label: "General" },
  { value: "Question", label: "Question" },
  { value: "Poll", label: "Poll" },
];

const safeText = (value) => {
  if (!value) return "";
  if (typeof value === "string") return value;
  if (value && typeof value.getData === "function") return value.getData();
  return String(value);
};

const FilterFields = ({ filters, handleFilterChange }) => (
  <div className="space-y-5">
    <div className="space-y-1.5">
      <Label className="text-xs font-semibold tracking-wider uppercase text-muted-foreground">
        Post type
      </Label>
      <Select
        value={filters.postType}
        onValueChange={(v) => handleFilterChange("postType", v)}
      >
        <SelectTrigger className="rounded-xl h-10 bg-background">
          <SelectValue placeholder="All types" />
        </SelectTrigger>
        <SelectContent>
          {postTypes.map((type) => (
            <SelectItem key={type.value} value={type.value}>
              {type.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
    <div className="space-y-1.5">
      <Label className="text-xs font-semibold tracking-wider uppercase text-muted-foreground">
        Author name
      </Label>
      <Input
        placeholder="e.g., John Doe"
        value={filters.author}
        onChange={(e) => handleFilterChange("author", e.target.value)}
        className="rounded-xl h-10 bg-background"
      />
    </div>
    <div className="grid grid-cols-2 gap-3">
      <div className="space-y-1.5">
        <Label className="text-xs font-semibold tracking-wider uppercase text-muted-foreground">
          From date
        </Label>
        <Input
          type="date"
          value={filters.fromDate}
          onChange={(e) => handleFilterChange("fromDate", e.target.value)}
          className="rounded-xl h-10 bg-background text-sm"
        />
      </div>
      <div className="space-y-1.5">
        <Label className="text-xs font-semibold tracking-wider uppercase text-muted-foreground">
          To date
        </Label>
        <Input
          type="date"
          value={filters.toDate}
          onChange={(e) => handleFilterChange("toDate", e.target.value)}
          className="rounded-xl h-10 bg-background text-sm"
        />
      </div>
    </div>
    <div className="space-y-1.5">
      <Label className="text-xs font-semibold tracking-wider uppercase text-muted-foreground">
        Department
      </Label>
      <Input
        placeholder="e.g., Computer Science"
        value={filters.department}
        onChange={(e) => handleFilterChange("department", e.target.value)}
        className="rounded-xl h-10 bg-background"
      />
    </div>
    <div className="space-y-1.5">
      <Label className="text-xs font-semibold tracking-wider uppercase text-muted-foreground">
        Hashtag
      </Label>
      <div className="relative">
        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm text-muted-foreground font-mono">
          #
        </span>
        <Input
          placeholder="DSA2025"
          value={filters.hashtag}
          onChange={(e) => handleFilterChange("hashtag", e.target.value)}
          className="rounded-xl h-10 pl-7 bg-background"
        />
      </div>
    </div>
  </div>
);

export default function SearchPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [query, setQuery] = useState(searchParams.get("q") || "");
  const [filters, setFilters] = useState({
    postType: searchParams.get("postType") || "all",
    author: searchParams.get("author") || "",
    fromDate: searchParams.get("fromDate") || "",
    toDate: searchParams.get("toDate") || "",
    department: searchParams.get("department") || "",
    hashtag: searchParams.get("hashtag") || "",
  });
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showFilters, setShowFilters] = useState(false);
  const [recentSearches, setRecentSearches] = useState([]);
  const abortControllerRef = useRef(null);
  const isInitialMount = useRef(true);

  // Load recent searches from localStorage
  useEffect(() => {
    const stored = localStorage.getItem("recentSearches");
    if (stored) setRecentSearches(JSON.parse(stored));
  }, []);

  const saveRecentSearch = useCallback((searchTerm) => {
    if (!searchTerm.trim()) return;
    setRecentSearches((prev) => {
      const updated = [
        searchTerm,
        ...prev.filter((s) => s !== searchTerm),
      ].slice(0, 5);
      localStorage.setItem("recentSearches", JSON.stringify(updated));
      return updated;
    });
  }, []);

  // Sync URL with query & filters (after render)
  useEffect(() => {
    if (isInitialMount.current) {
      isInitialMount.current = false;
      return;
    }
    const params = new URLSearchParams();
    if (query) params.set("q", query);
    Object.entries(filters).forEach(([key, val]) => {
      if (val && val !== "all") params.set(key, val);
    });
    router.replace(`/search?${params.toString()}`, { scroll: false });
  }, [query, filters, router]);

  const performSearch = useCallback(
    debounce(async (searchQuery, searchFilters) => {
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
      const controller = new AbortController();
      abortControllerRef.current = controller;

      if (
        !searchQuery.trim() &&
        !searchFilters.author &&
        !searchFilters.hashtag &&
        !searchFilters.department
      ) {
        setResults([]);
        setLoading(false);
        return;
      }
      setLoading(true);
      try {
        const params = new URLSearchParams();
        if (searchQuery) params.append("q", searchQuery);
        if (searchFilters.postType !== "all")
          params.append("postType", searchFilters.postType);
        if (searchFilters.author) params.append("author", searchFilters.author);
        if (searchFilters.fromDate)
          params.append("fromDate", searchFilters.fromDate);
        if (searchFilters.toDate) params.append("toDate", searchFilters.toDate);
        if (searchFilters.department)
          params.append("department", searchFilters.department);
        if (searchFilters.hashtag)
          params.append("hashtag", searchFilters.hashtag);

        const response = await fetch(`/api/search?${params.toString()}`, {
          headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
          signal: controller.signal,
        });
        if (!response.ok) throw new Error("Search failed");
        const data = await response.json();

        const mapped = (data || []).map((post) => ({
          id: post.POST_ID,
          type: post.POST_TYPE,
          content: safeText(post.CONTENT),
          author: post.FULL_NAME,
          avatar: post.PROFILE_PIC_URL,
          timestamp: post.CREATED_AT,
          likes: post.LIKE_COUNT,
          comments: post.COMMENT_COUNT,
          user_liked: post.user_liked,
          media: post.MEDIA,
          title: post.TITLE,
          deadline: post.DEADLINE,
          urgent: post.URGENT,
          eventDate: post.EVENT_DATE,
          location: post.LOCATION,
          pollQuestion: post.POLL_QUESTION,
          score: post.SCORE,
          solved: post.SOLVED,
          pollOptions: post.POLL_OPTIONS,
          userVotedOptionId: post.USER_VOTED_OPTION_ID,
          userSemester: post.USER_SEMESTER,
          role: post.ROLE,
          department: post.DEPT_NAME,
        }));
        setResults(mapped);
      } catch (err) {
        if (err.name !== "AbortError") {
          console.error(err);
          toast.error("Search failed");
        }
      } finally {
        if (abortControllerRef.current === controller) {
          abortControllerRef.current = null;
        }
        setLoading(false);
      }
    }, 500),
    [],
  );

  useEffect(() => {
    performSearch(query, filters);
    return () => {
      performSearch.cancel();
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
    };
  }, [query, filters, performSearch]);

  const handleQueryChange = useCallback(
    (e) => {
      const newQuery = e.target.value;
      setQuery(newQuery);
      if (newQuery.trim()) saveRecentSearch(newQuery);
    },
    [saveRecentSearch],
  );

  const handleFilterChange = useCallback((key, value) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
  }, []);

  const clearFilters = useCallback(() => {
    setFilters({
      postType: "all",
      author: "",
      fromDate: "",
      toDate: "",
      department: "",
      hashtag: "",
    });
    setQuery("");
  }, []);

  const activeFiltersCount = Object.entries(filters).filter(
    ([k, v]) => v && v !== "all",
  ).length;

  const renderCard = useCallback((post) => {
    const props = { data: post, onLike: () => {} };
    switch (post.type) {
      case "Study Material":
        return <StudyMaterialCard key={post.id} {...props} />;
      case "Announcement":
        return <AnnouncementCard key={post.id} {...props} />;
      case "Event":
        return <EventCard key={post.id} {...props} />;
      case "Question":
        return <QuestionCard key={post.id} {...props} />;
      case "Poll":
        return <PollCard key={post.id} {...props} />;
      default:
        return <GeneralPostCard key={post.id} {...props} />;
    }
  }, []);

  return (
    <div className="container max-w-6xl mx-auto py-6 md:py-10 px-4">
      <div className="mb-6 space-y-1">
        <h1 className="text-2xl md:text-3xl font-bold tracking-tight">
          Search
        </h1>
        <p className="text-sm text-muted-foreground">
          Explore campus posts, resources, and event parameters.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8 items-start">
        <div className="lg:col-span-3 space-y-5">
          <div className="flex gap-2.5">
            <div className="relative flex-1 group">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground group-focus-within:text-primary transition-colors" />
              <Input
                type="text"
                placeholder="Search keywords, study materials, polls..."
                value={query}
                onChange={handleQueryChange}
                className="pl-10 pr-10 h-11 rounded-xl bg-background border shadow-sm focus-visible:ring-1 transition-all"
              />
              {query && (
                <button
                  onClick={() => setQuery("")}
                  className="absolute right-3 top-1/2 -translate-y-1/2 p-1 rounded-full hover:bg-muted transition-colors"
                >
                  <X className="w-3.5 h-3.5 text-muted-foreground" />
                </button>
              )}
            </div>

            <div className="lg:hidden">
              <Sheet open={showFilters} onOpenChange={setShowFilters}>
                <SheetTrigger asChild>
                  <Button
                    variant="outline"
                    className="h-11 px-4 rounded-xl gap-2 relative shadow-sm"
                  >
                    <Filter className="w-4 h-4 text-muted-foreground" />
                    {activeFiltersCount > 0 && (
                      <span className="absolute -top-1.5 -right-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-primary text-[10px] font-bold text-primary-foreground">
                        {activeFiltersCount}
                      </span>
                    )}
                  </Button>
                </SheetTrigger>
                <SheetContent
                  side="bottom"
                  className="rounded-t-2xl max-h-[85vh] flex flex-col justify-between px-6 pb-6"
                >
                  <div className="overflow-y-auto pt-2 pb-4 space-y-6">
                    <SheetHeader className="border-b pb-3">
                      <SheetTitle className="text-lg font-bold flex items-center gap-2">
                        <SlidersHorizontal className="w-4 h-4" /> Filter Options
                      </SheetTitle>
                    </SheetHeader>
                    <FilterFields
                      filters={filters}
                      handleFilterChange={handleFilterChange}
                    />
                  </div>
                  <div className="border-t pt-4 flex gap-3">
                    <Button
                      variant="outline"
                      onClick={clearFilters}
                      className="flex-1 h-11 rounded-xl"
                      disabled={activeFiltersCount === 0}
                    >
                      Reset
                    </Button>
                    <Button
                      onClick={() => setShowFilters(false)}
                      className="flex-1 h-11 rounded-xl"
                    >
                      Apply Filters
                    </Button>
                  </div>
                </SheetContent>
              </Sheet>
            </div>
          </div>

          {activeFiltersCount > 0 && (
            <div className="flex flex-wrap gap-1.5 items-center bg-muted/40 p-2 rounded-xl border border-dashed">
              <span className="text-xs font-medium text-muted-foreground ml-1">
                Active filters:
              </span>
              {filters.postType !== "all" && (
                <Badge
                  variant="secondary"
                  className="pl-2 pr-1 py-1 rounded-lg text-xs gap-1 bg-background border"
                >
                  <Inbox className="w-3 h-3 text-muted-foreground" /> Type:{" "}
                  {filters.postType}
                  <X
                    onClick={() => handleFilterChange("postType", "all")}
                    className="w-3 h-3 ml-1 cursor-pointer"
                  />
                </Badge>
              )}
              {filters.author && (
                <Badge
                  variant="secondary"
                  className="pl-2 pr-1 py-1 rounded-lg text-xs gap-1 bg-background border"
                >
                  <User className="w-3 h-3 text-muted-foreground" />{" "}
                  {filters.author}
                  <X
                    onClick={() => handleFilterChange("author", "")}
                    className="w-3 h-3 ml-1 cursor-pointer"
                  />
                </Badge>
              )}
              {(filters.fromDate || filters.toDate) && (
                <Badge
                  variant="secondary"
                  className="pl-2 pr-1 py-1 rounded-lg text-xs gap-1 bg-background border"
                >
                  <Calendar className="w-3 h-3 text-muted-foreground" /> Date
                  Range
                  <X
                    onClick={() => {
                      handleFilterChange("fromDate", "");
                      handleFilterChange("toDate", "");
                    }}
                    className="w-3 h-3 ml-1 cursor-pointer"
                  />
                </Badge>
              )}
              {filters.department && (
                <Badge
                  variant="secondary"
                  className="pl-2 pr-1 py-1 rounded-lg text-xs gap-1 bg-background border"
                >
                  <Building2 className="w-3 h-3 text-muted-foreground" />{" "}
                  {filters.department}
                  <X
                    onClick={() => handleFilterChange("department", "")}
                    className="w-3 h-3 ml-1 cursor-pointer"
                  />
                </Badge>
              )}
              {filters.hashtag && (
                <Badge
                  variant="secondary"
                  className="pl-2 pr-1 py-1 rounded-lg text-xs gap-1 bg-background border"
                >
                  <Tag className="w-3 h-3 text-muted-foreground" /> #
                  {filters.hashtag}
                  <X
                    onClick={() => handleFilterChange("hashtag", "")}
                    className="w-3 h-3 ml-1 cursor-pointer"
                  />
                </Badge>
              )}
              <Button
                variant="ghost"
                onClick={clearFilters}
                className="h-7 px-2 text-xs text-muted-foreground hover:text-destructive"
              >
                Clear All
              </Button>
            </div>
          )}

          {!query && recentSearches.length > 0 && (
            <Card className="shadow-none border bg-muted/20 rounded-xl">
              <CardContent className="p-3.5 flex flex-col gap-2">
                <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5" /> Recent Searches
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {recentSearches.map((term) => (
                    <Badge
                      key={term}
                      variant="outline"
                      className="bg-background hover:bg-secondary border text-xs font-normal py-1 px-2.5 rounded-lg cursor-pointer transition-colors"
                      onClick={() => {
                        setQuery(term);
                        saveRecentSearch(term);
                      }}
                    >
                      {term}
                    </Badge>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          {loading ? (
            <div className="space-y-6">
              {[1, 2].map((i) => (
                <div
                  key={i}
                  className="space-y-4 p-5 border rounded-2xl bg-card"
                >
                  <div className="flex items-center gap-3">
                    <Skeleton className="h-10 w-10 rounded-full" />
                    <div className="space-y-2">
                      <Skeleton className="h-4 w-28" />
                      <Skeleton className="h-3 w-16" />
                    </div>
                  </div>
                  <Skeleton className="h-40 w-full rounded-xl" />
                </div>
              ))}
            </div>
          ) : results.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-20 text-center border border-dashed rounded-2xl bg-muted/5 p-6">
              {query || activeFiltersCount > 0 ? (
                <>
                  <div className="p-4 bg-muted rounded-full mb-3 text-muted-foreground/60">
                    <Inbox className="w-7 h-7" />
                  </div>
                  <h3 className="text-base font-semibold">
                    No data matches criteria
                  </h3>
                  <p className="text-sm text-muted-foreground max-w-xs mt-1">
                    Try removing specifics, widening date fields, or shortening
                    search words.
                  </p>
                </>
              ) : (
                <>
                  <div className="p-4 bg-muted rounded-full mb-3 text-muted-foreground/60">
                    <HelpCircle className="w-7 h-7" />
                  </div>
                  <h3 className="text-base font-semibold">
                    Discover Feed Content
                  </h3>
                  <p className="text-sm text-muted-foreground max-w-xs mt-1">
                    Type text keywords above or assign structural filters on the
                    side panel to scan items.
                  </p>
                </>
              )}
            </div>
          ) : (
            <div className="space-y-6">{results.map(renderCard)}</div>
          )}
        </div>

        <div className="hidden lg:block lg:col-span-1 sticky top-6">
          <Card className="rounded-xl border shadow-sm bg-card overflow-hidden">
            <div className="p-4 border-b bg-muted/10 flex justify-between items-center">
              <h3 className="text-sm font-bold tracking-tight flex items-center gap-2">
                <SlidersHorizontal className="w-3.5 h-3.5 text-muted-foreground" />{" "}
                Filter Parameters
              </h3>
              {activeFiltersCount > 0 && (
                <Button
                  variant="link"
                  onClick={clearFilters}
                  className="h-auto p-0 text-xs text-muted-foreground hover:text-destructive"
                >
                  Reset
                </Button>
              )}
            </div>
            <CardContent className="p-5">
              <FilterFields
                filters={filters}
                handleFilterChange={handleFilterChange}
              />
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
