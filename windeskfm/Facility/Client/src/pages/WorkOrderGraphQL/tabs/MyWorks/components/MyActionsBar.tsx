import React from "react";
import { MyFaultActionsBar } from "../FaultActions/MyFaultActionsBar";
import { MyIssueActionsActionsBar } from "../IssueActions/MyIssueActionsActionsBar";
import { MyMaintenanceActionsBar } from "../MaintenanceActions/MyMaintenanceActionsBar";
import { MyMaterialActionsBar } from "../MaterialRequestActions/MyMaterialRequestActionsBar";
import { MySupportActionsBar } from "../SupportActions/MySupportActionsBar";
import { MyAdditionalServiceActionsBar } from "../AdditionalServiceActions/MyAdditionalServiceActionsBar";
import { MyComplaintActionsBar } from "../ComplaintActions/MyComplaintActionsBar";
import { TaskType } from "@/Enums/Workorder/workorder.enum";
import { TabType } from "@/Enums/Workorder/workorder.enum";
import { HelpDeskTabType } from "@/pages/HelpDesk/hooks/useGetTasks";
import { SourceModule } from "@/Enums/Common/common.enum";
import "../../../styles/ActionsBar.css";

interface Params {
  task: any;
  setTabLabelActiveIndex: React.Dispatch<React.SetStateAction<number>>;
  loading?: any;
  setShouldRefetch: React.Dispatch<React.SetStateAction<boolean>>;
  handleCloseTaskTab: () => void;
  fromHelpDesk?: boolean;
  handleRefreshTaskLists?: (createdIssue?: any, tabName?: HelpDeskTabType | TabType) => void;
  sourceModule?: SourceModule;
  subSlaRefetch?: () => void;
  refetchHandler?: () => void;
}

export const MyActionsBar = ({
  task,
  setTabLabelActiveIndex,
  loading,
  setShouldRefetch,
  handleCloseTaskTab,
  fromHelpDesk,
  handleRefreshTaskLists,
  sourceModule,
  subSlaRefetch,
  refetchHandler,
}: Params) => {
  return (
    <div>
      {task?.taskType === TaskType.Fault && (
        <MyFaultActionsBar
          task={task}
          setTabLabelActiveIndex={setTabLabelActiveIndex}
          loading={loading}
          setShouldRefetch={setShouldRefetch}
          handleCloseTaskTab={handleCloseTaskTab}
          handleRefreshTaskLists={handleRefreshTaskLists}
          subSlaRefetch={subSlaRefetch}
          refetchHandler={refetchHandler}
        />
      )}
      {task?.taskType === TaskType.MaterialRequest && (
        <MyMaterialActionsBar
          task={task}
          setTabLabelActiveIndex={setTabLabelActiveIndex}
          setShouldRefetch={setShouldRefetch}
          handleCloseTaskTab={handleCloseTaskTab}
          handleRefreshTaskLists={handleRefreshTaskLists}
        />
      )}
      {task?.taskType === TaskType.Maintenance && (
        <MyMaintenanceActionsBar
          task={task}
          setTabLabelActiveIndex={setTabLabelActiveIndex}
          setShouldRefetch={setShouldRefetch}
          handleCloseTaskTab={handleCloseTaskTab}
          handleRefreshTaskLists={handleRefreshTaskLists}
        />
      )}
      {task?.taskType === TaskType.Support && (
        <MySupportActionsBar
          task={task}
          setTabLabelActiveIndex={setTabLabelActiveIndex}
          setShouldRefetch={setShouldRefetch}
          handleCloseTaskTab={handleCloseTaskTab}
          handleRefreshTaskLists={handleRefreshTaskLists}
        />
      )}

      {task?.taskType === TaskType.Issue && (
        <MyIssueActionsActionsBar
          task={task}
          setTabLabelActiveIndex={setTabLabelActiveIndex}
          setShouldRefetch={setShouldRefetch}
          handleCloseTaskTab={handleCloseTaskTab}
          fromHelpDesk={fromHelpDesk}
          handleRefreshTaskLists={handleRefreshTaskLists}
          sourceModule={sourceModule}
          subSlaRefetch={subSlaRefetch}
          refetchHandler={refetchHandler}
        />
      )}

      {task?.taskType === TaskType.AdditionalSupport && (
        <MyAdditionalServiceActionsBar
          task={task}
          setTabLabelActiveIndex={setTabLabelActiveIndex}
          setShouldRefetch={setShouldRefetch}
          handleCloseTaskTab={handleCloseTaskTab}
          handleRefreshTaskLists={handleRefreshTaskLists}
          subSlaRefetch={subSlaRefetch}
          refetchHandler={refetchHandler}
        />
      )}

      {task?.taskType === TaskType.Complaint && (
        <MyComplaintActionsBar
          task={task}
          setTabLabelActiveIndex={setTabLabelActiveIndex}
          setShouldRefetch={setShouldRefetch}
          handleCloseTaskTab={handleCloseTaskTab}
          handleRefreshTaskLists={handleRefreshTaskLists}
        />
      )}
    </div>
  );
};
