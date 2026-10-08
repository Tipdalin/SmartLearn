"use client";

import { keepPreviousData, queryOptions, useMutation, useQueryClient } from "@tanstack/react-query";
import { useQuery } from "../use-query";
import { dashboardApi, notificationApi, searchApi } from "@/lib/api/misc";
import type { AppNotification, SearchResultKind } from "@/types";
import { queryKeys } from "../query-keys";
import { toastError } from "../shared";

/* ---------- Search ---------- */

export function useSearch(query: string, kinds: SearchResultKind[]) {
  const trimmed = query.trim();
  return useQuery({
    queryKey: queryKeys.search.results(trimmed, kinds),
    queryFn: () => searchApi.search({ query: trimmed, kinds }),
    enabled: trimmed.length >= 2,
    placeholderData: keepPreviousData,
  });
}

export function useRecentSearches() {
  return useQuery({ queryKey: queryKeys.search.recent, queryFn: () => searchApi.getRecentSearches() });
}

export function useClearRecentSearches() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () => searchApi.clearRecentSearches(),
    onSuccess: () => queryClient.setQueryData(queryKeys.search.recent, []),
    onError: (error) => toastError(error),
  });
}

/* ---------- Notifications ---------- */

export const notificationsQuery = queryOptions({
  queryKey: queryKeys.notifications,
  queryFn: () => notificationApi.getNotifications(),
  refetchInterval: 60_000,
});

export function useNotifications() {
  return useQuery(notificationsQuery);
}

export function useMarkNotificationRead() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => notificationApi.markRead(id),
    onMutate: (id) =>
      queryClient.setQueryData<AppNotification[]>(queryKeys.notifications, (list) =>
        list?.map((n) => (n.id === id ? { ...n, read: true } : n)),
      ),
  });
}

export function useMarkAllNotificationsRead() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () => notificationApi.markAllRead(),
    onMutate: () =>
      queryClient.setQueryData<AppNotification[]>(queryKeys.notifications, (list) =>
        list?.map((n) => ({ ...n, read: true })),
      ),
    onError: (error) => toastError(error),
  });
}

/* ---------- Dashboard ---------- */

export function useDashboardSummary() {
  return useQuery({ queryKey: queryKeys.dashboard, queryFn: () => dashboardApi.getSummary() });
}
