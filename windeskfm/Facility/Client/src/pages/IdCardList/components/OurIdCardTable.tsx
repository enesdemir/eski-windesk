import React from "react";
import { IssueTabLabel, TabType, TaskType } from "@/Enums/Workorder/workorder.enum";
import { HelpDeskTabType, TaskAssignStatus } from "../hooks/useGetIdCardTasks";
import { BaseIdCardTable } from "./BaseIdCardTable";

interface Params {
  setActiveIndex: React.Dispatch<React.SetStateAction<number>>;
  refetchTableData: boolean;
  setRefetchTableData: React.Dispatch<React.SetStateAction<boolean>>;
  handleRefreshTaskLists?: (createdIssue?: any, tabName?: HelpDeskTabType | TabType) => void;
  newlyCreatedIssue: any;
  setNewlyCreatedIssue: React.Dispatch<React.SetStateAction<any>>;
}

export const OurIdCardTable = ({
  setActiveIndex,
  refetchTableData,
  setRefetchTableData,
  handleRefreshTaskLists,
  newlyCreatedIssue,
  setNewlyCreatedIssue,
}: Params) => {
  return (
    <BaseIdCardTable
      setActiveIndex={setActiveIndex}
      refetchTableData={refetchTableData}
      setRefetchTableData={setRefetchTableData}
      handleRefreshTaskLists={handleRefreshTaskLists}
      newlyCreatedIssue={newlyCreatedIssue}
      setNewlyCreatedIssue={setNewlyCreatedIssue}
      taskTypes={[TaskType.AdditionalSupport]}
      hasAssignedToUser={false}
      taskAssignStatus={TaskAssignStatus.OurTasks}
      helpDeskTabType={HelpDeskTabType.OurIssues}
      tabLabel={IssueTabLabel.OurIssues}
    />
  );
};
