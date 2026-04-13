// Public API for comment operations
import Map "mo:core/Map";
import Principal "mo:core/Principal";
import Common "../types/common";
import Types "../types/reddit";
import CommentLib "../lib/comment";
import CommunityLib "../lib/community";
import ThreadLib "../lib/thread";
import ProfileLib "../lib/profile";

mixin (
  communities : Map.Map<Common.CommunityId, Types.Community>,
  threads : Map.Map<Common.ThreadId, Types.Thread>,
  comments : Map.Map<Common.CommentId, Types.Comment>,
  profiles : Map.Map<Common.UserId, Types.UserProfile>,
  nextCommentId : { var val : Nat },
  commentVotes : Map.Map<Common.CommentId, Map.Map<Common.UserId, Bool>>,
) {
  public shared ({ caller }) func createComment(
    threadId : Common.ThreadId,
    parentCommentId : ?Common.CommentId,
    content : Text,
  ) : async Common.Result<Common.CommentId> {
    if (caller.isAnonymous()) {
      return #err("Must be logged in to comment");
    };
    // Thread must exist
    switch (ThreadLib.getThread(threads, threadId)) {
      case null { return #err("Thread not found") };
      case _ {};
    };
    let result = CommentLib.createComment(
      comments,
      nextCommentId.val,
      caller,
      threadId,
      parentCommentId,
      content,
    );
    switch (result) {
      case (#ok _) {
        nextCommentId.val += 1;
        ThreadLib.incrementCommentCount(threads, threadId);
      };
      case _ {};
    };
    result;
  };

  public query func getThreadComments(threadId : Common.ThreadId) : async [Types.Comment] {
    CommentLib.getThreadComments(comments, threadId);
  };

  public shared ({ caller }) func deleteComment(id : Common.CommentId) : async Common.Result<()> {
    if (caller.isAnonymous()) {
      return #err("Must be logged in");
    };
    let commentOpt = comments.get(id);
    let isMod = switch (commentOpt) {
      case null false;
      case (?c) {
        switch (threads.get(c.threadId)) {
          case null false;
          case (?t) { CommunityLib.isModerator(communities, t.communityId, caller) };
        };
      };
    };
    let result = CommentLib.deleteComment(comments, id, caller, isMod);
    switch (result) {
      case (#ok _) {
        switch (commentOpt) {
          case (?c) { ThreadLib.decrementCommentCount(threads, c.threadId) };
          case null {};
        };
      };
      case _ {};
    };
    result;
  };

  public shared ({ caller }) func voteComment(
    commentId : Common.CommentId,
    isUpvote : Bool,
  ) : async Common.Result<()> {
    if (caller.isAnonymous()) {
      return #err("Must be logged in to vote");
    };
    let voterMap : Map.Map<Common.UserId, Bool> = switch (commentVotes.get(commentId)) {
      case null {
        let m = Map.empty<Common.UserId, Bool>();
        commentVotes.add(commentId, m);
        m;
      };
      case (?m) m;
    };

    let prevVote : ?Bool = voterMap.get(caller);
    switch (prevVote) {
      case (?(prev)) {
        if (prev == isUpvote) {
          // Remove vote (toggle off)
          voterMap.remove(caller);
          let _ = CommentLib.applyVote(comments, commentId, prev, ?prev);
          switch (comments.get(commentId)) {
            case null {};
            case (?c) {
              let delta : Int = if (prev) -1 else 1;
              ProfileLib.adjustCommentKarma(profiles, c.author, delta);
            };
          };
          return #ok(());
        } else {
          // Flip vote
          voterMap.add(caller, isUpvote);
          let result = CommentLib.applyVote(comments, commentId, isUpvote, ?prev);
          switch (comments.get(commentId)) {
            case null {};
            case (?c) {
              let delta : Int = if (isUpvote) 2 else -2;
              ProfileLib.adjustCommentKarma(profiles, c.author, delta);
            };
          };
          return result;
        };
      };
      case null {
        voterMap.add(caller, isUpvote);
        let result = CommentLib.applyVote(comments, commentId, isUpvote, null);
        switch (comments.get(commentId)) {
          case null {};
          case (?c) {
            let delta : Int = if (isUpvote) 1 else -1;
            ProfileLib.adjustCommentKarma(profiles, c.author, delta);
          };
        };
        return result;
      };
    };
  };
};
