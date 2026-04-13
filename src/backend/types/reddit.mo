// Domain-specific types for the Reddit-style platform
import Common "common";

module {
  public type Community = {
    id : Common.CommunityId;
    name : Text;
    description : Text;
    creator : Common.UserId;
    moderators : [Common.UserId];
    members : [Common.UserId];
    createdAt : Common.Timestamp;
  };

  public type Thread = {
    id : Common.ThreadId;
    communityId : Common.CommunityId;
    author : Common.UserId;
    title : Text;
    postType : Common.PostType;
    textContent : ?Text;
    linkUrl : ?Text;
    imageKey : ?Text;
    upvotes : Nat;
    downvotes : Nat;
    commentCount : Nat;
    createdAt : Common.Timestamp;
    deleted : Bool;
  };

  public type Comment = {
    id : Common.CommentId;
    threadId : Common.ThreadId;
    parentCommentId : ?Common.CommentId;
    author : Common.UserId;
    content : Text;
    upvotes : Nat;
    downvotes : Nat;
    createdAt : Common.Timestamp;
    deleted : Bool;
  };

  public type UserProfile = {
    userId : Common.UserId;
    var username : Text;
    var postKarma : Int;
    var commentKarma : Int;
    joinedAt : Common.Timestamp;
  };
};
