import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";

import useToast from "../../../hooks/useToast";
import TaskService, { TaskAssignInterface } from "../../../services/tasks";
import { useWorkSpaceWorkFlowStatesQuery } from "@/graphql/queries/workorder/workSpaces.classification.queries.general.hooks";
import { confirmDialog } from "primereact/confirmdialog";
import { Editor } from "primereact/editor";
import { TaskType } from "@/Enums/Workorder/workorder.enum";

interface Params {
  task: any;
  setOpenTaskTab?: React.Dispatch<React.SetStateAction<boolean>>;
  setLoadingReject: React.Dispatch<React.SetStateAction<boolean>>;
  setSelectedRejectState: React.Dispatch<React.SetStateAction<any>>;
  loadingApprove: boolean;
  setLoadingApprove: React.Dispatch<React.SetStateAction<boolean>>;
  nextStateGroup: any;
  setNextStateGroup: React.Dispatch<React.SetStateAction<any>>;
  handleCloseTaskTab: () => void;
  handleRefreshTaskLists: any;
  setTabLabelActiveIndex: React.Dispatch<React.SetStateAction<number>>;
}
export const useChangeTaskStatusApprove = ({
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
}: Params) => {
  const [currentState, setCurrentState] = useState<any>(null);
  const [selectedNextState, setSelectedNextState] = useState<any>(null);
  const [rejectStates, setRejectStates] = useState<any[]>([]);
  const [approveButtonDisabled, setApproveButtonDisabled] = useState(false);

  const currentStateHasAutoNote = useRef<boolean>(false);
  const currentStateId = useRef<string>("");

  const { t } = useTranslation(["common"]);
  const { toast } = useToast();

  const descriptionRef = useRef("");
  const noteContentRef = useRef<string>("");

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
        id: +selectedNextState,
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

  useEffect(() => {
    let workSpaceId = task?.workspace?.id;
    let taskId = task?.id;

    //setApproveButtonDisabled(true);
    TaskService.findTaskCurrentState(workSpaceId, taskId)
      .then((res) => {
        setCurrentState(res.data?.currentState);
        if (res.data?.currentState?.nextStates?.length > 0) {
          setSelectedNextState(res.data?.currentState?.nextStates?.[0]);

          //currentStateHasAutoNote.current =res?.data?.currentState?.hasAutoNote;                       //CURRENT STATE IPTAL
          currentStateHasAutoNote.current = res?.data?.currentState?.nextStates?.[0]?.hasAutoNote; // TARGET STATE EKLENDİ

          //currentStateId.current = res?.data?.currentState?.id;                                 //CURRENT STATE IPTAL
          currentStateId.current = res?.data?.currentState?.nextStates?.[0]?.id; // TARGET STATE EKLENDİ
        } else {
          setSelectedNextState({ name: res.data?.currentState?.name, id: "" });
          setApproveButtonDisabled(false);
        }
        setRejectStates(res.data?.currentState?.rejectStates);
      })
      .catch((err) => {
        toast?.current?.show({
          severity: "error",
          summary: t("Error"),
          detail: err.response ? err.response.data.message : err.message,
          life: 3000,
        });
      });
  }, []);

  const changeStatus = (stateId: string, description: string) => {
    noteContentRef.current = "";
    const maxCharacterLimit = 500;

    if (currentStateHasAutoNote?.current) {
      confirmDialog({
        message: (
          <div>
            <p style={{ marginBottom: "1rem" }}>{t("Add Note")}</p>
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
        ),
        header: t("Approve"),
        acceptLabel: t("Confirm"),
        rejectLabel: t("Cancel"),
        accept: async () => {
          const noteValue = currentStateHasAutoNote?.current ? noteContentRef.current : "";

          let params: TaskAssignInterface;
          if (nextStateGroup && nextStateGroup?.id) {
            params = {
              label: ["Task"],
              identifier: task?.id.toString(),
              identifier_target: stateId.toString(),
              identifier_target_target: nextStateGroup?.id?.toString(),
              //description: description
            };
          } else {
            params = {
              label: ["Task"],
              identifier: task?.id?.toString(),
              identifier_target: stateId?.toString(),
              //description: description
            };
          }
          setLoadingApprove(true);
          setLoadingReject(true);
          TaskService.changeStatus(params)
            .then(async (res) => {
              handleRefreshTaskLists && handleRefreshTaskLists();

              toast?.current?.show({
                severity: "success",
                summary: t("Successful"),
                detail: t("Task State Changed"),
                life: 3000,
              });

              let noteAdded = false;
              if (currentStateHasAutoNote?.current && noteValue && noteValue.trim().length > 0) {
                const noteUpdateNode = {
                  label: ["Task"],
                  identifier: task?.id?.toString(),
                  variableName: "note",
                  value: [noteValue],
                  metadata: {
                    operationType: "stateChange",
                    stateId: stateId,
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

              setTabLabelActiveIndex(2);
              setNextStateGroup({});
              setSelectedRejectState(null);

              setOpenTaskTab && setOpenTaskTab(false);

              handleCloseTaskTab();

              setLoadingApprove(false);
              setLoadingReject(false);
            })
            .catch((err) => {
              try {
                if (err.response.data.errorCode === 9012 && task?.taskType === TaskType.Issue) {
                  defaultRootCauseRefetch({
                    where: {
                      isCanceled: false,
                      isDeleted: false,
                      id: +params?.identifier_target,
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
                      handleCloseTaskTab && handleCloseTaskTab();
                      setTabLabelActiveIndex(6);
                      TaskService.updateTask(updatedNodeArray)
                        .then(async () => {
                          toast?.current?.show({
                            severity: "success",
                            summary: t("Successful"),
                            detail: t("Root Cause updated successfully"),
                            life: 3000,
                          });

                          let changeStatusParams = {
                            label: ["Task"],
                            identifier: task.id.toString(),
                            identifier_target: params?.identifier_target,
                            boolean2: true,
                          };

                          TaskService.changeStatus(changeStatusParams).then(async () => {
                            let noteAdded = false;
                            if (currentStateHasAutoNote?.current && noteValue && noteValue.trim().length > 0) {
                              const noteUpdateNode = {
                                label: ["Task"],
                                identifier: task?.id?.toString(),
                                variableName: "note",
                                value: [noteValue],
                                metadata: {
                                  operationType: "stateChange",
                                  stateId: stateId,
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
                              setLoadingApprove(false);
                              setLoadingReject(false);
                            }

                            toast?.current?.show({
                              severity: "success",
                              summary: t("Successful"),
                              detail: t("Task state changed successfully"),
                              life: 3000,
                            });

                            setTabLabelActiveIndex(2);
                            setNextStateGroup({});
                            setSelectedRejectState(null);

                            setOpenTaskTab && setOpenTaskTab(false);

                            handleCloseTaskTab();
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
                      handleCloseTaskTab();
                      setTabLabelActiveIndex(6);
                      let changeStatusParams = {
                        label: ["Task"],
                        identifier: task.id.toString(),
                        identifier_target: params?.identifier_target,
                        boolean2: true,
                        isApproveReject: true,
                      };

                      TaskService.changeStatus(changeStatusParams).then(async () => {
                        toast?.current?.show({
                          severity: "success",
                          summary: t("Successful"),
                          detail: t("Task state changed successfully"),
                          life: 3000,
                        });
                      });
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
                } else {
                  toast?.current?.show({
                    severity: "error",
                    summary: t("Error"),
                    detail: err.response ? err.response.data.message : err.message,
                    life: 3000,
                  });
                }

                setLoadingApprove(false);
                setLoadingReject(false);
              } catch (err: any) {
                toast?.current?.show({
                  severity: "error",
                  summary: t("Error"),
                  detail: err.response ? err.response.data.message : err.message,
                  life: 3000,
                });
                setLoadingApprove(false);
                setLoadingReject(false);
              }

              setLoadingApprove(false);
              setLoadingReject(false);
            });
        },
      });
    } else {
      let params: TaskAssignInterface;
      if (nextStateGroup && nextStateGroup?.id) {
        params = {
          label: ["Task"],
          identifier: task?.id.toString(),
          identifier_target: stateId.toString(),
          identifier_target_target: nextStateGroup?.id?.toString(),
          description: description,
        };
      } else {
        params = {
          label: ["Task"],
          identifier: task?.id?.toString(),
          identifier_target: stateId?.toString(),
          description: description,
        };
      }
      setLoadingApprove(true);
      setLoadingReject(true);
      TaskService.changeStatus(params)
        .then(async (res) => {
          handleCloseTaskTab();
          handleRefreshTaskLists && handleRefreshTaskLists();

          toast?.current?.show({
            severity: "success",
            summary: t("Successful"),
            detail: t("Task State Changed"),
            life: 3000,
          });
          setLoadingApprove(false);
          setLoadingReject(false);
        })
        .catch((err) => {
          if (err.response.data.errorCode === 9012 && task?.taskType === TaskType.Issue) {
            defaultRootCauseRefetch({
              where: {
                isCanceled: false,
                isDeleted: false,
                id: +params?.identifier_target,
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
                handleCloseTaskTab && handleCloseTaskTab();
                setTabLabelActiveIndex(6);
                TaskService.updateTask(updatedNodeArray)
                  .then(async () => {
                    toast?.current?.show({
                      severity: "success",
                      summary: t("Successful"),
                      detail: t("Root Cause updated successfully"),
                      life: 3000,
                    });

                    let changeStatusParams = {
                      label: ["Task"],
                      identifier: task.id.toString(),
                      identifier_target: params?.identifier_target,
                      boolean2: true,
                    };

                    TaskService.changeStatus(changeStatusParams).then(() => {
                      toast?.current?.show({
                        severity: "success",
                        summary: t("Successful"),
                        detail: t("Task state changed successfully"),
                        life: 3000,
                      });

                      setTabLabelActiveIndex(2);
                      setNextStateGroup({});
                      setSelectedRejectState(null);
                      setOpenTaskTab && setOpenTaskTab(false);
                      handleCloseTaskTab();

                      setLoadingApprove(false);
                      setLoadingReject(false);
                    });
                  })
                  .catch((err) => {
                    toast?.current?.show({
                      severity: "error",
                      summary: t("Error"),
                      detail: err.response ? err.response.data.message : err.message,
                      life: 3000,
                    });
                    setLoadingApprove(false);
                    setLoadingReject(false);
                  });
              } else {
                handleCloseTaskTab();
                setTabLabelActiveIndex(6);
                let changeStatusParams = {
                  label: ["Task"],
                  identifier: task.id.toString(),
                  identifier_target: params?.identifier_target,
                  boolean2: true,
                  isApproveReject: true,
                };

                TaskService.changeStatus(changeStatusParams).then(async () => {
                  toast?.current?.show({
                    severity: "success",
                    summary: t("Successful"),
                    detail: t("Task state changed successfully"),
                    life: 3000,
                  });
                });
                setLoadingApprove(false);
                setLoadingReject(false);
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
            setLoadingApprove(false);
            setLoadingReject(false);
          } else {
            toast?.current?.show({
              severity: "error",
              summary: t("Error"),
              detail: err.response ? err.response.data.message : err.message,
              life: 3000,
            });
            setLoadingApprove(false);
            setLoadingReject(false);
          }
        });
    }
  };

  const resultProps = {
    currentState,
    selectedNextState,
    rejectStates,
    loadingApprove,
    approveButtonDisabled,
    changeStatus,
  };

  return resultProps;
};
