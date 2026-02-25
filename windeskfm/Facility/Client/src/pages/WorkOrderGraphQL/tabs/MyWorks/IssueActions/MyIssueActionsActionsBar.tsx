import { Dropdown } from "primereact/dropdown";
import { SplitButton } from "primereact/splitbutton";
import React, { useState } from "react";
import { useTranslation } from "react-i18next";

import { AddFileActions } from "../CommonActions/AddFileActions";
import { AddNoteActions } from "../CommonActions/AddNoteActions";
import { ChangeStatusActions } from "../CommonActions";
import { SignumGeneralDialog, SignumLoading } from "@/components/SignumComponents";
import { useChangeTaskStatus } from "../../../hooks/useChangeTaskStatus";
import CreateFaultTaskForm from "../../../../WorkSpaces/WorkOrder/Task/forms/FaultTask/CreateFaultTaskForm";
import { useAppSelector } from "@/app/hook";
import { IssueRequestTypeFeatures, TabType, TaskType } from "@/Enums/Workorder/workorder.enum";
import { useSearchParams } from "react-router-dom";
import WorkSpaceGroupUsers from "../components/WorkSpaceGroupUsers/WorkSpaceGroupUsers";
import AdditionalServiceForm from "@/pages/WorkSpaces/WorkOrder/Task/forms/AdditionalService/AdditionalServiceForm";
import { HelpDeskTabType } from "@/pages/HelpDesk/hooks/useGetTasks";
import { SourceModule } from "@/Enums/Common/common.enum";
import { AssignToOtherUserInMyGroup } from "../CommonActions/AssignToOtherUserInMyGroup";
import CustomWorkOrderTreeClassification from "@/components/CustomWorkOrderTreeClassification/CustomWorkOrderTreeClassification";
import { InputTextarea } from "primereact/inputtextarea";
import { useForm } from "react-hook-form";
import TaskService from "@/services/tasks";
import useToast from "@/hooks/useToast";
import { useFeatureFlag } from "@signumtte/feature-flag-react-sdk";
import { ID_CARD_MANAGEMENT_FEATURES } from "@/Enums/Workorder/workorder.enum";
import { ManageIdCardsModal } from "../CommonActions/ManageIdCardsModal";
import { SignumSlidingDialog } from "@/components/SignumComponents";
import CallCenterPage from "@/pages/CallCenter/CallCenterPage";
import { CallSource } from "@/Enums/Call/call.enum";
import "../../../styles/ActionsBar.css";

export type IssueInformations = {
  issueLocation: any;
  issueRequestedBy: any;
  issueDescription: string;
  issuePriority: any;
  issueSummary: string;
};
interface Params {
  task: any;
  setTabLabelActiveIndex: React.Dispatch<React.SetStateAction<number>>;
  setShouldRefetch: React.Dispatch<React.SetStateAction<boolean>>;
  handleCloseTaskTab: () => void;
  fromHelpDesk?: boolean;
  handleRefreshTaskLists?: (createdIssue?: any, tabName?: HelpDeskTabType | TabType) => void;
  sourceModule?: SourceModule;
  subSlaRefetch?: () => void;
  refetchHandler?: () => void;
}

export const MyIssueActionsActionsBar = ({
  task,
  setTabLabelActiveIndex,
  setShouldRefetch,
  handleCloseTaskTab,
  fromHelpDesk = false,
  handleRefreshTaskLists,
  sourceModule,
  subSlaRefetch,
  refetchHandler,
}: Params) => {
  const auth = useAppSelector((state: any) => state.auth);
  const { toast } = useToast();
  const [rootCauseLoading, setRootCauseLoading] = useState(false);
  const [changeStatusAfterRootCauseLoading, setChangeStatusAfterRootCauseLoading] = useState(false);
  const [showFaultTaskForm, setShowFaultTaskForm] = useState(false);
  const [showAdditionalServiceForm, setShowAdditionalServiceForm] = useState(false);
  const [addFileShow, setAddFileShow] = useState(false);
  const [addNoteShow, setAddNoteShow] = useState(false);
  const [changeComponentStatusShow, setChangeComponentStatusShow] = useState(false);
  const [assignToOtherUserShow, setAssignToOtherUserShow] = useState(false);
  const [manageIdCardsDia, setManageIdCardsDia] = useState<boolean>(false);
  const [showCreateCallDia, setShowCreateCallDia] = useState<boolean>(false);
  const [showCreateRelatedIssueDia, setShowCreateRelatedIssueDia] = useState<boolean>(false);
  const [selectedRootCauseCode, setSelectedRootCauseCode] = useState<string>("");
  const [rootCauseDescription, setRootCauseDescription] = useState<string>("");
  const [rootCauseDescriptionError, setRootCauseDescriptionError] = useState<string>("");
  const rootCauseRequiredFlag = useFeatureFlag("root_cause_required");
  const rootCauseDescriptionRequiredFlag = useFeatureFlag("root_cause_description_required");
  const convertToServices = useFeatureFlag("convert_to_services");
  const [stateId, setStateId] = useState("");

  const [isSubmittingRequestType, setIsSubmittingRequestType] = useState(false);
  const [isSubmittingSendGroup, setIsSubmittingSendGroup] = useState(false);
  const [isSubmittingAssignToMe, setIsSubmittingAssignToMe] = useState(false);

  const memoizedIssueInfos = React.useMemo(() => {
    return {
      issueLocation: task?.requestedSpaces || null,
      issueRequestedBy: task?.requestedBy || null,
      issueDescription: task?.description || null,
      issuePriority: task?.priority || null,
      issueSummary: task?.issueRequestType?.name || null,
      documents: task?.documents || null,
      replacementIssueRequestType: task?.issueRequestType?.proposalNameConnection?.edges?.[0]?.node?.code,
      currentAssignedUserId: task?.assignedUser?.referenceId,
    };
  }, [task]);

  const { t } = useTranslation(["common"]);
  // const auth = useAppSelector((state: any) => state.auth);
  const language = useAppSelector((state) => state.language.language);

  // Check if the task's issueRequestType has any ID_CARD_MANAGEMENT feature
  const idCardManagementFeatureValues = Object.values(ID_CARD_MANAGEMENT_FEATURES);
  const hasIdCardManagementFeature = task?.issueRequestType?.featureList?.some((feature: string) =>
    idCardManagementFeatureValues.includes(feature as any),
  );

  const hasCompleteAndCallbackFeature = task?.issueRequestType?.featureList?.includes(
    IssueRequestTypeFeatures.COMPLETE_AND_CALLBACK,
  );

  const showAllowRelatedIssueCreation = task?.currentState?.isAllowRelatedIssueCreation;

  // Get referenceId from task
  const requestedByReferenceId =
    task?.requestedByConnection?.edges?.[0]?.node?.referenceId || task?.requestedBy?.referenceId;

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
    showClassificationEditDia,
    setShowClassificationEditDia,
    rootCauses,
    selectedState,
  } = useChangeTaskStatus({
    task,
    setTabLabelActiveIndex,
    handleCloseTaskTab,
    taskType: TaskType.Issue,
    handleRefreshTaskLists,
    sourceModule: SourceModule.HelpDesk,
    subSlaRefetch,
    setAddNoteShow,
    setStateId,
    refetchHandler,
    setShowCreateCallDia,
    hasCompleteAndCallbackFeature,
  });

  const [searchParams, setSearchParams] = useSearchParams();
  const closeDialog = () => {
    setSearchParams({});
  };
  const { control } = useForm({});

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

  const onSubmit = () => {
    let rootCauseUpdateNode: any = {};
    let rootCauseDescriptionUpdateNode: any = {};
    let updatedNodeArray: any = {};

    rootCauseUpdateNode = {
      label: ["Task"],
      identifier: task?.id?.toString(),
      variableName: "rootCause",
      value: [selectedRootCauseCode],
      updateType: "rootCause",
    };

    rootCauseDescriptionUpdateNode = {
      label: ["Task"],
      identifier: task?.id?.toString(),
      variableName: "rootCauseDescription",
      value: rootCauseDescription,
      updateType: "rootCause",
    };

    updatedNodeArray = [rootCauseUpdateNode, rootCauseDescriptionUpdateNode];
    setRootCauseLoading(true);

    TaskService.updateTask(updatedNodeArray)
      .then(async () => {
        toast?.current?.show({
          severity: "success",
          summary: t("Successful"),
          detail: t("Root Cause updated successfully"),
          life: 3000,
        });
        setRootCauseLoading(false);

        let changeStatusParams = {
          label: ["Task"],
          identifier: task.id.toString(),
          identifier_target: selectedState,
          boolean2: true,
        };

        setChangeStatusAfterRootCauseLoading(true);
        TaskService.changeStatus(changeStatusParams)
          .then(async () => {
            toast?.current?.show({
              severity: "success",
              summary: t("Successful"),
              detail: t("Task state changed successfully"),
              life: 3000,
            });

            setChangeStatusAfterRootCauseLoading(false);
            setShowClassificationEditDia(false);

            if (hasCompleteAndCallbackFeature) {
              setShowCreateCallDia(true);
            } else {
              handleCloseTaskTab && handleCloseTaskTab();
            }
          })
          .catch((err) => {
            setChangeStatusAfterRootCauseLoading(false);
            toast?.current?.show({
              severity: "error",
              summary: t("Error"),
              detail: err.response ? err.response.data.message : err.message,
              life: 3000,
            });
          });
      })
      .catch((err) => {
        toast?.current?.show({
          severity: "error",
          summary: t("Error"),
          detail: err.response ? err.response.data.message : err.message,
          life: 3000,
        });
      });
  };

  const updateRequestTypeOfTask = (data: any) => {
    return TaskService.updateTask(data)
      .then(async () => {
        subSlaRefetch && subSlaRefetch();
        refetchHandler && refetchHandler();
        toast?.current?.show({
          severity: "success",
          summary: t("Successful"),
          detail: t("Request type replaced successful"),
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

  const handleClick = async () => {
    // Çift tıklamayı engelle
    if (isSubmittingRequestType) return;

    setIsSubmittingRequestType(true);
    try {
      await updateRequestTypeOfTask([
        {
          label: ["Task"],
          identifier: task?.id,
          variableName: "issueRequestType",
          value: task?.issueRequestType?.proposalNameConnection?.edges?.[0]?.node?.code,
        },
      ]);
    } finally {
      // Hata olsa bile kilidi aç
      setIsSubmittingRequestType(false);
    }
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

  /////////////////// GRUBA GÖNDER //////////////////////////////////////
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
  const handleClickForStateToGroup = async () => {
    // Çift tıklamayı engelle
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
  /////////////////// GRUBA GÖNDER SONU /////////////////////////////////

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

  return (
    <div>
      <div>
        <SignumGeneralDialog
          show={selectGroupDialogShow}
          setShow={setSelectGroupDialogShow}
          title={t("Select Group For Next State")}
          dialogStyle={{ width: "30rem" }}
          handleSubmit={() => {
            changeStatus(selectedStateId);
            // Remove the search param 'dialog'
            if (searchParams.get("dialog")) {
              closeDialog();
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
        {/* <SetRequestedSlaExtendedTimeActions
          show={isSubSlaExtendedState && !task?.currentState?.hasAutoNote }
          setShow={setIsSubSlaExtendedState}
          task={task}
          selectedStateId={selectedStateId}
          changeStatus={changeStatus}
          loading={changeStatusLoading}
          setAddNoteShow={setAddNoteShow}
        /> */}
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
          <li onClick={() => setAssignToOtherUserShow(true)} style={{ cursor: "pointer" }}>
            <div className="row" style={{ display: "flex" }}>
              <div className="col list-contents">
                <span>{t("Assign to Another User")}</span>
              </div>
            </div>
          </li>

          {memoizedIssueInfos.currentAssignedUserId && memoizedIssueInfos.currentAssignedUserId != auth?.auth?.id ? (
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

                {/* Küçük loading göstergesi */}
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

              {/* Küçük loading göstergesi */}
              {isSubmittingSendGroup && <SmallSpinner />}
            </div>
          </li>

          {hasIdCardManagementFeature && (
            <li onClick={handleManageIdCardsClick} style={{ cursor: "pointer" }}>
              <div className="row" style={{ display: "flex" }}>
                <div className="col list-contents">
                  <span>{t("Manage ID Cards")}</span>
                </div>
              </div>
            </li>
          )}

          {convertToServices && sourceModule !== SourceModule.SupportHelpDesk && (
            <li
              onClick={() => {
                setShowFaultTaskForm(true);
                setShouldRefetch(true);
              }}
              style={{ cursor: "pointer" }}
            >
              <div className="row" style={{ display: "flex" }}>
                <div className="col list-contents">
                  <span>{t("Convert to Work Order")}</span>
                </div>
              </div>
            </li>
          )}
          {convertToServices && sourceModule !== SourceModule.TechnicalHelpDesk && (
            <li
              onClick={() => {
                setShowAdditionalServiceForm(true);
                setShouldRefetch(true);
              }}
              style={{ cursor: "pointer" }}
            >
              <div className="row" style={{ display: "flex" }}>
                <div className="col list-contents">
                  <span>{t("Convert to Additional Service")}</span>
                </div>
              </div>
            </li>
          )}

          {showAllowRelatedIssueCreation && (
            <li
              onClick={() => {
                setShowCreateRelatedIssueDia(true);
              }}
              style={{ cursor: "pointer" }}
            >
              <div className="row" style={{ display: "flex" }}>
                <div className="col list-contents">
                  <span>{t("Create Related Issue")}</span>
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

          {task?.currentState?.assignedUserConnection?.edges?.[0]?.node &&
          task.issueRequestType?.proposalNameConnection?.edges?.[0]?.node?.code ? (
            <li
              onClick={handleClick}
              role="button"
              tabIndex={0}
              aria-disabled={isSubmittingRequestType}
              style={{
                cursor: isSubmittingRequestType ? "not-allowed" : "pointer",
                opacity: isSubmittingRequestType ? 0.6 : 1,
                userSelect: "none",
                padding: "4px 0",
              }}
              onKeyDown={(e) => {
                if (isSubmittingRequestType) return;
                if (e.key === "Enter" || e.key === " ") handleClick();
              }}
            >
              <div className="row" style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <div className="col list-contents">
                  <span>{isSubmittingRequestType ? t("Processing...") : t("Need Spare Part")}</span>
                </div>

                {/* Küçük loading göstergesi */}
                {isSubmittingRequestType && <SmallSpinner />}
              </div>
            </li>
          ) : null}

          <li style={{ cursor: "pointer" }}>
            <div className="row" style={{ display: "flex" }}>
              <div className="col list-contents last">
                <span></span>
              </div>
            </div>
          </li>
        </ul>
      </div>

      {showFaultTaskForm && (
        <CreateFaultTaskForm
          showFaultTaskForm={showFaultTaskForm}
          setShowFaultTaskForm={setShowFaultTaskForm}
          selectedTaskType={TaskType.Fault}
          isMyWork={true}
          source={{ taskType: TaskType.Issue, taskId: task?.id.toString() }}
          // issueLocation={task?.requestedSpaces || null}
          // issueRequestedBy={task?.requestedBy || null}
          // issueDescription={task?.description || null}
          // issuePriority={task?.priority || null}
          // issueSummary={task?.name || null}
          issueInformations={memoizedIssueInfos || null}
        />
      )}

      {showAdditionalServiceForm && (
        <AdditionalServiceForm
          showAdditionalServiceForm={showAdditionalServiceForm}
          setShowAdditionalServiceForm={setShowAdditionalServiceForm}
          selectedTaskType={TaskType.AdditionalSupport}
          isMyWork={true}
          source={{ taskType: TaskType.Issue, taskId: task?.id.toString() }}
          issueInformations={memoizedIssueInfos || null}
        />
      )}

      <ChangeStatusActions show={changeComponentStatusShow} setShow={setChangeComponentStatusShow} />

      <AssignToOtherUserInMyGroup
        show={assignToOtherUserShow}
        setShow={setAssignToOtherUserShow}
        task={task}
        setTabLabelActiveIndex={setTabLabelActiveIndex}
        handleCloseTaskTab={handleCloseTaskTab}
      />

      <AddFileActions show={addFileShow} setShow={setAddFileShow} task={task} />
      <AddNoteActions
        show={addNoteShow}
        setShow={setAddNoteShow}
        task={task}
        stateId={stateId}
        setShouldRefetch={setShouldRefetch}
        changeStatus={changeStatus}
      />

      <SignumGeneralDialog
        title={t("Request Closure Cause")}
        show={showClassificationEditDia}
        setShow={setShowClassificationEditDia}
        handleSubmit={() => {
          onSubmit();
        }}
        submitButtonLoading={rootCauseLoading || changeStatusAfterRootCauseLoading}
        submitButtonDisabled={
          (rootCauseRequiredFlag && !selectedRootCauseCode) ||
          (rootCauseDescriptionRequiredFlag && !rootCauseDescription.trim()) ||
          (rootCauseDescription.trim().length > 0 && rootCauseDescription.trim().length < 20)
        }
      >
        {changeStatusAfterRootCauseLoading ? (
          <SignumLoading />
        ) : (
          <div className="grid crud-demo mt-4">
            <div className="field col-12 md:col-12">
              <CustomWorkOrderTreeClassification
                fieldLabel="Request Closure Cause"
                name="rootCause"
                placeholder={t("Select")}
                control={control}
                rootCauses={rootCauses}
                setCode={setSelectedRootCauseCode}
                classificationLabel="RootCause"
                className="text-sm font-medium line-height-1"
                required={rootCauseRequiredFlag ? "required" : ""}
              />
            </div>

            <div className="field col-12 md:col-12">
              <div className="flex gap-2 align-items-center py-2">
                <h5 className="text-sm" style={{ marginBottom: "0.5em" }}>
                  {t("Request Closure Cause Description")}
                </h5>
              </div>
              <InputTextarea
                value={rootCauseDescription}
                onChange={(e) => {
                  const value = e.target.value;
                  setRootCauseDescription(value);
                  if (value.trim().length > 0 && value.trim().length < 20) {
                    setRootCauseDescriptionError(t("This field accepts min {{count}} characters", { count: 20 }));
                  } else {
                    setRootCauseDescriptionError("");
                  }
                }}
                style={{ width: "100%" }}
                rows={7}
                disabled={false}
                className={rootCauseDescriptionRequiredFlag ? "required" : ""}
              />
              {rootCauseDescriptionError && <small className="p-error">{rootCauseDescriptionError}</small>}
            </div>
          </div>
        )}
      </SignumGeneralDialog>

      <ManageIdCardsModal
        show={manageIdCardsDia}
        setShow={setManageIdCardsDia}
        requestedByReferenceId={requestedByReferenceId}
      />

      <SignumSlidingDialog
        show={showCreateCallDia}
        setShow={setShowCreateCallDia}
        modal={false}
        dialogStyle={{ width: "100%", height: "100%" }}
        onHide={() => {
          setShowCreateCallDia(false);
          handleCloseTaskTab && handleCloseTaskTab();
        }}
      >
        <CallCenterPage
          callSource={CallSource.MISSED_CALL}
          setShowCreateCallDia={setShowCreateCallDia}
          missedCallTaskData={{ taskId: task?.id }}
          handleCloseTaskTab={handleCloseTaskTab}
        />
      </SignumSlidingDialog>

      <SignumSlidingDialog
        show={showCreateRelatedIssueDia}
        setShow={setShowCreateRelatedIssueDia}
        modal={false}
        dialogStyle={{ width: "100%", height: "100%" }}
        onHide={() => {
          setShowCreateRelatedIssueDia(false);
          handleCloseTaskTab && handleCloseTaskTab();
        }}
      >
        <CallCenterPage
          callSource={CallSource.ISSUE}
          setShowCreateCallDia={setShowCreateRelatedIssueDia}
          relatedTaskData={task}
          handleCloseTaskTab={handleCloseTaskTab}
        />
      </SignumSlidingDialog>
    </div>
  );
};
