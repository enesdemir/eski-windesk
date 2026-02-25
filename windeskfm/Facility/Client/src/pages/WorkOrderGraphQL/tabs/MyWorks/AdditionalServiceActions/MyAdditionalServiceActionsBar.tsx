import { ConfirmDialog, confirmDialog } from "primereact/confirmdialog";
import { Dropdown } from "primereact/dropdown";
import { SplitButton } from "primereact/splitbutton";
import React, { useState } from "react";
import { useTranslation } from "react-i18next";

import { useAppSelector } from "@/app/hook";
import { SignumGeneralDialog, SignumLoading } from "@/components/SignumComponents";
import useToast from "@/hooks/useToast";
import { useChangeTaskStatus } from "../../../hooks/useChangeTaskStatus";
import { AddEffortActions } from "../CommonActions";
import { AddFileActions } from "../CommonActions";
import { AddNoteActions } from "../CommonActions";
import { AssignToOtherUserInMyGroup } from "../CommonActions/AssignToOtherUserInMyGroup";
import { ChangeStatusActions } from "../CommonActions";
import { CreateAdditionalServicePdfActions } from "./actions/CreateAdditionalServicePdfActions";
import { ResourceRequestActions } from "./actions/ResourceRequestActions";
import { AddResourceActions } from "./actions/AddResourceActions";
import WorkSpaceGroupUsers from "../components/WorkSpaceGroupUsers/WorkSpaceGroupUsers";
import { HelpDeskTabType } from "@/pages/HelpDesk/hooks/useGetTasks";
import { TabType} from "@/Enums/Workorder/workorder.enum";
import { SetRequestedSlaExtendedTimeActions } from "../CommonActions/SetRequestedSlaExtendedTimeActions";
import { ManageIdCardsModal } from "../CommonActions/ManageIdCardsModal";
import TaskService from "@/services/tasks";
import "../../../styles/ActionsBar.css";
interface Params {
  task: any;
  setTabLabelActiveIndex: React.Dispatch<React.SetStateAction<number>>;
  setShouldRefetch: React.Dispatch<React.SetStateAction<boolean>>;
  handleCloseTaskTab: () => void;
  handleRefreshTaskLists?: (createdIssue?: any, tabName?: HelpDeskTabType | TabType) => void;
  subSlaRefetch?: () => void;
  refetchHandler?: () => void;
}

export const MyAdditionalServiceActionsBar = ({
  task,
  setTabLabelActiveIndex,
  setShouldRefetch,
  handleCloseTaskTab,
  handleRefreshTaskLists,
  subSlaRefetch,
  refetchHandler,
}: Params) => {
  const [addFileShow, setAddFileShow] = useState(false);
  const [addNoteShow, setAddNoteShow] = useState(false);
  const [createPdfShow, setCreatePdfShow] = useState(false);
  const [changeComponentStatusShow, setChangeComponentStatusShow] = useState(false);
  const [addSparePartShow, setAddSparePartShow] = useState(false);
  const [addEffortShow, setAddEffortShow] = useState(false);
  const [assignToOtherUserShow, setAssignToOtherUserShow] = useState(false);
  const [materialRequestShow, setMaterialRequestShow] = useState(false);
  const [manageIdCardsDia, setManageIdCardsDia] = useState<boolean>(false);
  const [isSubmittingSendGroup, setIsSubmittingSendGroup] = useState(false);
  const [isSubmittingAssignToMe, setIsSubmittingAssignToMe] = useState(false);

  const { t } = useTranslation(["common"]);
  const { toast } = useToast();

  const auth = useAppSelector((state: any) => state.auth);

  const {
    loading: changeStatusLoading,
    selectedStateId,
    changeStatus,
    selectedWokFlowStateName,
    nextWorkFlowStates,
    selectGroupDialogShow,
    setSelectGroupDialogShow,
    nextStateGroups,
    setNextStateGroups,
    selectedGroup,
    setSelectedGroup,
    selectedUser,
    setSelectedUser,
    isSubSlaExtendedState,
    setIsSubSlaExtendedState,
  } = useChangeTaskStatus({
    task,
    setTabLabelActiveIndex,
    handleCloseTaskTab,
    handleRefreshTaskLists,
  });

  const hasIdentityCardState= task?.currentState?.isIdentityCardState

  // Check if this is an identity card task
  const isIdentityCardTask = task?.isIdentityCardTask === true;

  // Get referenceId from task
  const requestedByReferenceId = 
    task?.requestedByConnection?.edges?.[0]?.node?.referenceId || 
    task?.requestedBy?.referenceId;

  const handleManageIdCardsClick = () => {
    if (!requestedByReferenceId) {
      toast?.current?.show({
        severity: "warn",
        summary: t("Warning"),
        detail: t("Employee reference ID not found"),
        life: 3000,
      });
      return;
    }

    setManageIdCardsDia(true);
  };

    const handleClickAssignToMe = () => {
    if (isSubmittingAssignToMe) return;
    setIsSubmittingAssignToMe(true);
    let params = {
      label: ["Task"],
      identifier: task?.id?.toString(), // Task id
      identifier_target: task?.currentState?.id?.toString(), // State id
      identifier_other: auth?.auth?.id,
    };
    return TaskService.assignOtherUserTaskStateOnADifferentUserByAGroupUser(params)
      .then(async () => {
        subSlaRefetch && subSlaRefetch();
        refetchHandler && refetchHandler();
        toast?.current?.show({
          severity: "success",
          summary: t("Successful"),
          detail: t("State sent to group successful"),
          life: 3000,
        });
        setIsSubmittingAssignToMe(false);
      })
      .catch((err) => {
        toast?.current?.show({
          severity: "error",
          summary: t("Error"),
          detail: err?.response ? err.response.data.message : err?.message,
          life: 3000,
        });
        setIsSubmittingAssignToMe(false);
      });
  };

  function SmallSpinner() {
    return (
      <span
        aria-label="loading"
        style={{
          width: 14,
          height: 14,
          border: "2px solid #ccc",
          borderTopColor: "#555",
          borderRadius: "50%",
          display: "inline-block",
          animation: "spin 0.8s linear infinite",
        }}
      />
    );
  }

  const handleClickForStateToGroup = async () => {
    if (isSubmittingSendGroup) return;

    setIsSubmittingSendGroup(true);
    try {
      await sendStateToGroup({
        taskId: task?.id,
        stateId: task?.currentState?.id,
      });
    } finally {
      setIsSubmittingSendGroup(false);
    }
  };

  const sendStateToGroup = (data: any) => {
    return TaskService.sendStateToGroup(data)
      .then(async () => {
        subSlaRefetch && subSlaRefetch();
        refetchHandler && refetchHandler();
        toast?.current?.show({
          severity: "success",
          summary: t("Successful"),
          detail: t("State sent to grpup successful"),
          life: 3000,
        });
      })
      .catch((err) => {
        toast?.current?.show({
          severity: "error",
          summary: t("Error"),
          detail: err?.response ? err.response.data.message : err?.message,
          life: 3000,
        });
      });
  };
  return (
    <div>
      <SignumGeneralDialog
        show={selectGroupDialogShow}
        setShow={setSelectGroupDialogShow}
        title={t("Select Group For Next State")}
        dialogStyle={{ width: "30rem" }}
        handleSubmit={() => {
          // confirmDialog({
          //   message: t("Are you sure you want to move on to the next state?"),
          //   header: t("State Confirmation"),
          //   icon: "pi pi-exclamation-triangle",
          //   acceptLabel: t("Yes"),
          //   rejectLabel: t("No"),
          //   accept: () => {
          //     changeStatus(selectedStateId);
          //     setSelectGroupDialogShow(false);
          //   },
          //   reject: () => {},
          // });
          changeStatus(selectedStateId);
        }}
        onHide={() => {
          //? reset next state group related states
          setNextStateGroups([]);
          setSelectGroupDialogShow(false);
          setSelectedGroup({});
        }}
        submitButtonLoading={changeStatusLoading}
        submitButtonDisabled={selectedGroup?.id ? false : true}
      >
        {changeStatusLoading ? (
          <SignumLoading />
        ) : (
          <>
            <div className="formgrid grid mt-2">
              <div className="field col-12 md:col-12">
                <h5 className="text-sm font-medium line-height-1" style={{ marginBottom: "0.5em" }}>
                  {t("Group")}
                </h5>
                <Dropdown
                  value={nextStateGroups?.length === 1 ? nextStateGroups[0] : selectedGroup}
                  onChange={(e: any) => {
                    setSelectedGroup(e.value);
                  }}
                  options={nextStateGroups?.length > 0 ? nextStateGroups : []}
                  optionLabel="name"
                  placeholder={t("Select Group")}
                  className="w-full required"
                  emptyMessage={t("No Data Found")}
                />
              </div>

              <div className="field col-12 md:col-12">
                <WorkSpaceGroupUsers
                  fieldLabel="User"
                  placeholder={t("Select User")}
                  selectedGroup={selectedGroup}
                  selectedUser={selectedUser}
                  setSelectedUser={setSelectedUser}
                  workspace={task?.workspace}
                  isDisabled={false}
                  className="text-sm font-medium line-height-1"
                />
              </div>
            </div>
          </>
        )}
      </SignumGeneralDialog>
      <SetRequestedSlaExtendedTimeActions
        show={isSubSlaExtendedState}
        setShow={setIsSubSlaExtendedState}
        task={task}
        selectedStateId={selectedStateId}
        changeStatus={changeStatus}
        loading={changeStatusLoading}
      />
      <div>
        <SplitButton
          label={selectedWokFlowStateName}
          model={nextWorkFlowStates}
          menuButtonClassName="state-bar-dropdown"
          className="p-button-secondary"
          style={{ width: "100%", opacity: "1" }}
          buttonClassName="state-bar p-button-outlined p-button-secondary font-bold text-left cursor-auto"
          disabled={nextWorkFlowStates?.length === 0 || task?.assignedUser?.referenceId !== auth?.auth?.id} //todo check if the session user is the assignee of the task and if she/he is not disable the button
          loading={changeStatusLoading}
        ></SplitButton>
      </div>
      <div className="actions-bar-list">
        <ul>
          <li style={{ cursor: "pointer" }}>
            <div className="row" style={{ display: "flex" }}>
              <div className="col list-contents first">
                <span></span>
              </div>
            </div>
          </li>
          <li
            onClick={
              task?.assignedUser?.referenceId !== auth?.auth?.id
                ? () => {
                    console.log("can not");
                  }
                : () => setAssignToOtherUserShow(true)
            }
            style={task?.assignedUser?.referenceId !== auth?.auth?.id ? {} : { cursor: "pointer" }}
          >
            <div className="row" style={{ display: "flex" }}>
              <div className="col list-contents">
                <span>{t("Assign to Another User")}</span>
              </div>
            </div>
          </li>

           {task.assignedUser && task?.assignedUser?.referenceId !== auth?.auth?.id ? (
            <li
              onClick={handleClickAssignToMe}
              role="button"
              tabIndex={0}
              aria-disabled={isSubmittingAssignToMe}
              style={{
                cursor: isSubmittingAssignToMe ? "not-allowed" : "pointer",
                opacity: isSubmittingAssignToMe ? 0.6 : 1,
                userSelect: "none",
              }}
              onKeyDown={(e) => {
                if (isSubmittingAssignToMe) return;
                if (e.key === "Enter" || e.key === " ") handleClickAssignToMe();
              }}
            >
              <div className="row" style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <div className="col list-contents">
                  <span>{isSubmittingAssignToMe ? t("Processing...") : t("Assign To Me")}</span>
                </div>

                {isSubmittingAssignToMe && <SmallSpinner />}
              </div>
            </li>
          ) : null}

          <li
            onClick={handleClickForStateToGroup}
            role="button"
            tabIndex={0}
            aria-disabled={isSubmittingSendGroup}
            style={{
              cursor: isSubmittingSendGroup ? "not-allowed" : "pointer",
              opacity: isSubmittingSendGroup ? 0.6 : 1,
              userSelect: "none",
            }}
            onKeyDown={(e) => {
              if (isSubmittingSendGroup) return;
              if (e.key === "Enter" || e.key === " ") handleClickForStateToGroup();
            }}
          >
            <div className="row" style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <div className="col list-contents">
                <span>{isSubmittingSendGroup ? t("Processing...") : t("Send State to Group")}</span>
              </div>

              {isSubmittingSendGroup && <SmallSpinner />}
            </div>
          </li>

          {hasIdentityCardState && (
            <li
              onClick={handleManageIdCardsClick}
              style={{ cursor: "pointer" }}
            >
              <div className="row" style={{ display: "flex" }}>
                <div className="col list-contents">
                  <span>{t("Manage ID Cards")}</span>
                </div>
              </div>
            </li>
          )}

          {!isIdentityCardTask && (
            <li
              onClick={() => {
                setAddEffortShow(true);
              }}
              style={{ cursor: "pointer" }}
            >
              <div className="row" style={{ display: "flex" }}>
                <div className="col list-contents">
                  <span>{t("Effort")}</span>
                </div>
              </div>
            </li>
          )}
          
          {!isIdentityCardTask && (
            <li
              onClick={() => {
                setAddSparePartShow(true);
              }}
              style={{ cursor: "pointer" }}
            >
              <div className="row" style={{ display: "flex" }}>
                <div className="col list-contents">
                  <span>{t("Resource")}</span>
                </div>
              </div>
            </li>
          )}
          
          {!isIdentityCardTask && (
            <li
              onClick={() => {
                setMaterialRequestShow(true);
              }}
              style={{ cursor: "pointer" }}
            >
              <div className="row" style={{ display: "flex" }}>
                <div className="col list-contents">
                  <span>{t("Resource Request")}</span>
                </div>
              </div>
            </li>
          )}
          
          <li
            onClick={() => {
              setAddFileShow(true);
            }}
            style={{ cursor: "pointer" }}
          >
            <div className="row" style={{ display: "flex" }}>
              <div className="col list-contents">
                <span>{t("Add Document")}</span>
              </div>
            </div>
          </li>
          <li
            onClick={() => {
              setAddNoteShow(true);
            }}
            style={{ cursor: "pointer" }}
          >
            <div className="row" style={{ display: "flex" }}>
              <div className="col list-contents">
                <span>{t("Add Note")}</span>
              </div>
            </div>
          </li>
          
          {!isIdentityCardTask && (
            <li onClick={() => setCreatePdfShow(true)} style={{ cursor: "pointer" }}>
              <div className="row" style={{ display: "flex" }}>
                <div className="col list-contents">
                  <span>{t("Create PDF")}</span>
                </div>
              </div>
            </li>
          )}
          <li style={{ cursor: "pointer" }}>
            <div className="row" style={{ display: "flex" }}>
              <div className="col list-contents last">
                <span></span>
              </div>
            </div>
          </li>
        </ul>
      </div>

      <AssignToOtherUserInMyGroup
        show={assignToOtherUserShow}
        setShow={setAssignToOtherUserShow}
        task={task}
        setTabLabelActiveIndex={setTabLabelActiveIndex}
        handleCloseTaskTab={handleCloseTaskTab}
      />
      <AddEffortActions
        show={addEffortShow}
        setShow={setAddEffortShow}
        task={task}
      />
      <AddResourceActions
        show={addSparePartShow}
        setShow={setAddSparePartShow}
        task={task}
      />

      <ResourceRequestActions
        show={materialRequestShow}
        setShow={setMaterialRequestShow}
        task={task}
      />

      <ChangeStatusActions
        show={changeComponentStatusShow}
        setShow={setChangeComponentStatusShow}
      />

      <AddFileActions
        show={addFileShow}
        setShow={setAddFileShow}
        task={task}
      />
      <AddNoteActions
        show={addNoteShow}
        setShow={setAddNoteShow}
        task={task}
        setShouldRefetch={setShouldRefetch}
      />

      <CreateAdditionalServicePdfActions
        show={createPdfShow}
        setShow={setCreatePdfShow}
        task={task}
        // loading={loading}
      />

      <ManageIdCardsModal
        show={manageIdCardsDia}
        setShow={setManageIdCardsDia}
        requestedByReferenceId={requestedByReferenceId}
      />
    </div>
  );
};
