import React from "react";
import { ComplaintTabLabel } from "@/Enums/Workorder/workorder.enum";
import { BaseComplaintTaskTable } from "./BaseComplaintTaskTable";
import { TaskType } from "@/Enums/Workorder/workorder.enum";

interface Params {
  setActiveIndex: React.Dispatch<React.SetStateAction<number>>;
  setRefetchTableData: React.Dispatch<React.SetStateAction<boolean>>;
}

export const CompletedComplaintTable = ({ setActiveIndex, setRefetchTableData }: Params) => {
  return (
    <BaseComplaintTaskTable
      setActiveIndex={setActiveIndex}
      setRefetchTableData={setRefetchTableData}
      taskTypes={[TaskType.Complaint]}
      hasAssignedToUser={true}
      taskFinishedStatus={true}
      tabLabel={ComplaintTabLabel.CompletedComplaints}
      showClosedAtColumn={true}
      isClosedTask={true}
    />
  );
};
