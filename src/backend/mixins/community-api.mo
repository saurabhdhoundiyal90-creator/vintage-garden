// Public API for community operations
import Map "mo:core/Map";
import Principal "mo:core/Principal";
import Time "mo:core/Time";
import Common "../types/common";
import Types "../types/reddit";
import CommunityLib "../lib/community";

mixin (
  communities : Map.Map<Common.CommunityId, Types.Community>,
  nextCommunityId : { var val : Nat },
) {
  public shared ({ caller }) func createCommunity(
    name : Text,
    description : Text,
  ) : async Common.Result<Common.CommunityId> {
    let result = CommunityLib.createCommunity(communities, nextCommunityId.val, caller, name, description);
    switch (result) {
      case (#ok _) { nextCommunityId.val += 1 };
      case _ {};
    };
    result;
  };

  public query func getCommunity(id : Common.CommunityId) : async ?Types.Community {
    CommunityLib.getCommunity(communities, id);
  };

  public query func listCommunities() : async [Types.Community] {
    CommunityLib.listCommunities(communities);
  };

  public shared ({ caller }) func joinCommunity(id : Common.CommunityId) : async Common.Result<()> {
    CommunityLib.joinCommunity(communities, id, caller);
  };

  public shared ({ caller }) func leaveCommunity(id : Common.CommunityId) : async Common.Result<()> {
    CommunityLib.leaveCommunity(communities, id, caller);
  };

  public query func searchCommunities(searchTerm : Text) : async [Types.Community] {
    CommunityLib.searchCommunities(communities, searchTerm);
  };

  public query ({ caller }) func getMyCommunities() : async [Types.Community] {
    CommunityLib.getMyCommunities(communities, caller);
  };
};
