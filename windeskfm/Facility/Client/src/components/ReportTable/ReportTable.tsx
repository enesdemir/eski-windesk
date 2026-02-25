import React, { useEffect, useState } from "react";
import { DataTable } from "primereact/datatable";
import { Column } from "primereact/column";
import { Paginator } from "primereact/paginator";
import { Dialog } from "primereact/dialog";
import { ProgressBar } from "primereact/progressbar";
import { Button } from "primereact/button";
import { useTranslation } from "react-i18next";
import { saveAs } from "file-saver";

import type { ReportColumn, ReportTableProps } from "./types";
import { ReportTableHeader } from "./ReportTableHeader";
import { useReportTableColumns } from "./hooks/useReportTableColumns";
import { useReportTableFilters } from "./hooks/useReportTableFilters";
import { useReportTableExport } from "./hooks/useReportTableExport";
import { FilterInputText } from "./components/FilterInputText";

export function ReportTable<T extends Record<string, any>>(props: ReportTableProps<T>) {
  const {
    data,
    columns,
    title,
    loading,
    filters,
    onFiltersChange,
    totalRecords,
    onPageChange,
    storageKey,
    initialVisibleColumns,
    onFetchAllData,
    excelQrConfig,
    first,
    rows,
    exportGraphqlQuery,
    exportGraphqlVariables,
    exportApiClient,
    rowClassName,
    filterElements,
  } = props;

  const resolvedRows = rows ?? 10;
  const resolvedFirst = first ?? 0;
  const totalCount = totalRecords ?? data.length ?? 0;

  const { t } = useTranslation(["common"]);
  const { visibleColumns, onToggle, onColumnReorder } = useReportTableColumns<T>(columns, storageKey, initialVisibleColumns);
  const { filters: localFilters, applyFilter } = useReportTableFilters(filters || {}, onFiltersChange);
  
  // Use new async export if export parameters are provided
  const hasAsyncExport = exportGraphqlQuery && exportApiClient;
  
  const asyncExport = hasAsyncExport
    ? useReportTableExport<T>({
        columns: visibleColumns,
        graphqlQuery: exportGraphqlQuery!,
        graphqlVariables: exportGraphqlVariables || {},
        apiClient: exportApiClient!,
        totalRecords,
        title: title,
      })
    : null;

  const exportLoading = asyncExport?.isExporting || false;
  const exportJobState = asyncExport?.exportJobState;
  const [showExportDialog, setShowExportDialog] = useState(false);
  const [fakeProgress, setFakeProgress] = useState(0);
  const [localExportLoading, setLocalExportLoading] = useState(false);

  // Export visible data (current page) to CSV
  // const exportVisibleDataCSV = async () => {
  //   setLocalExportLoading(true);
  //   try {
  //     const visibleFields = visibleColumns.map((col) => col.field);
  //     const filteredData = data.map((row) => {
  //       const filteredRow: any = {};
  //       visibleFields.forEach((field) => {
  //         filteredRow[field] = row[field];
  //       });
  //       return filteredRow;
  //     });
  //     
  //     const headers = visibleColumns.map((col) => col.header);
  //     const csvContent = [
  //       headers.join(","),
  //       ...filteredData.map((row) =>
  //         visibleFields
  //           .map((field) => {
  //             const value = row[field];
  //             if (value === null || value === undefined) return "";
  //             const stringValue = String(value);
  //             if (stringValue.includes(",") || stringValue.includes('"') || stringValue.includes("\n")) {
  //               return `"${stringValue.replace(/"/g, '""')}"`;
  //             }
  //             return stringValue;
  //           })
  //           .join(","),
  //       ),
  //     ].join("\n");
  //     
  //     const today = new Date();
  //     const dateStr = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
  //     const sanitizedTitle = title 
  //       ? title.replace(/[^a-zA-Z0-9\sçğıöşüÇĞIİÖŞÜ]/g, '').replace(/\s+/g, '_').toLowerCase()
  //       : 'export';
  //     
  //     const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
  //     saveAs(blob, `${sanitizedTitle}_${dateStr}.csv`);
  //   } catch (error) {
  //     console.error("Failed to export CSV", error);
  //   } finally {
  //     setLocalExportLoading(false);
  //   }
  // };

  // Export visible data (current page) to Excel
  const exportVisibleDataExcel = async () => {
    setLocalExportLoading(true);
    try {
      const xlsx = await import("xlsx");
      const visibleFields = visibleColumns.map((col) => col.field);
      const filteredData = data.map((row) => {
        const filteredRow: any = {};
        visibleFields.forEach((field) => {
          filteredRow[field] = row[field];
        });
        return filteredRow;
      });
      
      const worksheet = xlsx.utils.json_to_sheet(filteredData);
      const workbook = { Sheets: { data: worksheet }, SheetNames: ["data"] };
      const excelBuffer = xlsx.write(workbook, { bookType: "xlsx", type: "array" });
      const blobData = new Blob([excelBuffer], {
        type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet;charset=UTF-8",
      });
      
      const today = new Date();
      const year = today.getFullYear();
      const month = String(today.getMonth() + 1).padStart(2, '0');
      const day = String(today.getDate()).padStart(2, '0');
      const hours = String(today.getHours()).padStart(2, '0');
      const minutes = String(today.getMinutes()).padStart(2, '0');
      const seconds = String(today.getSeconds()).padStart(2, '0');
      const dateStr = `${year}-${month}-${day}_${hours}-${minutes}-${seconds}`;
      const sanitizedTitle = title 
        ? title.replace(/[^a-zA-Z0-9\sçğıöşüÇĞIİÖŞÜ]/g, '').replace(/\s+/g, '_').toLowerCase()
        : 'export';
      
      saveAs(blobData, `${sanitizedTitle}_${dateStr}.xlsx`);
    } catch (error) {
      console.error("Failed to export Excel", error);
    } finally {
      setLocalExportLoading(false);
    }
  };

  // Export all data using async export
  // const exportAllDataCSV = asyncExport
  //   ? () => {
  //       setShowExportDialog(true);
  //       setFakeProgress(0);
  //       return asyncExport.startExportJob("csv");
  //     }
  //   : () => Promise.resolve();
  const exportAllDataExcel = asyncExport
    ? () => {
        setShowExportDialog(true);
        setFakeProgress(0);
        return asyncExport.startExportJob("xlsx");
      }
    : () => Promise.resolve();

  // Combined export functions for header
  // const exportCSV = (dataSource: "current" | "all") => {
  //   if (dataSource === "current") {
  //     return exportVisibleDataCSV();
  //   } else {
  //     return exportAllDataCSV();
  //   }
  // };

  const exportExcel = (dataSource: "current" | "all") => {
    if (dataSource === "current") {
      return exportVisibleDataExcel();
    } else {
      return exportAllDataExcel();
    }
  };

  const combinedExportLoading = exportLoading || localExportLoading;

  // Fake progress animation when status is "starting" or "waiting"
  useEffect(() => {
    if (exportJobState?.status === "starting" || exportJobState?.status === "waiting") {
      // Only reset if we're starting fresh
      if (exportJobState?.status === "starting") {
        setFakeProgress(0);
      }
      
      const targetProgress = 35; // Fake progress goes up to 35%
      
      const interval = setInterval(() => {
        setFakeProgress((prev) => {
          if (prev >= targetProgress) {
            clearInterval(interval);
            return targetProgress;
          }
          const increment = Math.random() * 3 + 1; // Random increment between 1-4
          return Math.min(targetProgress, Math.round(prev + increment));
        });
      }, 150); // Update every 150ms for smooth animation
      
      return () => clearInterval(interval);
    } else if (exportJobState?.status === "tracking") {
      // Reset fake progress when real tracking starts
      setFakeProgress(0);
    }
  }, [exportJobState?.status]);

  // Auto-close dialog after successful completion (after download starts)
  useEffect(() => {
    if (exportJobState?.status === "completed" && exportJobState.fileName) {
      // Close dialog after a short delay to show completion
      const timer = setTimeout(() => {
        setShowExportDialog(false);
      }, 2000);
      return () => clearTimeout(timer);
    }
  }, [exportJobState?.status, exportJobState?.fileName]);

  const renderFilterElement = (col: ReportColumn<T>) => {
    const fieldKey = col.field as string;
    const currentFilter = (localFilters as any)[fieldKey];
    const currentValue =
      currentFilter && typeof currentFilter === "object" && "value" in currentFilter
        ? (currentFilter.value as string) || ""
        : "";

    // If custom filterElement is provided, use it
    if (col.filterElement) {
      return col.filterElement({
        field: fieldKey,
        currentValue,
        applyFilter,
      });
    }

    // Default FilterInputText with clear button
    return (
      <FilterInputText
        value={currentValue}
        onChange={(value) => applyFilter(fieldKey, value)}
        placeholder={col.filterPlaceholder || t("Search")}
      />
    );
  };

  return (
    <div className="card space-report-table">
      <ReportTableHeader
        title={title}
        columns={columns}
        visibleColumns={visibleColumns}
        onColumnToggle={onToggle}
        // onExportCSV={exportCSV}
        onExportExcel={exportExcel}
        exportLoading={combinedExportLoading}
        filterElements={filterElements}
      />

      <div style={{ marginTop: "1.5rem" }}>
        <DataTable
        value={data}
        loading={loading}
        filters={localFilters}
        filterDisplay="row"
        stripedRows
        showGridlines
        removableSort
        sortMode="multiple"
        reorderableColumns
        onColReorder={onColumnReorder}
        rowClassName={rowClassName}
      >
        {visibleColumns.map((col) => (
          <Column
            key={col.field as string}
            columnKey={col.field as string}
            field={col.field as string}
            header={col.header}
            sortable={col.sortable !== false}
            body={col.body as any}
            filter={col.filter !== false}
            filterPlaceholder={col.filterPlaceholder || t("Search")}
            filterElement={col.filter !== false ? renderFilterElement(col) : undefined}
            showFilterMenu={false}
            showFilterOperator={false}
            showAddButton={false}
            headerStyle={{ whiteSpace: "nowrap" }}
          />
        ))}
      </DataTable>
      </div>

      <div style={{ marginTop: "0.75rem", fontWeight: 600 }}>
        {t("Total Records")}: {totalCount}
      </div>

      <Paginator
        first={resolvedFirst}
        rows={resolvedRows}
        totalRecords={totalRecords}
        onPageChange={onPageChange}
        rowsPerPageOptions={[10, 25, 50]}
        currentPageReportTemplate={t("Showing {first} to {last} of {totalRecords} records")}
        template={{
          layout:
            "CurrentPageReport FirstPageLink PrevPageLink PageLinks NextPageLink LastPageLink RowsPerPageDropdown",
        }}
      />

      {/* Export Progress Dialog */}
      {showExportDialog && exportJobState && (
        <Dialog
          visible={showExportDialog}
          modal
          style={{ width: "450px" }}
          header={t("Export Progress")}
          onHide={() => {
            // Only allow closing if not in progress
            if (exportJobState.status === "completed" || exportJobState.status === "failed") {
              setShowExportDialog(false);
            }
          }}
          closable={exportJobState.status === "completed" || exportJobState.status === "failed"}
          footer={
            exportJobState.status === "failed" ? (
              <div className="flex justify-content-end">
                <Button
                  label={t("Close")}
                  icon="pi pi-times"
                  onClick={() => {
                    setShowExportDialog(false);
                  }}
                  className="p-button-text"
                />
              </div>
            ) : null
          }
        >
          <div className="flex flex-column gap-3">
            {(exportJobState.status === "starting" || exportJobState.status === "waiting" || exportJobState.status === "tracking" || exportJobState.status === "completed") && (
              <>
                <div className="flex flex-column gap-2">
                  <div className="flex align-items-center justify-content-between">
                    <div className="flex align-items-center gap-2">
                      <i className="pi pi-download download-icon-animated" style={{ fontSize: "1.2rem", color: "var(--primary-color)" }}></i>
                      <span className="font-medium">
                        {(exportJobState.status === "starting" || exportJobState.status === "waiting") ? t("Preparing export...") : t("Downloading...")}
                      </span>
                    </div>
                    <span className="text-color-secondary font-medium">
                      {(exportJobState.status === "starting" || exportJobState.status === "waiting") ? fakeProgress : exportJobState.progress}%
                    </span>
                  </div>
                  <ProgressBar 
                    value={(exportJobState.status === "starting" || exportJobState.status === "waiting") ? fakeProgress : exportJobState.progress} 
                    showValue={false}
                    style={{ 
                      height: "1.5rem",
                      borderRadius: "4px"
                    }}
                    className="export-progress-bar"
                  />
                </div>
                {exportJobState.status === "completed" && exportJobState.fileName && (
                  <div className="flex align-items-center gap-2 text-green-500">
                    <i className="pi pi-check-circle" style={{ fontSize: "1.5rem" }}></i>
                    <span>{t("Export completed successfully! Download starting...")}</span>
                  </div>
                )}
              </>
            )}

            {exportJobState.status === "failed" && (
              <div className="flex flex-column gap-2">
                <div className="flex align-items-center gap-2 text-red-500">
                  <i className="pi pi-times-circle" style={{ fontSize: "1.5rem" }}></i>
                  <span className="font-medium">{t("Export failed")}</span>
                </div>
                {exportJobState.error && (
                  <div className="p-3 border-round surface-border" style={{ backgroundColor: "var(--surface-ground)" }}>
                    <span className="text-color-secondary">{exportJobState.error}</span>
                  </div>
                )}
              </div>
            )}
          </div>
        </Dialog>
      )}
    </div>
  );
}

