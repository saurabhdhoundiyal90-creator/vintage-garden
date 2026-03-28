import Map "mo:core/Map";
import Set "mo:core/Set";
import Text "mo:core/Text";
import Array "mo:core/Array";
import Order "mo:core/Order";
import Runtime "mo:core/Runtime";
import Iter "mo:core/Iter";
import Principal "mo:core/Principal";
import List "mo:core/List";
import Time "mo:core/Time";
import MixinAuthorization "authorization/MixinAuthorization";
import AccessControl "authorization/access-control";
import Stripe "stripe/stripe";
import Storage "blob-storage/Storage";
import OutCall "http-outcalls/outcall";
import MixinStorage "blob-storage/Mixin";

actor {
  let accessControlState = AccessControl.initState();
  include MixinAuthorization(accessControlState);
  include MixinStorage();

  var stripeConfig : ?Stripe.StripeConfiguration = null;

  public type ProductCategory = {
    #mens;
    #womens;
    #kids;
    #accessories;
  };

  public type Product = {
    id : Text;
    name : Text;
    description : Text;
    price : Nat;
    category : ProductCategory;
    sizes : [Text];
    colors : [Text];
    stockQuantity : Nat;
    image : Storage.ExternalBlob;
  };

  module Product {
    public func compare(a : Product, b : Product) : Order.Order {
      Text.compare(a.name, b.name);
    };
  };

  public type CartItem = {
    productId : Text;
    quantity : Nat;
    size : Text;
    color : Text;
  };

  public type OrderStatus = {
    #pending;
    #processing;
    #shipped;
    #delivered;
    #cancelled;
  };

  public type Order = {
    id : Text;
    user : Principal;
    items : [CartItem];
    total : Nat;
    status : OrderStatus;
    timestamp : Time.Time;
  };

  public type Review = {
    productId : Text;
    user : Principal;
    rating : Nat;
    comment : Text;
  };

  module Review {
    public func compare(a : Review, b : Review) : Order.Order {
      switch (Text.compare(a.productId, b.productId)) {
        case (#less) { #less };
        case (#greater) { #greater };
        case (#equal) { Text.compare(a.comment, b.comment) };
      };
    };
  };

  public type UserProfile = {
    name : Text;
    shippingAddress : Text;
  };

  let products = Map.empty<Text, Product>();
  let carts = Map.empty<Principal, List.List<CartItem>>();
  let orders = Map.empty<Text, Order>();
  let reviews = Map.empty<Text, Set.Set<Review>>();
  let userProfiles = Map.empty<Principal, UserProfile>();

  public shared ({ caller }) func addProduct(product : Product) : async () {
    if (not AccessControl.hasPermission(accessControlState, caller, #admin)) {
      Runtime.trap("Unauthorized: Only admins can add products");
    };
    products.add(product.id, product);
  };

  public shared ({ caller }) func updateProduct(product : Product) : async () {
    if (not AccessControl.hasPermission(accessControlState, caller, #admin)) {
      Runtime.trap("Unauthorized: Only admins can update products");
    };
    products.add(product.id, product);
  };

  public shared ({ caller }) func deleteProduct(productId : Text) : async () {
    if (not AccessControl.hasPermission(accessControlState, caller, #admin)) {
      Runtime.trap("Unauthorized: Only admins can delete products");
    };
    products.remove(productId);
  };

  public query ({ caller }) func getProduct(productId : Text) : async ?Product {
    products.get(productId);
  };

  public query ({ caller }) func listProducts() : async [Product] {
    products.values().toArray().sort();
  };

  public query ({ caller }) func searchProducts(keyword : Text) : async [Product] {
    let result = products.values().toArray().sort();
    result.filter(
      func(p) {
        p.name.contains(#text keyword) or p.description.contains(#text keyword);
      }
    );
  };

  public query ({ caller }) func filterByCategory(category : ProductCategory) : async [Product] {
    let result = products.values().toArray().sort();
    result.filter(
      func(p) {
        p.category == category;
      }
    );
  };

  public query ({ caller }) func filterByPriceRange(minPrice : Nat, maxPrice : Nat) : async [Product] {
    let result = products.values().toArray().sort();
    result.filter(
      func(p) {
        p.price >= minPrice and p.price <= maxPrice;
      }
    );
  };

  public shared ({ caller }) func addToCart(item : CartItem) : async () {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only users can add items to cart");
    };
    let cart = switch (carts.get(caller)) {
      case (null) { List.empty<CartItem>() };
      case (?c) { c };
    };
    cart.add(item);
    carts.add(caller, cart);
  };

  public shared ({ caller }) func removeFromCart(productId : Text) : async () {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only users can remove items from cart");
    };
    let cart = switch (carts.get(caller)) {
      case (null) { List.empty<CartItem>() };
      case (?c) { c };
    };
    let filtered = cart.filter(func(item) { item.productId != productId });
    carts.add(caller, filtered);
  };

  public shared ({ caller }) func clearCart() : async () {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only users can clear cart");
    };
    carts.remove(caller);
  };

  public query ({ caller }) func getCart() : async [CartItem] {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only users can view cart");
    };
    switch (carts.get(caller)) {
      case (null) { [] };
      case (?cart) { cart.toArray() };
    };
  };

  public shared ({ caller }) func placeOrder(total : Nat) : async Text {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only users can place orders");
    };
    let cart = switch (carts.get(caller)) {
      case (null) { List.empty<CartItem>() };
      case (?c) { c };
    };
    if (cart.isEmpty()) {
      Runtime.trap("Cart is empty");
    };
    let orderId = caller.toText() # Time.now().toText();
    let order : Order = {
      id = orderId;
      user = caller;
      items = cart.toArray();
      total;
      status = #pending;
      timestamp = Time.now();
    };
    orders.add(orderId, order);
    carts.remove(caller);
    orderId;
  };

  public shared ({ caller }) func updateOrderStatus(orderId : Text, status : OrderStatus) : async () {
    if (not AccessControl.hasPermission(accessControlState, caller, #admin)) {
      Runtime.trap("Unauthorized: Only admins can update order status");
    };
    switch (orders.get(orderId)) {
      case (null) { Runtime.trap("Order not found") };
      case (?order) {
        let updatedOrder = {
          id = order.id;
          user = order.user;
          items = order.items;
          total = order.total;
          status;
          timestamp = order.timestamp;
        };
        orders.add(orderId, updatedOrder);
      };
    };
  };

  public query ({ caller }) func getOrders() : async [Order] {
    if (AccessControl.hasPermission(accessControlState, caller, #admin)) {
      return orders.values().toArray();
    };

    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only users can view orders");
    };

    let userOrders = orders.values().toArray();
    userOrders.filter(func(order) { order.user == caller });
  };

  public shared ({ caller }) func addReview(productId : Text, review : Review) : async () {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only users can add reviews");
    };
    let newReview = {
      productId;
      user = caller;
      rating = review.rating;
      comment = review.comment;
    };

    let currentReviews : Set.Set<Review> = switch (reviews.get(productId)) {
      case (null) { Set.empty<Review>() };
      case (?r) { r };
    };

    currentReviews.add(newReview);

    reviews.add(productId, currentReviews);
  };

  public query ({ caller }) func getReviews(productId : Text) : async [Review] {
    switch (reviews.get(productId)) {
      case (null) { [] };
      case (?productReviews) { productReviews.toArray() };
    };
  };

  public query ({ caller }) func getCallerUserProfile() : async ?UserProfile {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only users can view profiles");
    };
    userProfiles.get(caller);
  };

  public shared ({ caller }) func saveCallerUserProfile(profile : UserProfile) : async () {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only users can save profiles");
    };
    userProfiles.add(caller, profile);
  };

  public query ({ caller }) func getUserProfile(user : Principal) : async ?UserProfile {
    if (caller != user and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own profile");
    };
    userProfiles.get(user);
  };

  public query ({ caller }) func isStripeConfigured() : async Bool {
    stripeConfig != null;
  };

  public shared ({ caller }) func setStripeConfiguration(config : Stripe.StripeConfiguration) : async () {
    if (not AccessControl.hasPermission(accessControlState, caller, #admin)) {
      Runtime.trap("Unauthorized: Only admins can perform this action");
    };
    stripeConfig := ?config;
  };

  func getStripeConfig() : Stripe.StripeConfiguration {
    switch (stripeConfig) {
      case (null) { Runtime.trap("Stripe needs to be first configured") };
      case (?value) { value };
    };
  };

  public func getStripeSessionStatus(sessionId : Text) : async Stripe.StripeSessionStatus {
    await Stripe.getSessionStatus(getStripeConfig(), sessionId, transform);
  };

  public shared ({ caller }) func createCheckoutSession(items : [Stripe.ShoppingItem], successUrl : Text, cancelUrl : Text) : async Text {
    await Stripe.createCheckoutSession(getStripeConfig(), caller, items, successUrl, cancelUrl, transform);
  };

  public query func transform(input : OutCall.TransformationInput) : async OutCall.TransformationOutput {
    OutCall.transform(input);
  };
};
