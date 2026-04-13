import { cn, formatScore } from "@/lib/utils";
import { ChevronDown, ChevronUp } from "lucide-react";

interface VoteButtonProps {
  upvotes: bigint;
  downvotes: bigint;
  onUpvote: () => void;
  onDownvote: () => void;
  disabled?: boolean;
  orientation?: "vertical" | "horizontal";
}

export default function VoteButton({
  upvotes,
  downvotes,
  onUpvote,
  onDownvote,
  disabled = false,
  orientation = "vertical",
}: VoteButtonProps) {
  const score = Number(upvotes) - Number(downvotes);
  const scoreText = formatScore(upvotes, downvotes);

  return (
    <div
      className={cn(
        "flex items-center gap-0.5 select-none",
        orientation === "vertical" ? "flex-col" : "flex-row",
      )}
      data-ocid="vote-buttons"
    >
      <button
        type="button"
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
          if (!disabled) onUpvote();
        }}
        disabled={disabled}
        aria-label="Upvote"
        className={cn(
          "vote-button p-1 rounded hover:bg-accent/20 hover:text-accent",
          "text-muted-foreground disabled:opacity-40 disabled:cursor-not-allowed",
        )}
        data-ocid="upvote-btn"
      >
        <ChevronUp className="w-4 h-4" />
      </button>

      <span
        className={cn(
          "text-xs font-bold tabular-nums min-w-[2ch] text-center",
          score > 0
            ? "text-accent"
            : score < 0
              ? "text-destructive"
              : "text-muted-foreground",
        )}
        data-ocid="vote-score"
      >
        {scoreText}
      </span>

      <button
        type="button"
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
          if (!disabled) onDownvote();
        }}
        disabled={disabled}
        aria-label="Downvote"
        className={cn(
          "vote-button p-1 rounded hover:bg-destructive/20 hover:text-destructive",
          "text-muted-foreground disabled:opacity-40 disabled:cursor-not-allowed",
        )}
        data-ocid="downvote-btn"
      >
        <ChevronDown className="w-4 h-4" />
      </button>
    </div>
  );
}
