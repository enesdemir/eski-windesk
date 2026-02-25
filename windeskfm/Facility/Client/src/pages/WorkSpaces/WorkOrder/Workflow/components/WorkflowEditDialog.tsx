import { Dialog } from "primereact/dialog";
import React, { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";

import useToast from "../../../../../hooks/useToast";
import WorkflowService from "./../../../../../services/workflow";
import { WorkflowStateDataView } from "./WorkflowStateDataView";

interface Params {
  visible: boolean;
  setVisible: React.Dispatch<React.SetStateAction<boolean>>;
  getWorkflows: () => void;
  workflowData?: any;
  workspaceId: string;
}
export const WorkflowEditDialog = ({ visible, setVisible, getWorkflows, workflowData, workspaceId }: Params) => {
  const [workingStates, setWorkingStates] = useState<any>([]);
  const [deferredStates, setDeferredStates] = useState<any>([]);
  const [calcelledStates, setCancelledStates] = useState<any>([]);
  const [doneStates, setDoneStates] = useState<any>([]);
  const [workingId, setWorkingId] = useState<any>();
  const [deferredId, setDeferredId] = useState<any>();
  const [cancelledId, setCancelledId] = useState<any>();
  const [doneId, setDoneId] = useState<any>();

  const { toast } = useToast();
  const { t } = useTranslation(["common"]);

  useEffect(() => {
    if (workspaceId && workflowData?.id) {
      getStates();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [visible]);

  const getStates = async () => {
    await WorkflowService.getDividedStatesOfWorkflow(workspaceId, workflowData?.id)
      .then((response: any) => {
        response.data.map((mainStates: any) => {
          mainStates?.labels.some((label: any) => {
            if (label === "DeferredStates") {
              setDeferredStates(mainStates?.children);
              setDeferredId(mainStates?.identity?.low);
            }
            if (label === "CancelledStates") {
              setCancelledStates(mainStates?.children);
              setCancelledId(mainStates?.identity?.low);
            }
            if (label === "DoneStates") {
              setDoneStates(mainStates?.children);
              setDoneId(mainStates?.identity?.low);
            }
            if (label === "WorkingStates") {
              setWorkingStates(mainStates?.children);
              setWorkingId(mainStates?.identity?.low);
            }
          });
        });
      })
      .catch((error: any) => {
        console.log("error", error);

        toast?.current?.show({
          severity: "error",
          summary: t("Error"),
          detail: error.response ? error.response.data.message : error.message,
          life: 2000,
        });
      });
  };

  return (
    <Dialog
      header={t("Edit Workflow")}
      visible={visible}
      style={{ width: "90%", height: "auto", overflow: "auto" }}
      onHide={() => setVisible(false)}
    >
      <div className="formgrid grid" style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr 1fr" }}>
        <WorkflowStateDataView
          statusType={t("Working States")}
          tableData={workingStates}
          setTableData={setWorkingStates}
          workspaceId={workspaceId}
          workflowId={workflowData?.id}
          mainStateId={workingId}
          getStates={getStates}
          mainStateLabel= {"WorkingState"} 

        />

        <WorkflowStateDataView
          statusType={t("Completed States")}
          tableData={doneStates}
          setTableData={setDoneStates}
          workspaceId={workspaceId}
          workflowId={workflowData?.id}
          mainStateId={doneId}
          getStates={getStates}
          mainStateLabel= {"DoneState"}
        />

        <WorkflowStateDataView
          statusType={t("Pending States")}
          tableData={deferredStates}
          setTableData={setDeferredStates}
          workspaceId={workspaceId}
          workflowId={workflowData?.id}
          mainStateId={deferredId}
          getStates={getStates}
          mainStateLabel= {"PendingState"}
        />

        <WorkflowStateDataView
          statusType={t("Cancelled States")}
          tableData={calcelledStates}
          setTableData={setCancelledStates}
          workspaceId={workspaceId}
          workflowId={workflowData?.id}
          mainStateId={cancelledId}
          getStates={getStates}
          mainStateLabel= {"CanceledState"}
        />
      </div>
    </Dialog>
  );
};
