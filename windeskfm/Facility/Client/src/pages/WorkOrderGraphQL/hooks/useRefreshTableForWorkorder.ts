import { useCallback } from "react";
import { FilterMatchMode } from "primereact/api";
import { IFilter } from "../interfaces";

interface UseRefreshTableProps {
  setFilter: (value: IFilter | ((prev: IFilter) => IFilter)) => void;
  setLazyParams: (value: any) => void;
  setTableResetKey: (value: (prev: number) => number) => void;
  refetchTasks: () => void;
  defaultFilterState?: IFilter;
}

/**
 * Custom hook for refreshing table data with filters
 * Clears filters, resets lazy params, and triggers refetch
 */
export const useRefreshTableForWorkorder = ({
  setFilter,
  setLazyParams,
  setTableResetKey,
  refetchTasks,
  defaultFilterState,
}: UseRefreshTableProps) => {
  const handleRefresh = useCallback(() => {
    // Clear all filters
    const clearFilterState: IFilter = defaultFilterState || {
      taskCode: "",
      summary: "",
      requestedSpaces: null,
      requestedSpacesMultiple: null,
      selectedSpacesKeys: null,
      requestedBy: null,
      woCategory: null,
      priority: null,
      workspace: null,
      assignedUser: null,
      taskType: null,
      status: null,
      faultRequestType: null,
      faultRequestTypeKeys: null,
      additionalRequestType: null,
      additionalRequestTypeKeys: null,
      requestedComponents: null,
      createdAt: null,
      assignedGroup: null,
      searchName: "",
    };

    setFilter(clearFilterState);

    // Reset lazy params to initial state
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

    // Reset table key to trigger re-render
    setTableResetKey((k) => k + 1);

    // Trigger data refetch
    setTimeout(() => refetchTasks(), 0);
  }, [setFilter, setLazyParams, setTableResetKey, refetchTasks, defaultFilterState]);

  return handleRefresh;
};
