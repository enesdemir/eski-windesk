import { useCallback } from "react";
import { FilterMatchMode } from "primereact/api";
import { IFilterIssue } from "../interfaces";

const DEFAULT_CLEAR_FILTER_STATE: IFilterIssue = {
  taskCode: "",
  summary: "",
  requestedSpaces: null,
  requestedSpacesMultiple: null,
  selectedSpacesKeys: null,
  requestedBy: null,
  issueRequestType: null,
  issueRequestTypeKeys: null,
  priority: null,
  workspace: null,
  assignedUser: null,
  taskType: null,
  createdAt: null,
  updatedAt: null,
  closedAt: null,
  status: null,
  assignedGroup: null,
  searchName: "",
};

interface UseRefreshTableProps {
  setFilter: (value: IFilterIssue | ((prev: IFilterIssue) => IFilterIssue)) => void;
  setLazyParams: (value: any) => void;
  setTableResetKey: (value: (prev: number) => number) => void;
  refetchTasks: () => void;
  defaultFilterState?: IFilterIssue;
}

/**
 * Custom hook for refreshing table data with filters
 * Clears filters, resets lazy params, and triggers refetch
 */
export const useRefreshTable = ({
  setFilter,
  setLazyParams,
  setTableResetKey,
  refetchTasks,
  defaultFilterState,
}: UseRefreshTableProps) => {
  const handleRefresh = useCallback(() => {
    setFilter(defaultFilterState || DEFAULT_CLEAR_FILTER_STATE);
    resetLazyParams(setLazyParams);
    setTableResetKey((k) => k + 1);
    setTimeout(() => refetchTasks(), 0);
  }, [setFilter, setLazyParams, setTableResetKey, refetchTasks, defaultFilterState]);

  return handleRefresh;
};

// ============================================================================
// Clear All Filters hook
// ============================================================================

interface UseClearAllFiltersProps {
  setFilter: (value: IFilterIssue | ((prev: IFilterIssue) => IFilterIssue)) => void;
  setLazyParams: (value: any) => void;
  setTableResetKey: (value: (prev: number) => number) => void;
  refetchTasks: () => void;
  /** Reset updatedAt frontend filter */
  setUpdatedAtRange?: React.Dispatch<React.SetStateAction<string[] | null>>;
  setUpdatedAtCalendarValue?: React.Dispatch<React.SetStateAction<Date[] | null>>;
  /** Reset createdAt column filter calendar display */
  setCreatedAtCalendarValue?: React.Dispatch<React.SetStateAction<Date[] | null>>;
  /** Reset visible columns to default */
  onResetColumns?: () => void;
  defaultFilterState?: IFilterIssue;
}

/**
 * Returns a handler that clears ALL filters:
 * - Search panel filters (IFilterIssue)
 * - Column filters (lazyParams.filters)
 * - Frontend updatedAt range
 * - Visible columns (reset to default)
 * - Table reset key (force re-render)
 * - Refetch data
 */
export const useClearAllFilters = ({
  setFilter,
  setLazyParams,
  setTableResetKey,
  refetchTasks,
  setUpdatedAtRange,
  setUpdatedAtCalendarValue,
  setCreatedAtCalendarValue,
  onResetColumns,
  defaultFilterState,
}: UseClearAllFiltersProps) => {
  return useCallback(() => {
    // 1. Clear search filters
    setFilter(defaultFilterState || DEFAULT_CLEAR_FILTER_STATE);

    // 2. Clear column filters + reset pagination
    resetLazyParams(setLazyParams);

    // 3. Clear frontend updatedAt range and createdAt calendar display
    setUpdatedAtRange?.(null);
    setUpdatedAtCalendarValue?.(null);
    setCreatedAtCalendarValue?.(null);

    // 4. Reset visible columns to default
    onResetColumns?.();

    // 5. Force table re-render
    setTableResetKey((k) => k + 1);

    // 6. Refetch data
    setTimeout(() => refetchTasks(), 0);
  }, [
    setFilter,
    setLazyParams,
    setTableResetKey,
    refetchTasks,
    setUpdatedAtRange,
    setUpdatedAtCalendarValue,
    setCreatedAtCalendarValue,
    onResetColumns,
    defaultFilterState,
  ]);
};

// ============================================================================
// Shared helper
// ============================================================================

function resetLazyParams(setLazyParams: (value: any) => void) {
  setLazyParams((prev: any) => ({
    ...prev,
    first: 0,
    page: 0,
    filters: Object.fromEntries(
      Object.entries(prev.filters || {}).map(([key, meta]: any) => {
        if (meta && typeof meta === "object" && Array.isArray(meta.constraints)) {
          return [
            key,
            {
              ...meta,
              constraints: meta.constraints.map((c: any, idx: number) => (idx === 0 ? { ...c, value: null } : c)),
            },
          ];
        }
        if (meta && typeof meta === "object") {
          return [key, { ...meta, value: null }];
        }
        return [key, { value: null, matchMode: FilterMatchMode.CONTAINS }];
      }),
    ),
  }));
}
