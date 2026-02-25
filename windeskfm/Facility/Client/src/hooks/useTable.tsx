import React, { useState, useMemo, useEffect } from "react";
import { useTranslation } from "react-i18next";

import useToast from "./useToast";
import { useAppDispatch } from "../app/hook";
import { IColumn, ILazyParams, ITableProps } from "../interfaces/signumTable";

const useTable = ({
  columns,
  dataMapper,
  query,
  queryContext,
  onOptions,
  onGlobalFilter,
  lazyParams,
  setLazyParams,
  tableProps,
}: {
  columns?: IColumn[];
  dataMapper?: any;
  query?: any;
  queryContext?: any;
  onOptions?: (params: ILazyParams) => void;
  onGlobalFilter?: (searchValue: string, searchField: string[]) => void;
  lazyParams?: ILazyParams;
  setLazyParams?: any;
  tableProps?: ITableProps;
}) => {
  const { t } = useTranslation(["common"]);
  const { toast } = useToast();
  const dispatch = useAppDispatch();

  function deepMerge(target: any, source: any): any {
    for (const key in source) {
      if (source[key] instanceof Object && key in target) {
        Object.assign(source[key], deepMerge(target[key], source[key]));
      }
    }
    Object.assign(target || {}, source);
    return target;
  }

  const updatedQueryContext = useMemo(() => {
    const newQueryContext = { ...queryContext, variables: { ...queryContext.variables } };

    columns?.forEach((column: any) => {
      if (column.onFilter) {
        column.filterQuery = column.onFilter(
          lazyParams?.filters?.[column?.field]?.searchValue,
          lazyParams?.filters?.[column?.field]?.searchField,
          lazyParams?.filters?.[column?.field]?.searchType,
        );
      }

      if (column.filterQuery) {
        for (const key in column.filterQuery) {
          if (newQueryContext.variables[key]) {
            newQueryContext.variables[key] = deepMerge(newQueryContext.variables[key], column.filterQuery[key]);
          } else {
            newQueryContext.variables[key] = column.filterQuery[key];
          }
        }
      }
    });

    if (onGlobalFilter) {
      if (lazyParams?.filters?.searchValueGlobal !== undefined && lazyParams?.filters?.searchValueGlobal !== "") {
        const globalSearchFields: any = columns
          ?.filter((column) => column.generalFilter === true)
          .map((column) => column.field);
        const globalSearchQuery: any = onGlobalFilter(lazyParams?.filters?.searchValueGlobal, globalSearchFields);

        for (const key in globalSearchQuery) {
          if (newQueryContext.variables[key]) {
            newQueryContext.variables[key] = deepMerge(newQueryContext.variables[key], globalSearchQuery[key]);
          } else {
            newQueryContext.variables[key] = globalSearchQuery[key];
          }
        }
      }
    }

    if (onOptions && lazyParams) {
      const optionsQuery: any = onOptions(lazyParams);
      for (const key in optionsQuery) {
        if (newQueryContext.variables[key]) {
          newQueryContext.variables[key] = deepMerge(newQueryContext.variables[key], optionsQuery[key]);
        } else {
          newQueryContext.variables[key] = optionsQuery[key];
        }
      }
    }

    return newQueryContext;
  }, [columns, lazyParams, onGlobalFilter, onOptions, queryContext]);

  const { data, loading, error, refetch } = query(updatedQueryContext);

  const memoizedData = useMemo(() => dataMapper(data), [data, dataMapper]);

  return {
    columns,
    memoizedData,
    lazyParams,
    setLazyParams,
    loading,
    error,
    refetch,
    tableProps,
  };
};

export default useTable;
