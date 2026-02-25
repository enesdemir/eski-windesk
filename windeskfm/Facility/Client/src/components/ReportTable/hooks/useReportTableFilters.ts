import { useState, useEffect, useRef } from "react";
import { FilterMatchMode } from "primereact/api";
import type { DataTableFilterMeta } from "primereact/datatable";

/**
 * Hook to manage filters in ReportTable with debounced updates
 * @param initialFilters - Initial filter state
 * @param onFiltersChange - Callback function called when debounced filters change
 * @returns Object containing current filters and applyFilter function
 */
export function useReportTableFilters(
  initialFilters: DataTableFilterMeta,
  onFiltersChange?: (filters: DataTableFilterMeta) => void
) {
  const [draftFilters, setDraftFilters] = useState<DataTableFilterMeta>(initialFilters);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  /**
   * Debounced effect that calls onFiltersChange when draftFilters change
   */
  useEffect(() => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
    }

    timerRef.current = setTimeout(() => {
      if (onFiltersChange) {
        onFiltersChange(draftFilters);
      }
    }, 500);

    return () => {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }
    };
  }, [draftFilters, onFiltersChange]);

  /**
   * Applies a filter to a specific field
   * Updates draftFilters immediately for UI responsiveness
   * @param field - The field name to filter
   * @param value - The filter value
   */
  const applyFilter = (field: string, value: any): void => {
    const currentFilter = draftFilters[field];
    const newFilters: DataTableFilterMeta = {
      ...draftFilters,
      [field]: {
        ...(currentFilter &&
        typeof currentFilter === "object" &&
        "matchMode" in currentFilter
          ? currentFilter
          : {}),
        value: value,
        matchMode: FilterMatchMode.CONTAINS,
      },
    };
    setDraftFilters(newFilters);
  };

  return {
    filters: draftFilters,
    applyFilter,
  };
}

