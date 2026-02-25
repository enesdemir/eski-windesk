import React from "react";
import { IssueTabLabel, TabType, TaskType } from "@/Enums/Workorder/workorder.enum";
import { HelpDeskTabType, TaskAssignStatus } from "../hooks/useGetIdCardTasks";
import { SourceModule } from "@/Enums/Common/common.enum";
import { BaseIdCardTable } from "./BaseIdCardTable";

interface Params {
  setActiveIndex: React.Dispatch<React.SetStateAction<number>>;
  setRefetchTableData: React.Dispatch<React.SetStateAction<boolean>>;
  newlyCreatedIssue: any;
  setNewlyCreatedIssue: React.Dispatch<React.SetStateAction<any>>;
  handleRefreshTaskLists?: (createdIssue?: any, tabName?: HelpDeskTabType | TabType) => void;
}

export const MyIdCardTable = ({
  setActiveIndex,
  setRefetchTableData,
  newlyCreatedIssue,
  setNewlyCreatedIssue,
  handleRefreshTaskLists,
}: Params) => {
  return (
    <BaseIdCardTable
      setActiveIndex={setActiveIndex}
      setRefetchTableData={setRefetchTableData}
      newlyCreatedIssue={newlyCreatedIssue}
      setNewlyCreatedIssue={setNewlyCreatedIssue}
      handleRefreshTaskLists={handleRefreshTaskLists}
      taskTypes={[TaskType.AdditionalSupport]}
      hasAssignedToUser={true}
      taskAssignStatus={TaskAssignStatus.MyTasks}
      helpDeskTabType={HelpDeskTabType.MyIssues}
      tabLabel={IssueTabLabel.MyIssues}
    />
  );
};
