import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { cn, formatRelativeTime, formatScore } from "@/lib/utils";
import { Link, useNavigate, useParams } from "@tanstack/react-router";
import {
  AlertCircle,
  ArrowLeft,
  ExternalLink,
  MessageSquare,
  Trash2,
} from "lucide-react";
import { useState } from "react";
import { PostType } from "../backend.d";
import CommentItem from "../components/CommentItem";
import VoteButton from "../components/VoteButton";
import { useAuth } from "../context/AuthContext";
import {
  useComments,
  useCreateComment,
  useDeleteThread,
  useThread,
  useVoteThread,
} from "../hooks/useBackend";
import { buildCommentTree } from "../types";
import type { Comment, CommentWithReplies } from "../types";

type SortMode = "best" | "new" | "controversial";

function sortComments(
  comments: CommentWithReplies[],
  mode: SortMode,
): CommentWithReplies[] {
  const sorted = [...comments];
  if (mode === "best") {
    sorted.sort(
      (a, b) =>
        Number(b.upvotes - b.downvotes) - Number(a.upvotes - a.downvotes),
    );
  } else if (mode === "new") {
    sorted.sort((a, b) => Number(b.createdAt - a.createdAt));
  } else if (mode === "controversial") {
    sorted.sort((a, b) => {
      const scoreA = Number(a.upvotes + a.downvotes);
      const scoreB = Number(b.upvotes + b.downvotes);
      return scoreB - scoreA;
    });
  }
  return sorted;
}

function sortFlatComments(comments: Comment[], mode: SortMode): Comment[] {
  const sorted = [...comments];
  if (mode === "best") {
    sorted.sort(
      (a, b) =>
        Number(b.upvotes - b.downvotes) - Number(a.upvotes - a.downvotes),
    );
  } else if (mode === "new") {
    sorted.sort((a, b) => Number(b.createdAt - a.createdAt));
  } else if (mode === "controversial") {
    sorted.sort((a, b) => {
      const scoreA = Number(a.upvotes + a.downvotes);
      const scoreB = Number(b.upvotes + b.downvotes);
      return scoreB - scoreA;
    });
  }
  return sorted;
}

export default function PostDetailPage() {
  const { communityName, postId } = useParams({
    from: "/r/$communityName/post/$postId",
  });
  const { isLoggedIn, identity, login } = useAuth();
  const navigate = useNavigate();
  const [commentText, setCommentText] = useState("");
  const [sortMode, setSortMode] = useState<SortMode>("best");

  const threadId = BigInt(postId);
  const { data: thread, isLoading: threadLoading } = useThread(threadId);
  const { data: comments, isLoading: commentsLoading } = useComments(threadId);
  const voteThread = useVoteThread();
  const createComment = useCreateComment();
  const deleteThread = useDeleteThread();

  const commentTree = comments
    ? sortComments(
        buildCommentTree(sortFlatComments(comments, sortMode)),
        sortMode,
      )
    : [];

  const isAuthor =
    isLoggedIn &&
    thread &&
    identity?.getPrincipal().toString() === thread.author.toString();

  const handleSubmitComment = () => {
    if (!commentText.trim()) return;
    createComment.mutate(
      { threadId, parentCommentId: null, content: commentText.trim() },
      { onSuccess: () => setCommentText("") },
    );
  };

  const handleDeletePost = () => {
    deleteThread.mutate(threadId, {
      onSuccess: () => {
        navigate({ to: "/r/$communityName", params: { communityName } });
      },
    });
  };

  // ── Loading skeleton ────────────────────────────────────────────────────────
  if (threadLoading) {
    return (
      <div className="space-y-3" data-ocid="post-detail-loading">
        <Skeleton className="h-5 w-32 rounded" />
        <div className="bg-card border border-border rounded p-4 space-y-3">
          <Skeleton className="h-4 w-48 rounded" />
          <Skeleton className="h-7 w-3/4 rounded" />
          <Skeleton className="h-24 w-full rounded" />
          <Skeleton className="h-4 w-28 rounded" />
        </div>
        <div className="bg-card border border-border rounded p-3 space-y-2">
          <Skeleton className="h-4 w-24 rounded" />
          <Skeleton className="h-20 w-full rounded" />
        </div>
        {["c1", "c2", "c3"].map((k) => (
          <Skeleton key={k} className="h-16 w-full rounded" />
        ))}
      </div>
    );
  }

  // ── 404 state ───────────────────────────────────────────────────────────────
  if (!thread) {
    return (
      <div
        className="flex flex-col items-center justify-center py-20 gap-4"
        data-ocid="post-not-found"
      >
        <div className="rounded-full bg-muted p-4">
          <AlertCircle className="w-8 h-8 text-muted-foreground" />
        </div>
        <div className="text-center">
          <h2 className="text-lg font-bold text-foreground mb-1">
            Post not found
          </h2>
          <p className="text-sm text-muted-foreground">
            This post may have been deleted or the link is incorrect.
          </p>
        </div>
        <Link
          to="/r/$communityName"
          params={{ communityName }}
          className="flex items-center gap-1.5 text-sm text-primary hover:underline"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to r/{communityName}
        </Link>
      </div>
    );
  }

  const score = Number(thread.upvotes) - Number(thread.downvotes);

  return (
    <div className="space-y-3" data-ocid="post-detail">
      {/* Breadcrumb */}
      <Link
        to="/r/$communityName"
        params={{ communityName }}
        className="inline-flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground transition-colors"
        data-ocid="back-link"
      >
        <ArrowLeft className="w-3.5 h-3.5" />
        r/{communityName}
      </Link>

      {/* ── Post card ─────────────────────────────────────────────────────── */}
      <article
        className="bg-card border border-border rounded overflow-hidden"
        data-ocid="post-card"
      >
        <div className="flex gap-0">
          {/* Vote column */}
          <div className="flex flex-col items-center bg-muted/20 px-2 pt-3 pb-2 gap-1 min-w-[44px]">
            <VoteButton
              upvotes={thread.upvotes}
              downvotes={thread.downvotes}
              onUpvote={() => voteThread.mutate({ threadId, isUpvote: true })}
              onDownvote={() =>
                voteThread.mutate({ threadId, isUpvote: false })
              }
              disabled={!isLoggedIn || voteThread.isPending}
              orientation="vertical"
            />
          </div>

          {/* Post content */}
          <div className="flex-1 min-w-0 p-4">
            {/* Meta row */}
            <div className="flex flex-wrap items-center gap-1 text-xs text-muted-foreground mb-2">
              <Link
                to="/r/$communityName"
                params={{ communityName }}
                className="font-bold text-foreground hover:underline hover:text-primary transition-colors"
              >
                r/{communityName}
              </Link>
              <span>·</span>
              <span>
                Posted by{" "}
                <span className="text-foreground font-medium">
                  u/{thread.author.toString().slice(0, 10)}…
                </span>
              </span>
              <span>·</span>
              <span>{formatRelativeTime(thread.createdAt)}</span>

              {/* Post type badge */}
              <span
                className={cn(
                  "ml-1 px-1.5 py-0.5 rounded text-[10px] font-semibold uppercase tracking-wide",
                  thread.postType === PostType.link &&
                    "bg-blue-500/15 text-blue-400",
                  thread.postType === PostType.image &&
                    "bg-green-500/15 text-green-400",
                  thread.postType === PostType.text &&
                    "bg-muted text-muted-foreground",
                )}
              >
                {thread.postType}
              </span>
            </div>

            {/* Title */}
            <h1 className="text-xl font-bold text-foreground leading-snug mb-3">
              {thread.title}
            </h1>

            {/* Body: text */}
            {thread.postType === PostType.text && thread.textContent && (
              <div className="text-sm text-foreground leading-relaxed whitespace-pre-wrap mb-3 bg-muted/10 rounded p-3 border border-border/50">
                {thread.textContent}
              </div>
            )}

            {/* Body: link */}
            {thread.postType === PostType.link && thread.linkUrl && (
              <a
                href={thread.linkUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-sm text-primary hover:underline break-all mb-3 group"
                data-ocid="post-link"
              >
                <ExternalLink className="w-3.5 h-3.5 shrink-0 group-hover:translate-x-0.5 transition-transform" />
                {thread.linkUrl}
              </a>
            )}

            {/* Body: image */}
            {thread.postType === PostType.image && thread.imageKey && (
              <div className="mb-3 rounded overflow-hidden border border-border/50 max-w-2xl">
                <img
                  src={thread.imageKey}
                  alt={thread.title}
                  className="w-full object-cover max-h-[480px]"
                  onError={(e) => {
                    (e.currentTarget as HTMLImageElement).style.display =
                      "none";
                  }}
                  data-ocid="post-image"
                />
              </div>
            )}

            {/* Footer bar */}
            <div className="flex items-center gap-4 text-xs text-muted-foreground pt-2 border-t border-border/50">
              <span
                className={cn(
                  "font-semibold tabular-nums",
                  score > 0
                    ? "text-accent"
                    : score < 0
                      ? "text-destructive"
                      : "text-muted-foreground",
                )}
              >
                {formatScore(thread.upvotes, thread.downvotes)} pts
              </span>

              <span className="flex items-center gap-1">
                <MessageSquare className="w-3.5 h-3.5" />
                {thread.commentCount.toString()} comments
              </span>

              {isAuthor && (
                <button
                  type="button"
                  className="flex items-center gap-1 text-muted-foreground hover:text-destructive transition-colors ml-auto"
                  onClick={handleDeletePost}
                  disabled={deleteThread.isPending}
                  data-ocid="delete-post-btn"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  {deleteThread.isPending ? "Deleting…" : "Delete"}
                </button>
              )}
            </div>
          </div>
        </div>
      </article>

      {/* ── Comment form ──────────────────────────────────────────────────── */}
      {isLoggedIn ? (
        <div
          className="bg-card border border-border rounded p-4 space-y-3"
          data-ocid="comment-form"
        >
          <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">
            Add a comment
          </p>
          <Textarea
            value={commentText}
            onChange={(e) => setCommentText(e.target.value)}
            placeholder="What are your thoughts?"
            className="min-h-[100px] bg-muted/20 border-border text-sm resize-none focus:ring-1 focus:ring-ring"
            data-ocid="comment-input"
          />
          <div className="flex justify-end">
            <Button
              size="sm"
              onClick={handleSubmitComment}
              disabled={!commentText.trim() || createComment.isPending}
              data-ocid="comment-submit-btn"
            >
              {createComment.isPending ? "Submitting…" : "Comment"}
            </Button>
          </div>
        </div>
      ) : (
        <div
          className="bg-card border border-border rounded p-4 flex items-center justify-between gap-3"
          data-ocid="comment-login-prompt"
        >
          <p className="text-sm text-muted-foreground">
            <span className="text-foreground font-medium">Log in</span> or{" "}
            <span className="text-foreground font-medium">sign up</span> to
            leave a comment
          </p>
          <Button size="sm" onClick={login} data-ocid="login-to-comment-btn">
            Log in
          </Button>
        </div>
      )}

      {/* ── Comments section ──────────────────────────────────────────────── */}
      <section className="space-y-2" data-ocid="comments-section">
        {/* Sort tabs + count header */}
        <div className="flex items-center justify-between gap-3 flex-wrap">
          <span className="text-sm font-semibold text-foreground">
            {comments?.length ?? 0}{" "}
            {(comments?.length ?? 0) === 1 ? "Comment" : "Comments"}
          </span>
          <Tabs
            value={sortMode}
            onValueChange={(v) => setSortMode(v as SortMode)}
          >
            <TabsList
              className="h-7 bg-muted/40 border border-border"
              data-ocid="comment-sort-tabs"
            >
              <TabsTrigger
                value="best"
                className="text-xs h-5 px-2.5 data-[state=active]:bg-accent data-[state=active]:text-accent-foreground"
                data-ocid="sort-best"
              >
                Best
              </TabsTrigger>
              <TabsTrigger
                value="new"
                className="text-xs h-5 px-2.5 data-[state=active]:bg-accent data-[state=active]:text-accent-foreground"
                data-ocid="sort-new"
              >
                New
              </TabsTrigger>
              <TabsTrigger
                value="controversial"
                className="text-xs h-5 px-2.5 data-[state=active]:bg-accent data-[state=active]:text-accent-foreground"
                data-ocid="sort-controversial"
              >
                Controversial
              </TabsTrigger>
            </TabsList>
          </Tabs>
        </div>

        {/* Comment list */}
        {commentsLoading ? (
          <div className="space-y-2">
            {["c1", "c2", "c3"].map((k) => (
              <div
                key={k}
                className="bg-card border border-border rounded p-3 space-y-2"
              >
                <Skeleton className="h-3 w-32 rounded" />
                <Skeleton className="h-10 w-full rounded" />
                <Skeleton className="h-3 w-20 rounded" />
              </div>
            ))}
          </div>
        ) : commentTree.length > 0 ? (
          <div
            className="bg-card border border-border rounded p-4 space-y-1"
            data-ocid="comment-list"
          >
            {commentTree.map((comment) => (
              <CommentItem
                key={comment.id.toString()}
                comment={comment}
                threadId={threadId}
                depth={0}
              />
            ))}
          </div>
        ) : (
          <div
            className="bg-card border border-border rounded p-8 text-center"
            data-ocid="no-comments"
          >
            <MessageSquare className="w-8 h-8 text-muted-foreground mx-auto mb-2 opacity-50" />
            <p className="text-sm font-medium text-foreground mb-1">
              No comments yet
            </p>
            <p className="text-xs text-muted-foreground">
              Be the first to share what you think!
            </p>
          </div>
        )}
      </section>
    </div>
  );
}
