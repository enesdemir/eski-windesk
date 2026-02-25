import { confirmDialog } from "primereact/confirmdialog";
import { useEffect, useRef, useState, useMemo } from "react";
import { useTranslation } from "react-i18next";
import { Editor } from "primereact/editor";
import useToast from "@/hooks/useToast";
import TaskService from "@/services/tasks";
import { TabType, TaskType } from "@/Enums/Workorder/workorder.enum";
import { HelpDeskTabType } from "@/pages/HelpDesk/hooks/useGetTasks";
import { SourceModule } from "@/Enums/Common/common.enum";
import {
  useWorkOrderClassificationQueriesQuery,
  useWorkSpaceWorkFlowStatesQuery,
} from "@/graphql/queries/workorder/workSpaces.classification.queries.general.hooks";
import { useGetRootCausesOfIssueRequestTypeQuery } from "@/graphql/queries/workorder/workorderClassification.queries.general.hooks";
import { SetRequestedSlaExtendedTimeActions } from "../tabs/MyWorks/CommonActions/SetRequestedSlaExtendedTimeActions";
import { InputText } from "primereact/inputtext";
interface Params {
  task: any;
  setTabLabelActiveIndex: React.Dispatch<React.SetStateAction<number>>;
  handleCloseTaskTab?: () => void;
  taskType?: TaskType;
  handleRefreshTaskLists?: (createdIssue?: any, tabName?: HelpDeskTabType | TabType) => void;
  sourceModule?: SourceModule;
  subSlaRefetch?: () => void;
  setAddNoteShow?: React.Dispatch<React.SetStateAction<boolean>>;
  setStateId?: React.Dispatch<React.SetStateAction<string>>;
  refetchHandler?: () => void;
  setShowCreateCallDia?: React.Dispatch<React.SetStateAction<boolean>>;
  hasCompleteAndCallbackFeature?: boolean;
}
export const useChangeTaskStatus = ({
  task,
  setTabLabelActiveIndex,
  handleCloseTaskTab,
  taskType,
  handleRefreshTaskLists,
  sourceModule,
  subSlaRefetch,
  setAddNoteShow,
  setStateId,
  refetchHandler,
  setShowCreateCallDia,
  hasCompleteAndCallbackFeature,
}: Params) => {
  const { t } = useTranslation(["common"]);
  const { toast } = useToast();

  const [nextStateGroups, setNextStateGroups] = useState<any[]>([]);
  const [selectGroupDialogShow, setSelectGroupDialogShow] = useState(false);
  const [selectedGroup, setSelectedGroup] = useState<any>({});
  const [selectedUser, setSelectedUser] = useState<any>();

  const [selectedWokFlowStateName, setSelectedWokFlowStateName] = useState("");
  const [nextWorkFlowStates, setNextWorkFlowStates] = useState<any[]>([]);
  const [loading, setLoading] = useState(false); //? NEW
  const [selectedStateId, setSelectedStateId] = useState(""); //? NEW
  const realWokFlowStateName = useRef<string>("");
  const [isSubSlaExtendedState, setIsSubSlaExtendedState] = useState(false);
  const [showClassificationEditDia, setShowClassificationEditDia] = useState(false);
  const noteContentRef = useRef<string>("");

  const [rootCauses, setRootCauses] = useState<any[]>([]);
  const [selectedState, setSelectedState] = useState("");

  const selectedExtentedTimeDayRef = useRef<string>("0");
  const selectedExtentedTimeHourRef = useRef<string>("0");
  const selectedExtentedTimeMinuteRef = useRef<string>("0");

  const currentStateHasAutoNote = useRef<boolean>(false);

  const currentStateId = useRef<string>("");

  const {
    data: defaultRootCauses,
    loading: defaultRootCausesLoading,
    error: defaultRootCausesError,
    refetch: defaultRootCauseRefetch,
  } = useWorkSpaceWorkFlowStatesQuery({
    variables: {
      where: {
        isCanceled: false,
        isDeleted: false,
        id: +selectedStateId,
      },
      defaultRootCauseConnectionWhere2: {
        edge: {
          isDeleted: false,
          isCanceled: false,
        },
        node: {
          isDeleted: false,
          isCanceled: false,
        },
      },
    },
    skip: true,
  });

  const {
    data: requestType,
    loading: requestTypeLoading,
    error: requestTypeError,
  } = useWorkOrderClassificationQueriesQuery({
    variables: {
      key: task?.issueRequestType?.key,
    },
  });
  const issueRequestTypeFirstLevel =
    requestType && requestType?.workOrderClassificationQueries?.[0]?.issueRequestTypeFirstLevel?.[0]?.key
      ? requestType?.workOrderClassificationQueries?.[0]?.issueRequestTypeFirstLevel?.[0]?.key
      : task?.issueRequestType?.key;

  const {
    data: rootCause,
    loading: rootCausesLoading,
    error: rootCausesError,
  } = useGetRootCausesOfIssueRequestTypeQuery({
    variables: {
      where: {
        edge: {
          isDeleted: false,
          isCanceled: false,
        },
        node: {
          isCanceled: false,
          isDeleted: false,
          isHelpDeskRootCause: false,
        },
      },
      issueRequestTypesWhere2: {
        isDeleted: false,
        isCanceled: false,

        ...(issueRequestTypeFirstLevel && { key: issueRequestTypeFirstLevel }),
      },
    },
  });

  const rootCausesKeys = useMemo(() => {
    return (
      rootCause?.issueRequestTypes?.[0]?.rootCausesConnection?.edges?.map((item) => {
        return item?.node?.key;
      }) || []
    );
  }, [rootCause?.issueRequestTypes]);

  useEffect(() => {
    if (taskType === TaskType.Issue) {
      setRootCauses(rootCausesKeys);
    }
  }, [taskType, rootCausesKeys]);

  useEffect(() => {
    if (nextStateGroups && nextStateGroups.length === 1) {
      setSelectedGroup(nextStateGroups?.[0] || {});
    }
  }, [nextStateGroups]);

  useEffect(() => {
    (async () => {
      let workSpaceId = task?.workspace?.id;
      let taskId = task?.id;
      let nextStates: any;

      await TaskService.findTaskCurrentState(workSpaceId, taskId)
        .then((res) => {
          // currentStateHasAutoNote.current = res?.data?.currentState?.hasAutoNote;
          // currentStateId.current =res?.data?.currentState?.id;                       //CURRENT STATE IPTAL

          nextStates = res.data?.currentState?.nextStates;
          setSelectedWokFlowStateName(res?.data?.currentState?.name);
          realWokFlowStateName.current = res?.data?.currentState?.name;
        })
        .catch((err) => {
          toast?.current?.show({
            severity: "error",
            summary: t("Error"),
            detail: err.response ? err.response.data.message : err.message,
            life: 3000,
          });
        });


      let tempNextStates = nextStates
        ?.filter((state: any) => !state.isDefault && !state.canceledState)
        ?.map((state: any) => ({
          label: state.name,
          id: state.id.toString(),
          isDefault: state.isDefault,
          command: () => {
            if (
              state.userGroups &&
              state.userGroups.length > 0 &&
              state?.isDMN === false &&
              state?.isSubSlaTimeExtentionState === false
            ) {
              currentStateHasAutoNote.current = state.hasAutoNote; //TARGET STATE EKLENDİ
              currentStateId.current = state?.id?.toString();

              setSelectedWokFlowStateName(state.name);
              setSelectedStateId(state.id.toString());

              setSelectGroupDialogShow(true);
              setNextStateGroups(state?.userGroups);
            } else if (state?.isSubSlaTimeExtentionState === true) {
              currentStateHasAutoNote.current = state.hasAutoNote; //TARGET STATE EKLENDİ
              currentStateId.current = state?.id?.toString();

              setIsSubSlaExtendedState(true);
              setSelectedStateId(state.id.toString());

              noteContentRef.current = "";
              selectedExtentedTimeDayRef.current = "0";
              selectedExtentedTimeHourRef.current = "0";
              selectedExtentedTimeMinuteRef.current = "0";
              const maxCharacterLimit = 500;
              const hdr: string = currentStateHasAutoNote?.current
                ? t("Type Requested Extent Time and Change State")
                : "Change State";

              confirmDialog({
                message: (
                  <div>
                    <div className="formgrid grid" id="ClientComponentFormGrid">
                      <div className="field col-12 md:col-4">
                        <h5 className="field-title" style={{ marginBottom: "0.5em" }}>
                          {t("Time-Day")}
                        </h5>
                        <div className="p-inputgroup ">
                          <InputText
                            className="integrated-input"
                            autoComplete="off"
                            defaultValue={selectedExtentedTimeDayRef.current}
                            type="number"
                            min={0}
                            max={365}
                            style={{ width: "100%" }}
                            onChange={(e: any) => {
                              selectedExtentedTimeDayRef.current = e.target.value || "0";
                            }}
                          />
                          <span className="p-inputgroup-addon"> {t("Day")} </span>
                        </div>

                        <p style={{ color: "red" }}>{}</p>
                      </div>

                      <div className="field col-12 md:col-4">
                        <h5 className="field-title" style={{ marginBottom: "0.5em" }}>
                          {t("Time-Hour")}
                        </h5>
                        <div className="p-inputgroup ">
                          <InputText
                            className="integrated-input"
                            autoComplete="off"
                            //{...register("hour")}
                            defaultValue={selectedExtentedTimeHourRef.current}
                            type="number"
                            min={0}
                            max={23}
                            style={{ width: "100%" }}
                            onChange={(e: any) => {
                              selectedExtentedTimeHourRef.current = e.target.value || "0";
                            }}
                          />
                          <span className="p-inputgroup-addon"> {t("Hour")} </span>
                        </div>

                        <p style={{ color: "red" }}>{}</p>
                      </div>

                      <div className="field col-12 md:col-4">
                        <h5 className="field-title" style={{ marginBottom: "0.5em" }}>
                          {t("Time-Minute")}
                        </h5>
                        <div className="p-inputgroup ">
                          <InputText
                            className="integrated-input"
                            //{...register("minute")}
                            defaultValue={selectedExtentedTimeMinuteRef.current}
                            type="number"
                            min={0}
                            max={59}
                            style={{ width: "100%" }}
                            onChange={(e: any) => {
                              selectedExtentedTimeMinuteRef.current = e.target.value || "0";
                            }}
                          />
                          <span className="p-inputgroup-addon">{t("Minute")}</span>
                        </div>

                        <p style={{ color: "red" }}>{}</p>
                      </div>
                    </div>

                    {currentStateHasAutoNote?.current ? (
                      <div>
                        <p style={{ marginBottom: "1rem" }}>
                          {t("You must add a note")} <span style={{ color: "red" }}>*</span>
                        </p>
                        <div className="note-editor">
                          <Editor
                            style={{ height: "320px" }}
                            onTextChange={(e: any) => {
                              const content = e?.htmlValue || "";
                              if (content.length <= maxCharacterLimit) {
                                noteContentRef.current = content;
                              } else {
                                noteContentRef.current = content.substring(0, maxCharacterLimit);
                              }
                            }}
                          />
                          <small style={{ color: "#666", marginTop: "0.5rem", display: "block" }}>
                            {t("Maximum 500 characters")}
                          </small>
                        </div>
                      </div>
                    ) : null}
                  </div>
                ),
                header: t(hdr),
                acceptLabel: t("Confirm"),
                rejectLabel: t("Cancel"),
                accept: async () => {
                  const noteValue = currentStateHasAutoNote?.current ? noteContentRef.current : "";
                  const day = Number.parseInt(selectedExtentedTimeDayRef.current) || 0;
                  const hour = Number.parseInt(selectedExtentedTimeHourRef.current) || 0;
                  const minute = Number.parseInt(selectedExtentedTimeMinuteRef.current) || 0;

                  if (day === 0 && hour === 0 && minute === 0) {
                    toast?.current?.show({
                      severity: "error",
                      summary: t("Warning"),
                      detail: t("Please select at least one time value (day, hour, or minute)"),
                      life: 3000,
                    });
                    return;
                  }
                  if (currentStateHasAutoNote?.current && (!noteValue || noteValue.trim().length === 0)) {
                    toast?.current?.show({
                      severity: "error",
                      summary: t("Warning"),
                      detail: t("Please add a note before changing the state"),
                      life: 3000,
                    });
                    return;
                  }

                  setLoading(true);

                  try {
                    // First change the status
                    await new Promise<void>((resolve, reject) => {
                      const params = {
                        label: ["Task"],
                        identifier: task.id.toString(),
                        identifier_target: state.id.toString(),
                        identifier_other:
                          String(selectedExtentedTimeDayRef.current).padStart(3, "0") +
                          ":" +
                          String(selectedExtentedTimeHourRef.current).padStart(2, "0") +
                          ":" +
                          String(selectedExtentedTimeMinuteRef.current).padStart(2, "0"),
                      };

                      TaskService.changeStatus(params)
                        .then(async () => {
                          // Then save the note if provided
                          let noteAdded = false;
                          if (currentStateHasAutoNote?.current && noteValue && noteValue.trim().length > 0) {
                            const noteUpdateNode = {
                              label: ["Task"],
                              identifier: task?.id?.toString(),
                              variableName: "note",
                              value: [noteValue],
                              metadata: {
                                operationType: "stateChange",
                                stateId: currentStateId?.current,
                              },
                            };

                            await TaskService.addNodeToTask([noteUpdateNode]);
                            noteAdded = true;

                            toast?.current?.show({
                              severity: "success",
                              summary: t("Successful"),
                              detail: noteAdded
                                ? t("Task state changed and note added successfully")
                                : t("Task state changed successfully"),
                              life: 3000,
                            });
                          }

                          setLoading(false);

                          // // Handle post-change operations
                          // if (sourceModule === SourceModule.HelpDesk) {
                          //   handleRefreshTaskLists && handleRefreshTaskLists({ id: task?.id }, HelpDeskTabType.MyIssues);
                          // } else {
                          //   handleRefreshTaskLists && handleRefreshTaskLists({ id: task?.id }, TabType.MyWorks);
                          // }

                          subSlaRefetch && subSlaRefetch();
                          refetchHandler && refetchHandler();
                          handleCloseTaskTab && handleCloseTaskTab();
                        })
                        .catch((err) => {
                          if (err.response.data.errorCode === 9012 && taskType == TaskType.Issue) {
                            defaultRootCauseRefetch({
                              where: {
                                isCanceled: false,
                                isDeleted: false,
                                id: +state.id,
                              },
                              defaultRootCauseConnectionWhere2: {
                                edge: {
                                  isDeleted: false,
                                  isCanceled: false,
                                },
                                node: {
                                  isDeleted: false,
                                  isCanceled: false,
                                },
                              },
                            }).then((res) => {
                              if (
                                res?.data?.workSpaceWorkFlowStates?.[0].defaultRootCauseConnection?.edges[0]?.node?.code
                              ) {
                                let rootCauseUpdateNode: any = {};
                                let updatedNodeArray: any = {};

                                rootCauseUpdateNode = {
                                  label: ["Task"],
                                  identifier: task?.id?.toString(),
                                  variableName: "rootCause",
                                  value: [
                                    res?.data?.workSpaceWorkFlowStates?.[0].defaultRootCauseConnection?.edges[0]?.node
                                      ?.code,
                                  ],
                                  updateType: "rootCause",
                                };

                                updatedNodeArray = [rootCauseUpdateNode];
                                //setRootCauseLoading(true);

                                TaskService.updateTask(updatedNodeArray)
                                  .then(async () => {
                                    toast?.current?.show({
                                      severity: "success",
                                      summary: t("Successful"),
                                      detail: t("Root Cause updated successfully"),
                                      life: 3000,
                                    });
                                    //setRootCauseLoading(false);
                                    //handleCloseTaskTab && handleCloseTaskTab();

                                    let changeStatusParams = {
                                      label: ["Task"],
                                      identifier: task.id.toString(),
                                      identifier_target: state.id.toString(),
                                      boolean2: true,
                                    };

                                    TaskService.changeStatus(changeStatusParams).then(async () => {
                                      toast?.current?.show({
                                        severity: "success",
                                        summary: t("Successful"),
                                        detail: t("Task state changed successfully"),
                                        life: 3000,
                                      });
                                      //setRootCauseLoading(false);
                                      //setShowClassificationEditDia(false);
                                      if (hasCompleteAndCallbackFeature) {
                                        setShowCreateCallDia && setShowCreateCallDia(true);
                                      } else {
                                        handleCloseTaskTab && handleCloseTaskTab();
                                      }

                                      await new Promise<void>(async () => {
                                        let noteAdded = false;
                                        if (
                                          currentStateHasAutoNote?.current &&
                                          noteValue &&
                                          noteValue.trim().length > 0
                                        ) {
                                          const noteUpdateNode = {
                                            label: ["Task"],
                                            identifier: task?.id?.toString(),
                                            variableName: "note",
                                            value: [noteValue],
                                            metadata: {
                                              operationType: "stateChange",
                                              stateId: currentStateId?.current,
                                            },
                                          };
                                          await TaskService.addNodeToTask([noteUpdateNode]);
                                          noteAdded = true;
                                          toast?.current?.show({
                                            severity: "success",
                                            summary: t("Successful"),
                                            detail: noteAdded
                                              ? t("Task state changed and note added successfully")
                                              : t("Task state changed successfully"),
                                            life: 3000,
                                          });
                                        }
                                        // Handle post-change operations
                                        // if (sourceModule === SourceModule.HelpDesk) {
                                        //   handleRefreshTaskLists && handleRefreshTaskLists({ id: task?.id }, HelpDeskTabType.MyIssues);
                                        // } else {
                                        //   handleRefreshTaskLists && handleRefreshTaskLists({ id: task?.id }, TabType.MyWorks);
                                        // }

                                        subSlaRefetch && subSlaRefetch();
                                        refetchHandler && refetchHandler();
                                        handleCloseTaskTab && handleCloseTaskTab();
                                        setLoading(false);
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
                                    setLoading(false);
                                  });
                              } else {
                                setSelectedState(params.identifier_target);
                                setShowClassificationEditDia(true);

                                setSelectedWokFlowStateName(realWokFlowStateName.current);
                              }
                            });
                          } else if (err.response.data.errorCode === 9012) {
                            // error code 9011 is for user group not found will be enum later
                            toast?.current?.show({
                              severity: "warn",
                              summary: t("Warning"),
                              detail: err.response ? err.response.data.message.message : err.message,
                              life: 3000,
                            });
                            setSelectedWokFlowStateName(realWokFlowStateName.current);
                            setLoading(false);
                          } else {
                            toast?.current?.show({
                              severity: "error",
                              summary: t("Error"),
                              detail: err.response ? err.response.data.message : err.message,
                              life: 3000,
                            });
                            setLoading(false);
                          }
                          // Then save the note if provided
                          let noteAdded = false;
                          if (currentStateHasAutoNote?.current && noteValue && noteValue.trim().length > 0) {
                            const noteUpdateNode = {
                              label: ["Task"],
                              identifier: task?.id?.toString(),
                              variableName: "note",
                              value: [noteValue],
                              metadata: {
                                operationType: "stateChange",
                                stateId: currentStateId?.current,
                              },
                            };

                            TaskService.addNodeToTask([noteUpdateNode]);
                            noteAdded = true;

                            toast?.current?.show({
                              severity: "success",
                              summary: t("Successful"),
                              detail: noteAdded
                                ? t("Task state changed and note added successfully")
                                : t("Task state changed successfully"),
                              life: 3000,
                            });
                          }

                          // Handle post-change operations
                          if (sourceModule === SourceModule.HelpDesk) {
                            handleRefreshTaskLists &&
                              handleRefreshTaskLists({ id: task?.id }, HelpDeskTabType.MyIssues);
                          } else {
                            handleRefreshTaskLists && handleRefreshTaskLists({ id: task?.id }, TabType.MyWorks);
                          }

                          subSlaRefetch && subSlaRefetch();
                          refetchHandler && refetchHandler();
                          handleCloseTaskTab && handleCloseTaskTab();
                        });
                    });
                  } catch (err: any) {
                    toast?.current?.show({
                      severity: "error",
                      summary: t("Error"),
                      detail: err.response ? err.response.data.message : err.message,
                      life: 3000,
                    });
                    setLoading(false);
                    setSelectedWokFlowStateName(realWokFlowStateName.current);
                  }
                },
                reject: () => {
                  // Reset the state name on cancel
                  setSelectedWokFlowStateName(realWokFlowStateName.current);
                  noteContentRef.current = "";
                },
              });
            } else {
              currentStateHasAutoNote.current = state.hasAutoNote; //TARGET STATE EKLENDİ
              currentStateId.current = state?.id?.toString();

              noteContentRef.current = "";
              const maxCharacterLimit = 500;
              const hdr = "Change State";

              console.log("currentStateHasAutoNote-------------->", currentStateHasAutoNote?.current);
              if (currentStateHasAutoNote?.current) {
                confirmDialog({
                  message: (
                    <div>
                      <div>
                        <p style={{ marginBottom: "1rem" }}>
                          {t("You must add a note")} <span style={{ color: "red" }}>*</span>
                        </p>
                        <div className="note-editor">
                          <Editor
                            style={{ height: "320px" }}
                            onTextChange={(e: any) => {
                              const content = e?.htmlValue || "";
                              if (content.length <= maxCharacterLimit) {
                                noteContentRef.current = content;
                              } else {
                                noteContentRef.current = content.substring(0, maxCharacterLimit);
                              }
                            }}
                          />
                          <small style={{ color: "#666", marginTop: "0.5rem", display: "block" }}>
                            {t("Maximum 500 characters")}
                          </small>
                        </div>
                      </div>
                    </div>
                  ),
                  header: t(hdr),
                  acceptLabel: t("Confirm"),
                  rejectLabel: t("Cancel"),
                  accept: async () => {
                    const noteValue = currentStateHasAutoNote?.current ? noteContentRef.current : "";

                    // Validate note field if required
                    if (currentStateHasAutoNote?.current && (!noteValue || noteValue.trim().length === 0)) {
                      toast?.current?.show({
                        severity: "error",
                        summary: t("Warning"),
                        detail: t("Please add a note before changing the state"),
                        life: 3000,
                      });
                      return;
                    }

                    setLoading(true);

                    try {
                      // First change the status

                      const params = {
                        label: ["Task"],
                        identifier: task.id.toString(),
                        identifier_target: state.id.toString(),
                      };

                      TaskService.changeStatus(params)
                        .then(async () => {
                          let noteAdded = false;
                          if (currentStateHasAutoNote?.current && noteValue && noteValue.trim().length > 0) {
                            const noteUpdateNode = {
                              label: ["Task"],
                              identifier: task?.id?.toString(),
                              variableName: "note",
                              value: [noteValue],
                              metadata: {
                                operationType: "stateChange",
                                stateId: currentStateId?.current,
                              },
                            };

                            await TaskService.addNodeToTask([noteUpdateNode]);
                            noteAdded = true;

                            toast?.current?.show({
                              severity: "success",
                              summary: t("Successful"),
                              detail: noteAdded
                                ? t("Task state changed and note added successfully")
                                : t("Task state changed successfully"),
                              life: 3000,
                            });
                          }
                          handleCloseTaskTab && handleCloseTaskTab();
                          setLoading(false);
                        })
                        .catch((err) => {
                          if (err.response.data.errorCode === 9012 && taskType == TaskType.Issue) {
                            defaultRootCauseRefetch({
                              where: {
                                isCanceled: false,
                                isDeleted: false,
                                id: +state.id,
                              },
                              defaultRootCauseConnectionWhere2: {
                                edge: {
                                  isDeleted: false,
                                  isCanceled: false,
                                },
                                node: {
                                  isDeleted: false,
                                  isCanceled: false,
                                },
                              },
                            }).then((res) => {
                              if (
                                res?.data?.workSpaceWorkFlowStates?.[0].defaultRootCauseConnection?.edges[0]?.node?.code
                              ) {
                                let rootCauseUpdateNode: any = {};
                                let updatedNodeArray: any = {};

                                rootCauseUpdateNode = {
                                  label: ["Task"],
                                  identifier: task?.id?.toString(),
                                  variableName: "rootCause",
                                  value: [
                                    res?.data?.workSpaceWorkFlowStates?.[0].defaultRootCauseConnection?.edges[0]?.node
                                      ?.code,
                                  ],
                                  updateType: "rootCause",
                                };

                                updatedNodeArray = [rootCauseUpdateNode];
                                //setRootCauseLoading(true);

                                TaskService.updateTask(updatedNodeArray).then(async () => {
                                  toast?.current?.show({
                                    severity: "success",
                                    summary: t("Successful"),
                                    detail: t("Root Cause updated successfully"),
                                    life: 3000,
                                  });
                                  //setRootCauseLoading(false);
                                  //handleCloseTaskTab && handleCloseTaskTab();

                                  let changeStatusParams = {
                                    label: ["Task"],
                                    identifier: task.id.toString(),
                                    identifier_target: state.id.toString(),
                                    boolean2: true,
                                  };

                                  setLoading(true);
                                  await TaskService.changeStatus(changeStatusParams)
                                    .then(async () => {
                                      toast?.current?.show({
                                        severity: "success",
                                        summary: t("Successful"),
                                        detail: t("Task state changed successfully"),
                                        life: 3000,
                                      });

                                      setLoading(true);

                                      let noteAdded = false;
                                      if (
                                        currentStateHasAutoNote?.current &&
                                        noteValue &&
                                        noteValue.trim().length > 0
                                      ) {
                                        const noteUpdateNode = {
                                          label: ["Task"],
                                          identifier: task?.id?.toString(),
                                          variableName: "note",
                                          value: [noteValue],
                                          metadata: {
                                            operationType: "stateChange",
                                            stateId: currentStateId?.current,
                                          },
                                        };

                                        await TaskService.addNodeToTask([noteUpdateNode]);
                                        noteAdded = true;

                                        if (hasCompleteAndCallbackFeature) {
                                          setShowCreateCallDia && setShowCreateCallDia(true);
                                        } else {
                                          handleCloseTaskTab && handleCloseTaskTab();
                                        }
                                      }
                                      setLoading(false);
                                    })
                                    .catch((err) => {
                                      toast?.current?.show({
                                        severity: "error",
                                        summary: t("Error"),
                                        detail: err.response ? err.response.data.message : err.message,
                                        life: 3000,
                                      });
                                    });
                                });
                              } else {
                                setSelectedState(params.identifier_target);
                                setShowClassificationEditDia(true);

                                setSelectedWokFlowStateName(realWokFlowStateName.current);
                              }
                            });
                          } else if (err.response.data.errorCode === 9012) {
                            // error code 9011 is for user group not found will be enum later
                            toast?.current?.show({
                              severity: "warn",
                              summary: t("Warning"),
                              detail: err.response ? err.response.data.message.message : err.message,
                              life: 3000,
                            });
                            setSelectedWokFlowStateName(realWokFlowStateName.current);
                          } else {
                            toast?.current?.show({
                              severity: "error",
                              summary: t("Error"),
                              detail: err.response ? err.response.data.message : err.message,
                              life: 3000,
                            });
                          }

                          setLoading(false);
                          setSelectGroupDialogShow(false);
                        });

                      // Handle post-change operations
                      // if (sourceModule === SourceModule.HelpDesk) {
                      //   handleRefreshTaskLists && handleRefreshTaskLists({ id: task?.id }, HelpDeskTabType.MyIssues);

                      // } else {
                      //   handleRefreshTaskLists && handleRefreshTaskLists({ id: task?.id }, TabType.MyWorks);
                      // }

                      subSlaRefetch && subSlaRefetch();
                      refetchHandler && refetchHandler();
                      handleCloseTaskTab && handleCloseTaskTab();
                    } catch (err: any) {
                      toast?.current?.show({
                        severity: "error",
                        summary: t("Error"),
                        detail: err.response ? err.response.data.message : err.message,
                        life: 3000,
                      });
                      setLoading(false);
                      setSelectedWokFlowStateName(realWokFlowStateName.current);
                    }
                  },
                  reject: () => {
                    // Reset the state name on cancel
                    setSelectedWokFlowStateName(realWokFlowStateName.current);
                    noteContentRef.current = "";
                  },
                });
              } else {
                const params = {
                  label: ["Task"],
                  identifier: task.id.toString(),
                  identifier_target: state.id.toString(),
                };

                try {
                  setLoading(true);
                  TaskService.changeStatus(params)
                    .then(async () => {
                      setLoading(false);
                      handleCloseTaskTab && handleCloseTaskTab();
                      toast?.current?.show({
                        severity: "success",
                        summary: t("Successful"),
                        detail: t("Task state changed successfully"),
                        life: 3000,
                      });
                    })
                    .catch((err) => {
                      if (err.response.data.errorCode === 9012 && taskType == TaskType.Issue) {
                        defaultRootCauseRefetch({
                          where: {
                            isCanceled: false,
                            isDeleted: false,
                            id: +state.id,
                          },
                          defaultRootCauseConnectionWhere2: {
                            edge: {
                              isDeleted: false,
                              isCanceled: false,
                            },
                            node: {
                              isDeleted: false,
                              isCanceled: false,
                            },
                          },
                        }).then((res) => {
                          if (
                            res?.data?.workSpaceWorkFlowStates?.[0].defaultRootCauseConnection?.edges[0]?.node?.code
                          ) {
                            let rootCauseUpdateNode: any = {};
                            let updatedNodeArray: any = {};

                            rootCauseUpdateNode = {
                              label: ["Task"],
                              identifier: task?.id?.toString(),
                              variableName: "rootCause",
                              value: [
                                res?.data?.workSpaceWorkFlowStates?.[0].defaultRootCauseConnection?.edges[0]?.node
                                  ?.code,
                              ],
                              updateType: "rootCause",
                            };

                            updatedNodeArray = [rootCauseUpdateNode];
                            //setRootCauseLoading(true);
                            TaskService.updateTask(updatedNodeArray)
                              .then(async () => {
                                toast?.current?.show({
                                  severity: "success",
                                  summary: t("Successful"),
                                  detail: t("Root Cause updated successfully"),
                                  life: 3000,
                                });
                                //setRootCauseLoading(false);
                                //handleCloseTaskTab && handleCloseTaskTab();

                                let changeStatusParams = {
                                  label: ["Task"],
                                  identifier: task.id.toString(),
                                  identifier_target: state.id.toString(),
                                  boolean2: true,
                                };

                                TaskService.changeStatus(changeStatusParams).then(async () => {
                                  toast?.current?.show({
                                    severity: "success",
                                    summary: t("Successful"),
                                    detail: t("Task state changed successfully"),
                                    life: 3000,
                                  });
                                  //setRootCauseLoading(false);
                                  //setShowClassificationEditDia(false);
                                  if (hasCompleteAndCallbackFeature) {
                                    setShowCreateCallDia && setShowCreateCallDia(true);
                                  } else {
                                    handleCloseTaskTab && handleCloseTaskTab();
                                  }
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
                          } else {
                            setSelectedState(params.identifier_target);
                            setShowClassificationEditDia(true);

                            setSelectedWokFlowStateName(realWokFlowStateName.current);
                          }
                        });
                      } else if (err.response.data.errorCode === 9012) {
                        // error code 9011 is for user group not found will be enum later
                        toast?.current?.show({
                          severity: "warn",
                          summary: t("Warning"),
                          detail: err.response ? err.response.data.message.message : err.message,
                          life: 3000,
                        });
                        setSelectedWokFlowStateName(realWokFlowStateName.current);
                      } else {
                        toast?.current?.show({
                          severity: "error",
                          summary: t("Error"),
                          detail: err.response ? err.response.data.message : err.message,
                          life: 3000,
                        });
                      }

                      setLoading(false);
                      setSelectGroupDialogShow(false);
                    });

                  // Handle post-change operations
                  if (sourceModule === SourceModule.HelpDesk) {
                    handleRefreshTaskLists && handleRefreshTaskLists({ id: task?.id }, HelpDeskTabType.MyIssues);
                  } else {
                    handleRefreshTaskLists && handleRefreshTaskLists({ id: task?.id }, TabType.MyWorks);
                  }

                  subSlaRefetch && subSlaRefetch();
                  refetchHandler && refetchHandler();
                  handleCloseTaskTab && handleCloseTaskTab();
                } catch (err1: any) {
                  toast?.current?.show({
                    severity: "error",
                    summary: t("Error"),
                    detail: err1.response ? err1.response.data.message : err1.message,
                    life: 3000,
                  });
                }
              }
            }
          },
        }));

      setNextWorkFlowStates(tempNextStates);
    })();
  }, [selectedStateId, task]);

  const changeStatus = (stateId: string, refetchMyWorks?: () => void, refetchOurWorks?: () => void, time?: string) => {
    let params;
    if (nextStateGroups && nextStateGroups.length > 0 && selectedGroup?.id) {
      params = {
        label: ["Task"],
        identifier: task?.id.toString(),
        identifier_target: stateId,
        identifier_target_target: selectedGroup?.id?.toString(),
      };
    } else {
      params = {
        label: ["Task"],
        identifier: task.id.toString(),
        identifier_target: stateId,
        identifier_other: time,
      };
    }

    //setLoading(true);
    if (currentStateHasAutoNote?.current) {
      noteContentRef.current = "";
      const maxCharacterLimit = 500;
      const hdr: string = "Change State";

      confirmDialog({
        message: (
          <div>
            <div>
              <p style={{ marginBottom: "1rem" }}>
                {t("You must add a note")} <span style={{ color: "red" }}>*</span>
              </p>
              <div className="note-editor">
                <Editor
                  style={{ height: "320px" }}
                  onTextChange={(e: any) => {
                    const content = e?.htmlValue || "";
                    if (content.length <= maxCharacterLimit) {
                      noteContentRef.current = content;
                    } else {
                      noteContentRef.current = content.substring(0, maxCharacterLimit);
                    }
                  }}
                />
                <small style={{ color: "#666", marginTop: "0.5rem", display: "block" }}>
                  {t("Maximum 500 characters")}
                </small>
              </div>
            </div>
          </div>
        ),
        header: t(hdr),
        acceptLabel: t("Confirm"),
        rejectLabel: t("Cancel"),
        accept: async () => {
          const noteValue = currentStateHasAutoNote?.current ? noteContentRef.current : "";

          if (currentStateHasAutoNote?.current && (!noteValue || noteValue.trim().length === 0)) {
            toast?.current?.show({
              severity: "error",
              summary: t("Warning"),
              detail: t("Please add a note before changing the state"),
              life: 3000,
            });
            return;
          }

          setLoading(true);

          try {
            TaskService.changeStatus(params)
              .then(async () => {
                await new Promise<void>(async () => {
                  let noteAdded = false;
                  if (currentStateHasAutoNote?.current && noteValue && noteValue.trim().length > 0) {
                    const noteUpdateNode = {
                      label: ["Task"],
                      identifier: task?.id?.toString(),
                      variableName: "note",
                      value: [noteValue],
                      metadata: {
                        operationType: "stateChange",
                        stateId: currentStateId?.current,
                      },
                    };
                    await TaskService.addNodeToTask([noteUpdateNode]);
                    noteAdded = true;
                    toast?.current?.show({
                      severity: "success",
                      summary: t("Successful"),
                      detail: noteAdded
                        ? t("Task state changed and note added successfully")
                        : t("Task state changed successfully"),
                      life: 3000,
                    });
                  }
                  // Handle post-change operations
                  // if (sourceModule === SourceModule.HelpDesk) {
                  //   handleRefreshTaskLists && handleRefreshTaskLists({ id: task?.id }, HelpDeskTabType.MyIssues);
                  // } else {
                  //   handleRefreshTaskLists && handleRefreshTaskLists({ id: task?.id }, TabType.MyWorks);
                  // }

                  subSlaRefetch && subSlaRefetch();
                  refetchHandler && refetchHandler();
                  handleCloseTaskTab && handleCloseTaskTab();
                  setLoading(false);
                });
              })
              .catch((err) => {
                if (err.response.data.errorCode === 9012 && taskType == TaskType.Issue) {
                  defaultRootCauseRefetch({
                    where: {
                      isCanceled: false,
                      isDeleted: false,
                      id: +stateId,
                    },
                    defaultRootCauseConnectionWhere2: {
                      edge: {
                        isDeleted: false,
                        isCanceled: false,
                      },
                      node: {
                        isDeleted: false,
                        isCanceled: false,
                      },
                    },
                  }).then((res) => {
                    if (res?.data?.workSpaceWorkFlowStates?.[0].defaultRootCauseConnection?.edges[0]?.node?.code) {
                      let rootCauseUpdateNode: any = {};
                      let updatedNodeArray: any = {};

                      rootCauseUpdateNode = {
                        label: ["Task"],
                        identifier: task?.id?.toString(),
                        variableName: "rootCause",
                        value: [
                          res?.data?.workSpaceWorkFlowStates?.[0].defaultRootCauseConnection?.edges[0]?.node?.code,
                        ],
                        updateType: "rootCause",
                      };

                      updatedNodeArray = [rootCauseUpdateNode];
                      //setRootCauseLoading(true);

                      TaskService.updateTask(updatedNodeArray)
                        .then(async () => {
                          toast?.current?.show({
                            severity: "success",
                            summary: t("Successful"),
                            detail: t("Root Cause updated successfully"),
                            life: 3000,
                          });
                          //setRootCauseLoading(false);
                          //handleCloseTaskTab && handleCloseTaskTab();

                          let changeStatusParams = {
                            label: ["Task"],
                            identifier: task.id.toString(),
                            identifier_target: stateId,
                            boolean2: true,
                          };

                          TaskService.changeStatus(changeStatusParams).then(async () => {
                            toast?.current?.show({
                              severity: "success",
                              summary: t("Successful"),
                              detail: t("Task state changed successfully"),
                              life: 3000,
                            });
                            //setRootCauseLoading(false);
                            //setShowClassificationEditDia(false);
                            if (hasCompleteAndCallbackFeature) {
                              setShowCreateCallDia && setShowCreateCallDia(true);
                            } else {
                              handleCloseTaskTab && handleCloseTaskTab();
                            }

                            await new Promise<void>(async () => {
                              let noteAdded = false;
                              if (currentStateHasAutoNote?.current && noteValue && noteValue.trim().length > 0) {
                                const noteUpdateNode = {
                                  label: ["Task"],
                                  identifier: task?.id?.toString(),
                                  variableName: "note",
                                  value: [noteValue],
                                  metadata: {
                                    operationType: "stateChange",
                                    stateId: currentStateId?.current,
                                  },
                                };
                                await TaskService.addNodeToTask([noteUpdateNode]);
                                noteAdded = true;
                                toast?.current?.show({
                                  severity: "success",
                                  summary: t("Successful"),
                                  detail: noteAdded
                                    ? t("Task state changed and note added successfully")
                                    : t("Task state changed successfully"),
                                  life: 3000,
                                });
                              }
                              // Handle post-change operations
                              // if (sourceModule === SourceModule.HelpDesk) {
                              //   handleRefreshTaskLists && handleRefreshTaskLists({ id: task?.id }, HelpDeskTabType.MyIssues);
                              // } else {
                              //   handleRefreshTaskLists && handleRefreshTaskLists({ id: task?.id }, TabType.MyWorks);
                              // }

                              subSlaRefetch && subSlaRefetch();
                              refetchHandler && refetchHandler();
                              handleCloseTaskTab && handleCloseTaskTab();
                              setLoading(false);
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
                    } else {
                      setSelectedState(params.identifier_target);
                      setShowClassificationEditDia(true);

                      setSelectedWokFlowStateName(realWokFlowStateName.current);
                    }
                  });
                } else if (err.response.data.errorCode === 9012) {
                  // error code 9011 is for user group not found will be enum later
                  toast?.current?.show({
                    severity: "warn",
                    summary: t("Warning"),
                    detail: err.response ? err.response.data.message.message : err.message,
                    life: 3000,
                  });
                  setSelectedWokFlowStateName(realWokFlowStateName.current);
                } else {
                  toast?.current?.show({
                    severity: "error",
                    summary: t("Error"),
                    detail: err.response ? err.response.data.message : err.message,
                    life: 3000,
                  });
                }

                let noteAdded = false;
                if (currentStateHasAutoNote?.current && noteValue && noteValue.trim().length > 0) {
                  const noteUpdateNode = {
                    label: ["Task"],
                    identifier: task?.id?.toString(),
                    variableName: "note",
                    value: [noteValue],
                    metadata: {
                      operationType: "stateChange",
                      stateId: currentStateId?.current,
                    },
                  };
                  TaskService.addNodeToTask([noteUpdateNode]);
                  noteAdded = true;
                  toast?.current?.show({
                    severity: "success",
                    summary: t("Successful"),
                    detail: noteAdded
                      ? t("Task state changed and note added successfully")
                      : t("Task state changed successfully"),
                    life: 3000,
                  });
                }
                // Handle post-change operations
                if (sourceModule === SourceModule.HelpDesk) {
                  handleRefreshTaskLists && handleRefreshTaskLists({ id: task?.id }, HelpDeskTabType.MyIssues);
                } else {
                  handleRefreshTaskLists && handleRefreshTaskLists({ id: task?.id }, TabType.MyWorks);
                }

                subSlaRefetch && subSlaRefetch();
                refetchHandler && refetchHandler();
                handleCloseTaskTab && handleCloseTaskTab();
                setLoading(false);
                setSelectGroupDialogShow(false);
              });
          } catch (err: any) {
            toast?.current?.show({
              severity: "error",
              summary: t("Error"),
              detail: err.response ? err.response.data.message : err.message,
              life: 3000,
            });
            setLoading(false);
            setSelectedWokFlowStateName(realWokFlowStateName.current);
          }
        },
        reject: () => {
          // Reset the state name on cancel
          setSelectedWokFlowStateName(realWokFlowStateName.current);
          noteContentRef.current = "";
        },
      });
    } else {
      setLoading(true);
      TaskService.changeStatus(params)
        .then(async (res) => {
          if (sourceModule === SourceModule.HelpDesk) {
            if (res?.data === "my") {
              //auto assign olursa

              let workSpaceId = task?.workspace?.id;
              let taskId = task?.id;

              await TaskService.findTaskCurrentState(workSpaceId, taskId)
                .then((res) => {
                  setSelectedStateId(res.data?.currentState?.id);
                  realWokFlowStateName.current = res?.data?.currentState?.name;
                })
                .catch((err) => {
                  toast?.current?.show({
                    severity: "error",
                    summary: t("Error"),
                    detail: err.response ? err.response.data.message : err.message,
                    life: 3000,
                  });
                });
              subSlaRefetch && subSlaRefetch();
              refetchHandler && refetchHandler();
              handleRefreshTaskLists && handleRefreshTaskLists({ id: task?.id }, HelpDeskTabType.MyIssues);
            }
            if (res?.data === "our") {
              handleRefreshTaskLists && handleRefreshTaskLists(undefined, HelpDeskTabType.OurIssues);
            }
            if (res?.data === "pending") {
              handleRefreshTaskLists && handleRefreshTaskLists(undefined, HelpDeskTabType.ApproveIssues);
            }
          } else {
            if (res?.data === "my") {
              handleRefreshTaskLists && handleRefreshTaskLists({ id: task?.id }, TabType.MyWorks);
            }
            if (res?.data === "our") {
              handleRefreshTaskLists && handleRefreshTaskLists(undefined, TabType.OurWorks);
            }
            if (res?.data === "pending") {
              handleRefreshTaskLists && handleRefreshTaskLists(undefined, TabType.ApproveWorkOrders);
            }
          }
          setSelectedWokFlowStateName(realWokFlowStateName.current);

          if (selectedUser) {
            let assignUserParams = {
              label: ["Task"],
              identifier: task?.id?.toString(),
              identifier_target: stateId,
              identifier_target_target: selectedUser,
            };
            TaskService.assignToTask(assignUserParams).then(async (res) => {});
          }

          setLoading(false);
          refetchMyWorks && refetchMyWorks();
          refetchOurWorks && refetchOurWorks();

          toast?.current?.show({
            severity: "success",
            summary: t("Successful"),
            detail: t("Task state changed successfully"),
            life: 3000,
          });

          //? reset next state group related states
          setNextStateGroups([]);
          setSelectGroupDialogShow(false);
          setSelectedGroup({});
          handleCloseTaskTab && handleCloseTaskTab();
        })
        .catch((err) => {
          if (err.response.data.errorCode === 9012 && taskType == TaskType.Issue) {
            defaultRootCauseRefetch({
              where: {
                isCanceled: false,
                isDeleted: false,
                id: +stateId,
              },
              defaultRootCauseConnectionWhere2: {
                edge: {
                  isDeleted: false,
                  isCanceled: false,
                },
                node: {
                  isDeleted: false,
                  isCanceled: false,
                },
              },
            }).then((res) => {
              if (res?.data?.workSpaceWorkFlowStates?.[0].defaultRootCauseConnection?.edges[0]?.node?.code) {
                let rootCauseUpdateNode: any = {};
                let updatedNodeArray: any = {};

                rootCauseUpdateNode = {
                  label: ["Task"],
                  identifier: task?.id?.toString(),
                  variableName: "rootCause",
                  value: [res?.data?.workSpaceWorkFlowStates?.[0].defaultRootCauseConnection?.edges[0]?.node?.code],
                  updateType: "rootCause",
                };

                updatedNodeArray = [rootCauseUpdateNode];
                //setRootCauseLoading(true);

                TaskService.updateTask(updatedNodeArray)
                  .then(async () => {
                    toast?.current?.show({
                      severity: "success",
                      summary: t("Successful"),
                      detail: t("Root Cause updated successfully"),
                      life: 3000,
                    });
                    //setRootCauseLoading(false);
                    //handleCloseTaskTab && handleCloseTaskTab();

                    let changeStatusParams = {
                      label: ["Task"],
                      identifier: task.id.toString(),
                      identifier_target: stateId,
                      boolean2: true,
                    };

                    TaskService.changeStatus(changeStatusParams).then(async () => {
                      toast?.current?.show({
                        severity: "success",
                        summary: t("Successful"),
                        detail: t("Task state changed successfully"),
                        life: 3000,
                      });
                      //setRootCauseLoading(false);
                      //setShowClassificationEditDia(false);
                      if (hasCompleteAndCallbackFeature) {
                        setShowCreateCallDia && setShowCreateCallDia(true);
                      } else {
                        handleCloseTaskTab && handleCloseTaskTab();
                      }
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
              } else {
                setSelectedState(params.identifier_target);
                setShowClassificationEditDia(true);

                setSelectedWokFlowStateName(realWokFlowStateName.current);
              }
            });
          } else if (err.response.data.errorCode === 9012) {
            // error code 9011 is for user group not found will be enum later
            toast?.current?.show({
              severity: "warn",
              summary: t("Warning"),
              detail: err.response ? err.response.data.message.message : err.message,
              life: 3000,
            });
            setSelectedWokFlowStateName(realWokFlowStateName.current);
          } else {
            toast?.current?.show({
              severity: "error",
              summary: t("Error"),
              detail: err.response ? err.response.data.message : err.message,
              life: 3000,
            });
          }

          setLoading(false);
          setSelectGroupDialogShow(false);
          //? if errorCOde returns 3007 and it causes a problem handle it
        });

      setNextStateGroups([]);
    }
  };

  const resultProps = {
    loading,
    setLoading,
    setSelectedWokFlowStateName,
    selectedStateId,
    setSelectedStateId,
    setNextWorkFlowStates,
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
  };

  return resultProps;
};
