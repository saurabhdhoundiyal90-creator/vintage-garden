import { useActor } from "@caffeineai/core-infrastructure";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createActor } from "../backend";
import type { PostType } from "../backend.d";
import type { CommentId, CommunityId, ThreadId, UserId } from "../types";

function useBackendActor() {
  return useActor(createActor);
}

// ─── Communities ────────────────────────────────────────────────────────────

export function useCommunities() {
  const { actor, isFetching } = useBackendActor();
  return useQuery({
    queryKey: ["communities"],
    queryFn: () => actor!.listCommunities(),
    enabled: !!actor && !isFetching,
  });
}

export function useCommunity(id: CommunityId | null) {
  const { actor, isFetching } = useBackendActor();
  return useQuery({
    queryKey: ["community", id?.toString()],
    queryFn: () => actor!.getCommunity(id!),
    enabled: !!actor && !isFetching && id != null,
  });
}

export function useSearchCommunities(term: string) {
  const { actor, isFetching } = useBackendActor();
  return useQuery({
    queryKey: ["communities", "search", term],
    queryFn: () => actor!.searchCommunities(term),
    enabled: !!actor && !isFetching && term.length > 0,
  });
}

export function useMyCommunities() {
  const { actor, isFetching } = useBackendActor();
  return useQuery({
    queryKey: ["communities", "mine"],
    queryFn: () => actor!.getMyCommunities(),
    enabled: !!actor && !isFetching,
  });
}

export function useCreateCommunity() {
  const { actor } = useBackendActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      name,
      description,
    }: { name: string; description: string }) =>
      actor!.createCommunity(name, description),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["communities"] });
    },
  });
}

export function useJoinCommunity() {
  const { actor } = useBackendActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: CommunityId) => actor!.joinCommunity(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["communities"] });
    },
  });
}

export function useLeaveCommunity() {
  const { actor } = useBackendActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: CommunityId) => actor!.leaveCommunity(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["communities"] });
    },
  });
}

// ─── Threads ─────────────────────────────────────────────────────────────────

export function useHomeThreads() {
  const { actor, isFetching } = useBackendActor();
  return useQuery({
    queryKey: ["threads", "home"],
    queryFn: () => actor!.getHomeThreads(),
    enabled: !!actor && !isFetching,
  });
}

export function useAllThreads() {
  const { actor, isFetching } = useBackendActor();
  return useQuery({
    queryKey: ["threads", "all"],
    queryFn: () => actor!.listAllThreads(),
    enabled: !!actor && !isFetching,
  });
}

export function useListThreadsByCommunity(communityId: CommunityId | null) {
  const { actor, isFetching } = useBackendActor();
  return useQuery({
    queryKey: ["threads", "community", communityId?.toString()],
    queryFn: () => actor!.listThreadsByCommunity(communityId!),
    enabled: !!actor && !isFetching && communityId != null,
  });
}

export function useThread(id: ThreadId | null) {
  const { actor, isFetching } = useBackendActor();
  return useQuery({
    queryKey: ["thread", id?.toString()],
    queryFn: () => actor!.getThread(id!),
    enabled: !!actor && !isFetching && id != null,
  });
}

export function useMyThreads() {
  const { actor, isFetching } = useBackendActor();
  return useQuery({
    queryKey: ["threads", "mine"],
    queryFn: () => actor!.getMyThreads(),
    enabled: !!actor && !isFetching,
  });
}

export function useCreateThread() {
  const { actor } = useBackendActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      communityId,
      title,
      postType,
      textContent,
      linkUrl,
      imageKey,
    }: {
      communityId: CommunityId;
      title: string;
      postType: PostType;
      textContent: string | null;
      linkUrl: string | null;
      imageKey: string | null;
    }) =>
      actor!.createThread(
        communityId,
        title,
        postType,
        textContent,
        linkUrl,
        imageKey,
      ),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["threads"] });
    },
  });
}

export function useDeleteThread() {
  const { actor } = useBackendActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: ThreadId) => actor!.deleteThread(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["threads"] });
    },
  });
}

export function useVoteThread() {
  const { actor } = useBackendActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      threadId,
      isUpvote,
    }: {
      threadId: ThreadId;
      isUpvote: boolean;
    }) => actor!.voteThread(threadId, isUpvote),
    onSuccess: (_data, { threadId }) => {
      qc.invalidateQueries({ queryKey: ["thread", threadId.toString()] });
      qc.invalidateQueries({ queryKey: ["threads"] });
    },
  });
}

// ─── Comments ────────────────────────────────────────────────────────────────

export function useComments(threadId: ThreadId | null) {
  const { actor, isFetching } = useBackendActor();
  return useQuery({
    queryKey: ["comments", threadId?.toString()],
    queryFn: () => actor!.getThreadComments(threadId!),
    enabled: !!actor && !isFetching && threadId != null,
  });
}

export function useMyComments() {
  const { actor, isFetching } = useBackendActor();
  return useQuery({
    queryKey: ["comments", "mine"],
    queryFn: () => actor!.getMyComments(),
    enabled: !!actor && !isFetching,
  });
}

export function useCreateComment() {
  const { actor } = useBackendActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      threadId,
      parentCommentId,
      content,
    }: {
      threadId: ThreadId;
      parentCommentId: CommentId | null;
      content: string;
    }) => actor!.createComment(threadId, parentCommentId, content),
    onSuccess: (_data, { threadId }) => {
      qc.invalidateQueries({ queryKey: ["comments", threadId.toString()] });
      qc.invalidateQueries({ queryKey: ["thread", threadId.toString()] });
    },
  });
}

export function useDeleteComment() {
  const { actor } = useBackendActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: CommentId) => actor!.deleteComment(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["comments"] });
    },
  });
}

export function useVoteComment() {
  const { actor } = useBackendActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      commentId,
      isUpvote,
    }: {
      commentId: CommentId;
      isUpvote: boolean;
    }) => actor!.voteComment(commentId, isUpvote),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["comments"] });
    },
  });
}

// ─── User Profile ─────────────────────────────────────────────────────────────

export function useMyProfile() {
  const { actor, isFetching } = useBackendActor();
  return useQuery({
    queryKey: ["profile", "mine"],
    queryFn: () => actor!.getMyProfile(),
    enabled: !!actor && !isFetching,
  });
}

export function useUserProfile(userId: UserId | null) {
  const { actor, isFetching } = useBackendActor();
  return useQuery({
    queryKey: ["profile", userId?.toString()],
    queryFn: () => actor!.getUserProfile(userId!),
    enabled: !!actor && !isFetching && userId != null,
  });
}

export function useSetUsername() {
  const { actor } = useBackendActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (username: string) => actor!.setUsername(username),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["profile"] });
    },
  });
}
