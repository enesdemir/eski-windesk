import React from "react";
import { MyActionsBar } from "../tabs/MyWorks/components";
import { OurActionsBar } from "../tabs/OurWorks/components/OurActionsBar";
import { ApproveActionsBar } from "../tabs/PendingWorks/components";
import useToast from "@/hooks/useToast";
import { useTranslation } from "react-i18next";
import { HelpDeskTabType } from "@/pages/HelpDesk/hooks/useGetTasks";
import { TabLabel, TabType } from "@/Enums/Workorder/workorder.enum";
import { SourceModule } from "@/Enums/Common/common.enum";

interface Params {
  taskData: any;
  setTabLabelActiveIndex: any;
  tabLabel?: string;
  setOpenTaskTab?: React.Dispatch<React.SetStateAction<boolean>>;
  loading?: any;
  setShouldRefetch: React.Dispatch<React.SetStateAction<boolean>>;
  handleCloseTaskTab: () => void;
  fromHelpDesk?: boolean;
  handleRefreshTaskLists?: (createdIssue?: any, tabName?: HelpDeskTabType | TabType) => void;
  helpDeskTabType?: HelpDeskTabType;
  sourceModule?: SourceModule;
  subSlaRefetch?: () => void;
  refetchHandler?: () => void;
}

export const ActionsBar = ({
  taskData,
  setTabLabelActiveIndex,
  tabLabel,
  setOpenTaskTab,
  loading,
  setShouldRefetch,
  handleCloseTaskTab,
  fromHelpDesk,
  handleRefreshTaskLists,
  helpDeskTabType,
  sourceModule,
  subSlaRefetch,
  refetchHandler
}: Params) => {
  const { t } = useTranslation(["common"]);
  const { toast } = useToast();

  return (
    <>
      {taskData?.hasAssignedToUser &&
        tabLabel !== TabLabel.ApproveTasks &&
        helpDeskTabType !== HelpDeskTabType.ApproveIssues && ( //todo diffrentiate between assignee and contibuter
          <MyActionsBar
            task={taskData}
            setTabLabelActiveIndex={setTabLabelActiveIndex}
            loading={loading}
            setShouldRefetch={setShouldRefetch}
            handleCloseTaskTab={handleCloseTaskTab}
            fromHelpDesk={fromHelpDesk}
            handleRefreshTaskLists={handleRefreshTaskLists}
            sourceModule={sourceModule}
            subSlaRefetch={subSlaRefetch}
            refetchHandler={refetchHandler}
          />
        )}
      {/* {taskData?.userGroups && ( //note merve check taskData user group */}
      {/* {helpDeskTabType !== HelpDeskTabType.IssuesWithCompletedWorkOrders ? (!taskData?.hasAssignedToUser && tabLabel !== TabLabel.ApproveTasks && helpDeskTabType !== HelpDeskTabType.ApproveIssues) : (!taskData?.hasAssignedToUser  && taskData?.currentState?.id) &&( */}
      {!taskData?.hasAssignedToUser &&
        tabLabel !== TabLabel.ApproveTasks &&
        helpDeskTabType !== HelpDeskTabType.ApproveIssues &&
        helpDeskTabType !== HelpDeskTabType.IssuesWithCompletedWorkOrders && (
          <OurActionsBar
            task={taskData}
            setTabLabelActiveIndex={setTabLabelActiveIndex}
            handleCloseTaskTab={handleCloseTaskTab}
            fromHelpDesk={fromHelpDesk}
            handleRefreshTaskLists={handleRefreshTaskLists}
          />
        )}

      {!taskData?.hasAssignedToUser &&
        tabLabel !== TabLabel.ApproveTasks &&
        helpDeskTabType !== HelpDeskTabType.ApproveIssues &&
        helpDeskTabType === HelpDeskTabType.IssuesWithCompletedWorkOrders &&
        taskData?.currentState?.id && (
          <OurActionsBar
            task={taskData}
            setTabLabelActiveIndex={setTabLabelActiveIndex}
            handleCloseTaskTab={handleCloseTaskTab}
            fromHelpDesk={fromHelpDesk}
            handleRefreshTaskLists={handleRefreshTaskLists}
          />
        )}

      {(tabLabel === TabLabel.ApproveTasks ||
        helpDeskTabType === HelpDeskTabType.ApproveIssues ||
        (helpDeskTabType === HelpDeskTabType.IssuesWithCompletedWorkOrders && !taskData?.currentState?.id)) && (
        <ApproveActionsBar
          task={taskData}
          setOpenTaskTab={setOpenTaskTab}
          handleCloseTaskTab={handleCloseTaskTab}
          setShouldRefetch={setShouldRefetch}
          handleRefreshTaskLists={handleRefreshTaskLists}
          setTabLabelActiveIndex={setTabLabelActiveIndex}
        />
      )}
    </>
  );
};
