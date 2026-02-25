import type { DataTableFilterMeta } from "primereact/datatable";
import type { ReactNode } from "react";

/**
 * Configuration for Excel QR code generation
 */
export interface ExcelQrConfig {
  /** Field name from the data row to use as QR code data source (e.g., 'Code') */
  fromField: string;
  /** Column header name for the QR code column in Excel (e.g., 'QR') */
  columnHeader?: string;
}

/**
 * Column definition for ReportTable with generic type support
 * @template T - The type of data row
 */
export interface ReportColumn<T = Record<string, unknown>> {
  /** Field name from the data object (can be a key of T or any string) */
  field: keyof T | string;
  /** Display header text for the column */
  header: string;
  /** Whether the column should have filtering enabled */
  filter: boolean;
  /** Whether the column should be sortable */
  sortable: boolean;
  /** Placeholder text for the filter input */
  filterPlaceholder?: string;
  /** Custom render function for the column body */
  body?: (rowData: T, column: ReportColumn<T>) => ReactNode;
  /** Custom filter element render function (if provided, overrides default InputText) */
  filterElement?: (options: { field: string; currentValue: any; applyFilter: (field: string, value: any) => void }) => ReactNode;
  /** Whether the column should be hidden initially */
  hidden?: boolean;
}

/**
 * Props for ReportTable component with generic type support
 * @template T - The type of data row
 */
export interface ReportTableProps<T = Record<string, unknown>> {
  /** Array of data rows to display in the table */
  data: T[];
  /** Array of column definitions */
  columns: ReportColumn<T>[];
  /** Table title */
  title?: string;
  /** Loading state indicator */
  loading: boolean;
  /** Current first record index for pagination */
  first?: number;
  /** Rows per page for pagination */
  rows?: number;
  /** Filter metadata for DataTable */
  filters?: DataTableFilterMeta;
  /** Callback function when filters change */
  onFiltersChange?: (filters: DataTableFilterMeta) => void;
  /** Total number of records (for pagination) */
  totalRecords?: number;
  /** Callback function when page changes */
  onPageChange?: (event: { first: number; rows: number; page?: number; pageCount?: number }) => void;
  /** LocalStorage key for persisting column visibility state */
  storageKey?: string;
  /** Optional initial visible columns */
  initialVisibleColumns?: ReportColumn<T>[];
  /** Async function to fetch all data (used for export functionality) - DEPRECATED: Use async export instead */
  onFetchAllData?: () => Promise<T[]>;
  /** Configuration for Excel QR code generation - DEPRECATED: Use async export instead */
  excelQrConfig?: ExcelQrConfig;
  /** Full GraphQL query string for export */
  exportGraphqlQuery?: string;
  /** GraphQL variables for export (including where clause) */
  exportGraphqlVariables?: { [key: string]: any };
  /** API client for making HTTP requests */
  exportApiClient?: { post: (url: string, body: any) => Promise<any> };
  /** Function to get custom row class name */
  rowClassName?: (rowData: T) => string;
  /** Optional additional filter elements to display next to column selector in header */
  filterElements?: React.ReactNode;
}


