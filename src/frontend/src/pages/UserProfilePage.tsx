import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { formatKarma, formatRelativeTime } from "@/lib/utils";
import { Link, useParams } from "@tanstack/react-router";
import {
  ArrowDown,
  ArrowUp,
  CalendarDays,
  MessageSquare,
  Settings,
  TrendingUp,
} from "lucide-react";
import PostCard from "../components/PostCard";
import { useAuth } from "../context/AuthContext";
import {
  useCommunities,
  useMyComments,
  useMyProfile,
  useMyThreads,
} from "../hooks/useBackend";
import type { Comment, Thread } from "../types";

function CommentCard({
  comment,
  communityName,
  threadTitle,
}: {
  comment: Comment;
  communityName?: string;
  threadTitle?: string;
}) {
  return (
    <article
      className="bg-card border border-border rounded p-3 space-y-1.5 hover:bg-muted/30 transition-colors"
      data-ocid="comment-card"
    >
      <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
        {communityName && (
          <>
            <Link
              to="/r/$communityName"
              params={{ communityName }}
              className="font-semibold text-foreground hover:underline"
            >
              r/{communityName}
            </Link>
            <span>·</span>
          </>
        )}
        <span>{formatRelativeTime(comment.createdAt)}</span>
        <span>·</span>
        <span className="flex items-center gap-0.5">
          <ArrowUp className="w-3 h-3 text-primary" />
          <span className="text-primary font-medium">
            {comment.upvotes.toString()}
          </span>
          <ArrowDown className="w-3 h-3 text-muted-foreground ml-0.5" />
          <span className="text-muted-foreground">
            {comment.downvotes.toString()}
          </span>
        </span>
      </div>
      {threadTitle && (
        <p className="text-xs text-muted-foreground truncate">
          on: <span className="text-foreground/70">{threadTitle}</span>
        </p>
      )}
      <p className="text-sm text-foreground leading-relaxed line-clamp-3">
        {comment.content}
      </p>
    </article>
  );
}

export default function UserProfilePage() {
  const { username } = useParams({ from: "/u/$username" });
  const { isLoggedIn } = useAuth();
  const { data: myProfile, isLoading: profileLoading } = useMyProfile();
  const { data: communities, isLoading: commLoading } = useCommunities();
  const { data: myThreads, isLoading: threadsLoading } = useMyThreads();
  const { data: myComments, isLoading: commentsLoading } = useMyComments();

  const isOwnProfile = myProfile?.username === username;

  const communityMap = new Map<string, string>();
  for (const c of communities ?? []) {
    communityMap.set(c.id.toString(), c.name);
  }

  const profileLoaded = !profileLoading && !commLoading;
  const profile = isOwnProfile ? myProfile : null;

  const threads: Thread[] = isOwnProfile ? (myThreads ?? []) : [];
  const comments: Comment[] = isOwnProfile ? (myComments ?? []) : [];

  const totalKarma = profile
    ? Number(profile.postKarma) + Number(profile.commentKarma)
    : 0;

  const avatarLetter = username.slice(0, 1).toUpperCase();
  const avatarColors = [
    "bg-primary/20 text-primary",
    "bg-accent/20 text-accent",
    "bg-chart-2/20 text-chart-2",
  ];
  const colorIdx = username.charCodeAt(0) % avatarColors.length;

  return (
    <div className="space-y-4" data-ocid="user-profile-page">
      {/* Profile header card */}
      <div className="bg-card border border-border rounded overflow-hidden">
        {/* Banner */}
        <div className="h-16 bg-gradient-to-r from-primary/20 via-accent/10 to-primary/5" />
        <div className="px-4 pb-4">
          <div className="flex items-end justify-between -mt-8 mb-3">
            <div
              className={`w-16 h-16 rounded-full border-4 border-card flex items-center justify-center text-2xl font-bold ${avatarColors[colorIdx]}`}
            >
              {avatarLetter}
            </div>
            {isLoggedIn && isOwnProfile && (
              <Link to="/settings" data-ocid="edit-profile-btn">
                <button
                  type="button"
                  className="flex items-center gap-1.5 text-xs px-3 py-1.5 rounded border border-border bg-muted/30 text-muted-foreground hover:text-foreground hover:bg-muted/60 transition-colors"
                >
                  <Settings className="w-3.5 h-3.5" />
                  Edit Profile
                </button>
              </Link>
            )}
          </div>

          <div className="space-y-2">
            <h1 className="text-lg font-bold text-foreground">u/{username}</h1>

            {/* Karma stats */}
            {profileLoaded && profile ? (
              <div className="flex flex-wrap gap-3">
                <div
                  className="flex items-center gap-1.5"
                  data-ocid="total-karma"
                >
                  <span className="karma-badge">
                    <TrendingUp className="w-3 h-3" />
                    {formatKarma(BigInt(totalKarma))} karma
                  </span>
                </div>
                <div className="flex items-center gap-1 text-xs text-muted-foreground">
                  <CalendarDays className="w-3.5 h-3.5" />
                  <span>Joined {formatRelativeTime(profile.joinedAt)}</span>
                </div>
              </div>
            ) : profileLoading ? (
              <Skeleton className="h-6 w-48" />
            ) : (
              <div className="flex items-center gap-1 text-xs text-muted-foreground">
                <CalendarDays className="w-3.5 h-3.5" />
                <span>Vintage Garden member</span>
              </div>
            )}

            {/* Karma breakdown */}
            {profile && (
              <div className="flex gap-4 pt-1 border-t border-border mt-2">
                <div className="text-center">
                  <p className="text-sm font-bold text-primary">
                    {formatKarma(profile.postKarma)}
                  </p>
                  <p className="text-xs text-muted-foreground">Post karma</p>
                </div>
                <div className="w-px bg-border" />
                <div className="text-center">
                  <p className="text-sm font-bold text-primary">
                    {formatKarma(profile.commentKarma)}
                  </p>
                  <p className="text-xs text-muted-foreground">Comment karma</p>
                </div>
                <div className="w-px bg-border" />
                <div className="text-center">
                  <p className="text-sm font-bold text-foreground">
                    {threads.length}
                  </p>
                  <p className="text-xs text-muted-foreground">Posts</p>
                </div>
                <div className="w-px bg-border" />
                <div className="text-center">
                  <p className="text-sm font-bold text-foreground">
                    {comments.length}
                  </p>
                  <p className="text-xs text-muted-foreground">Comments</p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Activity tabs */}
      {isLoggedIn && isOwnProfile ? (
        <Tabs defaultValue="posts" data-ocid="profile-tabs">
          <TabsList className="bg-card border border-border w-full justify-start h-9">
            <TabsTrigger
              value="posts"
              className="text-xs gap-1.5"
              data-ocid="tab-posts"
            >
              <ArrowUp className="w-3.5 h-3.5" />
              Posts
              {threads.length > 0 && (
                <Badge
                  variant="secondary"
                  className="ml-1 text-[10px] h-4 px-1"
                >
                  {threads.length}
                </Badge>
              )}
            </TabsTrigger>
            <TabsTrigger
              value="comments"
              className="text-xs gap-1.5"
              data-ocid="tab-comments"
            >
              <MessageSquare className="w-3.5 h-3.5" />
              Comments
              {comments.length > 0 && (
                <Badge
                  variant="secondary"
                  className="ml-1 text-[10px] h-4 px-1"
                >
                  {comments.length}
                </Badge>
              )}
            </TabsTrigger>
          </TabsList>

          <TabsContent value="posts" className="mt-3 space-y-2">
            {threadsLoading ? (
              ["p1", "p2", "p3"].map((id) => (
                <Skeleton key={id} className="h-24 w-full rounded" />
              ))
            ) : threads.length > 0 ? (
              threads.map((thread) => (
                <PostCard
                  key={thread.id.toString()}
                  thread={thread}
                  communityName={communityMap.get(
                    thread.communityId.toString(),
                  )}
                  showCommunity
                />
              ))
            ) : (
              <div
                className="text-center py-12 text-muted-foreground"
                data-ocid="no-posts-empty"
              >
                <ArrowUp className="w-8 h-8 mx-auto mb-2 opacity-30" />
                <p className="text-sm">No posts yet.</p>
                <Link to="/submit">
                  <button
                    type="button"
                    className="mt-3 text-xs text-primary hover:underline"
                  >
                    Create your first post
                  </button>
                </Link>
              </div>
            )}
          </TabsContent>

          <TabsContent value="comments" className="mt-3 space-y-2">
            {commentsLoading ? (
              ["c1", "c2", "c3"].map((id) => (
                <Skeleton key={id} className="h-20 w-full rounded" />
              ))
            ) : comments.length > 0 ? (
              comments.map((comment) => (
                <CommentCard
                  key={comment.id.toString()}
                  comment={comment}
                  communityName={
                    threads.find((t) => t.id === comment.threadId)
                      ? communityMap.get(
                          threads
                            .find((t) => t.id === comment.threadId)!
                            .communityId.toString(),
                        )
                      : undefined
                  }
                  threadTitle={
                    threads.find((t) => t.id === comment.threadId)?.title
                  }
                />
              ))
            ) : (
              <div
                className="text-center py-12 text-muted-foreground"
                data-ocid="no-comments-empty"
              >
                <MessageSquare className="w-8 h-8 mx-auto mb-2 opacity-30" />
                <p className="text-sm">No comments yet.</p>
              </div>
            )}
          </TabsContent>
        </Tabs>
      ) : (
        /* Viewing another user's public profile — show limited info */
        <div className="bg-card border border-border rounded p-6 text-center space-y-2">
          <p className="text-sm text-muted-foreground">
            {isLoggedIn
              ? "Only that user can see their full activity."
              : "Log in to see your own profile activity."}
          </p>
        </div>
      )}
    </div>
  );
}
