import React, { useCallback, useMemo, useReducer, useState } from "react";
import { FilterMatchMode } from "primereact/api";
import type { IFilterIssue } from "../interfaces";
import type { LazyParams } from "./useGetTasks";

export const initialIssueFilter: IFilterIssue = {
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

export const initialIssuesLazyParams: LazyParams = {
  first: 0,
  rows: 10,
  page: 0,
  orderBy: "DESC",
  orderByColumn: ["updatedAt"],
  sortField: "updatedAt",
  sortOrder: -1,
  filters: {
    taskNo: { value: null, matchMode: FilterMatchMode.CONTAINS },
    createdAt: { value: null, matchMode: FilterMatchMode.EQUALS },
    updatedAt: { value: null, matchMode: FilterMatchMode.EQUALS },
    description: { value: null, matchMode: FilterMatchMode.CONTAINS },
  },
};

type UseHelpDeskIssuesTableStateResult = {
  filter: IFilterIssue;
  setFilter: React.Dispatch<React.SetStateAction<IFilterIssue>>;
  lazyParams: LazyParams;
  setLazyParams: React.Dispatch<React.SetStateAction<LazyParams>>;
  tableResetKey: number;
  setTableResetKey: (value: (prev: number) => number) => void;
  resetAll: () => void;
};

export function useHelpDeskIssuesTableState(defaultSpaceFilter?: string[]): UseHelpDeskIssuesTableStateResult {
  const [filter, setFilter] = useState<IFilterIssue>({
    ...initialIssueFilter,
    requestedSpacesMultiple: defaultSpaceFilter && defaultSpaceFilter.length > 0 ? defaultSpaceFilter : null,
  });
  const [lazyParams, setLazyParams] = useState<LazyParams>(initialIssuesLazyParams);
  const [tableResetKey, bumpTableResetKey] = useReducer((x: number) => x + 1, 0);

  // Apply default space filter when it changes
  React.useEffect(() => {
    if (defaultSpaceFilter && defaultSpaceFilter.length > 0) {
      setFilter((prev) => ({
        ...prev,
        requestedSpacesMultiple: defaultSpaceFilter,
      }));
    }
  }, [defaultSpaceFilter]);

  const setTableResetKey = useCallback((_: (prev: number) => number) => {
    bumpTableResetKey();
  }, []);

  const resetAll = useCallback(() => {
    setFilter(initialIssueFilter);
    setLazyParams((prev) => ({
      ...prev,
      ...initialIssuesLazyParams,
      // preserve any dynamic filter keys while nulling their values, in case columns were added elsewhere
      filters: Object.fromEntries(
        Object.entries(prev.filters || {}).map(([key, meta]) => {
          if (meta && typeof meta === "object" && "constraints" in (meta as Record<string, unknown>)) {
            const m = meta as { constraints?: Array<Record<string, unknown>> };
            if (Array.isArray(m.constraints)) {
              return [
                key,
                {
                  ...(meta as object),
                  constraints: m.constraints.map((c, idx) => (idx === 0 ? { ...c, value: null } : c)),
                },
              ];
            }
          }
          if (meta && typeof meta === "object") {
            return [key, { ...(meta as object), value: null }];
          }
          return [key, { value: null, matchMode: FilterMatchMode.CONTAINS }];
        }),
      ),
    }));
    bumpTableResetKey();
  }, []);

  return useMemo(
    () => ({ filter, setFilter, lazyParams, setLazyParams, tableResetKey, setTableResetKey, resetAll }),
    [filter, lazyParams, resetAll, setTableResetKey, tableResetKey],
  );
}

