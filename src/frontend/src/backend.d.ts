import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export type CommunityId = bigint;
export type Timestamp = bigint;
export interface Thread {
    id: ThreadId;
    upvotes: bigint;
    postType: PostType;
    title: string;
    deleted: boolean;
    communityId: CommunityId;
    linkUrl?: string;
    createdAt: Timestamp;
    author: UserId;
    imageKey?: string;
    commentCount: bigint;
    downvotes: bigint;
    textContent?: string;
}
export type Result_2 = {
    __kind__: "ok";
    ok: CommunityId;
} | {
    __kind__: "err";
    err: string;
};
export type CommentId = bigint;
export interface Comment {
    id: CommentId;
    upvotes: bigint;
    deleted: boolean;
    content: string;
    parentCommentId?: CommentId;
    createdAt: Timestamp;
    author: UserId;
    downvotes: bigint;
    threadId: ThreadId;
}
export interface Community {
    id: CommunityId;
    creator: UserId;
    members: Array<UserId>;
    name: string;
    createdAt: Timestamp;
    description: string;
    moderators: Array<UserId>;
}
export type Result_1 = {
    __kind__: "ok";
    ok: ThreadId;
} | {
    __kind__: "err";
    err: string;
};
export interface UserProfilePublic {
    username: string;
    commentKarma: bigint;
    userId: UserId;
    joinedAt: Timestamp;
    postKarma: bigint;
}
export type ThreadId = bigint;
export type UserId = Principal;
export type Result = {
    __kind__: "ok";
    ok: null;
} | {
    __kind__: "err";
    err: string;
};
export type Result_3 = {
    __kind__: "ok";
    ok: CommentId;
} | {
    __kind__: "err";
    err: string;
};
export enum PostType {
    link = "link",
    text = "text",
    image = "image"
}
export interface backendInterface {
    createComment(threadId: ThreadId, parentCommentId: CommentId | null, content: string): Promise<Result_3>;
    createCommunity(name: string, description: string): Promise<Result_2>;
    createThread(communityId: CommunityId, title: string, postType: PostType, textContent: string | null, linkUrl: string | null, imageKey: string | null): Promise<Result_1>;
    deleteComment(id: CommentId): Promise<Result>;
    deleteThread(id: ThreadId): Promise<Result>;
    getCommunity(id: CommunityId): Promise<Community | null>;
    getHomeThreads(): Promise<Array<Thread>>;
    getMyComments(): Promise<Array<Comment>>;
    getMyCommunities(): Promise<Array<Community>>;
    getMyProfile(): Promise<UserProfilePublic | null>;
    getMyThreads(): Promise<Array<Thread>>;
    getThread(id: ThreadId): Promise<Thread | null>;
    getThreadComments(threadId: ThreadId): Promise<Array<Comment>>;
    getUserProfile(userId: UserId): Promise<UserProfilePublic | null>;
    joinCommunity(id: CommunityId): Promise<Result>;
    leaveCommunity(id: CommunityId): Promise<Result>;
    listAllThreads(): Promise<Array<Thread>>;
    listCommunities(): Promise<Array<Community>>;
    listThreadsByCommunity(communityId: CommunityId): Promise<Array<Thread>>;
    searchCommunities(searchTerm: string): Promise<Array<Community>>;
    setUsername(username: string): Promise<Result>;
    voteComment(commentId: CommentId, isUpvote: boolean): Promise<Result>;
    voteThread(threadId: ThreadId, isUpvote: boolean): Promise<Result>;
}
