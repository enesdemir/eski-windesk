import React from "react";
import { TabLabel, TabType, TaskType } from "@/Enums/Workorder/workorder.enum";
import { TaskAssignStatus } from "../hooks/useGetComplaintTasks";
import { BaseComplaintTaskTable } from "./BaseComplaintTaskTable";
import { HelpDeskTabType } from "@/pages/HelpDesk/hooks/useGetTasks";

interface Params {
  setActiveIndex: React.Dispatch<React.SetStateAction<number>>;
  refetchTableData: boolean;
  setRefetchTableData: React.Dispatch<React.SetStateAction<boolean>>;
  handleRefreshTaskLists?: (createdIssue?: any, tabName?: HelpDeskTabType | TabType) => void;
}

export const ApproveComplaintTable = ({
  setActiveIndex,
  refetchTableData,
  setRefetchTableData,
  handleRefreshTaskLists,
}: Params) => {
  return (
    <BaseComplaintTaskTable
      setActiveIndex={setActiveIndex}
      refetchTableData={refetchTableData}
      setRefetchTableData={setRefetchTableData}
      handleRefreshTaskLists={handleRefreshTaskLists}
      taskTypes={[TaskType.Complaint]}
      hasAssignedToUser={false}
      taskAssignStatus={TaskAssignStatus.ApproveTasks}
      tabLabel={TabLabel.ApproveTasks}
      showApproveStatus={true}
    />
  );
};
