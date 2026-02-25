import React from "react";
import { ComplaintTabLabel, TabType, TaskType } from "@/Enums/Workorder/workorder.enum";
import { TaskAssignStatus } from "../hooks/useGetComplaintTasks";
import { BaseComplaintTaskTable } from "./BaseComplaintTaskTable";
import { HelpDeskTabType } from "@/pages/HelpDesk/hooks/useGetTasks";

interface Params {
  setActiveIndex: React.Dispatch<React.SetStateAction<number>>;
  refetchTableData: boolean;
  setRefetchTableData: React.Dispatch<React.SetStateAction<boolean>>;
  handleRefreshTaskLists?: (createdIssue?: any, tabName?: HelpDeskTabType | TabType) => void;
  newlyCreatedIssue: any;
  setNewlyCreatedIssue: React.Dispatch<React.SetStateAction<any>>;
}

export const OurComplaintTable = ({
  setActiveIndex,
  refetchTableData,
  setRefetchTableData,
  handleRefreshTaskLists,
  newlyCreatedIssue,
  setNewlyCreatedIssue,
}: Params) => {
  return (
    <BaseComplaintTaskTable
      setActiveIndex={setActiveIndex}
      refetchTableData={refetchTableData}
      setRefetchTableData={setRefetchTableData}
      handleRefreshTaskLists={handleRefreshTaskLists}
      newlyCreatedIssue={newlyCreatedIssue}
      setNewlyCreatedIssue={setNewlyCreatedIssue}
      taskTypes={[TaskType.Complaint]}
      hasAssignedToUser={false}
      taskAssignStatus={TaskAssignStatus.OurTasks}
      tabLabel={ComplaintTabLabel.OurComplaints}
    />
  );
};
