import { useState, useEffect, useRef, useCallback } from "react";

export interface HelpDeskColumnOption {
  key: string;
  header: string;
}

/**
 * Hook to manage visible table columns with localStorage persistence.
 * Mirrors the pattern used in ReportTable (useReportTableColumns).
 *
 *
 * @param allColumnKeys    - Ordered list of every column key (from baseColumns)
 * @param columnKeyToHeader - Map of key → translated header label
 * @param storageKey        - localStorage key for persisting visible column keys
 */
export function useHelpDeskTableColumns(
  allColumnKeys: string[],
  columnKeyToHeader: Record<string, string>,
  storageKey: string,
  requiredColumnKeys: string[] = [],
): {
  visibleColumnKeys: string[];
  visibleColumns: HelpDeskColumnOption[];
  allColumns: HelpDeskColumnOption[];
  onColumnToggle: (selected: HelpDeskColumnOption[]) => void;
  onColumnReorder: (dragIndex: number, dropIndex: number) => void;
  onResetColumns: () => void;
} {
  const isInitialMount = useRef(true);

  const allColumns = allColumnKeys.map((key) => ({
    key,
    header: columnKeyToHeader[key] ?? key,
  }));


  const getSavedVisibleKeys = (): string[] | null => {
    try {
      const saved = localStorage.getItem(storageKey);
      if (saved) {
        const savedKeys: string[] = JSON.parse(saved);
        const allKeysSet = new Set(allColumnKeys);
        const validKeys = savedKeys.filter((k) => allKeysSet.has(k));
        const required = requiredColumnKeys.filter((k) => allKeysSet.has(k));
        const mergedSet = new Set([...validKeys, ...required]);
        const orderedByTable = allColumnKeys.filter((k) => mergedSet.has(k));
        return orderedByTable.length > 0 ? orderedByTable : null;
      }
    } catch (error) {
      console.warn(
        `Failed to load saved columns from localStorage for key "${storageKey}":`,
        error
      );
    }
    return null;
  };

  const getDefaultVisibleKeys = (): string[] => {
    return [...allColumnKeys];
  };

  const getInitialVisibleKeys = (): string[] => {
    const saved = getSavedVisibleKeys();
    if (saved) return saved;
    return getDefaultVisibleKeys();
  };

  const [visibleColumnKeys, setVisibleColumnKeys] = useState<string[]>(getInitialVisibleKeys);

  useEffect(() => {
    if (!requiredColumnKeys.length) return;
    const allKeysSet = new Set(allColumnKeys);
    const validRequired = requiredColumnKeys.filter((k) => allKeysSet.has(k));
    if (!validRequired.length) return;

    setVisibleColumnKeys((prev) => {
      const mergedSet = new Set([...prev, ...validRequired]);
      const orderedByTable = allColumnKeys.filter((k) => mergedSet.has(k));
      if (orderedByTable.length !== prev.length) return orderedByTable;
      const sameOrder = orderedByTable.every((k, i) => prev[i] === k);
      return sameOrder ? prev : orderedByTable;
    });
  }, [requiredColumnKeys, allColumnKeys]);

  useEffect(() => {
    if (!isInitialMount.current) {
      try {
        localStorage.setItem(storageKey, JSON.stringify(visibleColumnKeys));
      } catch (error) {
        console.warn(
          `Failed to save columns to localStorage for key "${storageKey}":`,
          error
        );
      }
    }
    if (isInitialMount.current) {
      isInitialMount.current = false;
    }
  }, [visibleColumnKeys, storageKey]);


  const onColumnToggle = useCallback(
    (selected: HelpDeskColumnOption[]): void => {
      if (selected.length === 0) {
        setVisibleColumnKeys([]);
        return;
      }
      const selectedSet = new Set(selected.map((c) => c.key));
      const ordered = visibleColumnKeys.filter((k) => selectedSet.has(k));
      const newKeys = selected
        .map((c) => c.key)
        .filter((k) => !ordered.includes(k));
      const final = [...ordered, ...newKeys];
      setVisibleColumnKeys(final.length > 0 ? final : getDefaultVisibleKeys());
    },
    [visibleColumnKeys, allColumnKeys]
  );


  const onColumnReorder = useCallback(
    (dragIndex: number, dropIndex: number): void => {
      if (dragIndex === dropIndex) return;
      setVisibleColumnKeys((prev) => {
        const next = [...prev];
        const [moved] = next.splice(dragIndex, 1);
        next.splice(dropIndex, 0, moved);
        return next;
      });
    },
    []
  );

  const onResetColumns = useCallback((): void => {
    try {
      localStorage.removeItem(storageKey);
    } catch (error) {
     
      console.warn(
        `Failed to clear saved columns from localStorage for key "${storageKey}":`,
        error
      );
    }
    const requiredSet = new Set(requiredColumnKeys);
    const merged = [...allColumnKeys];
    requiredSet.forEach((k) => {
      if (!merged.includes(k)) merged.push(k);
    });
    setVisibleColumnKeys(merged);
  }, [allColumnKeys, storageKey, requiredColumnKeys]);

  const visibleColumns = visibleColumnKeys
    .map((key) => ({ key, header: columnKeyToHeader[key] ?? key }))
    .filter((c) => allColumnKeys.includes(c.key));

  return {
    visibleColumnKeys,
    visibleColumns,
    allColumns,
    onColumnToggle,
    onColumnReorder,
    onResetColumns,
  };
}
