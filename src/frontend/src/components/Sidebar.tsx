import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { cn, formatKarma } from "@/lib/utils";
import { Link, useLocation } from "@tanstack/react-router";
import { Home, PlusCircle, TrendingUp } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useMyCommunities, useMyProfile } from "../hooks/useBackend";

export default function Sidebar() {
  const { isLoggedIn, login } = useAuth();
  const { data: profile, isLoading: profileLoading } = useMyProfile();
  const { data: myCommunities, isLoading: commLoading } = useMyCommunities();
  const location = useLocation();

  return (
    <aside className="w-60 flex-shrink-0 hidden lg:block" data-ocid="sidebar">
      <div className="sticky top-16 space-y-4">
        {/* Nav links */}
        <nav className="bg-card border border-border rounded p-2 community-list">
          <Link
            to="/"
            className={cn(
              "community-item flex items-center gap-2 text-sm",
              location.pathname === "/" && "active",
            )}
            data-ocid="nav-home"
          >
            <Home className="w-4 h-4" />
            Home
          </Link>
          <Link
            to="/communities"
            search={{ q: undefined }}
            className={cn(
              "community-item flex items-center gap-2 text-sm",
              location.pathname === "/communities" && "active",
            )}
            data-ocid="nav-explore-communities"
          >
            <TrendingUp className="w-4 h-4" />
            Explore Communities
          </Link>
        </nav>

        {/* User karma card */}
        {isLoggedIn ? (
          <div className="bg-card border border-border rounded p-3 space-y-2">
            {profileLoading ? (
              <Skeleton className="h-4 w-full" />
            ) : profile ? (
              <>
                <p className="text-xs text-muted-foreground">Your karma</p>
                <div className="flex gap-3">
                  <div className="text-center">
                    <p className="text-sm font-bold text-accent">
                      {formatKarma(profile.postKarma)}
                    </p>
                    <p className="text-[10px] text-muted-foreground">Post</p>
                  </div>
                  <div className="text-center">
                    <p className="text-sm font-bold text-accent">
                      {formatKarma(profile.commentKarma)}
                    </p>
                    <p className="text-[10px] text-muted-foreground">Comment</p>
                  </div>
                </div>
              </>
            ) : (
              <p className="text-xs text-muted-foreground">
                Set a username to get started
              </p>
            )}
          </div>
        ) : (
          <div className="bg-card border border-border rounded p-3 space-y-2">
            <p className="text-xs text-muted-foreground">
              Log in to vote, post, and join communities.
            </p>
            <Button
              size="sm"
              className="w-full text-xs"
              onClick={login}
              data-ocid="sidebar-login-btn"
            >
              Log In
            </Button>
          </div>
        )}

        {/* My communities */}
        {isLoggedIn && (
          <div className="bg-card border border-border rounded p-2">
            <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider px-2 py-1">
              My Communities
            </p>
            <Separator className="my-1" />
            <div className="community-list">
              {commLoading ? (
                ["sk1", "sk2", "sk3"].map((k) => (
                  <Skeleton key={k} className="h-7 w-full mb-1" />
                ))
              ) : myCommunities && myCommunities.length > 0 ? (
                myCommunities.map((c) => (
                  <Link
                    key={c.id.toString()}
                    to="/r/$communityName"
                    params={{ communityName: c.name }}
                    className={cn(
                      "community-item flex items-center gap-2 text-sm",
                      location.pathname === `/r/${c.name}` && "active",
                    )}
                    data-ocid="sidebar-community-link"
                  >
                    <span className="w-5 h-5 rounded-full bg-primary/20 flex items-center justify-center text-primary text-[10px] font-bold flex-shrink-0">
                      {c.name.slice(0, 1).toUpperCase()}
                    </span>
                    <span className="truncate">r/{c.name}</span>
                  </Link>
                ))
              ) : (
                <p className="text-xs text-muted-foreground px-2 py-1">
                  No communities yet.
                </p>
              )}
            </div>
            <Separator className="my-1" />
            <Link
              to="/communities"
              search={{ q: undefined }}
              className="community-item flex items-center gap-2 text-sm text-primary"
              data-ocid="create-community-link"
            >
              <PlusCircle className="w-4 h-4" />
              Create Community
            </Link>
          </div>
        )}
      </div>
    </aside>
  );
}
