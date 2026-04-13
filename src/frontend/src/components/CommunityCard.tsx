import { Button } from "@/components/ui/button";
import { formatRelativeTime } from "@/lib/utils";
import { Link } from "@tanstack/react-router";
import { Users } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import {
  useJoinCommunity,
  useLeaveCommunity,
  useMyCommunities,
} from "../hooks/useBackend";
import type { Community } from "../types";

interface CommunityCardProps {
  community: Community;
}

export default function CommunityCard({ community }: CommunityCardProps) {
  const { isLoggedIn } = useAuth();
  const { data: myCommunities } = useMyCommunities();
  const joinCommunity = useJoinCommunity();
  const leaveCommunity = useLeaveCommunity();

  const isMember = myCommunities?.some((c) => c.id === community.id) ?? false;

  const handleJoinLeave = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!isLoggedIn) return;
    if (isMember) {
      leaveCommunity.mutate(community.id);
    } else {
      joinCommunity.mutate(community.id);
    }
  };

  const isPending = joinCommunity.isPending || leaveCommunity.isPending;

  return (
    <div
      className="flex items-start gap-3 p-4 bg-card border border-border rounded hover:border-primary/40 transition-colors"
      data-ocid="community-card"
    >
      {/* Avatar */}
      <div className="flex-shrink-0 w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center text-primary font-bold text-sm">
        {community.name.slice(0, 2).toUpperCase()}
      </div>

      {/* Info */}
      <div className="flex-1 min-w-0">
        <Link
          to="/r/$communityName"
          params={{ communityName: community.name }}
          className="font-semibold text-foreground hover:text-primary transition-colors block truncate"
          data-ocid="community-name-link"
        >
          r/{community.name}
        </Link>
        <p className="text-xs text-muted-foreground line-clamp-2 mt-0.5">
          {community.description || "No description yet."}
        </p>
        <div className="flex items-center gap-3 mt-1.5 text-xs text-muted-foreground">
          <span className="flex items-center gap-1">
            <Users className="w-3 h-3" />
            {community.members.length.toLocaleString()} members
          </span>
          <span>Created {formatRelativeTime(community.createdAt)}</span>
        </div>
      </div>

      {/* Join/Leave */}
      {isLoggedIn && (
        <Button
          size="sm"
          variant={isMember ? "outline" : "default"}
          onClick={handleJoinLeave}
          disabled={isPending}
          className="flex-shrink-0 text-xs"
          data-ocid={isMember ? "leave-community-btn" : "join-community-btn"}
        >
          {isMember ? "Leave" : "Join"}
        </Button>
      )}
    </div>
  );
}
