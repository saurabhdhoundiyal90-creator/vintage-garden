// Migration from e-commerce app to NexaThread (Reddit-style platform)
// Discards all old e-commerce stable state; initializes fresh Reddit state.
import Map "mo:core/Map";
import Common "types/common";
import Types "types/reddit";

module {
  // ── Old type stubs (inlined from .old/src/backend/dist/backend.most) ────────
  type OldData_Pair<K, V> = { var count : Nat; kvs : [var ?(K, V)] };
  type OldLeaf<K, V> = { data : OldData_Pair<K, V> };
  type OldInternal<K, V> = { children : [var ?OldNode<K, V>]; data : OldData_Pair<K, V> };
  type OldNode<K, V> = { #internal : OldInternal<K, V>; #leaf : OldLeaf<K, V> };
  type OldMap<K, V> = { var root : OldNode<K, V>; var size : Nat };

  type OldData_List<T> = { var count : Nat; elements : [var ?T] };
  type OldLeafL<T> = { data : OldData_List<T> };
  type OldInternalL<T> = { children : [var ?OldNodeL<T>]; data : OldData_List<T> };
  type OldNodeL<T> = { #internal : OldInternalL<T>; #leaf : OldLeafL<T> };
  type OldList<T> = { var blockIndex : Nat; var blocks : [var [var ?T]]; var elementIndex : Nat };

  type OldSet<T> = { var root : OldNodeL<T>; var size : Nat };

  type OldCartItem = { color : Text; productId : Text; quantity : Nat; size : Text };
  type OldOrderStatus = { #cancelled; #delivered; #pending; #processing; #shipped };
  type OldOrder = {
    id : Text;
    items : [OldCartItem];
    status : OldOrderStatus;
    timestamp : Int;
    total : Nat;
    user : Principal;
  };
  type OldProductCategory = { #accessories; #kids; #mens; #womens };
  type OldProduct = {
    category : OldProductCategory;
    colors : [Text];
    description : Text;
    id : Text;
    image : Blob;
    name : Text;
    price : Nat;
    sizes : [Text];
    stockQuantity : Nat;
  };
  type OldReview = { comment : Text; productId : Text; rating : Nat; user : Principal };
  type OldStripeConfig = { allowedCountries : [Text]; secretKey : Text };
  type OldUserProfile = { name : Text; shippingAddress : Text };
  type OldUserRole = { #admin; #guest; #user };
  type OldAccessControlState = {
    var adminAssigned : Bool;
    userRoles : OldMap<Principal, OldUserRole>;
  };

  // Old actor stable state shape
  type OldActor = {
    accessControlState : OldAccessControlState;
    carts : OldMap<Principal, OldList<OldCartItem>>;
    orders : OldMap<Text, OldOrder>;
    products : OldMap<Text, OldProduct>;
    reviews : OldMap<Text, OldSet<OldReview>>;
    var stripeConfig : ?OldStripeConfig;
    userProfiles : OldMap<Principal, OldUserProfile>;
  };

  // New actor stable state shape (all fresh/empty)
  type NewActor = {
    communities : Map.Map<Common.CommunityId, Types.Community>;
    threads : Map.Map<Common.ThreadId, Types.Thread>;
    comments : Map.Map<Common.CommentId, Types.Comment>;
    profiles : Map.Map<Common.UserId, Types.UserProfile>;
    threadVotes : Map.Map<Common.ThreadId, Map.Map<Common.UserId, Bool>>;
    commentVotes : Map.Map<Common.CommentId, Map.Map<Common.UserId, Bool>>;
    nextCommunityId : { var val : Nat };
    nextThreadId : { var val : Nat };
    nextCommentId : { var val : Nat };
  };

  // Migration: discard all old e-commerce state, initialize fresh Reddit state
  public func run(_old : OldActor) : NewActor {
    {
      communities = Map.empty<Common.CommunityId, Types.Community>();
      threads = Map.empty<Common.ThreadId, Types.Thread>();
      comments = Map.empty<Common.CommentId, Types.Comment>();
      profiles = Map.empty<Common.UserId, Types.UserProfile>();
      threadVotes = Map.empty<Common.ThreadId, Map.Map<Common.UserId, Bool>>();
      commentVotes = Map.empty<Common.CommentId, Map.Map<Common.UserId, Bool>>();
      nextCommunityId = { var val = 0 };
      nextThreadId = { var val = 0 };
      nextCommentId = { var val = 0 };
    };
  };
};
