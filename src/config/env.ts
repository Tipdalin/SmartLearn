/**
 * Public runtime configuration. Only `NEXT_PUBLIC_*` variables are readable in
 * the browser — never put secrets here.
 */
const apiUrl = process.env.NEXT_PUBLIC_API_URL?.replace(/\/+$/, "") ?? "";

export const env = {
  /** Base URL of the Spring Boot API gateway, e.g. https://api.example.com/api/v1 */
  apiUrl,
  /**
   * Use the in-memory mock services. Defaults to true whenever no API URL is
   * configured so the app works out of the box.
   */
  useMockApi: process.env.NEXT_PUBLIC_USE_MOCK_API === "true" || apiUrl === "",
} as const;
