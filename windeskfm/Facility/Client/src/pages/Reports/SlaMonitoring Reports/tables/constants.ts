/**
 * Constants for SlaMonitoring02 component
 * Centralized configuration values for maintainability
 */

// Export configuration
export const EXPORT_MAX_LIMIT = 1000000;

// Auto-refresh configuration
export const DEFAULT_AUTO_REFRESH_INTERVAL_SECONDS = 5;
export const AUTO_REFRESH_OPTIONS = [
  { label: "5 Seconds", value: 5 },
  { label: "10 Seconds", value: 10 },
  { label: "20 Seconds", value: 20 },
  { label: "30 Seconds", value: 30 },
] as const;

// Date format configuration
export const DATE_FORMAT = "dd/mm/yy";
export const DATE_RANGE_FORMAT = "YYYY-MM-DD";

// Default filter values
export const DEFAULT_FILTER_VALUE = null;
export const EMPTY_STRING_PLACEHOLDER = "-";

// Error messages (will be translated via i18n)
export const ERROR_MESSAGES = {
  FETCH_DATA_FAILED: "Failed to fetch data. Please try again.",
  EXPORT_FAILED: "Export failed. Please try again later.",
  INVALID_DATE: "Invalid date selected.",
  NETWORK_ERROR: "Network error. Please check your connection.",
  UNKNOWN_ERROR: "An unexpected error occurred.",
} as const;

