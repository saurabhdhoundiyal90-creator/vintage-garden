import type { backendInterface } from "../backend";
import { PostType } from "../backend";
import { Principal } from "@icp-sdk/core/principal";

const mockPrincipal = Principal.fromText("2vxsx-fae");
const now = BigInt(Date.now()) * BigInt(1_000_000);

const mockCommunities = [
  {
    id: BigInt(1),
    name: "programming",
    description: "All things programming and software development",
    creator: mockPrincipal,
    members: [mockPrincipal],
    moderators: [mockPrincipal],
    createdAt: now,
  },
  {
    id: BigInt(2),
    name: "webdev",
    description: "Web development discussion, tips, and news",
    creator: mockPrincipal,
    members: [mockPrincipal],
    moderators: [mockPrincipal],
    createdAt: now,
  },
  {
    id: BigInt(3),
    name: "technology",
    description: "The latest in technology news and discussion",
    creator: mockPrincipal,
    members: [mockPrincipal],
    moderators: [mockPrincipal],
    createdAt: now,
  },
  {
    id: BigInt(4),
    name: "design",
    description: "UI/UX design, graphics, and creative work",
    creator: mockPrincipal,
    members: [mockPrincipal],
    moderators: [mockPrincipal],
    createdAt: now,
  },
];

const mockThreads = [
  {
    id: BigInt(1),
    title: "Finally launching Vintage Garden – a community platform built for minimalists",
    textContent: "After months of work, we're thrilled to share Vintage Garden with the community. It's fast, clean, and built on the Internet Computer.",
    postType: PostType.text,
    communityId: BigInt(1),
    author: mockPrincipal,
    upvotes: BigInt(342),
    downvotes: BigInt(12),
    commentCount: BigInt(47),
    createdAt: now - BigInt(3 * 60 * 60 * 1_000_000_000),
    deleted: false,
  },
  {
    id: BigInt(2),
    title: "What's your go-to stack for building modern web apps in 2026?",
    textContent: "I'm curious what everyone is using these days. React + TypeScript seems dominant but there are so many options now.",
    postType: PostType.text,
    communityId: BigInt(2),
    author: mockPrincipal,
    upvotes: BigInt(218),
    downvotes: BigInt(8),
    commentCount: BigInt(93),
    createdAt: now - BigInt(5 * 60 * 60 * 1_000_000_000),
    deleted: false,
  },
  {
    id: BigInt(3),
    title: "Internet Computer reaches 1 billion transactions – a milestone for decentralized web",
    linkUrl: "https://internetcomputer.org/news",
    postType: PostType.link,
    communityId: BigInt(3),
    author: mockPrincipal,
    upvotes: BigInt(1024),
    downvotes: BigInt(31),
    commentCount: BigInt(156),
    createdAt: now - BigInt(2 * 60 * 60 * 1_000_000_000),
    deleted: false,
  },
  {
    id: BigInt(4),
    title: "Design systems that don't get in your way – a critique of over-engineered component libraries",
    textContent: "Most design systems are built for large teams, but indie devs need something leaner.",
    postType: PostType.text,
    communityId: BigInt(4),
    author: mockPrincipal,
    upvotes: BigInt(567),
    downvotes: BigInt(24),
    commentCount: BigInt(82),
    createdAt: now - BigInt(8 * 60 * 60 * 1_000_000_000),
    deleted: false,
  },
  {
    id: BigInt(5),
    title: "Show HN: I built a Rust-based query engine that's 10x faster than SQLite for read workloads",
    linkUrl: "https://github.com/example/rust-query",
    postType: PostType.link,
    communityId: BigInt(1),
    author: mockPrincipal,
    upvotes: BigInt(789),
    downvotes: BigInt(15),
    commentCount: BigInt(203),
    createdAt: now - BigInt(12 * 60 * 60 * 1_000_000_000),
    deleted: false,
  },
];

const mockComments = [
  {
    id: BigInt(1),
    threadId: BigInt(1),
    author: mockPrincipal,
    content: "This is exactly what the decentralized web needs. Great work on the minimalist approach!",
    upvotes: BigInt(87),
    downvotes: BigInt(3),
    createdAt: now - BigInt(2 * 60 * 60 * 1_000_000_000),
    deleted: false,
    parentCommentId: undefined,
  },
  {
    id: BigInt(2),
    threadId: BigInt(1),
    author: mockPrincipal,
    content: "How does the voting mechanism work on-chain? Is it gas-free?",
    upvotes: BigInt(45),
    downvotes: BigInt(1),
    createdAt: now - BigInt(1 * 60 * 60 * 1_000_000_000),
    deleted: false,
    parentCommentId: undefined,
  },
  {
    id: BigInt(3),
    threadId: BigInt(1),
    author: mockPrincipal,
    content: "Yes! All transactions on the Internet Computer are covered by cycles (gas), so users don't pay per transaction. The canister covers it.",
    upvotes: BigInt(62),
    downvotes: BigInt(2),
    createdAt: now - BigInt(30 * 60 * 1_000_000_000),
    deleted: false,
    parentCommentId: BigInt(2),
  },
];

const mockProfile: import("../backend").UserProfilePublic = {
  username: "nexauser",
  userId: mockPrincipal,
  postKarma: BigInt(4500),
  commentKarma: BigInt(1230),
  joinedAt: now - BigInt(90 * 24 * 60 * 60 * 1_000_000_000),
};

export const mockBackend: backendInterface = {
  createComment: async () => ({ __kind__: "ok", ok: BigInt(99) }),
  createCommunity: async () => ({ __kind__: "ok", ok: BigInt(99) }),
  createThread: async () => ({ __kind__: "ok", ok: BigInt(99) }),
  deleteComment: async () => ({ __kind__: "ok", ok: null }),
  deleteThread: async () => ({ __kind__: "ok", ok: null }),
  getCommunity: async (id) => mockCommunities.find((c) => c.id === id) ?? null,
  getHomeThreads: async () => mockThreads,
  getMyComments: async () => mockComments,
  getMyCommunities: async () => mockCommunities.slice(0, 2),
  getMyProfile: async () => mockProfile,
  getMyThreads: async () => mockThreads.slice(0, 2),
  getThread: async (id) => mockThreads.find((t) => t.id === id) ?? null,
  getThreadComments: async () => mockComments,
  getUserProfile: async () => mockProfile,
  joinCommunity: async () => ({ __kind__: "ok", ok: null }),
  leaveCommunity: async () => ({ __kind__: "ok", ok: null }),
  listAllThreads: async () => mockThreads,
  listCommunities: async () => mockCommunities,
  listThreadsByCommunity: async (communityId) =>
    mockThreads.filter((t) => t.communityId === communityId),
  searchCommunities: async (searchTerm) =>
    mockCommunities.filter((c) =>
      c.name.toLowerCase().includes(searchTerm.toLowerCase())
    ),
  setUsername: async () => ({ __kind__: "ok", ok: null }),
  voteComment: async () => ({ __kind__: "ok", ok: null }),
  voteThread: async () => ({ __kind__: "ok", ok: null }),
};
