"use client";

import {
  useQuery as useTanstackQuery,
  type DefaultError,
  type QueryKey,
  type UseQueryOptions,
  type UseQueryResult,
} from "@tanstack/react-query";
import { useHydrated } from "@/hooks/use-hydrated";

/**
 * Hydration-safe `useQuery`.
 *
 * User data is fetched in the browser, so the server always renders loading
 * UI. Suspense boundaries hydrate lazily, and by then the query cache may
 * already hold data, which would make the client's first render differ from
 * the server HTML. Until hydration finishes this hook reports the query as
 * pending, so both renders match; real data shows on the next render. After
 * hydration (e.g. client navigations) it behaves exactly like `useQuery`.
 */
export function useQuery<TQueryFnData = unknown, TError = DefaultError, TData = TQueryFnData, TQueryKey extends QueryKey = QueryKey>(
  options: UseQueryOptions<TQueryFnData, TError, TData, TQueryKey>,
): UseQueryResult<TData, TError> {
  const hydrated = useHydrated();
  const result = useTanstackQuery(options);
  if (hydrated) return result;
  return {
    ...result,
    data: undefined,
    error: null,
    status: "pending",
    isPending: true,
    isLoading: true,
    isSuccess: false,
    isError: false,
    isLoadingError: false,
    isRefetchError: false,
    isPlaceholderData: false,
  } as UseQueryResult<TData, TError>;
}
