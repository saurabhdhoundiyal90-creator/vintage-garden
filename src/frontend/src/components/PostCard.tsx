import { Badge } from "@/components/ui/badge";
import { cn, formatRelativeTime } from "@/lib/utils";
import { Link } from "@tanstack/react-router";
import { ExternalLink, Image, MessageSquare, Text } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useVoteThread } from "../hooks/useBackend";
import type { Thread } from "../types";
import { PostType } from "../types";
import VoteButton from "./VoteButton";

interface PostCardProps {
  thread: Thread;
  communityName?: string;
  showCommunity?: boolean;
}

export default function PostCard({
  thread,
  communityName,
  showCommunity = true,
}: PostCardProps) {
  const { isLoggedIn } = useAuth();
  const voteThread = useVoteThread();

  const handleVote = (isUpvote: boolean) => {
    if (!isLoggedIn) return;
    voteThread.mutate({ threadId: thread.id, isUpvote });
  };

  const postDetailPath = communityName
    ? `/r/${communityName}/post/${thread.id.toString()}`
    : `/post/${thread.id.toString()}`;

  const TypeIcon =
    thread.postType === PostType.link
      ? ExternalLink
      : thread.postType === PostType.image
        ? Image
        : Text;

  return (
    <article
      className={cn(
        "post-card flex gap-3 p-3 border border-border rounded bg-card",
        "cursor-pointer",
      )}
      data-ocid="post-card"
    >
      {/* Vote column */}
      <div className="flex-shrink-0 pt-0.5">
        <VoteButton
          upvotes={thread.upvotes}
          downvotes={thread.downvotes}
          onUpvote={() => handleVote(true)}
          onDownvote={() => handleVote(false)}
          disabled={!isLoggedIn || voteThread.isPending}
        />
      </div>

      {/* Content */}
      <div className="flex-1 min-w-0">
        {/* Meta row */}
        <div className="flex flex-wrap items-center gap-1.5 text-xs text-muted-foreground mb-1.5">
          {showCommunity && communityName && (
            <Link
              to="/r/$communityName"
              params={{ communityName }}
              className="font-semibold text-foreground hover:underline"
              onClick={(e) => e.stopPropagation()}
              data-ocid="community-link"
            >
              r/{communityName}
            </Link>
          )}
          {showCommunity && communityName && <span>·</span>}
          <span>Posted by</span>
          <span className="hover:underline cursor-pointer">
            u/{thread.author.toString().slice(0, 8)}…
          </span>
          <span>·</span>
          <span>{formatRelativeTime(thread.createdAt)}</span>

          <Badge
            variant="outline"
            className="ml-1 text-[10px] px-1 py-0 gap-0.5 h-4"
          >
            <TypeIcon className="w-2.5 h-2.5" />
            {thread.postType}
          </Badge>
        </div>

        {/* Title */}
        <Link to={postDetailPath as string} data-ocid="post-title-link">
          <h2 className="text-sm font-semibold leading-snug text-foreground hover:text-primary transition-colors line-clamp-2">
            {thread.title}
          </h2>
        </Link>

        {/* Preview */}
        {thread.postType === PostType.text && thread.textContent && (
          <p className="text-xs text-muted-foreground mt-1 line-clamp-2">
            {thread.textContent}
          </p>
        )}
        {thread.postType === PostType.link && thread.linkUrl && (
          <a
            href={thread.linkUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="text-xs text-primary hover:underline mt-1 flex items-center gap-1 truncate"
            onClick={(e) => e.stopPropagation()}
          >
            <ExternalLink className="w-3 h-3 flex-shrink-0" />
            <span className="truncate">{thread.linkUrl}</span>
          </a>
        )}

        {/* Footer row */}
        <div className="flex items-center gap-3 mt-2">
          <Link
            to={postDetailPath as string}
            className="flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground transition-colors"
            data-ocid="comment-count"
          >
            <MessageSquare className="w-3.5 h-3.5" />
            {thread.commentCount.toString()} comments
          </Link>
        </div>
      </div>
    </article>
  );
}
