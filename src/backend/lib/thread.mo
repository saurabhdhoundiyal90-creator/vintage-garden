// Thread (post) domain logic
import Map "mo:core/Map";
import Principal "mo:core/Principal";
import Time "mo:core/Time";
import Runtime "mo:core/Runtime";
import Common "../types/common";
import Types "../types/reddit";

module {
  public func createThread(
    threads : Map.Map<Common.ThreadId, Types.Thread>,
    nextId : Nat,
    caller : Common.UserId,
    communityId : Common.CommunityId,
    title : Text,
    postType : Common.PostType,
    textContent : ?Text,
    linkUrl : ?Text,
    imageKey : ?Text,
  ) : Common.Result<Common.ThreadId> {
    if (caller.isAnonymous()) {
      return #err("Must be logged in to post");
    };
    let thread : Types.Thread = {
      id = nextId;
      communityId;
      author = caller;
      title;
      postType;
      textContent;
      linkUrl;
      imageKey;
      upvotes = 0;
      downvotes = 0;
      commentCount = 0;
      createdAt = Time.now();
      deleted = false;
    };
    threads.add(nextId, thread);
    #ok(nextId);
  };

  public func getThread(
    threads : Map.Map<Common.ThreadId, Types.Thread>,
    id : Common.ThreadId,
  ) : ?Types.Thread {
    switch (threads.get(id)) {
      case null null;
      case (?t) { if (t.deleted) null else ?t };
    };
  };

  public func listThreadsByCommunity(
    threads : Map.Map<Common.ThreadId, Types.Thread>,
    communityId : Common.CommunityId,
  ) : [Types.Thread] {
    threads.values().toArray().filter(func(t : Types.Thread) : Bool {
      t.communityId == communityId and not t.deleted
    });
  };

  public func listAllThreads(
    threads : Map.Map<Common.ThreadId, Types.Thread>,
  ) : [Types.Thread] {
    threads.values().toArray().filter(func(t : Types.Thread) : Bool {
      not t.deleted
    });
  };

  public func deleteThread(
    threads : Map.Map<Common.ThreadId, Types.Thread>,
    id : Common.ThreadId,
    caller : Common.UserId,
    isModerator : Bool,
  ) : Common.Result<()> {
    if (caller.isAnonymous()) {
      return #err("Must be logged in");
    };
    switch (threads.get(id)) {
      case null { #err("Thread not found") };
      case (?t) {
        if (t.deleted) {
          return #err("Thread already deleted");
        };
        if (not Principal.equal(t.author, caller) and not isModerator) {
          return #err("Unauthorized: Only the author or a community moderator can delete this thread");
        };
        let updated : Types.Thread = { t with deleted = true };
        threads.add(id, updated);
        #ok(());
      };
    };
  };

  public func getHomeThreads(
    threads : Map.Map<Common.ThreadId, Types.Thread>,
    joinedCommunityIds : [Common.CommunityId],
  ) : [Types.Thread] {
    threads.values().toArray().filter(func(t : Types.Thread) : Bool {
      if (t.deleted) return false;
      joinedCommunityIds.any(func(cid : Common.CommunityId) : Bool { cid == t.communityId })
    });
  };

  public func applyVote(
    threads : Map.Map<Common.ThreadId, Types.Thread>,
    id : Common.ThreadId,
    isUpvote : Bool,
    wasUpvote : ?Bool,
  ) : Common.Result<()> {
    switch (threads.get(id)) {
      case null { #err("Thread not found") };
      case (?t) {
        if (t.deleted) {
          return #err("Cannot vote on deleted thread");
        };
        // Adjust counts based on previous vote
        var ups = t.upvotes;
        var downs = t.downvotes;
        switch (wasUpvote) {
          case (?(true)) { ups -= 1 };
          case (?(false)) { downs -= 1 };
          case null {};
        };
        if (isUpvote) { ups += 1 } else { downs += 1 };
        let updated : Types.Thread = { t with upvotes = ups; downvotes = downs };
        threads.add(id, updated);
        #ok(());
      };
    };
  };

  public func incrementCommentCount(
    threads : Map.Map<Common.ThreadId, Types.Thread>,
    id : Common.ThreadId,
  ) {
    switch (threads.get(id)) {
      case null {};
      case (?t) {
        let updated : Types.Thread = { t with commentCount = t.commentCount + 1 };
        threads.add(id, updated);
      };
    };
  };

  public func decrementCommentCount(
    threads : Map.Map<Common.ThreadId, Types.Thread>,
    id : Common.ThreadId,
  ) {
    switch (threads.get(id)) {
      case null {};
      case (?t) {
        let count : Nat = if (t.commentCount > 0) (t.commentCount - 1 : Nat) else 0;
        let updated : Types.Thread = { t with commentCount = count };
        threads.add(id, updated);
      };
    };
  };

  public func getThreadsByAuthor(
    threads : Map.Map<Common.ThreadId, Types.Thread>,
    author : Common.UserId,
  ) : [Types.Thread] {
    threads.values().toArray().filter(func(t : Types.Thread) : Bool {
      Principal.equal(t.author, author) and not t.deleted
    });
  };
};
