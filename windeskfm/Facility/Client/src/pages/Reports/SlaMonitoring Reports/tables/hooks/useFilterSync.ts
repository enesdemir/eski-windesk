/**
 * Custom hook to sync filter state when manual filter is changed
 */

import { useEffect } from "react";
import type { FilterMetaEntry } from "../types";
import { hasFilterValue } from "../helpers/filterHelpers";

export const useFilterSync = (
  filterValue: FilterMetaEntry | null | undefined,
  selectedValues: string[],
  setSelectedValues: (values: string[]) => void
): void => {
  useEffect(() => {
    if (hasFilterValue(filterValue) && filterValue.value !== null && selectedValues.length > 0) {
      setSelectedValues([]);
    }
  }, [filterValue, selectedValues, setSelectedValues]);
};

