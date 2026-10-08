"use client";

import { queryOptions, useMutation, useQueryClient } from "@tanstack/react-query";
import { useQuery } from "../use-query";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { workspaceApi } from "@/lib/api/workspace";
import type { CreateWorkspaceRequest, UpdateWorkspaceRequest, Workspace } from "@/types";
import { queryKeys } from "../query-keys";
import { toastError } from "../shared";

export const workspacesQuery = queryOptions({
  queryKey: queryKeys.workspaces.list(),
  queryFn: () => workspaceApi.getWorkspaces(),
});

export const workspaceQuery = (id: string) =>
  queryOptions({
    queryKey: queryKeys.workspaces.detail(id),
    queryFn: () => workspaceApi.getWorkspace(id),
  });

export const workspaceStatsQuery = (id: string) =>
  queryOptions({
    queryKey: queryKeys.workspaces.stats(id),
    queryFn: () => workspaceApi.getWorkspaceStats(id),
  });

export function useWorkspaces() {
  return useQuery(workspacesQuery);
}

export function useWorkspace(id: string) {
  return useQuery(workspaceQuery(id));
}

export function useWorkspaceStats(id: string) {
  return useQuery(workspaceStatsQuery(id));
}

export function useCreateWorkspace() {
  const queryClient = useQueryClient();
  const router = useRouter();
  return useMutation({
    mutationFn: (data: CreateWorkspaceRequest) => workspaceApi.createWorkspace(data),
    onSuccess: (workspace) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.workspaces.all });
      toast.success(`“${workspace.name}” created`);
      router.push(`/workspace/${workspace.id}`);
    },
    onError: (error) => toastError(error),
  });
}

export function useUpdateWorkspace(id: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: UpdateWorkspaceRequest) => workspaceApi.updateWorkspace(id, data),
    onSuccess: (workspace) => {
      queryClient.setQueryData(queryKeys.workspaces.detail(id), workspace);
      queryClient.invalidateQueries({ queryKey: queryKeys.workspaces.list() });
    },
    onError: (error) => toastError(error),
  });
}

/** Optimistically toggles the favorite flag in both list and detail caches. */
export function useToggleFavoriteWorkspace() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, isFavorite }: { id: string; isFavorite: boolean }) =>
      workspaceApi.updateWorkspace(id, { isFavorite }),
    onMutate: async ({ id, isFavorite }) => {
      await queryClient.cancelQueries({ queryKey: queryKeys.workspaces.all });
      const previousList = queryClient.getQueryData<Workspace[]>(queryKeys.workspaces.list());
      const previousDetail = queryClient.getQueryData<Workspace>(queryKeys.workspaces.detail(id));
      queryClient.setQueryData<Workspace[]>(queryKeys.workspaces.list(), (list) =>
        list?.map((w) => (w.id === id ? { ...w, isFavorite } : w)),
      );
      queryClient.setQueryData<Workspace>(queryKeys.workspaces.detail(id), (w) => (w ? { ...w, isFavorite } : w));
      return { previousList, previousDetail };
    },
    onError: (error, { id }, context) => {
      queryClient.setQueryData(queryKeys.workspaces.list(), context?.previousList);
      queryClient.setQueryData(queryKeys.workspaces.detail(id), context?.previousDetail);
      toastError(error);
    },
    onSettled: () => queryClient.invalidateQueries({ queryKey: queryKeys.workspaces.list() }),
  });
}

export function useDeleteWorkspace() {
  const queryClient = useQueryClient();
  const router = useRouter();
  return useMutation({
    mutationFn: (id: string) => workspaceApi.deleteWorkspace(id),
    onSuccess: (_data, id) => {
      queryClient.removeQueries({ queryKey: queryKeys.workspaces.detail(id) });
      queryClient.invalidateQueries({ queryKey: queryKeys.workspaces.all });
      toast.success("Workspace deleted");
      router.push("/workspace");
    },
    onError: (error) => toastError(error),
  });
}
