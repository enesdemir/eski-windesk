import * as Types from "@/graphql/types/hasura.types.d";
import { HelpDeskModuleType } from "@/Enums/Workorder/workorder.enum";

/**
 * Task totals interface
 */
export interface TaskTotals {
  totalOpenTasks: number;
  totalOnTimeTasks: number;
  totalOverdueTasks: number;
}

/**
 * Task interface for table display
 */
export interface Task {
  __typename?: "analytical_ITask_Tree_Table";
  Priority?: string | null;
  Request_Type4?: string | null;
  Requested_By?: string | null;
  SLA_Status?: number | null;
  Space_Id?: number | null;
  Space_Name?: string | null;
  State_Name?: string | null;
  State_Type?: string | null;
  Task_Code?: string | null;
  Task_CreatedDate?: string | null;
  Type?: string | null;
  Target_End_Date?: string | null;
  Task_Id?: number | null;
  Request_Type4_Code?: string | null;
  Priority_Code?: string | null;
  Task_TimeZone?: string | null;
}

/**
 * Lazy params interface for pagination and sorting
 */
export interface LazyParams {
  first: number;
  rows: number;
  page: number;
  sortField: string;
  sortOrder: number;
  filters?: Record<string, unknown>;
}

/**
 * Template function types
 */
export type TaskTemplateFunction = (rowData: Task) => React.ReactNode;
export type DateFormatFunction = (rowData: Task) => string;
export type DefaultTemplateFunction = (rowData: Task, field: string) => string | number | null;

/**
 * Props interface for TaskTreeCards component
 */
export interface TaskTreeCardsProps {
  totals: TaskTotals | null | undefined;
  allOverdueTasks: Task[] | null | undefined;
  setOpenTaskTab: (open: boolean) => void;
  setSelectedTaskData: (task: Task | null) => void;
  supportTaskTypeTemplate: TaskTemplateFunction;
  defaultTemplate: DefaultTemplateFunction;
  priorityBodyTemplate: TaskTemplateFunction;
  formatDate: DateFormatFunction;
  formatTargetEndDate: DateFormatFunction;
  allOnTimeTasks: Task[] | null | undefined;
  requestedTypeBodyTemplate: TaskTemplateFunction;
  allOverdueTasksLoading: boolean;
  allOnTimeTasksLoading: boolean;
  allOverdueTasksTotalRecords: number;
  allOnTimeTasksTotalRecords: number;
  lazyParams: LazyParams;
  onPage: (event: LazyParams) => void;
  onSort: (event: Partial<LazyParams>) => void;
  helpDeskType?: HelpDeskModuleType | string | null;
  createdDateFilter: Date[] | null;
  setCreatedDateFilter: (dates: Date[] | null) => void;
  onActiveTabChange?: (activeTabIndex: number) => void;
}

/**
 * Classification data item
 */
export type ClassificationCountItem = Types.Analytical_ITask_Classification_Count;

/**
 * MYM Information Screen data item
 */
export type MYMInformationScreenItem = Types.Analytical_ITask_Mym_Information_Screen;

/**
 * Grouped data by request type
 */
export interface GroupedRequestTypeData {
  overdue: number;
  onTime: number;
}

/**
 * Service details for hourly breakdown
 */
export interface ServiceDetail {
  service: string;
  count: number;
}

/**
 * Hourly data structure
 */
export interface HourlyData {
  opened: number[];
  closed: number[];
  openedByService: Array<Record<string, number>>;
  closedByService: Array<Record<string, number>>;
}

/**
 * Daily data structure (for monthly view)
 */
export interface DailyData {
  opened: number[];
  closed: number[];
  openedByService: Array<Record<string, number>>;
  closedByService: Array<Record<string, number>>;
}

/**
 * Monthly service data
 */
export interface MonthlyServiceData {
  opened: Record<string, number>;
  closed: Record<string, number>;
}

/**
 * Dashboard statistics
 */
export interface DashboardStats {
  todayOpened: number;
  todayClosed: number;
  thisMonthOpened: number;
  thisMonthClosed: number;
  slaResponseSuccess: number;
  slaCorrectionSuccess: number;
  totalOpenCalls: number;
  totalOverdue: number;
}

/**
 * Chart data structure
 */
export interface ChartData {
  labels: string[];
  datasets: Array<{
    label?: string;
    data: number[];
    backgroundColor?: string | string[];
    hoverBackgroundColor?: string | string[];
    borderColor?: string;
    tension?: number;
    type?: string;
  }>;
}

/**
 * Chart options structure
 */
export interface ChartOptions {
  responsive?: boolean;
  maintainAspectRatio?: boolean;
  cutout?: string;
  resizeDelay?: number;
  animation?: {
    duration: number;
    easing: string;
  };
  interaction?: {
    mode: string;
    intersect: boolean;
  };
  plugins?: {
    legend?: {
      display?: boolean;
      position?: string;
      align?: string;
      labels?: {
        usePointStyle?: boolean;
        color?: string;
        [key: string]: unknown;
      };
      [key: string]: unknown;
    };
    tooltip?: {
      enabled?: boolean;
      mode?: string;
      intersect?: boolean;
      callbacks?: {
        title?: (tooltipItems: unknown[]) => string;
        label?: (context: unknown) => string;
        [key: string]: unknown;
      };
      [key: string]: unknown;
    };
    [key: string]: unknown;
  };
  scales?: {
    x?: {
      stacked?: boolean;
      offset?: boolean;
      ticks?: {
        color?: string;
        maxRotation?: number;
        autoSkip?: boolean;
        padding?: number;
        callback?: (value: unknown, index: number) => string;
        [key: string]: unknown;
      };
      grid?: {
        color?: string;
        display?: boolean;
        [key: string]: unknown;
      };
      [key: string]: unknown;
    };
    y?: {
      stacked?: boolean;
      ticks?: {
        color?: string;
        beginAtZero?: boolean;
        callback?: (value: unknown) => string | number;
        [key: string]: unknown;
      };
      grid?: {
        color?: string;
        [key: string]: unknown;
      };
      [key: string]: unknown;
    };
    [key: string]: unknown;
  };
  layout?: {
    padding?: {
      right?: number;
      [key: string]: unknown;
    };
    [key: string]: unknown;
  };
  [key: string]: unknown;
}
