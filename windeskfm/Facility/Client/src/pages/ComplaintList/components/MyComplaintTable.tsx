import React from "react";
import { ComplaintTabLabel, TabType, TaskType } from "@/Enums/Workorder/workorder.enum";
import { TaskAssignStatus } from "../hooks/useGetComplaintTasks";
import { BaseComplaintTaskTable } from "./BaseComplaintTaskTable";
import { HelpDeskTabType } from "@/pages/HelpDesk/hooks/useGetTasks";

interface Params {
  setActiveIndex: React.Dispatch<React.SetStateAction<number>>;
  setRefetchTableData: React.Dispatch<React.SetStateAction<boolean>>;
  newlyCreatedIssue: any;
  setNewlyCreatedIssue: React.Dispatch<React.SetStateAction<any>>;
  handleRefreshTaskLists?: (createdIssue?: any, tabName?: HelpDeskTabType | TabType) => void;
}

export const MyComplaintTable = ({
  setActiveIndex,
  setRefetchTableData,
  newlyCreatedIssue,
  setNewlyCreatedIssue,
  handleRefreshTaskLists,
}: Params) => {
  return (
    <BaseComplaintTaskTable
      setActiveIndex={setActiveIndex}
      setRefetchTableData={setRefetchTableData}
      newlyCreatedIssue={newlyCreatedIssue}
      setNewlyCreatedIssue={setNewlyCreatedIssue}
      handleRefreshTaskLists={handleRefreshTaskLists}
      taskTypes={[TaskType.Complaint]}
      hasAssignedToUser={true}
      taskAssignStatus={TaskAssignStatus.MyTasks}
      tabLabel={ComplaintTabLabel.MyComplaints}
    />
  );
};
