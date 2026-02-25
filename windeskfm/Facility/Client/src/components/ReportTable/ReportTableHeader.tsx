import React, { useRef } from "react";
import { MultiSelect } from "primereact/multiselect";
import { Button } from "primereact/button";
import { Menu } from "primereact/menu";
import { Tooltip } from "primereact/tooltip";
import { MenuItem } from "primereact/menuitem";
import { Checkbox, CheckboxChangeEvent } from "primereact/checkbox";
import { useTranslation } from "react-i18next";
import type { ReportColumn } from "./types";

/**
 * Props for ReportTableHeader component
 * @template T - The type of data row
 */
interface ReportTableHeaderProps<T = Record<string, unknown>> {
  /** Table title */
  title?: string;
  /** All available columns for MultiSelect options */
  columns: ReportColumn<T>[];
  /** Currently visible columns for MultiSelect value */
  visibleColumns: ReportColumn<T>[];
  /** Callback when column selection changes */
  onColumnToggle: (selected: ReportColumn<T>[]) => void;
  /** Callback to export CSV with data source option */
  onExportCSV?: (dataSource: "current" | "all") => Promise<void> | void;
  /** Callback to export Excel with data source option */
  onExportExcel: (dataSource: "current" | "all") => Promise<void> | void;
  /** Loading state for export operations */
  exportLoading: boolean;
  /** Optional additional filter elements to display next to column selector */
  filterElements?: React.ReactNode;
}

/**
 * Header component for ReportTable with column selection and export functionality
 * @template T - The type of data row
 */
export function ReportTableHeader<T = Record<string, unknown>>({
  title,
  columns,
  visibleColumns,
  onColumnToggle,
  // onExportCSV,
  onExportExcel,
  exportLoading,
  filterElements,
}: ReportTableHeaderProps<T>) {
  const { t } = useTranslation(["common"]);
  // const csvMenuRef = useRef<Menu>(null);
  const excelMenuRef = useRef<Menu>(null);
  const multiSelectRef = useRef<MultiSelect>(null);

  /**
   * Menu items for CSV export
   */
  // const csvMenuItems: MenuItem[] = [
  //   {
  //     label: t("Export Visible Data"),
  //     command: () => {
  //       onExportCSV("current");
  //     },
  //   },
  //   {
  //     label: t("Export All Data"),
  //     command: () => {
  //       onExportCSV("all");
  //     },
  //   },
  // ];

  /**
   * Menu items for Excel export
   */
  const excelMenuItems: MenuItem[] = [
    {
      label: t("Export Visible Data"),
      command: () => {
        onExportExcel("current");
      },
    },
    {
      label: t("Export All Data"),
      command: () => {
        onExportExcel("all");
      },
    },
  ];

  /**
   * Shows the CSV export menu
   */
  // const showCSVMenu = (event: React.MouseEvent) => {
  //   csvMenuRef.current?.toggle(event);
  // };

  /**
   * Shows the Excel export menu
   */
  const showExcelMenu = (event: React.MouseEvent) => {
    excelMenuRef.current?.toggle(event);
  };

  /**
   * Handles column selection change from MultiSelect
   */
  const handleColumnChange = (event: { value: ReportColumn<T>[] }) => {
    onColumnToggle(event.value);
  };

  /**
   * Checks if all columns are currently selected
   * Compares by field names to ensure accurate comparison
   */
  const areAllColumnsSelected = (): boolean => {
    if (columns.length === 0 || visibleColumns.length === 0) {
      return false;
    }
    
    // Create sets of field names for comparison
    const visibleFieldSet = new Set(
      visibleColumns.map((col) => col.field as string)
    );
    const allFieldSet = new Set(
      columns.map((col) => col.field as string)
    );
    
    // Check if all fields in columns are present in visibleColumns
    return (
      visibleFieldSet.size === allFieldSet.size &&
      Array.from(allFieldSet).every((field) => visibleFieldSet.has(field))
    );
  };

  /**
   * Toggles between selecting all columns and deselecting all columns
   * If all columns are currently selected, deselect all
   * Otherwise, select all
   */
  const toggleSelectAll = () => {
    const allSelected = areAllColumnsSelected();
    
    if (allSelected) {
      // All selected, so deselect all
      onColumnToggle([]);
    } else {
      // Not all selected, so select all
      onColumnToggle(columns);
    }
  };

  /**
   * Handles checkbox change event and stops propagation
   */
  const handleCheckboxChange = (e: CheckboxChangeEvent) => {
    // Stop event propagation to prevent MultiSelect menu from closing
    e.originalEvent?.stopPropagation();
    toggleSelectAll();
  };

  /**
   * Handles click on header div to stop propagation
   */
  const handleHeaderClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    toggleSelectAll();
  };

  /**
   * Custom header template for MultiSelect with Select All/Deselect All checkbox
   */
  const customHeader = () => {
    const allSelected = areAllColumnsSelected();
    const label = allSelected ? t("Deselect All") : t("Select All");
    
    return (
      <div 
        className="flex align-items-center gap-2 p-2" 
        style={{ cursor: "pointer" }}
        onClick={handleHeaderClick}
      >
        <Checkbox
          checked={allSelected}
          onChange={handleCheckboxChange}
          onClick={(e) => e.stopPropagation()}
        />
        <span>{label}</span>
      </div>
    );
  };

  return (
    <div className="flex flex-column gap-2">
      {title && <h3 className="m-0">{title}</h3>}
      <div className="flex align-items-center justify-content-between gap-2 mt-2">
        <div className="flex align-items-center gap-2 flex-wrap" style={{ flex: 1 }}>
          <MultiSelect
            ref={multiSelectRef}
            value={visibleColumns}
            options={columns}
            optionLabel="header"
            onChange={handleColumnChange}
            panelHeaderTemplate={customHeader}
            className="w-full sm:w-30rem"
            display="chip"
            placeholder={t("Select Columns")}
          />
          {filterElements && (
            <div className="flex align-items-center gap-2">
              {filterElements}
            </div>
          )}
        </div>
        <div className="flex align-items-center gap-2 export-buttons">
          <Tooltip target=".export-buttons>button" position="bottom" />
          {/* <Menu model={csvMenuItems} ref={csvMenuRef} popup /> */}
          {/* <Button
            type="button"
            icon="pi pi-file"
            onClick={showCSVMenu}
            tooltip={t("Export CSV")}
            loading={exportLoading}
            disabled={exportLoading}
            style={{ minWidth: "3.5rem", minHeight: "2.5rem" }}
          /> */}
          <Menu model={excelMenuItems} ref={excelMenuRef} popup />
          <Button
            type="button"
            icon="pi pi-file-excel"
            severity="success"
            onClick={showExcelMenu}
            tooltip={t("Export XLS")}
            loading={exportLoading}
            disabled={exportLoading}
            style={{ minWidth: "3.5rem", minHeight: "2.5rem" }}
          />
        </div>
      </div>
    </div>
  );
}


