// Community domain logic
import Map "mo:core/Map";
import List "mo:core/List";
import Set "mo:core/Set";
import Principal "mo:core/Principal";
import Time "mo:core/Time";
import Runtime "mo:core/Runtime";
import Iter "mo:core/Iter";
import Common "../types/common";
import Types "../types/reddit";

module {
  public func createCommunity(
    communities : Map.Map<Common.CommunityId, Types.Community>,
    nextId : Nat,
    caller : Common.UserId,
    name : Text,
    description : Text,
  ) : Common.Result<Common.CommunityId> {
    if (caller.isAnonymous()) {
      return #err("Must be logged in to create a community");
    };
    // Check name uniqueness
    let exists = communities.values().any(func(c : Types.Community) : Bool {
      c.name == name
    });
    if (exists) {
      return #err("A community with this name already exists");
    };
    let community : Types.Community = {
      id = nextId;
      name;
      description;
      creator = caller;
      moderators = [caller];
      members = [caller];
      createdAt = Time.now();
    };
    communities.add(nextId, community);
    #ok(nextId);
  };

  public func getCommunity(
    communities : Map.Map<Common.CommunityId, Types.Community>,
    id : Common.CommunityId,
  ) : ?Types.Community {
    communities.get(id);
  };

  public func listCommunities(
    communities : Map.Map<Common.CommunityId, Types.Community>,
  ) : [Types.Community] {
    communities.values().toArray();
  };

  public func joinCommunity(
    communities : Map.Map<Common.CommunityId, Types.Community>,
    id : Common.CommunityId,
    caller : Common.UserId,
  ) : Common.Result<()> {
    if (caller.isAnonymous()) {
      return #err("Must be logged in to join a community");
    };
    switch (communities.get(id)) {
      case null { #err("Community not found") };
      case (?c) {
        let alreadyMember = c.members.any(func(m : Common.UserId) : Bool {
          Principal.equal(m, caller)
        });
        if (alreadyMember) {
          return #ok(());
        };
        let updated : Types.Community = {
          c with members = c.members.concat([caller])
        };
        communities.add(id, updated);
        #ok(());
      };
    };
  };

  public func leaveCommunity(
    communities : Map.Map<Common.CommunityId, Types.Community>,
    id : Common.CommunityId,
    caller : Common.UserId,
  ) : Common.Result<()> {
    if (caller.isAnonymous()) {
      return #err("Must be logged in");
    };
    switch (communities.get(id)) {
      case null { #err("Community not found") };
      case (?c) {
        // Creator cannot leave
        if (Principal.equal(c.creator, caller)) {
          return #err("Community creator cannot leave");
        };
        let updated : Types.Community = {
          c with
          members = c.members.filter(func(m : Common.UserId) : Bool {
            not Principal.equal(m, caller)
          });
          moderators = c.moderators.filter(func(m : Common.UserId) : Bool {
            not Principal.equal(m, caller)
          });
        };
        communities.add(id, updated);
        #ok(());
      };
    };
  };

  public func searchCommunities(
    communities : Map.Map<Common.CommunityId, Types.Community>,
    searchTerm : Text,
  ) : [Types.Community] {
    let lq = searchTerm.toLower();
    communities.values().toArray().filter(func(c : Types.Community) : Bool {
      c.name.toLower().contains(#text lq) or c.description.toLower().contains(#text lq)
    });
  };

  public func getMyCommunities(
    communities : Map.Map<Common.CommunityId, Types.Community>,
    caller : Common.UserId,
  ) : [Types.Community] {
    communities.values().toArray().filter(func(c : Types.Community) : Bool {
      c.members.any(func(m : Common.UserId) : Bool { Principal.equal(m, caller) })
    });
  };

  public func isMember(
    communities : Map.Map<Common.CommunityId, Types.Community>,
    communityId : Common.CommunityId,
    caller : Common.UserId,
  ) : Bool {
    switch (communities.get(communityId)) {
      case null false;
      case (?c) {
        c.members.any(func(m : Common.UserId) : Bool { Principal.equal(m, caller) })
      };
    };
  };

  public func isModerator(
    communities : Map.Map<Common.CommunityId, Types.Community>,
    communityId : Common.CommunityId,
    caller : Common.UserId,
  ) : Bool {
    switch (communities.get(communityId)) {
      case null false;
      case (?c) {
        c.moderators.any(func(m : Common.UserId) : Bool { Principal.equal(m, caller) })
      };
    };
  };
};
