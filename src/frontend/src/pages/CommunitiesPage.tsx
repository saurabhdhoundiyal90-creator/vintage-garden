import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { useSearch } from "@tanstack/react-router";
import { Compass, Plus, Search, Star, TrendingUp, Users } from "lucide-react";
import { useEffect, useState } from "react";
import CommunityCard from "../components/CommunityCard";
import CreateCommunityModal from "../components/CreateCommunityModal";
import { useAuth } from "../context/AuthContext";
import {
  useCommunities,
  useMyCommunities,
  useSearchCommunities,
} from "../hooks/useBackend";
import type { Community } from "../types";

function CommunitySkeleton() {
  return (
    <div className="flex items-start gap-3 p-4 bg-card border border-border rounded">
      <Skeleton className="w-10 h-10 rounded-full flex-shrink-0" />
      <div className="flex-1 space-y-2">
        <Skeleton className="h-4 w-32 rounded" />
        <Skeleton className="h-3 w-full rounded" />
        <div className="flex gap-3">
          <Skeleton className="h-3 w-20 rounded" />
          <Skeleton className="h-3 w-24 rounded" />
        </div>
      </div>
      <Skeleton className="h-8 w-16 rounded flex-shrink-0" />
    </div>
  );
}

function FeaturedBanner({ community }: { community: Community }) {
  return (
    <div
      className="relative overflow-hidden rounded-lg border border-primary/30 bg-gradient-to-br from-primary/10 via-card to-card p-5 flex items-start gap-4 hover:border-primary/60 transition-colors cursor-pointer"
      data-ocid="featured-community-card"
    >
      <div className="flex-shrink-0 w-14 h-14 rounded-full bg-primary/20 flex items-center justify-center text-primary font-black text-lg">
        {community.name.slice(0, 2).toUpperCase()}
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 mb-1">
          <span className="font-bold text-foreground text-base">
            r/{community.name}
          </span>
          <Badge
            variant="outline"
            className="text-[10px] px-1.5 py-0 h-4 border-primary/40 text-primary"
          >
            Trending
          </Badge>
        </div>
        <p className="text-xs text-muted-foreground line-clamp-2 mb-2">
          {community.description || "A thriving community."}
        </p>
        <div className="flex items-center gap-1 text-xs text-muted-foreground">
          <Users className="w-3 h-3" />
          {community.members.length.toLocaleString()} members
        </div>
      </div>
      <Star className="w-4 h-4 text-primary/60 flex-shrink-0" />
    </div>
  );
}

export default function CommunitiesPage() {
  const { isLoggedIn } = useAuth();
  const search = useSearch({ from: "/communities" });
  const initialQ = (search as { q?: string }).q ?? "";
  const [query, setQuery] = useState(initialQ);
  const [showCreate, setShowCreate] = useState(false);

  // Sync when URL search param changes
  useEffect(() => {
    setQuery(initialQ);
  }, [initialQ]);

  const { data: allCommunities, isLoading: allLoading } = useCommunities();
  const { data: searchResults, isLoading: searchLoading } =
    useSearchCommunities(query);
  const { data: myCommunities } = useMyCommunities();

  const isSearching = query.trim().length > 0;
  const communities = isSearching ? searchResults : allCommunities;
  const isLoading = isSearching ? searchLoading : allLoading;

  // Featured = top 3 communities by member count (only shown when not searching)
  const featuredCommunities = !isSearching
    ? [...(allCommunities ?? [])]
        .sort((a, b) => b.members.length - a.members.length)
        .slice(0, 3)
    : [];

  const joinedCount = myCommunities?.length ?? 0;

  return (
    <div className="space-y-5 max-w-2xl" data-ocid="communities-page">
      {/* Page header */}
      <div className="flex items-start justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Compass className="w-5 h-5 text-primary" />
            <h1 className="text-xl font-bold text-foreground">
              Explore communities
            </h1>
          </div>
          <p className="text-sm text-muted-foreground">
            {isLoggedIn ? (
              <>
                You've joined{" "}
                <span className="text-foreground font-medium">
                  {joinedCount}
                </span>{" "}
                {joinedCount === 1 ? "community" : "communities"}.{" "}
              </>
            ) : null}
            Find new places to dive into.
          </p>
        </div>
        {isLoggedIn && (
          <Button
            size="sm"
            onClick={() => setShowCreate(true)}
            className="flex-shrink-0 flex items-center gap-1.5"
            data-ocid="create-community-btn"
          >
            <Plus className="w-3.5 h-3.5" />
            Create
          </Button>
        )}
      </div>

      {/* Search box */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
        <Input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search communities…"
          className="pl-9 bg-card border-border h-10"
          data-ocid="community-search"
        />
        {query && (
          <button
            type="button"
            onClick={() => setQuery("")}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-muted-foreground hover:text-foreground transition-colors"
            aria-label="Clear search"
          >
            ✕
          </button>
        )}
      </div>

      {/* Featured / Trending (hidden while searching) */}
      {!isSearching && featuredCommunities.length > 0 && !isLoading && (
        <div className="space-y-3">
          <div className="flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-primary" />
            <span className="text-sm font-semibold text-foreground">
              Trending communities
            </span>
          </div>
          <div className="space-y-2">
            {featuredCommunities.map((c) => (
              <FeaturedBanner key={c.id.toString()} community={c} />
            ))}
          </div>
          <Separator className="bg-border" />
        </div>
      )}

      {/* All communities heading */}
      <div className="flex items-center gap-2">
        {isSearching ? (
          <>
            <Search className="w-4 h-4 text-muted-foreground" />
            <span className="text-sm font-semibold text-foreground">
              Results for "{query}"
            </span>
            {!isLoading && (
              <span className="text-xs text-muted-foreground ml-auto">
                {(searchResults?.length ?? 0).toLocaleString()} found
              </span>
            )}
          </>
        ) : (
          <>
            <Users className="w-4 h-4 text-muted-foreground" />
            <span className="text-sm font-semibold text-foreground">
              All communities
            </span>
            {!isLoading && (
              <span className="text-xs text-muted-foreground ml-auto">
                {(allCommunities?.length ?? 0).toLocaleString()} communities
              </span>
            )}
          </>
        )}
      </div>

      {/* Community list */}
      <div className="space-y-2">
        {isLoading ? (
          ["c1", "c2", "c3", "c4", "c5", "c6"].map((k) => (
            <CommunitySkeleton key={k} />
          ))
        ) : communities && communities.length > 0 ? (
          communities.map((c) => (
            <CommunityCard key={c.id.toString()} community={c} />
          ))
        ) : (
          <div
            className="flex flex-col items-center py-16 text-center bg-card border border-border rounded-lg"
            data-ocid="empty-communities"
          >
            <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center mb-4">
              {isSearching ? (
                <Search className="w-7 h-7 text-muted-foreground" />
              ) : (
                <Users className="w-7 h-7 text-muted-foreground" />
              )}
            </div>
            <h3 className="text-base font-semibold text-foreground mb-1">
              {isSearching ? `No results for "${query}"` : "No communities yet"}
            </h3>
            <p className="text-sm text-muted-foreground max-w-xs leading-relaxed">
              {isSearching
                ? "Try a different search term, or create a new community around this topic."
                : "Be the first one to build a community on Vintage Garden."}
            </p>
            {isLoggedIn && (
              <Button
                size="sm"
                className="mt-4 flex items-center gap-1.5"
                onClick={() => setShowCreate(true)}
                data-ocid="create-first-community-btn"
              >
                <Plus className="w-3.5 h-3.5" />
                {isSearching ? "Create this community" : "Create the first one"}
              </Button>
            )}
          </div>
        )}
      </div>

      {showCreate && (
        <CreateCommunityModal onClose={() => setShowCreate(false)} />
      )}
    </div>
  );
}
