import React from "react";
import { IssueTabLabel, TabType, TaskType } from "@/Enums/Workorder/workorder.enum";
import { HelpDeskTabType, TaskAssignStatus } from "../hooks/useGetIdCardTasks";
import { BaseIdCardTable } from "./BaseIdCardTable";

interface Params {
  setActiveIndex: React.Dispatch<React.SetStateAction<number>>;
  refetchTableData: boolean;
  setRefetchTableData: React.Dispatch<React.SetStateAction<boolean>>;
  handleRefreshTaskLists?: (createdIssue?: any, tabName?: HelpDeskTabType | TabType) => void;
}

export const ApproveIdCardTable = ({
  setActiveIndex,
  refetchTableData,
  setRefetchTableData,
  handleRefreshTaskLists,
}: Params) => {
  return (
    <BaseIdCardTable
      setActiveIndex={setActiveIndex}
      refetchTableData={refetchTableData}
      setRefetchTableData={setRefetchTableData}
      handleRefreshTaskLists={handleRefreshTaskLists}
      taskTypes={[TaskType.AdditionalSupport]}
      hasAssignedToUser={false}
      taskAssignStatus={TaskAssignStatus.ApproveTasks}
      helpDeskTabType={HelpDeskTabType.ApproveIssues}
      tabLabel={IssueTabLabel.ApproveIssues}
      showApproveStatus={true}
    />
  );
};
