import { HelpDeskModuleType } from "@/Enums/Workorder/workorder.enum";
import * as Types from "@/graphql/types/hasura.types.d";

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
 * Task totals interface
 */
export interface TaskTotals {
  totalOpenTasks: number;
  totalOnTimeTasks: number;
  totalOverdueTasks: number;
}

/**
 * Task tree count item
 */
export type TaskTreeCountItem = Types.Analytical_ITask_Tree_Count;

/**
 * Component props
 */
export interface TaskTreeTableProps {
  helpDeskType?: HelpDeskModuleType;
}
