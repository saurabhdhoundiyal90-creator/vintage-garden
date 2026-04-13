// Public API for thread (post) operations
import Map "mo:core/Map";
import Principal "mo:core/Principal";
import Common "../types/common";
import Types "../types/reddit";
import ThreadLib "../lib/thread";
import CommunityLib "../lib/community";
import ProfileLib "../lib/profile";

mixin (
  communities : Map.Map<Common.CommunityId, Types.Community>,
  threads : Map.Map<Common.ThreadId, Types.Thread>,
  profiles : Map.Map<Common.UserId, Types.UserProfile>,
  nextThreadId : { var val : Nat },
  // Votes: Map<(ThreadId, UserId), Bool> -- stored as Nat key (threadId * 1M + userId hash approximation)
  // We use a nested map: threadId -> Map<UserId, Bool>
  threadVotes : Map.Map<Common.ThreadId, Map.Map<Common.UserId, Bool>>,
) {
  public shared ({ caller }) func createThread(
    communityId : Common.CommunityId,
    title : Text,
    postType : Common.PostType,
    textContent : ?Text,
    linkUrl : ?Text,
    imageKey : ?Text,
  ) : async Common.Result<Common.ThreadId> {
    if (caller.isAnonymous()) {
      return #err("Must be logged in to post");
    };
    if (not CommunityLib.isMember(communities, communityId, caller)) {
      return #err("You must be a member of this community to post");
    };
    let result = ThreadLib.createThread(
      threads,
      nextThreadId.val,
      caller,
      communityId,
      title,
      postType,
      textContent,
      linkUrl,
      imageKey,
    );
    switch (result) {
      case (#ok _) { nextThreadId.val += 1 };
      case _ {};
    };
    result;
  };

  public query func getThread(id : Common.ThreadId) : async ?Types.Thread {
    ThreadLib.getThread(threads, id);
  };

  public query func listThreadsByCommunity(communityId : Common.CommunityId) : async [Types.Thread] {
    ThreadLib.listThreadsByCommunity(threads, communityId);
  };

  public query func listAllThreads() : async [Types.Thread] {
    ThreadLib.listAllThreads(threads);
  };

  public shared ({ caller }) func deleteThread(id : Common.ThreadId) : async Common.Result<()> {
    if (caller.isAnonymous()) {
      return #err("Must be logged in");
    };
    let threadOpt = threads.get(id);
    let isMod = switch (threadOpt) {
      case null false;
      case (?t) { CommunityLib.isModerator(communities, t.communityId, caller) };
    };
    ThreadLib.deleteThread(threads, id, caller, isMod);
  };

  public query ({ caller }) func getHomeThreads() : async [Types.Thread] {
    let joined = CommunityLib.getMyCommunities(communities, caller);
    let ids = joined.map(func(c) { c.id });
    ThreadLib.getHomeThreads(threads, ids);
  };

  public shared ({ caller }) func voteThread(
    threadId : Common.ThreadId,
    isUpvote : Bool,
  ) : async Common.Result<()> {
    if (caller.isAnonymous()) {
      return #err("Must be logged in to vote");
    };
    let voterMap : Map.Map<Common.UserId, Bool> = switch (threadVotes.get(threadId)) {
      case null {
        let m = Map.empty<Common.UserId, Bool>();
        threadVotes.add(threadId, m);
        m;
      };
      case (?m) m;
    };

    let prevVote : ?Bool = voterMap.get(caller);
    // Toggle: voting same way removes the vote
    switch (prevVote) {
      case (?(prev)) {
        if (prev == isUpvote) {
          // Remove vote
          voterMap.remove(caller);
          // Undo the vote on thread
          let undoResult = ThreadLib.applyVote(threads, threadId, prev, ?prev);
          // Adjust karma: undo the previous effect
          switch (threads.get(threadId)) {
            case null {};
            case (?t) {
              let delta : Int = if (prev) -1 else 1;
              ProfileLib.adjustPostKarma(profiles, t.author, delta);
            };
          };
          return #ok(());
        } else {
          // Changing vote direction
          voterMap.add(caller, isUpvote);
          let result = ThreadLib.applyVote(threads, threadId, isUpvote, ?prev);
          switch (threads.get(threadId)) {
            case null {};
            case (?t) {
              // Remove old effect, add new effect
              let delta : Int = if (isUpvote) 2 else -2;
              ProfileLib.adjustPostKarma(profiles, t.author, delta);
            };
          };
          return result;
        };
      };
      case null {
        voterMap.add(caller, isUpvote);
        let result = ThreadLib.applyVote(threads, threadId, isUpvote, null);
        switch (threads.get(threadId)) {
          case null {};
          case (?t) {
            let delta : Int = if (isUpvote) 1 else -1;
            ProfileLib.adjustPostKarma(profiles, t.author, delta);
          };
        };
        return result;
      };
    };
  };
};
