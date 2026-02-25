import { Button } from "primereact/button";
import { Dialog } from "primereact/dialog";
import { Dropdown } from "primereact/dropdown";
import { InputText } from "primereact/inputtext";
import { SplitButton } from "primereact/splitbutton";
import React, { useRef, useState } from "react";
import { useTranslation } from "react-i18next";

import useToast from "@/hooks/useToast";
import { useChangeTaskStatusApprove } from "../../../hooks/useChangeTaskStatusApprove";
import { ApproveFaultActionsBar } from "../FaultActions/ApproveFaultActionsBar";
import { ApproveIssueActionsBar } from "../IssueActions/ApproveIssueActionsBar";
import { ApproveMaintenanceActionsBar } from "../MaintenanceActions/ApproveMaintenanceActionsBar";
import { ApproveMaterialRequestActionsBar } from "../MaterialRequestActions/ApproveMaterialRequestActionsBar";
import { ApproveSupportActionsBar } from "../SupportActions/ApproveSupportActionsBar";
import { TaskType } from "@/Enums/Workorder/workorder.enum";
import { ApproveAdditionalServiceActionsBar } from "../AdditionalServiceActions/ApproveAdditionalServiceActionsBar";
import "../../../styles/ActionsBar.css";
import TaskService from "@/services/tasks";
import { useWorkSpaceWorkFlowRejectStatesQuery } from "@/graphql/queries/workorder/workflow.queries.general.hooks";
import { useGetTaskCurrentStateQuery } from "@/graphql/queries/workorder/workOrderTaskDetail.queries.general.hooks";
import { ApproveComplaintActionsBar } from "../ComplaintActions/ApproveComplaintActionsBar";

interface Params {
  task: any;
  setOpenTaskTab?: React.Dispatch<React.SetStateAction<boolean>>;
  handleCloseTaskTab: () => void;
  setShouldRefetch: React.Dispatch<React.SetStateAction<boolean>>;
  handleRefreshTaskLists: any;
  setTabLabelActiveIndex: React.Dispatch<React.SetStateAction<number>>;
}

export const ApproveActionsBar = ({
  task,
  setOpenTaskTab,
  handleCloseTaskTab,
  setShouldRefetch,
  handleRefreshTaskLists,
  setTabLabelActiveIndex,
}: Params) => {
  const { t } = useTranslation(["common"]);
  const { toast } = useToast();
  const descriptionRef = useRef("");

  const [selectedRejectState, setSelectedRejectState] = useState<any>(null);
  const [rejectDia, setRejectDia] = useState(false);
  const [loadingApprove, setLoadingApprove] = useState(false);
  const [loadingReject, setLoadingReject] = useState(false);
  const [nextStateGroups, setNextStateGroups] = useState<any>([]);
  const [nextStateGroup, setNextStateGroup] = useState<any>({}); //todo merve chnage state's type def

  const { currentState, selectedNextState, rejectStates, approveButtonDisabled, changeStatus } =
    useChangeTaskStatusApprove({
      task,
      setOpenTaskTab,
      setLoadingReject,
      setSelectedRejectState,
      loadingApprove,
      setLoadingApprove,
      nextStateGroup,
      setNextStateGroup,
      handleCloseTaskTab,
      handleRefreshTaskLists,
      setTabLabelActiveIndex,
    });

  const {
    data: currentStateData,
    loading: currentLoading,
    error: currentError,
  } = useGetTaskCurrentStateQuery({
    variables: {
      where: {
        isDeleted: false,
        isCanceled: false,
        id: +task?.id,
      },
      workSpaceCurrrentStateConnectionWhere2: {
        edge: {
          isCanceled: false,
          isDeleted: false,
          hasApproved: false,
        },
        node: {
          isDeleted: false,
          isCanceled: false,
        },
      },
    },
  });

  const {
    data: rejectState,
    loading: rejectStateLoading,
    error: rejectStateError,
  } = useWorkSpaceWorkFlowRejectStatesQuery({
    variables: {
      where: {
        isDeleted: false,
        isCanceled: false,
        id: currentStateData?.taskGenerals?.[0]?.workSpaceCurrrentStateConnection?.edges?.[0]?.node?.id,
      },
      willAllowedRejectStateStatesConnectionWhere2: {
        edge: {
          isDeleted: false,
          isCanceled: false,
          nextStateId: selectedNextState?.id,
        },
        node: {
          isCanceled: false,
          isDeleted: false,
        },
      },
    },
  });


  const groupControl = async () => {
    const control = await TaskService.checkGroupList(
      task?.id,
      rejectState?.workSpaceWorkFlowStates?.[0]?.willAllowedRejectStateStatesConnection?.edges?.[0]?.node?.id?.toString() ||
        "",
    );

    if (control?.data) {
      setRejectDia(true);
    } else {
      const rejectStateNode =
        rejectState?.workSpaceWorkFlowStates?.[0]?.willAllowedRejectStateStatesConnection?.edges?.[0]?.node?.id?.toString() ||
        "";
      changeStatus(rejectStateNode, descriptionRef?.current);
      // setLoadingReject(true);
      setRejectDia(false);
    }
  };

  const renderFooterReject = () => {
    return (
      <div>
        <Button
          label={t("Cancel")}
          icon="pi pi-times"
          onClick={() => {
            setRejectDia(false);
          }}
          className="p-button-text"
        />
        <Button
          label={t("Yes")}
          icon="pi pi-check"
          onClick={() => {
            if (selectedRejectState?.id === "") {
              toast?.current?.show({
                severity: "error",
                summary: t("Error"),
                detail: t("Please select a state"),
                life: 3000,
              });
              return;
            }
            changeStatus(selectedRejectState?.id, descriptionRef?.current);
            // setLoadingReject(true);
            setRejectDia(false);
          }}
          autoFocus
          disabled={
            !selectedRejectState ||
            selectedRejectState === "" ||
            selectedRejectState?.id == "" ||
            !selectedRejectState?.id
              ? true
              : !selectedRejectState?.isRejectState && (!nextStateGroup || !nextStateGroup?.id)
                ? true
                : !selectedRejectState?.isRejectState && nextStateGroup && nextStateGroup?.id
                  ? false
                  : false
          }
        />
      </div>
    );
  };

  return (
    <div>
      <Dialog
        header={t("Rejection")}
        visible={rejectDia}
        position="right"
        style={{ width: "30vw" }}
        footer={renderFooterReject}
        onHide={() => {
          setRejectDia(false);
          setNextStateGroups([]);
          setNextStateGroup({});
          setSelectedRejectState(null);
        }}
        blockScroll={true}
      >
        <div>
          <h5>{t("Select State")}</h5>
          <Dropdown
            value={selectedRejectState}
            options={rejectStates}
            optionLabel="name"
            onChange={(e) => {
              setSelectedRejectState(e.value);

              if (e?.value?.userGroups?.length > 0) {
                setNextStateGroups(e?.value?.userGroups);
              } else {
                setNextStateGroups([]);
              }
            }}
            placeholder=""
            style={{ width: "100%" }}
            filter
            emptyMessage={t("No Data Found")}
          />
          {nextStateGroups && nextStateGroups?.length > 0 && (
            <>
              <h5>{t("Select Group")}</h5>
              <Dropdown
                value={nextStateGroup || {}}
                options={nextStateGroups}
                optionLabel="name"
                onChange={(e) => {
                  setNextStateGroup(e?.value);
                }}
                placeholder=""
                style={{ width: "100%" }}
                filter
                emptyMessage={t("No Data Found")}
              />
            </>
          )}
        </div>
        <div className="mt-4">
          <h5>{t("Description")}</h5>
          <InputText
            autoComplete="off"
            style={{ width: "100%" }}
            name="description"
            onChange={(e) => (descriptionRef.current = e.target.value)}
          />
        </div>
      </Dialog>

      <div>
        <Button
          label={t("Approve")}
          className="p-button-primary font-bold w-8rem mr-4"
          icon="pi pi-check"
          onClick={() => changeStatus(selectedNextState?.id, descriptionRef?.current)}
          disabled={approveButtonDisabled}
          loading={loadingApprove}
        ></Button>
        <Button
          label={t("Reject")}
          className="p-button-danger font-bold w-8rem"
          icon="pi pi-times"
          onClick={() => {
            groupControl();
          }}
          disabled={approveButtonDisabled}
          loading={loadingReject}
        ></Button>
      </div>
      <div className="mt-4">
        <SplitButton
          label={currentState?.name}
          model={[]}
          menuButtonClassName="state-bar-dropdown"
          className="p-button-secondary"
          style={{ width: "100%", opacity: "1" }}
          buttonClassName="state-bar p-button-outlined p-button-secondary font-bold text-left cursor-auto"
          disabled={true}
        ></SplitButton>
      </div>

      {task?.taskType === TaskType.Fault && <ApproveFaultActionsBar task={task} setShouldRefetch={setShouldRefetch} />}

      {task?.taskType === TaskType.MaterialRequest && (
        <ApproveMaterialRequestActionsBar task={task} setShouldRefetch={setShouldRefetch} />
      )}

      {task?.taskType === TaskType.Maintenance && (
        <ApproveMaintenanceActionsBar task={task} setShouldRefetch={setShouldRefetch} />
      )}

      {task?.taskType === TaskType.Support && (
        <ApproveSupportActionsBar task={task} setShouldRefetch={setShouldRefetch} />
      )}
      {task?.taskType === TaskType.Issue && <ApproveIssueActionsBar task={task} setShouldRefetch={setShouldRefetch} />}
      {task?.taskType === TaskType.AdditionalSupport && (
        <ApproveAdditionalServiceActionsBar task={task} setShouldRefetch={setShouldRefetch} />
      )}
      {task?.taskType === TaskType.Complaint && (
        <ApproveComplaintActionsBar task={task} setShouldRefetch={setShouldRefetch} />
      )}
    </div>
  );
};
