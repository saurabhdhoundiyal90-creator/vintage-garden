// NexaThread — Reddit-style community platform
// Composition root: wires state and includes all domain mixins
import Map "mo:core/Map";
import Common "types/common";
import Types "types/reddit";
import Migration "migration";
import CommunityMixin "mixins/community-api";
import ThreadMixin "mixins/thread-api";
import CommentMixin "mixins/comment-api";
import ProfileMixin "mixins/profile-api";

(with migration = Migration.run)
actor {
  // ── Stable state ────────────────────────────────────────────────────────────
  let communities = Map.empty<Common.CommunityId, Types.Community>();
  let threads = Map.empty<Common.ThreadId, Types.Thread>();
  let comments = Map.empty<Common.CommentId, Types.Comment>();
  let profiles = Map.empty<Common.UserId, Types.UserProfile>();

  // Vote tracking: entityId -> Map<voterId, isUpvote>
  let threadVotes = Map.empty<Common.ThreadId, Map.Map<Common.UserId, Bool>>();
  let commentVotes = Map.empty<Common.CommentId, Map.Map<Common.UserId, Bool>>();

  // Auto-incrementing ID counters (wrapped in mutable records for mixin injection)
  let nextCommunityId = { var val : Nat = 0 };
  let nextThreadId = { var val : Nat = 0 };
  let nextCommentId = { var val : Nat = 0 };

  // ── Mixin composition ────────────────────────────────────────────────────────
  include CommunityMixin(communities, nextCommunityId);
  include ThreadMixin(communities, threads, profiles, nextThreadId, threadVotes);
  include CommentMixin(communities, threads, comments, profiles, nextCommentId, commentVotes);
  include ProfileMixin(profiles, threads, comments);
};
