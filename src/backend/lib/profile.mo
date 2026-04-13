// User profile domain logic
import Map "mo:core/Map";
import Principal "mo:core/Principal";
import Time "mo:core/Time";
import Common "../types/common";
import Types "../types/reddit";

module {
  // Get or auto-create a profile for the caller
  public func getOrCreate(
    profiles : Map.Map<Common.UserId, Types.UserProfile>,
    userId : Common.UserId,
  ) : Types.UserProfile {
    switch (profiles.get(userId)) {
      case (?p) p;
      case null {
        let p : Types.UserProfile = {
          userId;
          var username = "";
          var postKarma = 0;
          var commentKarma = 0;
          joinedAt = Time.now();
        };
        profiles.add(userId, p);
        p;
      };
    };
  };

  public func getMyProfile(
    profiles : Map.Map<Common.UserId, Types.UserProfile>,
    caller : Common.UserId,
  ) : ?Types.UserProfile {
    if (caller.isAnonymous()) return null;
    ?getOrCreate(profiles, caller);
  };

  public func setUsername(
    profiles : Map.Map<Common.UserId, Types.UserProfile>,
    caller : Common.UserId,
    username : Text,
  ) : Common.Result<()> {
    if (caller.isAnonymous()) {
      return #err("Must be logged in");
    };
    if (username.size() < 3) {
      return #err("Username must be at least 3 characters");
    };
    // Check uniqueness (case-insensitive)
    let lower = username.toLower();
    let taken = profiles.values().any(func(p : Types.UserProfile) : Bool {
      not Principal.equal(p.userId, caller) and p.username.toLower() == lower
    });
    if (taken) {
      return #err("Username already taken");
    };
    let profile = getOrCreate(profiles, caller);
    profile.username := username;
    #ok(());
  };

  public func getUserProfile(
    profiles : Map.Map<Common.UserId, Types.UserProfile>,
    userId : Common.UserId,
  ) : ?Types.UserProfile {
    profiles.get(userId);
  };

  public func adjustPostKarma(
    profiles : Map.Map<Common.UserId, Types.UserProfile>,
    userId : Common.UserId,
    delta : Int,
  ) {
    let profile = getOrCreate(profiles, userId);
    profile.postKarma := profile.postKarma + delta;
  };

  public func adjustCommentKarma(
    profiles : Map.Map<Common.UserId, Types.UserProfile>,
    userId : Common.UserId,
    delta : Int,
  ) {
    let profile = getOrCreate(profiles, userId);
    profile.commentKarma := profile.commentKarma + delta;
  };
};
