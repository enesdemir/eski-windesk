/**
 * Helper functions for filter operations
 */

import type { DataTableFilterMeta } from "primereact/datatable";
import { EMPTY_STRING_PLACEHOLDER } from "../constants";

type FilterMetaEntry = DataTableFilterMeta[keyof DataTableFilterMeta];

/**
 * Type guard to check if filter has a value
 */
export const hasFilterValue = (
  filter: FilterMetaEntry | null | undefined
): filter is FilterMetaEntry & { value: unknown } => {
  return typeof filter === "object" && filter !== null && "value" in filter;
};

/**
 * Normalize slashes in filter values (removes spaces around slashes)
 */
export const normalizeSlashes = (value: string): string => {
  return value.replace(/\s*\/\s*/g, "/");
};

/**
 * Build array filter for Durum/Servis fields
 * Priority: selectedValues > manualFilter
 */
export const buildArrayFilter = (
  selectedValues: string[],
  manualFilter: FilterMetaEntry | null | undefined
): { _in: string[] } | { i_like: string } | undefined => {
  // Priority 1: Selected values from MultiSelect
  if (selectedValues && selectedValues.length > 0) {
    return {
      _in: selectedValues.map(normalizeSlashes),
    };
  }

  // Priority 2: Manual filter input
  if (hasFilterValue(manualFilter) && manualFilter.value !== null) {
    if (Array.isArray(manualFilter.value) && manualFilter.value.length > 0) {
      return {
        _in: (manualFilter.value as string[]).map(normalizeSlashes),
      };
    } else if (typeof manualFilter.value === "string" && manualFilter.value.trim() !== "") {
      return {
        i_like: `%${normalizeSlashes(manualFilter.value.trim())}%`,
      };
    }
  }

  return undefined;
};

/**
 * Format date range for Hasura query (_gt filter)
 * Returns dates in YYYY-MM-DD format
 * @throws Error if date is invalid
 */
export const formatDateRange = (dateRange: Date[] | null): { _gt?: string } | undefined => {
  if (!dateRange || !Array.isArray(dateRange) || dateRange.length === 0) {
    return undefined;
  }

  const [startDate] = dateRange;
  if (!startDate) {
    return undefined;
  }

  // Validate date
  const date = new Date(startDate);
  if (isNaN(date.getTime())) {
    throw new Error("Invalid date provided");
  }

  // Format date: YYYY-MM-DD
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  const formattedDate = `${year}-${month}-${day}`;

  return {
    _gt: formattedDate,
  };
};

/**
 * Sanitize filter value to prevent injection attacks
 */
export const sanitizeFilterValue = (value: unknown): string => {
  if (typeof value !== "string") {
    return "";
  }
  // Remove potentially dangerous characters
  return value.trim().replace(/[<>]/g, "");
};

