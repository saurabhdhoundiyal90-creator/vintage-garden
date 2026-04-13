// Comment domain logic
import Map "mo:core/Map";
import Principal "mo:core/Principal";
import Time "mo:core/Time";
import Common "../types/common";
import Types "../types/reddit";

module {
  public func createComment(
    comments : Map.Map<Common.CommentId, Types.Comment>,
    nextId : Nat,
    caller : Common.UserId,
    threadId : Common.ThreadId,
    parentCommentId : ?Common.CommentId,
    content : Text,
  ) : Common.Result<Common.CommentId> {
    if (caller.isAnonymous()) {
      return #err("Must be logged in to comment");
    };
    let comment : Types.Comment = {
      id = nextId;
      threadId;
      parentCommentId;
      author = caller;
      content;
      upvotes = 0;
      downvotes = 0;
      createdAt = Time.now();
      deleted = false;
    };
    comments.add(nextId, comment);
    #ok(nextId);
  };

  public func getThreadComments(
    comments : Map.Map<Common.CommentId, Types.Comment>,
    threadId : Common.ThreadId,
  ) : [Types.Comment] {
    comments.values().toArray().filter(func(c : Types.Comment) : Bool {
      c.threadId == threadId and not c.deleted
    });
  };

  public func deleteComment(
    comments : Map.Map<Common.CommentId, Types.Comment>,
    id : Common.CommentId,
    caller : Common.UserId,
    isModerator : Bool,
  ) : Common.Result<()> {
    if (caller.isAnonymous()) {
      return #err("Must be logged in");
    };
    switch (comments.get(id)) {
      case null { #err("Comment not found") };
      case (?c) {
        if (c.deleted) {
          return #err("Comment already deleted");
        };
        if (not Principal.equal(c.author, caller) and not isModerator) {
          return #err("Unauthorized: Only the author or a community moderator can delete this comment");
        };
        let updated : Types.Comment = { c with deleted = true };
        comments.add(id, updated);
        #ok(());
      };
    };
  };

  public func applyVote(
    comments : Map.Map<Common.CommentId, Types.Comment>,
    id : Common.CommentId,
    isUpvote : Bool,
    wasUpvote : ?Bool,
  ) : Common.Result<()> {
    switch (comments.get(id)) {
      case null { #err("Comment not found") };
      case (?c) {
        if (c.deleted) {
          return #err("Cannot vote on deleted comment");
        };
        var ups = c.upvotes;
        var downs = c.downvotes;
        switch (wasUpvote) {
          case (?(true)) { ups -= 1 };
          case (?(false)) { downs -= 1 };
          case null {};
        };
        if (isUpvote) { ups += 1 } else { downs += 1 };
        let updated : Types.Comment = { c with upvotes = ups; downvotes = downs };
        comments.add(id, updated);
        #ok(());
      };
    };
  };

  public func getCommentsByAuthor(
    comments : Map.Map<Common.CommentId, Types.Comment>,
    author : Common.UserId,
  ) : [Types.Comment] {
    comments.values().toArray().filter(func(c : Types.Comment) : Bool {
      Principal.equal(c.author, author) and not c.deleted
    });
  };
};
