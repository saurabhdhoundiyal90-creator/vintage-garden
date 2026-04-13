import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { cn, formatRelativeTime } from "@/lib/utils";
import { ChevronDown, ChevronUp, MessageSquare, Trash2 } from "lucide-react";
import { useState } from "react";
import { useAuth } from "../context/AuthContext";
import {
  useCreateComment,
  useDeleteComment,
  useVoteComment,
} from "../hooks/useBackend";
import type { CommentWithReplies, ThreadId } from "../types";
import VoteButton from "./VoteButton";

interface CommentItemProps {
  comment: CommentWithReplies;
  threadId: ThreadId;
  depth?: number;
}

export default function CommentItem({
  comment,
  threadId,
  depth = 0,
}: CommentItemProps) {
  const { isLoggedIn, identity } = useAuth();
  const [collapsed, setCollapsed] = useState(false);
  const [replying, setReplying] = useState(false);
  const [replyText, setReplyText] = useState("");

  const voteComment = useVoteComment();
  const createComment = useCreateComment();
  const deleteComment = useDeleteComment();

  const isAuthor =
    isLoggedIn &&
    identity?.getPrincipal().toString() === comment.author.toString();

  const handleVote = (isUpvote: boolean) => {
    if (!isLoggedIn) return;
    voteComment.mutate({ commentId: comment.id, isUpvote });
  };

  const handleReply = () => {
    if (!replyText.trim()) return;
    createComment.mutate(
      { threadId, parentCommentId: comment.id, content: replyText.trim() },
      {
        onSuccess: () => {
          setReplyText("");
          setReplying(false);
        },
      },
    );
  };

  const depthClass =
    depth === 0
      ? ""
      : depth === 1
        ? "comment-depth-1"
        : depth === 2
          ? "comment-depth-2"
          : "comment-depth-3";

  return (
    <div
      className={cn("mt-2", depth > 0 && depthClass)}
      data-ocid="comment-item"
    >
      {/* Collapse toggle */}
      <button
        type="button"
        className="text-muted-foreground hover:text-foreground transition-colors mr-1"
        onClick={() => setCollapsed((v) => !v)}
        aria-label={collapsed ? "Expand comment" : "Collapse comment"}
      >
        {collapsed ? (
          <ChevronDown className="w-3.5 h-3.5 inline" />
        ) : (
          <ChevronUp className="w-3.5 h-3.5 inline" />
        )}
      </button>

      {/* Author + meta */}
      <span className="text-xs font-semibold text-foreground">
        u/{comment.author.toString().slice(0, 8)}…
      </span>
      <span className="text-xs text-muted-foreground ml-1">
        · {formatRelativeTime(comment.createdAt)}
      </span>

      {!collapsed && (
        <>
          {/* Content */}
          <p className="text-sm text-foreground mt-1 leading-relaxed whitespace-pre-wrap">
            {comment.deleted ? (
              <em className="text-muted-foreground">[deleted]</em>
            ) : (
              comment.content
            )}
          </p>

          {/* Action row */}
          <div className="flex items-center gap-2 mt-1.5">
            <VoteButton
              upvotes={comment.upvotes}
              downvotes={comment.downvotes}
              onUpvote={() => handleVote(true)}
              onDownvote={() => handleVote(false)}
              disabled={!isLoggedIn || voteComment.isPending}
              orientation="horizontal"
            />

            {isLoggedIn && !comment.deleted && (
              <button
                type="button"
                className="flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground transition-colors"
                onClick={() => setReplying((v) => !v)}
                data-ocid="reply-btn"
              >
                <MessageSquare className="w-3 h-3" />
                Reply
              </button>
            )}

            {isAuthor && !comment.deleted && (
              <button
                type="button"
                className="flex items-center gap-1 text-xs text-muted-foreground hover:text-destructive transition-colors"
                onClick={() => deleteComment.mutate(comment.id)}
                aria-label="Delete comment"
                data-ocid="delete-comment-btn"
              >
                <Trash2 className="w-3 h-3" />
              </button>
            )}
          </div>

          {/* Reply form */}
          {replying && (
            <div className="mt-2 space-y-2" data-ocid="reply-form">
              <Textarea
                value={replyText}
                onChange={(e) => setReplyText(e.target.value)}
                placeholder="What are your thoughts?"
                className="text-sm min-h-[80px] bg-muted/30 border-border"
                data-ocid="reply-input"
              />
              <div className="flex gap-2">
                <Button
                  size="sm"
                  onClick={handleReply}
                  disabled={!replyText.trim() || createComment.isPending}
                  data-ocid="reply-submit"
                >
                  Reply
                </Button>
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => {
                    setReplying(false);
                    setReplyText("");
                  }}
                >
                  Cancel
                </Button>
              </div>
            </div>
          )}

          {/* Nested replies */}
          {comment.replies.length > 0 && (
            <div className="mt-1">
              {comment.replies.map((reply) => (
                <CommentItem
                  key={reply.id.toString()}
                  comment={reply}
                  threadId={threadId}
                  depth={Math.min(depth + 1, 3)}
                />
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}
