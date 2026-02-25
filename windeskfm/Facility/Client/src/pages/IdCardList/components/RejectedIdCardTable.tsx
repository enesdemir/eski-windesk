import React from "react";
import { IssueTabLabel } from "@/Enums/Workorder/workorder.enum";
import { HelpDeskTabType } from "../hooks/useGetIdCardTasks";
import { BaseIdCardTable } from "./BaseIdCardTable";
import { TaskType } from "@/Enums/Workorder/workorder.enum";

interface Params {
  setActiveIndex: React.Dispatch<React.SetStateAction<number>>;
  setRefetchTableData: React.Dispatch<React.SetStateAction<boolean>>;
}

export const RejectedIdCardTable = ({ setActiveIndex, setRefetchTableData }: Params) => {
  return (
    <BaseIdCardTable
      setActiveIndex={setActiveIndex}
      setRefetchTableData={setRefetchTableData}
      taskTypes={[TaskType.AdditionalSupport]}
      hasAssignedToUser={true}
      taskFinishedStatus={true}
      helpDeskTabType={HelpDeskTabType.RejectedIssues}
      tabLabel={IssueTabLabel.RejectedIssues}
      showClosedAtColumn={true}
      isClosedTask={true}
    />
  );
};
