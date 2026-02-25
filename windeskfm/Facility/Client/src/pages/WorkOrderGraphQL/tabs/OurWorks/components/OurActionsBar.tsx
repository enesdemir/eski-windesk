import { OurFaultActionsBar } from "../FaultActions/OurFaultActionsBar";
import { OurIssueActionsBar } from "../IssueActions/OurIssueActionsBar";
import { OurMaintenanceActionsBar } from "../MaintenanceActions/OurMaintenanceActionsBar";
import { OurMaterialRequestActionsBar } from "../MaterialRequestActions/OurMaterialRequestActionsBar";
import { OurAdditionalServiceActionsBar } from "../AdditionalServiceActions/OurAdditionalServiceActionsBar";
import { OurComplaintActionsBar } from "../ComplaintActions/OurComplaintActionsBar";
import { TaskType, TabType } from "@/Enums/Workorder/workorder.enum";
import { HelpDeskTabType } from "@/pages/HelpDesk/hooks/useGetTasks";
import "../../../styles/ActionsBar.css";

interface Params {
  task: any;
  setTabLabelActiveIndex: React.Dispatch<React.SetStateAction<number>>;
  handleCloseTaskTab: () => void;
  fromHelpDesk?: boolean;
  handleRefreshTaskLists?: (createdIssue?: any, tabName?: HelpDeskTabType | TabType) => void;
}

export const OurActionsBar = ({
  task,
  setTabLabelActiveIndex,
  handleCloseTaskTab,
  fromHelpDesk,
  handleRefreshTaskLists,
}: Params) => {
  return (
    <div>
      {task?.taskType === TaskType.Fault && (
        <OurFaultActionsBar
          task={task}
          setTabLabelActiveIndex={setTabLabelActiveIndex}
          handleCloseTaskTab={handleCloseTaskTab}
          fromHelpDesk={fromHelpDesk}
          handleRefreshTaskLists={handleRefreshTaskLists}
        />
      )}

      {task?.taskType === TaskType.MaterialRequest && (
        <OurMaterialRequestActionsBar
          task={task}
          setTabLabelActiveIndex={setTabLabelActiveIndex}
          handleCloseTaskTab={handleCloseTaskTab}
          handleRefreshTaskLists={handleRefreshTaskLists}
        />
      )}

      {task?.taskType === TaskType.Maintenance && (
        <OurMaintenanceActionsBar
          task={task}
          setTabLabelActiveIndex={setTabLabelActiveIndex}
          handleCloseTaskTab={handleCloseTaskTab}
          handleRefreshTaskLists={handleRefreshTaskLists}
        />
      )}
      {task?.taskType === TaskType.Support && (
        <OurMaintenanceActionsBar
          task={task}
          setTabLabelActiveIndex={setTabLabelActiveIndex}
          handleCloseTaskTab={handleCloseTaskTab}
          handleRefreshTaskLists={handleRefreshTaskLists}
        />
      )}

      {task?.taskType === TaskType.Issue && (
        <OurIssueActionsBar
          task={task}
          setTabLabelActiveIndex={setTabLabelActiveIndex}
          handleCloseTaskTab={handleCloseTaskTab}
          handleRefreshTaskLists={handleRefreshTaskLists}
        />
      )}

      {task?.taskType === TaskType.AdditionalSupport && (
        <OurAdditionalServiceActionsBar
          task={task}
          setTabLabelActiveIndex={setTabLabelActiveIndex}
          handleCloseTaskTab={handleCloseTaskTab}
          handleRefreshTaskLists={handleRefreshTaskLists}
        />
      )}

      {task?.taskType === TaskType.Complaint && (
        <OurComplaintActionsBar
          task={task}
          setTabLabelActiveIndex={setTabLabelActiveIndex}
          handleCloseTaskTab={handleCloseTaskTab}
          handleRefreshTaskLists={handleRefreshTaskLists}
        />
      )}
    </div>
  );
};
