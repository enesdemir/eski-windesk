import React, { useRef, useState, useEffect } from "react";
import { DataTable } from "primereact/datatable";
import { Column } from "primereact/column";
import { ColumnGroup } from "primereact/columngroup";
import { Row } from "primereact/row";
import { Button } from "primereact/button";
import { Tooltip } from "primereact/tooltip";
import { MultiSelect } from "primereact/multiselect";
import { Menu } from "primereact/menu";
import { MenuItem } from "primereact/menuitem";
import { InputText } from "primereact/inputtext";
import { FilterMatchMode } from "primereact/api";
import { saveAs } from "file-saver";
import type { DataTableFilterMeta, DataTable as DataTableType, DataTableFilterEvent } from "primereact/datatable";

import { useTranslation } from "react-i18next";
import { Paginator } from "primereact/paginator";

interface ReportColumn {
  field: string;
  header: string;
  filterPlaceholder?: string;
  body?: (rowData: any, column: any) => React.ReactNode;
  sortable?: boolean;
  filter?: boolean;
}

interface ReportTableProps {
  data: any[];
  columns: ReportColumn[];
  filters?: DataTableFilterMeta;
  onFiltersChange?: (filters: DataTableFilterMeta) => void;
  rows?: number;
  title?: string;
  loading?: boolean;
  rowHover?: boolean;
  excelQrFromField?: string; // e.g., 'Code'
  excelQrColumnHeader?: string; // e.g., 'QR'
  onPage?: (event: any) => void;
  onPageChange?: (event: any) => void;
  totalRecords?: number;
  first?: number;
  allData?: any[]; // Optional: All data for export (if different from current page data)
  onFetchAllData?: () => Promise<any[]>; // Optional: Callback to fetch all data from backend
  exportData?: any[]; // Optional: Data to export
  rowClassName?: (data: any) => string;
  initialVisibleColumns?: ReportColumn[]; // Optional: Initial visible columns (defaults to all columns)
  storageKey?: string; // Optional: localStorage key to persist column visibility
}


const ReportTable: React.FC<ReportTableProps> = ({
  totalRecords,
  first,
  onPage,
  onPageChange,
  data,
  columns,
  filters,
  onFiltersChange,
  rows = 10,
  title,
  loading = false,
  rowHover = false,
  excelQrFromField,
  excelQrColumnHeader,
  allData,
  onFetchAllData,
  rowClassName,
  initialVisibleColumns,
  storageKey,
  exportData,
}) => {
  const { t } = useTranslation(["common"]);
  const dt = useRef<DataTableType<any[]>>(null);
  const csvMenuRef = useRef<Menu>(null);
  const excelMenuRef = useRef<Menu>(null);
  const isInitialMount = useRef(true);
  const prevColumnsRef = useRef<ReportColumn[]>(columns);

  // Load saved column visibility from localStorage on mount
  const getSavedVisibleColumns = (): ReportColumn[] | null => {
    if (!storageKey) return null;
    try {
      const saved = localStorage.getItem(storageKey);
      if (saved) {
        const savedFieldNames: string[] = JSON.parse(saved);
        // Validate that saved fields still exist in current columns
        const validSavedColumns = columns.filter((col) => savedFieldNames.includes(col.field));
        // Return saved columns in the order they appear in columns array
        return validSavedColumns.length > 0 ? validSavedColumns : null;
      }
    } catch (error) {
      console.warn(`Failed to load saved columns from localStorage for key "${storageKey}":`, error);
    }
    return null;
  };

  const savedColumns = getSavedVisibleColumns();
  const [visibleColumns, setVisibleColumns] = useState<ReportColumn[]>(
    savedColumns || initialVisibleColumns || columns
  );
  const [exportLoading, setExportLoading] = useState(false);
  const [localFilters, setLocalFilters] = useState<DataTableFilterMeta>(filters || {});

  useEffect(() => {
    // On initial mount, mark as mounted
    if (isInitialMount.current) {
      isInitialMount.current = false;
      prevColumnsRef.current = columns;
      // Initial columns are already set in useState (savedColumns || initialVisibleColumns || columns)
      return;
    }
    
    // Only update if columns actually changed
    const columnsChanged = columns.length !== prevColumnsRef.current.length ||
      columns.some((col, idx) => col.field !== prevColumnsRef.current[idx]?.field);
    
    if (columnsChanged) {
      prevColumnsRef.current = columns;
      // On subsequent updates, preserve user's selection but update column order
      // Update visible columns to match the order in columns array, but only include those that are currently visible
      setVisibleColumns((prevVisible) => {
        const orderedVisibleColumns = columns.filter((col) => 
          prevVisible.some((vCol) => vCol.field === col.field)
        );
        // If no columns are visible (shouldn't happen), fall back to all columns
        return orderedVisibleColumns.length > 0 ? orderedVisibleColumns : columns;
      });
    }
  }, [columns]);

  // Sync local filters with external filters prop
  useEffect(() => {
    if (filters) {
      setLocalFilters(filters);
    }
  }, [filters]);

  // Save column visibility to localStorage whenever it changes (after initial mount)
  useEffect(() => {
    if (storageKey && !isInitialMount.current) {
      try {
        const fieldNames = visibleColumns.map((col) => col.field);
        localStorage.setItem(storageKey, JSON.stringify(fieldNames));
      } catch (error) {
        console.warn(`Failed to save columns to localStorage for key "${storageKey}":`, error);
      }
    }
  }, [visibleColumns, storageKey]);

  const getExportSourceData = async (dataSource: "current" | "all") => {
    if (dataSource === "current") return data;
    if (onFetchAllData) {
      const fetched = await onFetchAllData();
      return fetched || [];
    }
    return exportData || data;
  };

  const exportCSV = async (dataSource: "current" | "all") => {
    setExportLoading(true);
    try {
      const sourceData = await getExportSourceData(dataSource);
      // Export only visible columns
      const visibleFields = visibleColumns.map((col) => col.field);
      const filteredData = sourceData.map((row) => {
        const filteredRow: any = {};
        visibleFields.forEach((field) => {
          filteredRow[field] = row[field];
        });
        return filteredRow;
      });
      // Create CSV manually to ensure only visible columns are exported
      const headers = visibleColumns.map((col) => col.header);
      const csvContent = [
        headers.join(","),
        ...filteredData.map((row) =>
          visibleFields
            .map((field) => {
              const value = row[field];
              // Escape commas and quotes in CSV
              if (value === null || value === undefined) return "";
              const stringValue = String(value);
              if (stringValue.includes(",") || stringValue.includes('"') || stringValue.includes("\n")) {
                return `"${stringValue.replace(/"/g, '""')}"`;
              }
              return stringValue;
            })
            .join(","),
        ),
      ].join("\n");
      const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
      saveAs(blob, `${title || "report"}_${new Date().getTime()}.csv`);
    } catch (error) {
      console.error("Failed to export CSV", error);
    } finally {
      setExportLoading(false);
    }
  };

  const exportExcel = async (dataSource: "current" | "all") => {
    setExportLoading(true);
    try {
      const xlsx = await import("xlsx");
      const qrHeader = excelQrColumnHeader || "QR";
      const isQrExportEnabled = Boolean(excelQrFromField);
      const sourceData = await getExportSourceData(dataSource);
      // Filter data to only include visible columns
      const visibleFields = visibleColumns.map((col) => col.field);
      const filteredData = sourceData.map((row) => {
        const filteredRow: any = {};
        visibleFields.forEach((field) => {
          filteredRow[field] = row[field];
        });
        return filteredRow;
      });
      const dataForExport =
        isQrExportEnabled && filteredData.length > 0
          ? filteredData.map((row) => ({ ...row, [qrHeader]: "" }))
          : filteredData;
      const worksheet = xlsx.utils.json_to_sheet(dataForExport);
      if (isQrExportEnabled && filteredData.length > 0) {
        const firstRowKeys = Object.keys(dataForExport[0]);
        const codeKey = excelQrFromField as string;
        const codeColIndex = firstRowKeys.findIndex((k) => k === codeKey);
        const qrColIndex = firstRowKeys.findIndex((k) => k === qrHeader);
        if (codeColIndex !== -1 && qrColIndex !== -1 && worksheet["!ref"]) {
          const toColLetter = (n: number) => {
            let s = "";
            let num = n + 1; // 1-based
            while (num > 0) {
              const mod = (num - 1) % 26;
              s = String.fromCharCode(65 + mod) + s;
              num = Math.floor((num - 1) / 26);
            }
            return s;
          };
          const range = xlsx.utils.decode_range(worksheet["!ref"]);
          const codeColLetter = toColLetter(codeColIndex);
          const qrColLetter = toColLetter(qrColIndex);
          const startRow = range.s.r + 2;
          const endRow = range.e.r + 1;
          for (let r = startRow; r <= endRow; r++) {
            const cellRef = `${qrColLetter}${r}`;
            const codeRef = `${codeColLetter}${r}`;
            worksheet[cellRef] = {
              f: `IMAGE("https://qrcode.tec-it.com/API/QRCode?data="&${codeRef},${codeRef},0)`,
            } as any;
          }
        }
      }
      const workbook = { Sheets: { data: worksheet }, SheetNames: ["data"] };
      const excelBuffer = xlsx.write(workbook, { bookType: "xlsx", type: "array" });
      const blobData = new Blob([excelBuffer], {
        type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet;charset=UTF-8",
      });
      saveAs(blobData, `${title || "report"}_${new Date().getTime()}.xlsx`);
    } catch (error) {
      console.error("Failed to export Excel", error);
    } finally {
      setExportLoading(false);
    }
  };




  const onColumnToggle = (event: { value: ReportColumn[] }) => {
    const selectedColumns = event.value;
    const orderedSelectedColumns = columns.filter((col) => selectedColumns.some((sCol) => sCol.field === col.field));
    setVisibleColumns(orderedSelectedColumns);
  };

  const csvMenuItems: MenuItem[] = [
    {
      label: t("Export Visible Data"),
      command: () => {
        exportCSV("current");
      },
    },
    {
      label: t("Export All Data"),
      command: () => {
        exportCSV("all");
      },
    },
  ];

  const excelMenuItems: MenuItem[] = [
    {
      label: t("Export Visible Data"),
      command: () => {
        exportExcel("current");
      },
    },
    {
      label: t("Export All Data"),
      command: () => {
        exportExcel("all");
      },
    },
  ];

  const showCSVMenu = (event: React.MouseEvent) => {
    csvMenuRef.current?.toggle(event);
  };

  const showExcelMenu = (event: React.MouseEvent) => {
    excelMenuRef.current?.toggle(event);
  };

  const header = (
    <div className="flex flex-column gap-2">
      <h3 className="m-0">{title}</h3>
      <div className="flex align-items-center justify-content-between gap-2 mt-2">
        <MultiSelect
          value={visibleColumns}
          options={columns}
          optionLabel="header"
          onChange={onColumnToggle}
          className="w-full sm:w-30rem"
          display="chip"
          placeholder={t("Select Columns")}
        />
        <div className="flex align-items-center gap-2 export-buttons">
          <Menu model={csvMenuItems} ref={csvMenuRef} popup />
          <Button 
            type="button" 
            icon="pi pi-file" 
            onClick={showCSVMenu}
            tooltip={t("Export CSV")}
            loading={exportLoading}
            disabled={exportLoading}
            style={{ minWidth: '3.5rem', minHeight: '2.5rem' }}
          />
          <Menu model={excelMenuItems} ref={excelMenuRef} popup />
          <Button
            type="button"
            icon="pi pi-file-excel"
            severity="success"
            onClick={showExcelMenu}
            tooltip={t("Export XLS")}
            loading={exportLoading}
            disabled={exportLoading}
            style={{ minWidth: '3.5rem', minHeight: '2.5rem' }}
          />
        </div>
      </div>
    </div>
  );

  const footerGroup = (
    <ColumnGroup>
      <Row>
        <Column
          footer={`${t("Total Records")}: ${totalRecords}`}
          colSpan={visibleColumns.length}
          footerStyle={{ textAlign: "left", fontWeight: "bold" }}
        />
      </Row>
    </ColumnGroup>
  );

  const countTemplate = () => t("Showing {first} to {last} of {totalRecords} records");

  const handleFilter = (event: DataTableFilterEvent) => {
    // Update local filters but don't trigger parent callback
    setLocalFilters(event.filters as DataTableFilterMeta);
  };

  const applyFilter = (field: string, value: any) => {
    const currentFilter = localFilters[field];
    const newFilters = {
      ...localFilters,
      [field]: {
        ...(currentFilter && typeof currentFilter === 'object' && 'matchMode' in currentFilter ? currentFilter : {}),
        value: value,
        matchMode: currentFilter && typeof currentFilter === 'object' && 'matchMode' in currentFilter 
          ? currentFilter.matchMode 
          : FilterMatchMode.CONTAINS,
      },
    };
    setLocalFilters(newFilters);
    if (onFiltersChange) {
      onFiltersChange(newFilters);
    }
  };

  const createFilterElement = (field: string, placeholder?: string) => {
    return (options: any) => {
      const currentFilter = localFilters[field];
      const currentValue = (currentFilter && typeof currentFilter === 'object' && 'value' in currentFilter) 
        ? (currentFilter.value as string) || "" 
        : "";
      
      const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
        if (e.key === "Enter") {
          const inputValue = (e.target as HTMLInputElement).value;
          applyFilter(field, inputValue || null);
        }
      };

      const handleBlur = (e: React.FocusEvent<HTMLInputElement>) => {
        const inputValue = e.target.value;
        // Only apply on blur if value changed
        if (inputValue !== currentValue) {
          applyFilter(field, inputValue || null);
        }
      };

      return (
        <InputText
          value={currentValue}
          onChange={(e) => {
            // Update local state for immediate UI feedback
            const filter = localFilters[field];
            setLocalFilters({
              ...localFilters,
              [field]: {
                ...(filter && typeof filter === 'object' && 'matchMode' in filter ? filter : {}),
                value: e.target.value,
                matchMode: filter && typeof filter === 'object' && 'matchMode' in filter 
                  ? filter.matchMode 
                  : FilterMatchMode.CONTAINS,
              },
            });
          }}
          onKeyDown={handleKeyDown}
          onBlur={handleBlur}
          placeholder={placeholder || t("Search")}
          className="p-column-filter"
        />
      );
    };
  };

  return (
    <div className="card space-report-table">
      <Tooltip target=".export-buttons>button" position="bottom" />
      <DataTable
        ref={dt}
        value={data}
        // paginator
        // rows={rows}
        tableStyle={{ minWidth: "50rem" }}
        stripedRows
        showGridlines
        removableSort
        sortMode="multiple"
        header={header}
        emptyMessage={t("items not found")}
        footerColumnGroup={footerGroup}
        loading={loading}
        rowHover={rowHover}
        reorderableColumns
        onPage={onPage}
        rowClassName={rowClassName}
        filters={localFilters}
        onFilter={handleFilter}
        filterDisplay="row"
        // totalRecords={totalRecords}
      >
        {visibleColumns.map((col) => (
          <Column
            key={col.field}
            columnKey={col.field}
            field={col.field}
            header={col.header}
            sortable={col.sortable !== false}
            body={col.body}
            headerStyle={{ whiteSpace: 'nowrap' }}
            filter={col.filter !== false}
            filterPlaceholder={col.filterPlaceholder || t("Search")}
            filterElement={col.filter !== false ? createFilterElement(col.field, col.filterPlaceholder) : undefined}
            showFilterMenu={false}
            showFilterOperator={false}
            showAddButton={false}
          />
        ))}
      </DataTable>
      <Paginator
        first={first}
        rows={rows}
        totalRecords={totalRecords}
        onPageChange={onPageChange}
        currentPageReportTemplate={countTemplate()}
        template={{
          layout:
            "CurrentPageReport FirstPageLink PrevPageLink PageLinks NextPageLink LastPageLink RowsPerPageDropdown",
        }}
        rowsPerPageOptions={[10, 25, 50]}
      />
    </div>
  );
};

export default ReportTable;
