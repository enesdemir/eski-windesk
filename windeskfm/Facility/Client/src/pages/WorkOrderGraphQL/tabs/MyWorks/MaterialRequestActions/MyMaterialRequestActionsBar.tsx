import React, { useState } from "react";
import { ConfirmDialog, confirmDialog } from "primereact/confirmdialog";
import { Dropdown } from "primereact/dropdown";
import { SplitButton } from "primereact/splitbutton";
import { useTranslation } from "react-i18next";

import { useAppSelector } from "@/app/hook";
import { SignumGeneralDialog, SignumLoading } from "@/components/SignumComponents";
import { useChangeTaskStatus } from "../../../hooks/useChangeTaskStatus";
import { AddEffortActions } from "../CommonActions/AddEffortActions";
import { AddFileActions } from "../CommonActions/AddFileActions";
import { AddNoteActions } from "../CommonActions/AddNoteActions";
import { CreateDeliveryListActions } from "../CommonActions/CreateDeliveryListActions";
import { CreateMaterialRequestPdfActions } from "./actions/CreateMaterialRequestPdfActions";
import "../../../styles/ActionsBar.css";
import { useSearchParams } from "react-router-dom";
import WorkSpaceGroupUsers from "../components/WorkSpaceGroupUsers/WorkSpaceGroupUsers";
import { HelpDeskTabType } from "@/pages/HelpDesk/hooks/useGetTasks";
import { TabType } from "@/Enums/Workorder/workorder.enum";
import { SetRequestedSlaExtendedTimeActions } from "../CommonActions/SetRequestedSlaExtendedTimeActions";
interface Params {
  task: any;
  setTabLabelActiveIndex: React.Dispatch<React.SetStateAction<number>>;
  setShouldRefetch: React.Dispatch<React.SetStateAction<boolean>>;
  handleCloseTaskTab: () => void;
  handleRefreshTaskLists?: (createdIssue?: any, tabName?: HelpDeskTabType | TabType) => void;
}

export const MyMaterialActionsBar = ({
  task,
  setTabLabelActiveIndex,
  setShouldRefetch,
  handleCloseTaskTab,
  handleRefreshTaskLists,
}: Params) => {
  const [addFileShow, setAddFileShow] = useState(false);
  const [addNoteShow, setAddNoteShow] = useState(false);
  const [addEffortShow, setAddEffortShow] = useState(false);
  const [createPdfShow, setCreatePdfShow] = useState(false);
  const [createDeliveryListShow, setCreateDeliveryListShow] = useState(false);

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

  const { t } = useTranslation(["common"]);

  const auth = useAppSelector((state: any) => state.auth);
  const [searchParams, setSearchParams] = useSearchParams();
  const closeDialog = () => {
    setSearchParams({});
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
          // Remove the search param 'dialog'
          if (searchParams.get("dialog")) {
            closeDialog();
            console.log("closeDialog");
          }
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
            onClick={() => {
              setCreateDeliveryListShow(true);
            }}
            style={{ cursor: "pointer" }}
          >
            <div className="row" style={{ display: "flex" }}>
              <div className="col list-contents">
                <span>{t("Create Delivery List")}</span>
              </div>
            </div>
          </li>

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

          <li onClick={() => setCreatePdfShow(true)} style={{ cursor: "pointer" }}>
            <div className="row" style={{ display: "flex" }}>
              <div className="col list-contents">
                <span>{t("Create PDF")}</span>
              </div>
            </div>
          </li>
          <li style={{ cursor: "pointer" }}>
            <div className="row" style={{ display: "flex" }}>
              <div className="col list-contents last">
                <span></span>
              </div>
            </div>
          </li>
        </ul>
      </div>
      <CreateDeliveryListActions
        show={createDeliveryListShow}
        setShow={setCreateDeliveryListShow}
        task={task}
        deliveryComponents={
          task?.requestedSparesForMaterialRequest?.length > 0
            ? task?.requestedSparesForMaterialRequest
            : task?.requestedResourcesForMaterialRequest?.length > 0
              ? task?.requestedResourcesForMaterialRequest
              : []
        }
      />
      <AddEffortActions show={addEffortShow} setShow={setAddEffortShow} task={task} />
      <AddFileActions show={addFileShow} setShow={setAddFileShow} task={task} />
      <AddNoteActions show={addNoteShow} setShow={setAddNoteShow} task={task} setShouldRefetch={setShouldRefetch} />
      <CreateMaterialRequestPdfActions show={createPdfShow} setShow={setCreatePdfShow} task={task} />
    </div>
  );
};
