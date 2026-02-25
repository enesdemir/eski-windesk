import { Dropdown } from "primereact/dropdown";
import { SplitButton } from "primereact/splitbutton";
import React, { useState } from "react";
import { useTranslation } from "react-i18next";

import { useAppSelector } from "@/app/hook";
import { SignumGeneralDialog, SignumLoading } from "@/components/SignumComponents";
import useToast from "@/hooks/useToast";
import { useChangeTaskStatus } from "../../../hooks/useChangeTaskStatus";
import { AddFileActions } from "../CommonActions/AddFileActions";
import { AddNoteActions } from "../CommonActions/AddNoteActions";
import { AssignToOtherUserInMyGroup } from "../CommonActions/AssignToOtherUserInMyGroup";
import { ChangeStatusActions } from "../CommonActions/ChangeStatusActions";
import { useSearchParams } from "react-router-dom";
import WorkSpaceGroupUsers from "../components/WorkSpaceGroupUsers/WorkSpaceGroupUsers";
import { TabType } from "@/Enums/Workorder/workorder.enum";
import { HelpDeskTabType } from "@/pages/HelpDesk/hooks/useGetTasks";
import "../../../styles/ActionsBar.css";

interface Params {
  task: any;
  setTabLabelActiveIndex: React.Dispatch<React.SetStateAction<number>>;
  loading?: any;
  setShouldRefetch: React.Dispatch<React.SetStateAction<boolean>>;
  handleCloseTaskTab: () => void;
  handleRefreshTaskLists?: (createdIssue?: any, tabName?: HelpDeskTabType | TabType) => void;
}

export const MyComplaintActionsBar = ({
  task,
  setTabLabelActiveIndex,
  loading,
  setShouldRefetch,
  handleCloseTaskTab,
  handleRefreshTaskLists,
}: Params) => {
  const [addFileShow, setAddFileShow] = useState(false);
  const [addNoteShow, setAddNoteShow] = useState(false);
  const [changeComponentStatusShow, setChangeComponentStatusShow] = useState(false);
  const [assignToOtherUserShow, setAssignToOtherUserShow] = useState(false);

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

  return (
    <div>
      <SignumGeneralDialog
        show={selectGroupDialogShow}
        setShow={setSelectGroupDialogShow}
        title={t("Select Group For Next State")}
        dialogStyle={{ width: "30rem" }}
        handleSubmit={() => {
          changeStatus(selectedStateId);
        }}
        onHide={() => {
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

      <div>
        <SplitButton
          label={selectedWokFlowStateName}
          model={nextWorkFlowStates}
          menuButtonClassName="state-bar-dropdown"
          className="p-button-secondary"
          style={{ width: "100%", opacity: "1" }}
          buttonClassName="state-bar p-button-outlined p-button-secondary font-bold text-left cursor-auto"
          // disabled={nextWorkFlowStates?.length === 0 && true}
          disabled={nextWorkFlowStates?.length === 0 || task?.assignedUser?.referenceId !== auth?.auth?.id}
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

      <ChangeStatusActions show={changeComponentStatusShow} setShow={setChangeComponentStatusShow} />

      <AddFileActions show={addFileShow} setShow={setAddFileShow} task={task} />
      <AddNoteActions show={addNoteShow} setShow={setAddNoteShow} task={task} setShouldRefetch={setShouldRefetch} />
    </div>
  );
};
