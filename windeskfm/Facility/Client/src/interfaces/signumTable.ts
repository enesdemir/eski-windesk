import { DataTableSelectionMultipleChangeEvent } from "primereact/datatable";

export interface IColumn {
  field: string;
  header: string;
  sortable?: boolean;
  moreColumn?: boolean;
  filter?: boolean;
  filterType?: string;
  filterOptions?:any;
  generalFilter?: boolean;
  filterQuery?: object;
  onFilter?: (value: string, field: string, searchType:string) => void;
  style?: object;
  template?: (rowData:any, dataIndex: number) => React.ReactNode;
  align?: 'left' | 'right' | 'center' | undefined | null;
}

export interface ILazyParams {
  first: number;
  rows: number;
  page: number;
  sortField?: string;
  sortOrder?: number;
  filters?: any;
  // filters?: {
  //   searchField: string;
  //   searchValue: string;
  //   searchType: string;
  //   searchValueGlobal: string;
  // }[]
}

export interface ITableProps {
  value?: any;
  lazy?: boolean;
  paginator?: boolean;
  rows?: number;
  first?: number;
  totalRecords?: number;
  onPage?: (event: any) => void;
  currentPageReportTemplate?: string;
  paginatorTemplate?: string;
  loading?: boolean;
  onSort?: (event: any) => void;
  sortOrder?: number;
  sortField?: string;
  removableSort?: boolean;
  actionColumns?: any;
  moreColumn?:boolean;
  rowsPerPageOptions?: number[];
  selectionMode? :any;
  selection?: any[];
  onSelectionChange?: (e: DataTableSelectionMultipleChangeEvent<any>) => void;
  metaKeySelection?: boolean;
  emptyMessage?: string;
  isGeneralSearch?: boolean;
  isDataSelectable?: (event: any) => boolean | null;
  rowClassName?: (data: unknown, options: any) => string | object;
  cursorPagination?: boolean;
  showGridlines?: boolean;
}
