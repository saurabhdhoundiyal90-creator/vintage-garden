// Cross-cutting types shared across all Reddit domains
import Principal "mo:core/Principal";
import Time "mo:core/Time";

module {
  public type UserId = Principal;
  public type Timestamp = Time.Time;
  public type CommunityId = Nat;
  public type ThreadId = Nat;
  public type CommentId = Nat;

  public type Result<T> = { #ok : T; #err : Text };

  public type PostType = { #text; #link; #image };

  public type VoteValue = { #up; #down };
};
