import { env } from "@/config/env";
import { mockDashboardApi, mockNotificationApi, mockSearchApi } from "@/lib/mock/services/misc";
import type { AppNotification, DashboardSummary, SearchParams, SearchResult } from "@/types";
import { http } from "./http";

/* ---------- Search ---------- */

export interface SearchApi {
  search(params: SearchParams): Promise<SearchResult[]>;
  getRecentSearches(): Promise<string[]>;
  clearRecentSearches(): Promise<void>;
}

const httpSearchApi: SearchApi = {
  search: ({ query, kinds }) => http.get<SearchResult[]>("/search", { q: query, kinds }),
  getRecentSearches: () => http.get<string[]>("/search/recent"),
  clearRecentSearches: () => http.delete("/search/recent"),
};

export const searchApi: SearchApi = env.useMockApi ? mockSearchApi : httpSearchApi;

/* ---------- Notifications ---------- */

export interface NotificationApi {
  getNotifications(): Promise<AppNotification[]>;
  markRead(id: string): Promise<void>;
  markAllRead(): Promise<void>;
}

const httpNotificationApi: NotificationApi = {
  getNotifications: () => http.get<AppNotification[]>("/notifications"),
  markRead: (id) => http.put<void>(`/notifications/${id}/read`),
  markAllRead: () => http.put<void>("/notifications/read-all"),
};

export const notificationApi: NotificationApi = env.useMockApi ? mockNotificationApi : httpNotificationApi;

/* ---------- Dashboard ---------- */

export interface DashboardApi {
  getSummary(): Promise<DashboardSummary>;
}

const httpDashboardApi: DashboardApi = {
  getSummary: () => http.get<DashboardSummary>("/dashboard/summary"),
};

export const dashboardApi: DashboardApi = env.useMockApi ? mockDashboardApi : httpDashboardApi;
