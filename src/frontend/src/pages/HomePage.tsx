import { Skeleton } from "@/components/ui/skeleton";
import { Link } from "@tanstack/react-router";
import { ArrowUp, Clock, Flame, TrendingUp, Users } from "lucide-react";
import { useMemo, useState } from "react";
import PostCard from "../components/PostCard";
import { useAuth } from "../context/AuthContext";
import {
  useAllThreads,
  useCommunities,
  useHomeThreads,
  useMyCommunities,
} from "../hooks/useBackend";
import type { Thread } from "../types";

type FeedTab = "home" | "all";
type SortMode = "hot" | "new" | "top";

const SORT_OPTIONS: { value: SortMode; label: string; Icon: typeof Flame }[] = [
  { value: "hot", label: "Hot", Icon: Flame },
  { value: "new", label: "New", Icon: Clock },
  { value: "top", label: "Top", Icon: ArrowUp },
];

function sortThreads(threads: Thread[], mode: SortMode): Thread[] {
  const arr = [...threads];
  if (mode === "new") {
    return arr.sort((a, b) => Number(b.createdAt) - Number(a.createdAt));
  }
  if (mode === "top") {
    return arr.sort(
      (a, b) =>
        Number(b.upvotes) -
        Number(b.downvotes) -
        (Number(a.upvotes) - Number(a.downvotes)),
    );
  }
  // hot: score = upvotes - downvotes, decayed by time
  return arr.sort((a, b) => {
    const ageA =
      (Date.now() / 1000 - Number(a.createdAt) / 1_000_000_000 + 2) / 3600;
    const ageB =
      (Date.now() / 1000 - Number(b.createdAt) / 1_000_000_000 + 2) / 3600;
    const scoreA = (Number(a.upvotes) - Number(a.downvotes)) / ageA ** 1.5;
    const scoreB = (Number(b.upvotes) - Number(b.downvotes)) / ageB ** 1.5;
    return scoreB - scoreA;
  });
}

function FeedSkeletons() {
  return (
    <div className="space-y-2.5">
      {["s1", "s2", "s3", "s4", "s5"].map((k) => (
        <div
          key={k}
          className="flex gap-3 p-3 bg-card border border-border rounded"
        >
          <div className="flex-shrink-0 flex flex-col items-center gap-1 pt-0.5">
            <Skeleton className="h-6 w-6 rounded" />
            <Skeleton className="h-4 w-6 rounded" />
            <Skeleton className="h-6 w-6 rounded" />
          </div>
          <div className="flex-1 space-y-2">
            <Skeleton className="h-3 w-32 rounded" />
            <Skeleton className="h-4 w-3/4 rounded" />
            <Skeleton className="h-3 w-1/2 rounded" />
          </div>
        </div>
      ))}
    </div>
  );
}

export default function HomePage() {
  const { isLoggedIn } = useAuth();
  const [tab, setTab] = useState<FeedTab>(isLoggedIn ? "home" : "all");
  // When auth state changes (login/logout), switch to the appropriate default tab
  // Note: useState only initialises once; if isLoggedIn changes after mount the tab
  // is intentionally not reset so the user retains their manual selection.
  const [sortMode, setSortMode] = useState<SortMode>("hot");

  const { data: homeThreads, isLoading: homeLoading } = useHomeThreads();
  const { data: allThreads, isLoading: allLoading } = useAllThreads();
  const { data: communities } = useCommunities();
  const { data: myCommunities } = useMyCommunities();

  const communityMap = useMemo(() => {
    const map = new Map<string, string>();
    for (const c of communities ?? []) {
      map.set(c.id.toString(), c.name);
    }
    return map;
  }, [communities]);

  const rawThreads = tab === "home" ? homeThreads : allThreads;
  const isLoading = tab === "home" ? homeLoading : allLoading;
  const sortedThreads = useMemo(
    () => sortThreads(rawThreads ?? [], sortMode),
    [rawThreads, sortMode],
  );

  const hasJoinedCommunities = (myCommunities?.length ?? 0) > 0;

  return (
    <div className="space-y-3" data-ocid="home-page">
      {/* Tab bar */}
      <div className="flex items-center gap-1 border-b border-border pb-0">
        <button
          type="button"
          onClick={() => setTab("home")}
          className={`px-4 py-2.5 text-sm font-semibold transition-colors border-b-2 -mb-px ${
            tab === "home"
              ? "border-primary text-primary"
              : "border-transparent text-muted-foreground hover:text-foreground"
          }`}
          data-ocid="tab-home"
        >
          <span className="flex items-center gap-1.5">
            <Users className="w-3.5 h-3.5" />
            Home
          </span>
        </button>
        <button
          type="button"
          onClick={() => setTab("all")}
          className={`px-4 py-2.5 text-sm font-semibold transition-colors border-b-2 -mb-px ${
            tab === "all"
              ? "border-primary text-primary"
              : "border-transparent text-muted-foreground hover:text-foreground"
          }`}
          data-ocid="tab-all"
        >
          <span className="flex items-center gap-1.5">
            <TrendingUp className="w-3.5 h-3.5" />
            All
          </span>
        </button>
      </div>

      {/* Sort bar */}
      <div className="flex items-center gap-1 bg-card border border-border rounded px-3 py-2">
        {SORT_OPTIONS.map(({ value, label, Icon }) => (
          <button
            key={value}
            type="button"
            onClick={() => setSortMode(value)}
            className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded transition-colors ${
              sortMode === value
                ? "bg-primary/15 text-primary"
                : "text-muted-foreground hover:bg-muted hover:text-foreground"
            }`}
            data-ocid={`sort-${value}`}
          >
            <Icon className="w-3.5 h-3.5" />
            {label}
          </button>
        ))}
      </div>

      {/* Feed content */}
      {isLoading ? (
        <FeedSkeletons />
      ) : tab === "home" && !hasJoinedCommunities ? (
        /* Home empty state — no communities joined */
        <div
          className="flex flex-col items-center justify-center py-20 text-center bg-card border border-border rounded-lg"
          data-ocid="empty-feed-no-communities"
        >
          <div className="w-20 h-20 rounded-full bg-primary/10 flex items-center justify-center mb-5">
            <Users className="w-9 h-9 text-primary" />
          </div>
          <h2 className="text-xl font-bold text-foreground mb-2">
            Your home feed is empty
          </h2>
          <p className="text-sm text-muted-foreground max-w-xs mb-6 leading-relaxed">
            Join communities you're interested in — posts from those communities
            will show up here.
          </p>
          <Link
            to="/communities"
            search={{ q: undefined }}
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-primary text-primary-foreground text-sm font-semibold rounded hover:opacity-90 transition-opacity"
            data-ocid="explore-communities-cta"
          >
            <TrendingUp className="w-4 h-4" />
            Explore communities
          </Link>
        </div>
      ) : sortedThreads.length > 0 ? (
        <div className="space-y-2.5" data-ocid="thread-list">
          {sortedThreads.map((thread: Thread) => (
            <PostCard
              key={thread.id.toString()}
              thread={thread}
              communityName={communityMap.get(thread.communityId.toString())}
              showCommunity
            />
          ))}
        </div>
      ) : (
        /* All posts empty state */
        <div
          className="flex flex-col items-center justify-center py-20 text-center bg-card border border-border rounded-lg"
          data-ocid="empty-feed-all"
        >
          <div className="w-20 h-20 rounded-full bg-muted flex items-center justify-center mb-5">
            <TrendingUp className="w-9 h-9 text-muted-foreground" />
          </div>
          <h2 className="text-xl font-bold text-foreground mb-2">
            No posts yet
          </h2>
          <p className="text-sm text-muted-foreground max-w-xs mb-6 leading-relaxed">
            Be the first to post something. Find a community or create your own.
          </p>
          <Link
            to="/communities"
            search={{ q: undefined }}
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-primary text-primary-foreground text-sm font-semibold rounded hover:opacity-90 transition-opacity"
            data-ocid="explore-communities-cta-all"
          >
            Find communities
          </Link>
        </div>
      )}
    </div>
  );
}
