import { useState, useEffect, useRef } from "react";
import type { ReportColumn } from "../types";

/**
 * Hook to manage visible columns in ReportTable with localStorage persistence
 * @template T - The type of data row
 * @param columns - Array of all column definitions
 * @param storageKey - Optional localStorage key for persisting column visibility
 * @param initialVisibleColumns - Optional initial visible columns (overrides default logic)
 * @returns Object containing visibleColumns state and onToggle function
 */
export function useReportTableColumns<T = Record<string, unknown>>(
  columns: ReportColumn<T>[],
  storageKey?: string,
  initialVisibleColumns?: ReportColumn<T>[]
) {
  const isInitialMount = useRef(true);

  /**
   * Loads saved column visibility and order from localStorage
   * @returns Array of visible columns or null if not found/invalid
   */
  const getSavedVisibleColumns = (): ReportColumn<T>[] | null => {
    if (!storageKey) return null;
    try {
      const saved = localStorage.getItem(storageKey);
      if (saved) {
        const savedFieldNames: string[] = JSON.parse(saved);
        // Create a map for quick lookup
        const columnMap = new Map(
          columns.map((col) => [col.field as string, col])
        );
        // Return saved columns in the saved order, maintaining the order from localStorage
        const savedColumns = savedFieldNames
          .map((fieldName) => columnMap.get(fieldName))
          .filter((col): col is ReportColumn<T> => col !== undefined);
        return savedColumns.length > 0 ? savedColumns : null;
      }
    } catch (error) {
      console.warn(
        `Failed to load saved columns from localStorage for key "${storageKey}":`,
        error
      );
    }
    return null;
  };

  /**
   * Gets the default visible columns (all columns that are not hidden)
   */
  const getDefaultVisibleColumns = (): ReportColumn<T>[] => {
    return columns.filter((col) => col.hidden !== true);
  };

  /**
   * Determines initial visible columns based on priority:
   * 1. Saved columns from localStorage (if storageKey provided)
   * 2. initialVisibleColumns (if provided)
   * 3. Default: all columns where hidden !== true
   */
  const getInitialVisibleColumns = (): ReportColumn<T>[] => {
    const savedColumns = getSavedVisibleColumns();
    if (savedColumns) return savedColumns;
    if (initialVisibleColumns) return initialVisibleColumns;
    return getDefaultVisibleColumns();
  };

  const [visibleColumns, setVisibleColumns] = useState<ReportColumn<T>[]>(
    getInitialVisibleColumns()
  );

  /**
   * Saves visible column fields to localStorage whenever visibleColumns changes
   * (skips on initial mount to avoid overwriting with default values)
   */
  useEffect(() => {
    if (storageKey && !isInitialMount.current) {
      try {
        const fieldNames = visibleColumns.map((col) => col.field as string);
        localStorage.setItem(storageKey, JSON.stringify(fieldNames));
      } catch (error) {
        console.warn(
          `Failed to save columns to localStorage for key "${storageKey}":`,
          error
        );
      }
    }
    // Mark initial mount as complete after first render
    if (isInitialMount.current) {
      isInitialMount.current = false;
    }
  }, [visibleColumns, storageKey]);

  /**
   * Handles column visibility toggle
   * Maintains the current order of visible columns when toggling
   * @param selectedColumns - Array of columns that should be visible
   */
  const onToggle = (selectedColumns: ReportColumn<T>[]): void => {
    // If empty array is provided, allow deselecting all columns
    if (selectedColumns.length === 0) {
      setVisibleColumns([]);
      return;
    }
    
    // Create a map of selected field names for quick lookup
    const selectedFieldSet = new Set(
      selectedColumns.map((col) => col.field as string)
    );
    
    // Maintain current order, only include selected columns
    const orderedVisibleColumns = visibleColumns.filter((col) =>
      selectedFieldSet.has(col.field as string)
    );
    
    // Add any new columns that weren't in visibleColumns but are in selectedColumns
    // Add them at the end, maintaining order from selectedColumns
    const currentFieldSet = new Set(
      orderedVisibleColumns.map((col) => col.field as string)
    );
    const newColumns = selectedColumns.filter(
      (col) => !currentFieldSet.has(col.field as string)
    );
    
    const finalColumns = [...orderedVisibleColumns, ...newColumns];
    
    // If no columns are visible after processing, fall back to default
    // (This should only happen if there's a mismatch between selectedColumns and columns)
    setVisibleColumns(
      finalColumns.length > 0 ? finalColumns : getDefaultVisibleColumns()
    );
  };

  /**
   * Handles column reordering
   * @param event - PrimeReact column reorder event
   */
  const onColumnReorder = (event: { dragIndex: number; dropIndex: number }): void => {
    const reorderedColumns = [...visibleColumns];
    const draggedColumn = reorderedColumns[event.dragIndex];
    
    // Remove the dragged column from its current position
    reorderedColumns.splice(event.dragIndex, 1);
    
    // Insert it at the new position
    reorderedColumns.splice(event.dropIndex, 0, draggedColumn);
    
    setVisibleColumns(reorderedColumns);
  };

  return {
    visibleColumns,
    onToggle,
    onColumnReorder,
  };
}


