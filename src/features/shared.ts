import { toast } from "sonner";

/** Extracts a human-readable message from an unknown error. */
export function getErrorMessage(error: unknown, fallback = "Something went wrong. Please try again.") {
  if (error instanceof Error && error.message) return error.message;
  return fallback;
}

export function toastError(error: unknown, fallback?: string) {
  toast.error(getErrorMessage(error, fallback));
}
