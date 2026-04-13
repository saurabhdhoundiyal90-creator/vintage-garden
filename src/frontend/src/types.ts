import type { Principal } from "@icp-sdk/core/principal";
import type {
  Comment as BackendComment,
  Community as BackendCommunity,
  Thread as BackendThread,
  UserProfilePublic,
} from "./backend.d";

export type { UserProfilePublic };
export { PostType } from "./backend.d";

export type CommunityId = bigint;
export type ThreadId = bigint;
export type CommentId = bigint;
export type UserId = Principal;
export type Timestamp = bigint;

export type Community = BackendCommunity;
export type Thread = BackendThread;
export type Comment = BackendComment;

export type VoteResult =
  | { __kind__: "ok"; ok: null }
  | { __kind__: "err"; err: string };

export interface CommentWithReplies extends Comment {
  replies: CommentWithReplies[];
}

export function buildCommentTree(comments: Comment[]): CommentWithReplies[] {
  const byId = new Map<bigint, CommentWithReplies>();
  const roots: CommentWithReplies[] = [];

  for (const c of comments) {
    byId.set(c.id, { ...c, replies: [] });
  }

  for (const c of comments) {
    const node = byId.get(c.id)!;
    if (c.parentCommentId != null) {
      const parent = byId.get(c.parentCommentId);
      if (parent) {
        parent.replies.push(node);
        continue;
      }
    }
    roots.push(node);
  }

  return roots;
}
