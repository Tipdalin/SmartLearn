/** ISO-8601 timestamp string, as serialized by the backend (e.g. Spring's Instant). */
export type ISODateString = string;

export type ID = string;

/** Mirrors a Spring Data `Page<T>` response, trimmed to what the UI uses. */
export interface Page<T> {
  content: T[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
}

/** Standard error body returned by the backend (RFC 7807 problem detail). */
export interface ApiErrorBody {
  status: number;
  title: string;
  detail?: string;
  errors?: Record<string, string>;
}
