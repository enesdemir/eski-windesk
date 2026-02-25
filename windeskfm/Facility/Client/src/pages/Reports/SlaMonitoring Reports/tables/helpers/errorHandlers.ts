/**
 * Error handling utilities
 */

import { ERROR_MESSAGES } from "../constants";
import { t } from "i18next";
import type { ApolloError } from "@apollo/client";

/**
 * Extract user-friendly error message from Apollo error
 */
export const getErrorMessage = (error: ApolloError | Error | unknown): string => {
  if (!error) {
    return t(ERROR_MESSAGES.UNKNOWN_ERROR);
  }

  // Apollo GraphQL error
  if (error && typeof error === "object" && "graphQLErrors" in error && Array.isArray((error as ApolloError).graphQLErrors)) {
    const apolloError = error as ApolloError;
    if (apolloError.graphQLErrors.length > 0) {
      return apolloError.graphQLErrors[0].message || t(ERROR_MESSAGES.UNKNOWN_ERROR);
    }
  }

  // Network error
  if (error && typeof error === "object" && "networkError" in error) {
    return t(ERROR_MESSAGES.NETWORK_ERROR);
  }

  // Standard Error
  if (error instanceof Error) {
    return error.message || t(ERROR_MESSAGES.UNKNOWN_ERROR);
  }

  return t(ERROR_MESSAGES.UNKNOWN_ERROR);
};

/**
 * Log error for monitoring (can be extended to send to Sentry, etc.)
 */
export const logError = (error: unknown, context?: string): void => {
  const errorMessage = error instanceof Error ? error.message : String(error);
  const errorContext = context ? `[${context}]` : "";
  
  console.error(`${errorContext} Error:`, error);
  
  // In production, send to error tracking service (e.g., Sentry)
  if (process.env.NODE_ENV === "production" && typeof window !== "undefined") {
    // Example: Sentry.captureException(error, { tags: { context } });
  }
};

