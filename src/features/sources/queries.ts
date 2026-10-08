"use client";

import { queryOptions, useMutation, useQueryClient } from "@tanstack/react-query";
import { useQuery } from "../use-query";
import { toast } from "sonner";
import { sourceApi } from "@/lib/api/source";
import type { AddFileSourceRequest, AddLinkSourceRequest, Source, UpdateSourceRequest } from "@/types";
import { queryKeys } from "../query-keys";
import { toastError } from "../shared";

const isPending = (s: Source) => s.status === "UPLOADING" || s.status === "PROCESSING";

export const sourcesQuery = (workspaceId: string) =>
  queryOptions({
    queryKey: queryKeys.sources.list(workspaceId),
    queryFn: () => sourceApi.getSources(workspaceId),
    // Poll while any source is still being ingested.
    refetchInterval: (query) => (query.state.data?.some(isPending) ? 1500 : false),
  });

export const recentSourcesQuery = queryOptions({
  queryKey: queryKeys.sources.recent(),
  queryFn: () => sourceApi.getRecentSources(5),
});

export const sourceQuery = (sourceId: string) =>
  queryOptions({
    queryKey: queryKeys.sources.detail(sourceId),
    queryFn: () => sourceApi.getSource(sourceId),
    refetchInterval: (query) => (query.state.data && isPending(query.state.data) ? 1500 : false),
  });

export function useSources(workspaceId: string, { enabled = true }: { enabled?: boolean } = {}) {
  return useQuery({ ...sourcesQuery(workspaceId), enabled: enabled && Boolean(workspaceId) });
}

export function useRecentSources() {
  return useQuery(recentSourcesQuery);
}

export function useSource(sourceId: string) {
  return useQuery(sourceQuery(sourceId));
}

function useInvalidateSources() {
  const queryClient = useQueryClient();
  return (workspaceId: string) => {
    queryClient.invalidateQueries({ queryKey: queryKeys.sources.all });
    queryClient.invalidateQueries({ queryKey: queryKeys.workspaces.detail(workspaceId) });
    queryClient.invalidateQueries({ queryKey: queryKeys.workspaces.stats(workspaceId) });
    queryClient.invalidateQueries({ queryKey: queryKeys.workspaces.list() });
  };
}

export function useUploadSourceFile() {
  const invalidate = useInvalidateSources();
  return useMutation({
    mutationFn: (data: AddFileSourceRequest) => sourceApi.uploadFile(data),
    onSuccess: (source) => invalidate(source.workspaceId),
    onError: (error) => toastError(error, "Upload failed"),
  });
}

export function useAddLinkSource() {
  const invalidate = useInvalidateSources();
  return useMutation({
    mutationFn: (data: AddLinkSourceRequest) => sourceApi.addLink(data),
    onSuccess: (source) => {
      invalidate(source.workspaceId);
      toast.success("Source added. Processing has started.");
    },
    onError: (error) => toastError(error),
  });
}

export function useUpdateSource() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdateSourceRequest }) => sourceApi.updateSource(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.sources.all });
      toast.success("Source updated");
    },
    onError: (error) => toastError(error),
  });
}

export function useRetrySource() {
  const invalidate = useInvalidateSources();
  return useMutation({
    mutationFn: (source: Source) => sourceApi.retrySource(source.id),
    onSuccess: (source) => {
      invalidate(source.workspaceId);
      toast.info("Retrying processing…");
    },
    onError: (error) => toastError(error),
  });
}

export function useDeleteSource() {
  const invalidate = useInvalidateSources();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (source: Source) => sourceApi.deleteSource(source.id),
    onSuccess: (_data, source) => {
      queryClient.removeQueries({ queryKey: queryKeys.sources.detail(source.id) });
      invalidate(source.workspaceId);
      toast.success("Source deleted");
    },
    onError: (error) => toastError(error),
  });
}
