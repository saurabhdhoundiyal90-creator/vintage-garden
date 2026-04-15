import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { cn, formatRelativeTime } from "@/lib/utils";
import { Link, useParams } from "@tanstack/react-router";
import {
  Calendar,
  Crown,
  FileText,
  Flame,
  Loader2,
  PenSquare,
  Shield,
  Sparkles,
  TrendingUp,
  Users,
} from "lucide-react";
import { useMemo, useState } from "react";
import { toast } from "sonner";
import PostCard from "../components/PostCard";
import { useAuth } from "../context/AuthContext";
import {
  useCommunities,
  useJoinCommunity,
  useLeaveCommunity,
  useListThreadsByCommunity,
} from "../hooks/useBackend";
import type { Community, Thread } from "../types";

type SortMode = "hot" | "new" | "top";

const SORT_OPTIONS: {
  value: SortMode;
  label: string;
  Icon: React.FC<{ className?: string }>;
}[] = [
  { value: "hot", label: "Hot", Icon: Flame },
  { value: "new", label: "New", Icon: Sparkles },
  { value: "top", label: "Top", Icon: TrendingUp },
];

function sortThreads(threads: Thread[], mode: SortMode): Thread[] {
  return [...threads].sort((a, b) => {
    if (mode === "new") return Number(b.createdAt - a.createdAt);
    if (mode === "top")
      return Number(b.upvotes - b.downvotes - (a.upvotes - a.downvotes));
    // hot: weighted score + recency
    const scoreA = Number(a.upvotes - a.downvotes);
    const scoreB = Number(b.upvotes - b.downvotes);
    const ageA = Number(a.createdAt / 1_000_000n);
    const ageB = Number(b.createdAt / 1_000_000n);
    return scoreB - scoreA + (ageB - ageA) / 10_000_000;
  });
}

function communityHue(name: string): number {
  let h = 0;
  for (let i = 0; i < name.length; i++) h = (h * 31 + name.charCodeAt(i)) % 360;
  return h;
}

function CommunityBanner({ name }: { name: string }) {
  const hue = communityHue(name);
  return (
    <div
      className="h-16 w-full"
      style={{
        background: `linear-gradient(135deg, oklch(0.35 0.18 ${hue}) 0%, oklch(0.22 0.12 ${(hue + 60) % 360}) 100%)`,
      }}
    />
  );
}

function CommunityAvatar({
  name,
  size = "md",
}: {
  name: string;
  size?: "sm" | "md" | "lg";
}) {
  const hue = communityHue(name);
  const sizeMap = {
    sm: "w-8 h-8 text-sm",
    md: "w-12 h-12 text-lg",
    lg: "w-16 h-16 text-2xl",
  };
  return (
    <div
      className={cn(
        "rounded-full flex items-center justify-center font-bold text-white border-2 border-background flex-shrink-0",
        sizeMap[size],
      )}
      style={{ background: `oklch(0.55 0.2 ${hue})` }}
    >
      {name.charAt(0).toUpperCase()}
    </div>
  );
}

function CommunityPageSkeleton() {
  return (
    <div className="space-y-4" data-ocid="community-loading">
      <div className="bg-card border border-border rounded overflow-hidden">
        <Skeleton className="h-16 w-full rounded-none" />
        <div className="px-4 pb-4 pt-2">
          <div className="flex items-end gap-3 -mt-6 mb-3">
            <Skeleton className="w-12 h-12 rounded-full" />
            <Skeleton className="h-5 w-40 mt-4" />
          </div>
          <Skeleton className="h-4 w-full mb-2" />
          <Skeleton className="h-4 w-2/3" />
        </div>
      </div>
      {["p1", "p2", "p3"].map((k) => (
        <Skeleton key={k} className="h-24 w-full rounded" />
      ))}
    </div>
  );
}

function CommunitySidebar({
  community,
  isMember,
  isLoggedIn,
  onJoin,
  onLeave,
  joining,
  leaving,
}: {
  community: Community;
  isMember: boolean;
  isLoggedIn: boolean;
  onJoin: () => void;
  onLeave: () => void;
  joining: boolean;
  leaving: boolean;
}) {
  return (
    <aside
      className="hidden lg:block w-72 flex-shrink-0 space-y-3"
      data-ocid="community-sidebar"
    >
      {/* About */}
      <div className="bg-card border border-border rounded p-4 space-y-3">
        <h3 className="text-xs font-bold text-muted-foreground uppercase tracking-wider">
          About r/{community.name}
        </h3>
        <p className="text-sm text-foreground leading-relaxed">
          {community.description || "A community on Vintage Garden."}
        </p>
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <Users className="w-4 h-4 text-primary flex-shrink-0" />
          <span>
            <strong className="text-foreground">
              {community.members.length.toLocaleString()}
            </strong>{" "}
            members
          </span>
        </div>
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <Calendar className="w-4 h-4 flex-shrink-0" />
          <span>Created {formatRelativeTime(community.createdAt)}</span>
        </div>
        <div className="border-t border-border pt-3 space-y-2">
          {isLoggedIn ? (
            isMember ? (
              <Button
                variant="outline"
                size="sm"
                className="w-full"
                onClick={onLeave}
                disabled={leaving}
                data-ocid="leave-community-btn"
              >
                {leaving && (
                  <Loader2 className="w-3.5 h-3.5 mr-1.5 animate-spin" />
                )}
                Leave Community
              </Button>
            ) : (
              <Button
                size="sm"
                className="w-full"
                onClick={onJoin}
                disabled={joining}
                data-ocid="join-community-btn"
              >
                {joining && (
                  <Loader2 className="w-3.5 h-3.5 mr-1.5 animate-spin" />
                )}
                Join Community
              </Button>
            )
          ) : (
            <p className="text-xs text-muted-foreground text-center">
              Log in to join this community
            </p>
          )}
          <Link
            to="/submit"
            search={{ community: community.name }}
            className="flex items-center justify-center gap-2 w-full rounded border border-primary/50 text-primary hover:bg-primary/10 transition-colors text-sm font-medium py-2"
            data-ocid="create-post-sidebar-link"
          >
            <PenSquare className="w-4 h-4" />
            Create Post
          </Link>
        </div>
      </div>

      {/* Moderators */}
      <div className="bg-card border border-border rounded p-4 space-y-3">
        <h3 className="text-xs font-bold text-muted-foreground uppercase tracking-wider flex items-center gap-1.5">
          <Shield className="w-3.5 h-3.5" />
          Moderators
        </h3>
        <div className="space-y-2">
          {community.moderators.length === 0 ? (
            <div className="flex items-center gap-2 text-sm">
              <Crown className="w-3.5 h-3.5 text-primary flex-shrink-0" />
              <span className="font-mono text-xs text-muted-foreground truncate">
                u/{community.creator.toString().slice(0, 14)}…
              </span>
            </div>
          ) : (
            community.moderators.slice(0, 5).map((mod) => (
              <div key={mod.toString()} className="flex items-center gap-2">
                <Crown className="w-3.5 h-3.5 text-primary flex-shrink-0" />
                <span className="font-mono text-xs text-muted-foreground truncate">
                  u/{mod.toString().slice(0, 14)}…
                </span>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Rules */}
      <div className="bg-card border border-border rounded p-4 space-y-2">
        <h3 className="text-xs font-bold text-muted-foreground uppercase tracking-wider flex items-center gap-1.5">
          <FileText className="w-3.5 h-3.5" />
          Community Rules
        </h3>
        <ol className="space-y-1.5">
          {[
            { id: "r1", text: "Be respectful to all members" },
            { id: "r2", text: "No spam or self-promotion" },
            { id: "r3", text: "Stay on topic" },
            { id: "r4", text: "No harassment or hate speech" },
          ].map(({ id, text }, i) => (
            <li key={id} className="flex gap-2 text-xs text-muted-foreground">
              <span className="text-primary font-semibold">{i + 1}.</span>
              <span>{text}</span>
            </li>
          ))}
        </ol>
      </div>
    </aside>
  );
}

export default function CommunityPage() {
  const { communityName } = useParams({ from: "/r/$communityName" });
  const { isLoggedIn, identity } = useAuth();
  const [sortMode, setSortMode] = useState<SortMode>("hot");

  const { data: allCommunities, isLoading: commLoading } = useCommunities();
  const community = useMemo(
    () => allCommunities?.find((c) => c.name === communityName) ?? null,
    [allCommunities, communityName],
  );

  const { data: rawThreads, isLoading: threadsLoading } =
    useListThreadsByCommunity(community?.id ?? null);

  const threads = useMemo(
    () => sortThreads(rawThreads ?? [], sortMode),
    [rawThreads, sortMode],
  );

  const isMember = useMemo(() => {
    if (!community || !identity) return false;
    const myPrincipal = identity.getPrincipal().toString();
    return community.members.some((m) => m.toString() === myPrincipal);
  }, [community, identity]);

  const joinMutation = useJoinCommunity();
  const leaveMutation = useLeaveCommunity();

  const handleJoin = () => {
    if (!community) return;
    joinMutation.mutate(community.id, {
      onSuccess: (res) => {
        if (res.__kind__ === "err") toast.error(res.err);
        else toast.success(`Joined r/${community.name}!`);
      },
      onError: () => toast.error("Failed to join. Try again."),
    });
  };

  const handleLeave = () => {
    if (!community) return;
    leaveMutation.mutate(community.id, {
      onSuccess: (res) => {
        if (res.__kind__ === "err") toast.error(res.err);
        else toast.success(`Left r/${community.name}`);
      },
      onError: () => toast.error("Failed to leave. Try again."),
    });
  };

  if (commLoading) return <CommunityPageSkeleton />;

  if (!community) {
    return (
      <div
        className="flex flex-col items-center justify-center py-20 text-center"
        data-ocid="community-not-found"
      >
        <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center mb-4">
          <Users className="w-8 h-8 text-muted-foreground" />
        </div>
        <h1 className="text-xl font-bold text-foreground mb-2">
          Community not found
        </h1>
        <p className="text-sm text-muted-foreground mb-4">
          r/{communityName} doesn't exist or may have been removed.
        </p>
        <Link
          to="/communities"
          search={{ q: undefined }}
          className="text-sm text-primary hover:underline font-medium"
        >
          Browse all communities →
        </Link>
      </div>
    );
  }

  return (
    <div className="flex gap-6" data-ocid="community-page">
      {/* Main column */}
      <div className="flex-1 min-w-0 space-y-4">
        {/* Header card */}
        <div
          className="bg-card border border-border rounded overflow-hidden"
          data-ocid="community-header"
        >
          <CommunityBanner name={community.name} />
          <div className="px-4 pb-4">
            <div className="flex items-end justify-between gap-3 -mt-6 mb-3">
              <div className="flex items-end gap-3">
                <CommunityAvatar name={community.name} size="md" />
                <div className="pb-0.5">
                  <h1 className="text-lg font-bold text-foreground leading-tight">
                    r/{community.name}
                  </h1>
                  <p className="text-xs text-muted-foreground">
                    {community.members.length.toLocaleString()} member
                    {community.members.length !== 1 ? "s" : ""}
                  </p>
                </div>
              </div>

              {/* Join/Leave on mobile */}
              {isLoggedIn && (
                <div className="pb-0.5 lg:hidden">
                  {isMember ? (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={handleLeave}
                      disabled={leaveMutation.isPending}
                      data-ocid="leave-community-btn-mobile"
                    >
                      {leaveMutation.isPending && (
                        <Loader2 className="w-3.5 h-3.5 mr-1 animate-spin" />
                      )}
                      Leave
                    </Button>
                  ) : (
                    <Button
                      size="sm"
                      onClick={handleJoin}
                      disabled={joinMutation.isPending}
                      data-ocid="join-community-btn-mobile"
                    >
                      {joinMutation.isPending && (
                        <Loader2 className="w-3.5 h-3.5 mr-1 animate-spin" />
                      )}
                      Join
                    </Button>
                  )}
                </div>
              )}
            </div>

            {community.description && (
              <p className="text-sm text-muted-foreground leading-relaxed line-clamp-2">
                {community.description}
              </p>
            )}
          </div>
        </div>

        {/* Sort bar + Post button */}
        <div className="flex items-center gap-2">
          <div
            className="flex items-center gap-1 bg-card border border-border rounded p-1 flex-1"
            data-ocid="sort-controls"
          >
            {SORT_OPTIONS.map(({ value, label, Icon }) => (
              <button
                type="button"
                key={value}
                onClick={() => setSortMode(value)}
                className={cn(
                  "flex items-center gap-1.5 px-3 py-1.5 rounded text-sm font-medium transition-colors",
                  sortMode === value
                    ? "bg-primary/15 text-primary"
                    : "text-muted-foreground hover:text-foreground hover:bg-muted/60",
                )}
                data-ocid={`sort-${value}`}
              >
                <Icon className="w-3.5 h-3.5" />
                {label}
              </button>
            ))}
          </div>

          <Link
            to="/submit"
            search={{ community: communityName }}
            className="hidden sm:flex items-center gap-1.5 px-3 py-2 rounded bg-primary text-primary-foreground text-sm font-medium hover:opacity-90 transition-opacity flex-shrink-0"
            data-ocid="create-post-btn"
          >
            <PenSquare className="w-3.5 h-3.5" />
            Post
          </Link>
        </div>

        {/* Thread list */}
        {threadsLoading ? (
          <div className="space-y-3" data-ocid="threads-loading">
            {["t1", "t2", "t3"].map((k) => (
              <Skeleton key={k} className="h-24 w-full rounded" />
            ))}
          </div>
        ) : threads.length > 0 ? (
          <div className="space-y-2" data-ocid="thread-list">
            {threads.map((thread) => (
              <PostCard
                key={thread.id.toString()}
                thread={thread}
                communityName={community.name}
                showCommunity={false}
              />
            ))}
          </div>
        ) : (
          <div
            className="flex flex-col items-center justify-center py-16 text-center bg-card border border-border rounded"
            data-ocid="empty-threads"
          >
            <div className="w-14 h-14 rounded-full bg-muted flex items-center justify-center mb-4">
              <PenSquare className="w-7 h-7 text-muted-foreground" />
            </div>
            <h2 className="text-base font-semibold text-foreground mb-1">
              No posts yet
            </h2>
            <p className="text-sm text-muted-foreground mb-4">
              Be the first to post in r/{community.name}!
            </p>
            {isLoggedIn ? (
              <Link
                to="/submit"
                search={{ community: communityName }}
                className="text-sm text-primary hover:underline font-medium"
                data-ocid="create-first-post-link"
              >
                Create the first post →
              </Link>
            ) : (
              <p className="text-xs text-muted-foreground">
                Log in to start posting
              </p>
            )}
          </div>
        )}
      </div>

      {/* Desktop sidebar */}
      <CommunitySidebar
        community={community}
        isMember={isMember}
        isLoggedIn={isLoggedIn}
        onJoin={handleJoin}
        onLeave={handleLeave}
        joining={joinMutation.isPending}
        leaving={leaveMutation.isPending}
      />
    </div>
  );
}
