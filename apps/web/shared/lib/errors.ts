import { ConvexError } from "convex/values";
import type { AppError, FieldCode } from "@lendloop/backend/errors";

// Every code the backend can send, in plain English. A missing code fails the type check.
export const messages: Record<AppError["code"] | FieldCode, string> = {
  UNAUTHENTICATED: "Sign in to continue.",
  PROFILE_NOT_FOUND: "Your profile isn't ready yet. Reload the page.",
  ADMIN_ONLY: "Only admins can do this.",
  CANNOT_CHANGE_OWN_ROLE: "You cannot change your own role. Ask another admin.",
  USER_NOT_FOUND: "This neighbor no longer has an account.",
  TOOL_NOT_FOUND: "This tool is no longer on the board.",
  TOOL_NOT_OWNED: "You can only change your own listings.",
  TOOL_ON_LOAN: "This tool is out on loan. Mark it as returned first.",
  TOOL_ALREADY_BOOKED: "This tool is already booked for those dates. Pick other dates.",
  CANNOT_BORROW_OWN_TOOL: "This is your own tool.",
  LOAN_NOT_FOUND: "This request no longer exists.",
  LOAN_ALREADY_DECIDED: "This request was already approved or declined.",
  LOAN_ALREADY_PENDING: "You already asked for this tool. Wait for the owner's answer.",
  TOO_MANY_PENDING_REQUESTS: "You have 5 requests waiting. Wait for an answer before asking again.",
  TOOL_REQUESTS_FULL: "This tool has too many requests waiting. Try again later.",
  LOAN_EXPIRED: "These dates have passed. Decline this request instead.",
  LOAN_NOT_ACTIVE: "This loan isn't active.",
  INVALID_SIGNATURE: "This request could not be verified.",
  INVALID_PAYLOAD: "This request has invalid content.",
  SERVER_MISCONFIGURED: "The server is not set up correctly.",
  INTERNAL_ERROR: "Something went wrong. Try again in a moment.",
  VALIDATION_ERROR: "Fix the fields marked in red.",
  TOOL_NAME_INVALID: "Enter a name of 1 to 80 characters.",
  TOOL_DESCRIPTION_TOO_LONG: "Keep the description under 500 characters.",
  LOAN_DATES_INVALID: "Pick a date from today on. The end can't be before the start.",
};

// Crashes and lost connections carry no code, so give them the same shape as the rest.
export function toAppError(error: unknown, path: string): AppError {
  if (error instanceof ConvexError && error.data?.code in messages) return error.data as AppError;
  return { code: "INTERNAL_ERROR", path, timestamp: new Date().toISOString() };
}
