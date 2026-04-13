// Public API for user profile operations
import Map "mo:core/Map";
import Principal "mo:core/Principal";
import Common "../types/common";
import Types "../types/reddit";
import ProfileLib "../lib/profile";
import ThreadLib "../lib/thread";
import CommentLib "../lib/comment";

mixin (
  profiles : Map.Map<Common.UserId, Types.UserProfile>,
  threads : Map.Map<Common.ThreadId, Types.Thread>,
  comments : Map.Map<Common.CommentId, Types.Comment>,
) {
  public type UserProfilePublic = {
    userId : Common.UserId;
    username : Text;
    postKarma : Int;
    commentKarma : Int;
    joinedAt : Common.Timestamp;
  };

  func toPublic(p : Types.UserProfile) : UserProfilePublic {
    {
      userId = p.userId;
      username = p.username;
      postKarma = p.postKarma;
      commentKarma = p.commentKarma;
      joinedAt = p.joinedAt;
    };
  };

  public query ({ caller }) func getMyProfile() : async ?UserProfilePublic {
    switch (ProfileLib.getMyProfile(profiles, caller)) {
      case null null;
      case (?p) ?toPublic(p);
    };
  };

  public shared ({ caller }) func setUsername(username : Text) : async Common.Result<()> {
    ProfileLib.setUsername(profiles, caller, username);
  };

  public query func getUserProfile(userId : Common.UserId) : async ?UserProfilePublic {
    switch (ProfileLib.getUserProfile(profiles, userId)) {
      case null null;
      case (?p) ?toPublic(p);
    };
  };

  public query ({ caller }) func getMyThreads() : async [Types.Thread] {
    if (caller.isAnonymous()) return [];
    ThreadLib.getThreadsByAuthor(threads, caller);
  };

  public query ({ caller }) func getMyComments() : async [Types.Comment] {
    if (caller.isAnonymous()) return [];
    CommentLib.getCommentsByAuthor(comments, caller);
  };
};
