import React, { useEffect, useState } from "react";

import { MyActionsBar } from "../tabs/MyWorks/components";
import { OurActionsBar } from "../tabs/OurWorks/components/OurActionsBar";
import { ApproveActionsBar } from "../tabs/PendingWorks/components";
import TaskService from "../../../services/tasks";
import useToast from "../../../hooks/useToast";
import { useTranslation } from "react-i18next";

interface Params {
  taskData: any;
  setTabLabelActiveIndex: any;
  tabLabel?: string;
  setOpenTaskTab?: React.Dispatch<React.SetStateAction<boolean>>;
  loading?: any;
  setShouldRefetch: React.Dispatch<React.SetStateAction<boolean>>;
  handleCloseTaskTab: () => void;
  refetchFlag?: any;
  setRefetchFlag?: any;
  isStateChangeBarPassive?: boolean;
}

export const ActionsBar = ({
  taskData,
  setTabLabelActiveIndex,
  tabLabel,
  setOpenTaskTab,
  loading,
  setShouldRefetch,
  handleCloseTaskTab,
  refetchFlag,
  setRefetchFlag,
  isStateChangeBarPassive
}: Params) => {
  const [taskHistoryLoading, setTaskHistoryLoading] = useState(false); // todo check if it will be used
  const [taskHistoryData, setTaskHistoryData] = useState<any>([]);
  const { t } = useTranslation(["common"]);

  const { toast } = useToast();

  useEffect(() => {
    if (taskData?.id) {
      getHistoryInfo(taskData?.id);
    }
  }, [taskData]);

  const getHistoryInfo = (selectedNodeId: string) => {
    setTaskHistoryLoading(true);
    TaskService.findTaskStateHistory(selectedNodeId)
      .then(async (res) => {
        const historyData = res.data.map((tmp: any) => tmp.state);
        historyData.map((hData: any) => {
          hData.status = hData.name;
          hData.date = hData.stateDate;
          hData.user = hData.stateUser;
          hData.stateStatu = hData.stateStatu;
        });
        setTaskHistoryData(historyData);
        setTaskHistoryLoading(false);
      })
      .catch((err) => {
        toast?.current?.show({
          severity: "error",
          summary: t("Error"),
          detail: err.response ? err.response.data.message : err.message,
          life: 3000,
        });
        console.log("err from my open workorders", err);
        setTaskHistoryLoading(false);
      });
  };

  return (
    <>
      {taskData?.hasAssignedToUser && ( //todo diffrentiate between assignee and contibuter
        <MyActionsBar
          task={taskData}
          setTabLabelActiveIndex={setTabLabelActiveIndex}
          taskHistoryData={taskHistoryData}
          loading={loading}
          setShouldRefetch={setShouldRefetch}
          handleCloseTaskTab={handleCloseTaskTab}
          refetchFlag={refetchFlag}
          setRefetchFlag={setRefetchFlag}
          isStateChangeBarPassive={isStateChangeBarPassive}
        />
      )}
      {/* {taskData?.userGroups && ( //note merve check taskData user group */}
      {!taskData?.hasAssignedToUser && tabLabel !== "approveWork" && (
        <OurActionsBar
          task={taskData}
          setTabLabelActiveIndex={setTabLabelActiveIndex}
          handleCloseTaskTab={handleCloseTaskTab}
        />
      )}

      {tabLabel === "approveWork" && (
        <ApproveActionsBar
          task={taskData}
          setOpenTaskTab={setOpenTaskTab}
          handleCloseTaskTab={handleCloseTaskTab}
        />
      )}
    </>
  );
};
