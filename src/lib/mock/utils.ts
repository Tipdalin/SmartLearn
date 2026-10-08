import { ApiError } from "@/lib/api/http";

/** Simulated network latency so loading states are visible during development. */
export function delay(ms = 450) {
  const jitter = Math.round(Math.random() * 250);
  return new Promise<void>((resolve) => setTimeout(resolve, ms + jitter));
}

let counter = 0;
export function createId(prefix: string) {
  counter += 1;
  return `${prefix}_${Date.now().toString(36)}${counter.toString(36)}`;
}

export function nowIso() {
  return new Date().toISOString();
}

export function ago({ days = 0, hours = 0, minutes = 0 }: { days?: number; hours?: number; minutes?: number }) {
  const ms = ((days * 24 + hours) * 60 + minutes) * 60 * 1000;
  return new Date(Date.now() - ms).toISOString();
}

export function fromNow({ days = 0, hours = 0 }: { days?: number; hours?: number }) {
  const ms = (days * 24 + hours) * 60 * 60 * 1000;
  return new Date(Date.now() + ms).toISOString();
}

export function notFound(entity: string): never {
  throw new ApiError(404, `${entity} not found`, { status: 404, title: "Not Found" });
}

/** Deep clone so callers can't mutate the in-memory store through returned objects. */
export function clone<T>(value: T): T {
  return structuredClone(value);
}
