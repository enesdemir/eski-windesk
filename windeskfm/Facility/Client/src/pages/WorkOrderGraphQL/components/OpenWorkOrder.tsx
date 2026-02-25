import { TabPanel, TabView } from "primereact/tabview";
import React, { useEffect, useMemo, useRef, useState, useCallback } from "react";
import { useTranslation } from "react-i18next";
import { TabType, TaskType } from "@/Enums/Workorder/workorder.enum";
import moment from "moment";
import { ProgressSpinner } from "primereact/progressspinner";
import { useSubSlaInTaskQuery } from "@/graphql/queries/workorder/slaTask.queries.general.hooks";
import { useTaskDetailQuery } from "@/graphql/queries/workorder/workOrderTaskDetail.queries.general.hooks";
import { useWorkSpaceWorkFlowStatesConnectionLazyQuery } from "@/graphql/queries/workorder/workOrderTaskList.queries.general.hooks";
import useToast from "@/hooks/useToast";
import { useSocketListener } from "@/socket/useSocketListener";
import { useSocket } from "@/socket/socket.provider";

import {
  AdditionalServiceDetail,
  AdditionalServiceHistory,
  AdditionalServiceSummary,
} from "../taskTabs/AdditionalServiceTabs";
import { FaultTaskDetail, FaultTaskHistory, FaultTaskSummary } from "../taskTabs/FaultTaskTabs";
import { IssueTaskSummary } from "../taskTabs/IssueTaskTabs";
import { IssueCreatedWorkOrders } from "../taskTabs/IssueTaskTabs/IssueCreatedWorkOrders";
import { IssueTaskDetail } from "../taskTabs/IssueTaskTabs/IssueTaskDetail";
import { IssueTaskHistory } from "../taskTabs/IssueTaskTabs/IssueTaskHistory";
import { MaintenanceTaskDetail } from "../taskTabs/MaintenanceTaskTabs/MaintenanceTaskDetail";
import { MaintenanceTaskHistory } from "../taskTabs/MaintenanceTaskTabs/MaintenanceTaskHistory";
import { MaintenanceTaskScope } from "../taskTabs/MaintenanceTaskTabs/MaintenanceTaskScope";
import { MaintenanceTaskSummary } from "../taskTabs/MaintenanceTaskTabs/MaintenanceTaskSummary";
import {
  MaterialRequestTaskDetail,
  MaterialRequestTaskHistory,
  MaterialRequestTaskSummary,
} from "../taskTabs/MaterialRequestTaskTabs";
import { SupportTaskDetail } from "../taskTabs/SupportTaskTabs/SupportTaskDetail";
import { SupportTaskHistory } from "../taskTabs/SupportTaskTabs/SupportTaskHistory";
import { SupportTaskScope } from "../taskTabs/SupportTaskTabs/SupportTaskScope";
import { SupportTaskSummary } from "../taskTabs/SupportTaskTabs/SupportTaskSummary";
import { ActionsBar } from "./ActionsBar";
import { Countdown } from "./SLA/Countdown";
import { SLALine } from "./SLA/SLALine";
import { convertToLocalDateTimeFromUTC } from "@/utils/timezone.utils";
import Translator from "@/components/Translater/Translater";
import { useGetComponentByIdLazyQuery } from "@/graphql/queries/asset/componentById.queries.general.hooks";
import { HelpDeskTabType } from "@/pages/HelpDesk/hooks/useGetTasks";
import { Customers, SourceModule } from "@/Enums/Common/common.enum";
import env from "@env";
import { SortDirection } from "@/Enums/Common/common.enum";
import { useFeatureFlag } from "@signumtte/feature-flag-react-sdk";
import { Penalty } from "../taskTabs/IssueTaskTabs/Penalty";
import { useAppSelector } from "@/app/hook";
import { IssueTaskRelatedCall } from "../taskTabs/IssueTaskTabs/IssueTaskRelatedCall";
import { ComplaintTaskDetail, ComplaintTaskHistory, ComplaintTaskSummary } from "../taskTabs/ComplaintTaskTabs";
import "../styles/myWorkorder.scss";

interface Params {
  task: any;
  setTabLabelActiveIndex: React.Dispatch<React.SetStateAction<number>>;
  tabLabel?: string;
  setOpenTaskTab?: React.Dispatch<React.SetStateAction<boolean>>;
  isPendingWorks?: boolean; //note will be removed after graphql implementation of the pending works tab
  handleCloseTaskTab: () => void;
  fromHelpDesk?: boolean;
  isClosedTask?: boolean;
  handleRefreshTaskLists?: (createdIssue?: any, tabName?: HelpDeskTabType | TabType) => void;
  helpDeskTabType?: HelpDeskTabType;
  sourceModule?: SourceModule;
}

export enum ComponentType {
  Spare = "Spare",
  Resource = "Resource",
  Component = "Component",
}

export const OpenWorkOrder = ({
  task,
  setTabLabelActiveIndex,
  tabLabel,
  setOpenTaskTab,
  isPendingWorks,
  handleCloseTaskTab,
  fromHelpDesk = false,
  isClosedTask,
  handleRefreshTaskLists,
  helpDeskTabType,
  sourceModule,
}: Params) => {
  const language = localStorage.getItem("i18nextLng")?.toString();
  const { t } = useTranslation(["common"]);
  const { toast } = useToast();
  const auth = useAppSelector((state: any) => state.auth);
  const [activeIndex, setActiveIndex] = useState(0);
  const [shouldRefetch, setShouldRefetch] = useState(false);
  const [shouldRefecthScopesData, setShouldRefecthScopesData] = useState(false);
  const [realComponent, setRealComponent] = useState<any>([]);
  const customerCode = env.VITE_API_CUSTOMER_CODE as string;
  const isShowPenaltyTab = useFeatureFlag("sla_calculation_value");

  const [workSpaceStatesData, setWorkSpaceStatesData] = useState<any>([]);
  const [assignedUsers, setAssignedUsers] = useState<any>([]);
  isPendingWorks ? task?.id : task?.task?.id;

  let showSla = useRef<boolean>(false);
  const callCenterFlag = useFeatureFlag("call_center_enable");

  const [getComponentByID, { data, loading, error }] = useGetComponentByIdLazyQuery({
    variables: {
      where: {
        isActive: true,
        isDeleted: false,
        id: 0,
      },
    },
  });

  const getComponentDetails = async (componentId: any) => {
    let component: any = [];

    let params = {
      where: {
        isDeleted: false,
        isActive: true,
        id: componentId,
      },
    };

    await getComponentByID({ variables: params })
      .then((res) => {
        component = res?.data?.assetServerComponents?.[0];
        setRealComponent(component);
      })
      .catch((err) => {
        toast?.current?.show({
          severity: "error",
          summary: t("Error"),
          detail: err.response ? err.response.data.message : err.message,
          life: 3000,
        });
      });

    return (
      component || {
        name: "",
        id: "",
      }
    );
  };

  const {
    data: taskDetailData,
    loading: taskDetailLoading,
    error: taskDetailError,
    refetch: taskDetailRefetch,
  } = useTaskDetailQuery({
    variables: {
      where: {
        isDeleted: false,
        isCanceled: false,
        id: !isPendingWorks ? task?.id || 0 : task?.task?.id || 0,
      },
      workSpaceCurrrentStateConnectionWhere2: {
        edge: {
          isDeleted: false,
          isCanceled: false,
          //  OR: [
          //   {hasDone:false},
          //   {hasApproved:false}
          //  ]
        },
        node: {
          // id_IN: taskIDsAndStateIDs?.stateIds,
          isDeleted: false,
          isCanceled: false,
        },
      },
      createdByConnectionWhere2: {
        edge: {
          isDeleted: false,
          isCanceled: false,
        },
        node: {
          isDeleted: false,
          isCanceled: false,
        },
      },
      priorityConnectionWhere2: {
        edge: {
          isDeleted: false,
          isCanceled: false,
        },
        node: {
          isDeleted: false,
          isCanceled: false,
          language: language,
        },
      },
      rootCauseConnectionWhere2: {
        edge: {
          isDeleted: false,
          isCanceled: false,
        },
        node: {
          isDeleted: false,
          isCanceled: false,
          language: language,
        },
      },
      requestTypeConnectionWhere2: {
        edge: {
          isDeleted: false,
          isCanceled: false,
        },
        node: {
          isDeleted: false,
          isCanceled: false,
          language: language,
        },
      },
      issueRequestTypeConnectionWhere2: {
        edge: {
          isDeleted: false,
          isCanceled: false,
        },
        node: {
          isDeleted: false,
          isCanceled: false,
          language: language,
        },
      },
      issueRequestTypeProposalNameConnectionWhere: {
        edge: {
          isDeleted: false,
          isCanceled: false,
        },
        node: {
          isDeleted: false,
          isCanceled: false,
          language: language,
        },
      },

      workSpaceWorkFlowStateAssignedUserConnectionWhere: {
        edge: {
          isDeleted: false,
          isCanceled: false,
          hasDone: false,
          taskId: !isPendingWorks ? task?.id || 0 : task?.task?.id || 0,
        },
        node: {
          isDeleted: false,
          isCanceled: false,
          //referenceId: auth?.auth?.id.toString()
        },
      },

      requestedByConnectionWhere2: {
        edge: {
          isDeleted: false,
          isCanceled: false,
        },
        node: {
          isDeleted: false,
          isCanceled: false,
        },
      },
      requestedComponentsConnectionWhere2: {
        edge: {
          isDeleted: false,
          isCanceled: false,
        },
        node: {
          isDeleted: false,
          isCanceled: false,
        },
      },
      requestedSpacesConnectionWhere2: {
        edge: {
          isDeleted: false,
          isCanceled: false,
        },
        node: {
          isDeleted: false,
          isCanceled: false,
        },
      },
      woCategoryConnectionWhere2: {
        edge: {
          isDeleted: false,
          isCanceled: false,
        },
        node: {
          isDeleted: false,
          isCanceled: false,
          language: language,
        },
      },
      workSpaceDependedOnConnectionWhere2: {
        edge: {
          isDeleted: false,
          isCanceled: false,
        },
        node: {
          isDeleted: false,
          isCanceled: false,
        },
      },
      taskTypeWhere2: {
        isDeleted: false,
        isCanceled: false,
      },

      notesConnectionWhere2: {
        edge: {
          isDeleted: false,
          isCanceled: false,
        },
      },
      requestedMaterialsConnectionWhere2: {
        edge: {
          isDeleted: false,
          isCanceled: false,
        },
        node: {
          isDeleted: false,
          isCanceled: false,
        },
      },
      spareAdderUsersForRequestWhere2: {
        isCanceled: false,
        isDeleted: false,
      },
      // spareAdderUsersForDeliverWhere2: {
      //   isCanceled: false,
      //   isDeleted: false,
      // },
      spareAdderUsersForRequestWhere3: {
        isDeleted: false,
        isCanceled: false,
      },
      spareAdderUsersForDeliverWhere3: {
        isCanceled: false,
        isDeleted: false,
      },
      deliveredSparesConnectionWhere2: {
        edge: {
          isDeleted: false,
          isCanceled: false,
        },
        node: {
          isDeleted: false,
          isCanceled: false,
        },
      },
      documentsConnectionWhere2: {
        edge: {
          isCanceled: false,
          isDeleted: false,
        },
        node: {
          isCanceled: false,
          isDeleted: false,
        },
      },
      originatedByWhere2: {
        isDeleted: false,
        isCanceled: false,
      },
      originatedByCheckListWhere2: {
        isCanceled: false,
        isDeleted: false,
        CheckList_SOME: {
          isCanceled: false,
          isDeleted: false,
        },
      },
      supportTaskWhere2: {
        isCanceled: false,
        isDeleted: false,
      },
      maintenanceTaskWhere2: {
        isCanceled: false,
        isDeleted: false,
      },
      requestedspareofSparesConnectionWhere3: {
        edge: {
          isCanceled: false,
          isDeleted: false,
        },
        node: {
          isDeleted: false,
          isCanceled: false,
        },
      },
      deliveredspareofSparesConnectionWhere2: {
        edge: {
          isCanceled: false,
          isDeleted: false,
        },
        node: {
          isCanceled: false,
          isDeleted: false,
        },
      },
      parentWorkSpaceWhere2: {
        isCanceled: false,
        isDeleted: false,
      },
      requestedMaterialsConnectionWhere3: {
        //note new added
        edge: {
          isCanceled: false,
          isDeleted: false,
        },
        node: {
          isCanceled: false,
          isDeleted: false,
        },
      },
      requestedspareofSparesConnectionWhere2: {
        //note new added
        edge: {
          isCanceled: false,
          isDeleted: false,
        },
        node: {
          isDeleted: false,
          isCanceled: false,
        },
      },
      deliveredSparesConnectionWhere3: {
        //note new added
        edge: {
          isCanceled: false,
          isDeleted: false,
        },
        node: {
          isCanceled: false,
          isDeleted: false,
        },
      },
      effortConnectionWhere2: {
        edge: {
          isDeleted: false,
          isCanceled: false,
        },
      },
      requestedResourcesOfConnectionWhere2: {
        edge: {
          isDeleted: false,
        },
        node: {
          isDeleted: false,
          isCanceled: false,
        },
      },
      resourcesAdderUsersForRequestWhere2: {
        isDeleted: false,
        isCanceled: false,
      },
      deliveredResourcesOfConnectionWhere2: {
        edge: {
          isDeleted: false,
          isCanceled: false,
        },
        node: {
          isDeleted: false,
          isCanceled: false,
        },
      },
      resourcesAdderUsersForDeliverWhere2: {
        isCanceled: false,
        isDeleted: false,
      },
      requestedResourcesOfConnectionWhere3: {
        edge: {
          isCanceled: false,
          isDeleted: false,
        },
        node: {
          isDeleted: false,
          isCanceled: false,
        },
      },
      resourcesAdderUsersForRequestWhere3: {
        isCanceled: false,
        isDeleted: false,
      },
      requestedByConnectionWhere3: {
        edge: {
          isCanceled: false,
          isDeleted: false,
        },
        node: {
          isDeleted: false,
          isCanceled: false,
        },
      },
      spareAdderUsersForDeliverConnectionWhere2: {
        edge: {
          isDeleted: false,
          isCanceled: false,
        },
        node: {
          isDeleted: false,
          isCanceled: false,
        },
      },
      spareAdderUsersForDeliverConnectionWhere3: {
        edge: {
          isCanceled: false,
          isDeleted: false,
        },
        node: {
          isCanceled: false,
          isDeleted: false,
        },
      },
      resourcesAdderUsersForDeliverConnectionWhere2: {
        edge: {
          isDeleted: false,
          isCanceled: false,
        },
        node: {
          isDeleted: false,
          isCanceled: false,
        },
      },
      subSlaWhere2: {
        isDeleted: false,
        isCanceled: false,
      },
      workSpaceCurrrentStateConnectionWhere3: {
        node: {
          isDeleted: false,
          isCanceled: false,
        },
      },
      subSlaConnectionWhere2: {
        node: {
          isDeleted: false,
          isCanceled: false,
        },
        edge: {
          isDeleted: false,
          isContinue: true,
        },
      },
      imagesConnectionWhere2: {
        edge: {
          isDeleted: false,
          isCanceled: false,
        },
        node: {
          isDeleted: false,
          isCanceled: false,
        },
      },
      areaClassConnectionWhere2: {
        edge: {
          isDeleted: false,
          isCanceled: false,
        },
        node: {
          isDeleted: false,
          isCanceled: false,
          language: language,
        },
      },
      hdsClassConnectionWhere2: {
        edge: {
          isDeleted: false,
          isCanceled: false,
        },
        node: {
          isDeleted: false,
          isCanceled: false,
          language: language,
        },
      },
      heClassConnectionWhere2: {
        edge: {
          isDeleted: false,
          isCanceled: false,
        },
        node: {
          isDeleted: false,
          isCanceled: false,
          language: language,
        },
      },
      hysClassConnectionWhere2: {
        edge: {
          isDeleted: false,
          isCanceled: false,
        },
        node: {
          isDeleted: false,
          isCanceled: false,
          language: language,
        },
      },
      importanceLevelConnectionWhere2: {
        edge: {
          isDeleted: false,
          isCanceled: false,
        },
        node: {
          isDeleted: false,
          isCanceled: false,
          language: language,
        },
      },
      kdsClassConnectionWhere2: {
        edge: {
          isDeleted: false,
          isCanceled: false,
        },
        node: {
          isDeleted: false,
          isCanceled: false,
          language: language,
        },
      },
      keClassConnectionWhere2: {
        edge: {
          isDeleted: false,
          isCanceled: false,
        },
        node: {
          isDeleted: false,
          isCanceled: false,
          language: language,
        },
      },
      kysClassConnectionWhere2: {
        edge: {
          isDeleted: false,
          isCanceled: false,
        },
        node: {
          isDeleted: false,
          isCanceled: false,
          language: language,
        },
      },
      serviceConnectionWhere2: {
        edge: {
          isDeleted: false,
          isCanceled: false,
        },
        node: {
          isDeleted: false,
          isCanceled: false,
          language: language,
        },
      },
      slaTypeConnectionWhere2: {
        edge: {
          isDeleted: false,
          isCanceled: false,
        },
        node: {
          isDeleted: false,
          isCanceled: false,
          language: language,
        },
      },
      nextStateStatesConnectionWhere2: {
        edge: {
          isDeleted: false,
          isCanceled: false,
        },
        node: {
          isDeleted: false,
          isCanceled: false,
        },
      },
      taskGeneralsConnectionWhere2: {
        edge: {
          isDeleted: false,
          isCanceled: false,
        },
        node: {
          isDeleted: false,
          isCanceled: false,
          id: task?.id,
        },
      },
      additionalSupportRequestTypeConnectionWhere2: {
        edge: {
          isDeleted: false,
          isCanceled: false,
        },
        node: {
          isDeleted: false,
          isCanceled: false,
          language: language,
        },
      },
      defaultRootCauseConnectionWhere2: {
        edge: {
          isDeleted: false,
          isCanceled: false,
        },
        node: {
          isDeleted: false,
          isCanceled: false,
          language: language,
        },
      },
      sort: [
        {
          edge: {
            startDate: SortDirection.Desc,
          },
        },
      ],
    },
  });
  // Lazy query for workspace states to get assigned users
  const [
    getWorkSpaceStates,
    { data: _workSpaceStatesData, loading: workSpaceStatesLoading, error: workSpaceStatesError },
  ] = useWorkSpaceWorkFlowStatesConnectionLazyQuery();

  // Call the lazy query when task detail data changes
  useEffect(() => {
    const taskId = !isPendingWorks ? task?.id : task?.task?.id;
    if (taskDetailData?.taskGenerals?.[0] && taskId && !workSpaceStatesLoading) {
      const taskDetail = taskDetailData.taskGenerals[0];

      // Extract state IDs from the task data
      const stateIds = taskDetail?.workSpaceCurrrentStateConnection?.edges
        ?.map((edge: any) => edge?.node?.id)
        .filter(Boolean);

      if (stateIds.length > 0) {
        getWorkSpaceStates({
          variables: {
            where: {
              id_IN: stateIds,
              isDeleted: false,
            },
            assignedUserConnectionWhere2: {
              edge: {
                taskId_IN: [taskId],
                hasDone: false,
                isDeleted: false,
              },
              node: {
                isDeleted: false,
              },
            },
          },
        })
          .then((res: any) => {
            setWorkSpaceStatesData(res.data);
          })
          .catch((err: any) => {
            console.log("error", err);
          });
      }
    }
  }, [taskDetailData, task?.id, task?.task?.id, isPendingWorks]);

  // Helper function to get assigned users for a task
  const getAssignedUsersForTask = (taskId: string) => {
    if (!workSpaceStatesData?.workSpaceWorkFlowStatesConnection?.edges) {
      return [];
    }
    const returnValue = workSpaceStatesData.workSpaceWorkFlowStatesConnection.edges.flatMap(
      (edge: any) =>
        edge.node.assignedUserConnection?.edges
          ?.filter((userEdge: any) => userEdge?.taskId == taskId && !userEdge?.hasDone)
          ?.map((userEdge: any) => userEdge.node) || [],
    );

    return returnValue;
  };

  // Handle refetching the task detail data
  const refetchHandler = async () => {
    try {
      const result = await taskDetailRefetch();
      // Trigger lazy query refetch if we have the necessary data
      const taskId = !isPendingWorks ? task?.id : task?.task?.id;
      if (result.data?.taskGenerals?.[0] && taskId) {
        const taskDetail = result.data.taskGenerals[0];
        const stateIds = taskDetail?.workSpaceCurrrentStateConnection?.edges
          ?.map((edge: any) => edge?.node?.id)
          .filter(Boolean);

        if (stateIds.length > 0) {
          getWorkSpaceStates({
            variables: {
              where: {
                id_IN: stateIds,
                isDeleted: false,
              },
              assignedUserConnectionWhere2: {
                edge: {
                  taskId_IN: [taskId],
                  hasDone: false,
                  isDeleted: false,
                },
                node: {
                  isDeleted: false,
                },
              },
            },
          });
        }
      }
      if (result) {
      }
    } catch (error) {
      console.error("error", error);
    }
  };

  // Socket functionality for real-time task detail updates
  const { socketController } = useSocket();
  const debounceTimerRef = useRef<NodeJS.Timeout | null>(null);
  const DEBOUNCE_DELAY = 1000; // 1 second debounce

  // Debounced refetch function
  const debouncedRefetch = useCallback(() => {
    if (debounceTimerRef.current) {
      clearTimeout(debounceTimerRef.current);
    }

    debounceTimerRef.current = setTimeout(() => {
      console.log("Socket triggered task detail refetch");
      refetchHandler();
      handleCloseTaskTab();
    }, DEBOUNCE_DELAY);
  }, [refetchHandler]);

  // Listen for task-updated events and refetch only for this specific task
  useSocketListener("task-updated", (data: any) => {
    const currentTaskId = !isPendingWorks ? task?.id : task?.task?.id;
    const updatedTaskId = data?.payload?.task?.id;

    console.log("Task updated event received:", data, "Current task ID:", currentTaskId);

    // Only refetch if the updated task matches the current task being viewed
    if (!!currentTaskId && !!updatedTaskId && currentTaskId == updatedTaskId) {
      console.log("Task IDs match - triggering refetch for task:", currentTaskId);
      debouncedRefetch();
    }
  });

  // Cleanup debounce timer on unmount
  useEffect(() => {
    return () => {
      if (debounceTimerRef.current) {
        clearTimeout(debounceTimerRef.current);
      }
    };
  }, []);
  const mappedTaskDetailData = (taskData: any) => {
    let mappedTaskData = taskData?.taskGenerals?.map((task: any) => {
      // let usedSpareParts = [{}]
      // task?.usedSparePartsConnection?.edges?.map((sparePart: any) => {
      //      sparePart?.node?.spareAdderUsersForUseConnection?.edges?.map((user: any) => {
      //         user?.node?.usedMaterialsConnection?.edges?.map((detail: any) => {

      //           usedSpareParts.push(
      //             {
      //               amount: detail?.node?.amount,
      //               usedDate: detail?.node?.usedDate,
      //               username: user?.node?.name, //note +
      //               userReferenceId: user?.node?.referenceId, //note +
      //               name:  sparePart?.node?.name,
      //               referenceId: sparePart?.node?.referenceId
      //              }
      //           )
      //        })
      //       })
      //   });
      //   usedSpareParts?.shift();

      if (!workSpaceStatesData?.workSpaceWorkFlowStatesConnection?.edges) {
        return [];
      }

      const workSpaceStatesDataRealValue = workSpaceStatesData?.workSpaceWorkFlowStatesConnection?.edges?.flatMap(
        (edge: any) =>
          edge?.node?.assignedUserConnection?.edges
            ?.filter((userEdge: any) => {
              return userEdge?.taskId == task?.id && !userEdge?.hasDone;
            })
            ?.map((userEdge: any) => userEdge?.node) || [],
      );

      return {
        id: task.id,
        name: task.name,
        key: task.key,
        description: task.description,
        rootCauseDescription: task.rootCauseDescription,
        timeZone: task.timeZone,
        createdAt: task?.createdAt,
        appointmentDate: task.appointmentDate,
        requestedDate: task.createdAt,
        taskFinished: task.finished,
        createdBy: task?.createdByConnection?.edges?.[0]?.node,
        isIdentityCardTask: task.isIdentityCardTask,
        documents: task?.documentsConnection?.edges?.map((doc: any) => {
          return {
            ...doc?.node,
            labels: "Document",
            variableName: "attachedDocuments",
          };
        }),
        images: task?.imagesConnection?.edges?.map((image: any) => {
          return {
            ...image?.node,
            labels: "Image",
            variableName: "attachedImages",
          };
        }),
        priority: task.priorityConnection?.edges[0]?.node,
        rootCause: task.rootCauseConnection?.edges?.map((rootCause: any) => {
          return {
            ...rootCause?.node,
          };
        }),
        requestType:
          task.taskType?.[0]?.code === TaskType.AdditionalSupport
            ? { name: task?.name }
            : task.requestTypeConnection?.edges?.[0]?.node,
        issueRequestType: task.issueRequestTypeConnection?.edges?.[0]?.node,
        requestedBy: task.requestedByConnection?.edges[0]?.node,
        requestedComponents: realComponent,
        requestedSpaces: task.requestedSpacesConnection?.edges[0]?.node,
        woCategory: task.woCategoryConnection?.edges[0]?.node,
        currentState: {
          ...task.workSpaceCurrrentStateConnection?.edges[0]?.node,
          selectedUserGroupId: task.workSpaceCurrrentStateConnection.edges[0]?.selectedUserGroupId,
        },
        workflow: task.workSpaceDependedOnConnection?.edges[0]?.node,
        taskType: task.taskType?.[0].code,
        workOrderType: task?.workSpaceDependedOnConnection?.edges?.[0]?.node,
        workspace: task?.parentWorkSpace?.[0],
        taskCode: task.taskCode,
        originatedBy:
          task.taskType?.[0].code === TaskType.MaterialRequest
            ? {
                id: task.originatedBy?.[0]?.id,
                name: task.originatedBy?.[0]?.name,
                taskCode:task?.originatedBy?.[0]?.taskCode
              }
            : null,
        requestedSparesForMaterialRequest:
          task.taskType?.[0].code === TaskType.MaterialRequest
            ? task?.requestedspareofSparesConnection?.edges?.map((item: any) => {
                return {
                  amount: item?.amount,
                  requestDate: convertToLocalDateTimeFromUTC(task?.createdAt, "Turkey"),
                  referenceId: item?.node?.referenceId,
                  name: item?.node?.name,
                  referenceLabel: item?.node?.referenceLabel,
                  username: task.requestedByConnection?.edges?.[0]?.node?.name,
                  userReferenceId: task.requestedByConnection?.edges?.[0]?.node?.referenceId,
                  componentType: ComponentType.Spare,
                };
              })
            : null,
        requestedResourcesForMaterialRequest:
          task.taskType?.[0].code === TaskType.MaterialRequest
            ? task?.requestedResourcesOfConnection?.edges?.map((item: any) => {
                return {
                  amount: item?.amount,
                  requestDate: convertToLocalDateTimeFromUTC(task?.createdAt, "Turkey"),
                  referenceId: item?.node?.referenceId,
                  name: item?.node?.name,
                  referenceLabel: item?.node?.referenceLabel,
                  username: task.requestedByConnection?.edges?.[0]?.node?.name,
                  userReferenceId: task.requestedByConnection?.edges?.[0]?.node?.referenceId,
                  componentType: ComponentType.Resource,
                };
              })
            : null,
        deliveredSparesForMaterialRequest:
          task.taskType?.[0].code === TaskType.MaterialRequest
            ? task?.deliveredspareofSparesConnection?.edges?.map((item: any) => {
                let filteredDeliveryUser = item?.node?.spareAdderUsersForDeliverConnection?.edges?.filter(
                  (user: any) => {
                    return user?.taskId == task?.id;
                  },
                )?.[0]?.node;
                return {
                  amount: item?.amount,
                  deliveryDate: moment(new Date()).toISOString(true), //todo add the real delivery date
                  referenceId: item?.node?.referenceId,
                  name: item?.node?.name,
                  referenceLabel: item?.node?.referenceLabel,
                  username: filteredDeliveryUser?.name,
                  userReferenceId: filteredDeliveryUser?.referenceId,
                  requestingUserName: task.requestedByConnection?.edges?.[0]?.node?.name,
                  requestingUserReferenceId: task.requestedByConnection?.edges?.[0]?.node?.referenceId,
                  componentType: ComponentType.Spare,
                  hasApproved: item?.hasApproved,
                  hasRejected: item?.hasRejected,
                };
              })
            : null,
        deliveredResourcesForMaterialRequest:
          task.taskType?.[0].code === TaskType.MaterialRequest
            ? task?.deliveredResourcesOfConnection?.edges?.map((item: any) => {
                let filteredDeliveryUser = item?.node?.resourcesAdderUsersForDeliverConnection?.edges?.filter(
                  (user: any) => {
                    //note MERVE BURASI CONNECTION OLACAK
                    return user?.taskId == task?.id;
                  },
                )?.[0]?.node;
                return {
                  amount: item?.amount,
                  deliveryDate: moment(new Date()).toISOString(true), //todo add the real delivery date
                  referenceId: item?.node?.referenceId,
                  name: item?.node?.name,
                  referenceLabel: item?.node?.referenceLabel,
                  username: filteredDeliveryUser?.name, //note merve check this
                  userReferenceId: filteredDeliveryUser?.referenceId, //note merve check this
                  requestingUserName: task.requestedByConnection?.edges?.[0]?.node?.name, //note merve check this
                  requestingUserReferenceId: task.requestedByConnection?.edges?.[0]?.node?.referenceId, //note merve check this
                  componentType: ComponentType.Resource,
                  hasApproved: item?.hasApproved,
                  hasRejected: item?.hasRejected,
                };
              })
            : null,
        originatedByCheckList:
          task.taskType?.[0].code === TaskType.MaterialRequest
            ? {
                checkList: task?.originatedByCheckList?.[0]?.CheckList?.[0],
                task: task?.originatedByCheckList?.[0]?.SupportTask?.length
                  ? task?.originatedByCheckList?.[0]?.SupportTask?.[0]
                  : task?.originatedByCheckList?.[0]?.MaintenanceTask?.length
                    ? task?.originatedByCheckList?.[0]?.MaintenanceTask?.[0]
                    : null,
              }
            : null,
        hasAssignedToUser: task?.workSpaceCurrrentStateConnection?.edges?.[0]?.hasAssignedToUser,
        assignedUser: workSpaceStatesDataRealValue?.[0] || null,
        efforts: task?.effortConnection?.edges?.map((effort: any) => {
          return {
            ...effort?.node,
            username: effort?.node?.effortOfUsers?.[0]?.name,
            userReferenceId: effort?.node?.effortOfUsers?.[0]?.referenceId,
          };
        }),

        // usedSpareParts: usedSpareParts,

        // usedResources: task?.usedResourcesPartsConnection?.edges?.map((resource: any) => {
        //   return {
        //     amount: resource?.amount,
        //     name: resource?.node?.name,
        //     referenceId: resource?.node?.referenceId,
        //     username: resource?.node?.resourcesAdderUsersForUse?.[0]?.name, //note +
        //     userReferenceId: resource?.node?.resourcesAdderUsersForUse?.[0]?.referenceId, //note +
        //   };
        // }),
        notes: task?.notesConnection?.edges?.map((note: any) => {
          return {
            id: note?.node?.id,
            createdAt: note?.node?.createdAt,
            note: note?.node?.note,
            isDeleted: note?.node?.isDeleted,
            noteDate: note?.node?.noteDate,
            username: note?.node?.owner?.[0]?.name,
            userReferenceId: note?.node?.owner?.[0]?.referenceId,
            hasStateChangeConnection: note?.node?.hasStateChangeConnection,
          };
        }),
        requestedMaterials: task?.requestedMaterialsConnection?.edges
          ?.map((material: any) => {
            return material?.node?.requestedspareofSparesConnection?.edges?.map((item: any) => {
              return {
                taskCode: material?.node?.taskCode,
                amount: item?.amount,
                requestDate: convertToLocalDateTimeFromUTC(material?.node?.createdAt, "Turkey"), // Task timezone dinamik olacak
                referenceId: item?.node?.referenceId,
                name: item?.node?.name,
                referenceLabel: item?.node?.referenceLabel,
                username: material?.node?.requestedByConnection?.edges?.[0]?.node?.name, //note + updated with real requested user
                userReferenceId: material?.node?.requestedByConnection?.edges?.[0]?.node?.referenceId, //note + updated with real requested user
                componentType: ComponentType.Spare,
                materialTaskState: material?.node?.workSpaceCurrrentStateConnection?.edges?.[0]?.node?.name,
              };
            });
          })
          .reduce((acc: any, val: any) => acc.concat(val), []), //note I use the reduce function to accumulate the array of arrays to single array for requested materials
        deliveredMaterials: task?.requestedMaterialsConnection?.edges
          ?.map((material: any) => {
            let requestedUser = material?.node?.requestedByConnection?.edges?.[0]?.node;
            return material?.node?.deliveredSparesConnection?.edges?.map((item: any) => {
              let filteredDeliveryUser = item?.node?.spareAdderUsersForDeliverConnection?.edges?.filter((user: any) => {
                return user?.taskId == material?.node?.id;
              });

              return {
                amount: item?.amount,
                deliveryDate: material?.node?.createdAt,
                referenceId: item?.node?.referenceId,
                name: item?.node?.name,
                referenceLabel: item?.node?.referenceLabel,
                username: filteredDeliveryUser?.[0]?.node?.name,
                userReferenceId: filteredDeliveryUser?.[0]?.node?.referenceId,
                requestingUserName: requestedUser?.name,
                requestingUserReferenceId: requestedUser?.referenceId,
                componentType: ComponentType.Spare,
                hasApproved: item?.hasApproved,
                hasRejected: item?.hasRejected,
              };
            });
          })
          .reduce((acc: any, val: any) => acc.concat(val), []), //note I use the reduce function to accumulate the array of arrays to single array for delivered materials
        requestedResources: task?.requestedMaterialsConnection?.edges
          ?.map((material: any) => {
            return material?.node?.requestedResourcesOfConnection?.edges?.map((item: any) => {
              return {
                taskCode: material?.node?.taskCode,
                amount: item?.amount,
                requestDate: convertToLocalDateTimeFromUTC(material?.node?.createdAt, "Turkey"), // Task timezone dinamik olacak
                referenceId: item?.node?.referenceId,
                name: item?.node?.name,
                referenceLabel: item?.node?.referenceLabel,
                username: material?.node?.requestedByConnection?.edges?.[0]?.node?.name, //note + updated with real requested user
                userReferenceId: material?.node?.requestedByConnection?.edges?.[0]?.node?.referenceId, //note + updated with real requested user
                componentType: ComponentType.Resource,
                materialTaskState: material?.node?.workSpaceCurrrentStateConnection?.edges?.[0]?.node?.name,
              };
            });
          })
          .reduce((acc: any, val: any) => acc.concat(val), []), //note I use the reduce function to accumulate the array of arrays to single array for requested materials
        deliveredResources: task?.requestedMaterialsConnection?.edges
          ?.map((material: any) => {
            let requestedUser =
              material?.node?.requestedResourcesOfConnection?.edges[0]?.node?.resourcesAdderUsersForRequest?.[0];
            return material?.node?.deliveredResourcesOfConnection?.edges?.map((item: any) => {
              return {
                amount: item?.amount,
                deliveryDate: material?.node?.createdAt,
                referenceId: item?.node?.referenceId,
                name: item?.node?.name,
                referenceLabel: item?.node?.referenceLabel,
                username: item?.node?.resourcesAdderUsersForDeliver?.[0]?.name, //note +
                userReferenceId: item?.node?.resourcesAdderUsersForDeliver?.[0]?.referenceId, //note +
                requestingUserName: requestedUser?.name,
                requestingUserReferenceId: requestedUser?.referenceId,
                componentType: ComponentType.Resource,
                hasApproved: item?.hasApproved,
                hasRejected: item?.hasRejected,
              };
            });
          })
          .reduce((acc: any, val: any) => acc.concat(val), []), //note I use the reduce function to accumulate the array of arrays to single array for delivered materials
        originatedByIn: task?.originatedByIn,
        subSla: task?.subSla,
        slaExtendedTime: task?.workSpaceCurrrentStateConnection?.edges?.[0]?.time,
        slaDeliveredTime: task?.workSpaceCurrrentStateConnection?.edges?.[0]?.deliveredTime,
        currentSubSla: task?.subSlaConnection?.edges?.[0]?.node,
        sla: {
          ...task?.slaConnection?.edges?.[0]?.node,
          slaCalculationPenaltyRate: task?.slaConnection?.edges?.[0]?.slaCalculationPenaltyRate,
          slaCalculationErrorScore: task?.slaConnection?.edges?.[0]?.slaCalculationErrorScore,
        },
        additionalSupportRequestType: task?.additionalSupportRequestTypeConnection?.edges?.[0]?.node,
      };
    });

    return mappedTaskData?.[0];
  };

  const memoizedTaskDetailData = useMemo(
    () => mappedTaskDetailData(taskDetailData),
    [taskDetailData, realComponent, workSpaceStatesData],
  );

  const {
    data: subSlaData,
    loading: subSlaLoading,
    refetch: subSlaRefetch,
  } = useSubSlaInTaskQuery({
    fetchPolicy: "no-cache",
    notifyOnNetworkStatusChange: true,
    skip: !task?.id,
    variables: {
      where: {
        edge: {
          taskId: +task?.id,
          isDeleted: false,
          isCanceled: false,
          OR: [{ hasDone: false }, { hasDone: true, hasApproved: false }],
        },
      },
      startStateConnectionWhere2: {
        edge: {
          isDeleted: false,
          isCanceled: false,
        },
      },
      endStateConnectionWhere2: {
        edge: {
          isDeleted: false,
          isCanceled: false,
        },
      },
      taskGeneralsWhere2: {
        id: +task?.id,
        isDeleted: false,
        isCanceled: false,
      },
      currentStateConnectionWhere2: {
        edge: {
          taskId: +task?.id,
          isDeleted: false,
          isCanceled: false,
        },
      },
      calendarOfSubSlaConnectionWhere2: {
        edge: {
          isDeleted: false,
          isCanceled: false,
        },
      },
      parentOfDayConnectionWhere2: {
        edge: {
          isDeleted: false,
          isCanceled: false,
        },
      },
      parentOfWorkingHourConnectionWhere2: {
        edge: {
          isDeleted: false,
          isCanceled: false,
        },
      },
      blockStatesConnectionWhere2: {
        edge: {
          isDeleted: false,
          isCanceled: false,
        },
        node: {
          isDeleted: false,
          isCanceled: false,
        },
      },
      subSlaExtendedTimeConnectionWhere2: {
        node: {
          taskConnection: {
            node: {
              id: +task?.id,
              isDeleted: false,
              isCanceled: false,
            },
          },
        },
      },
      slaConnectionWhere2: {
        edge: {
          isDeleted: false,
          isCanceled: false,
        },
        node: {
          isDeleted: false,
          isCanceled: false,
        },
      },
      subSlaConnectionWhere2: {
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
  });

  const newSubSlaData = (data: any) => {
    if (data?.taskGenerals?.[0]?.subSlaConnection?.edges?.length ?? 0 > 0) {
      let subSlaInfo = data?.taskGenerals?.[0]?.subSlaConnection?.edges.map((item: any) => {
        return {
          startState: {
            id: item?.node?.startStateConnection?.edges?.[0]?.node?.id,
            name: item?.node?.startStateConnection?.edges?.[0]?.node?.name,
            startDate: item?.subSlaStartDate,
            time: item?.node?.time,
          },
          endState: {
            id: item?.node?.endStateConnection?.edges?.[0]?.node?.id,
            name: item?.node?.endStateConnection?.edges?.[0]?.node?.name,
            endDate: item?.subSlaEndDate,
          },
          blockStatesTime: item?.blockStatesTime,
          blockState: data?.taskGenerals?.[0]?.slaConnection?.edges?.[0]?.node?.blockStatesConnection?.edges.map(
            (item: any) => {
              return {
                id: item?.node?.id,
                name: item?.node?.name,
              };
            },
          ),
          currentState: {
            id: data?.taskGenerals?.[0]?.workSpaceCurrrentStateConnection?.edges?.[0]?.node?.id,
            name: data?.taskGenerals?.[0]?.workSpaceCurrrentStateConnection?.edges?.[0]?.node?.name,
            startDate: data?.taskGenerals?.[0]?.workSpaceCurrrentStateConnection?.edges?.[0]?.startDate,
          },
          workingDays:
            data?.taskGenerals?.[0]?.subSlaConnection?.edges?.[0]?.node?.calendarOfSubSlaConnection?.edges?.[0]?.node?.parentOfDayConnection?.edges.map(
              (item: any) => {
                return {
                  code: item.node.code,
                  workingHours: item?.node?.parentOfWorkingHourConnection?.edges.map((item: any) => {
                    return {
                      startTime: new Date(item.node.startTime).toLocaleTimeString([], { hour12: false }),
                      endTime: new Date(item.node.endTime).toLocaleTimeString([], { hour12: false }),
                    };
                  }),
                };
              },
            ),
          isDone: item?.isDone,
          isSucces: item?.isSucces,
          realTime: item?.realTime,
          subSlaName: item?.node?.name,
          expectedEndTime: item?.expectedEndTime,
          calendarName: item?.node?.calendarOfSubSlaConnection?.edges?.[0]?.node?.name,
          requestedExtensionTime: sumSubSlaExtensionTimes(item, "time"),
          approvedExtensionTime: sumSubSlaExtensionTimes(item, "deliveredTime"),
          delayPeriod: item?.delayPeriod,
          subSlaType: item?.node?.subSlaType,
          canceledByRequester: data?.taskGenerals?.[0]?.canceledByRequester,
          finished: data?.taskGenerals?.[0]?.finished,
        };
      });

      subSlaInfo.forEach((info: any) => {
        info?.workingDays?.sort((a: any, b: any) => {
          const days = ["sunday", "monday", "tuesday", "wednesday", "thursday", "friday", "saturday"];
          return days.indexOf(a.code) - days.indexOf(b.code);
        });
        info.timeZone = data?.taskGenerals?.[0]?.timeZone; // 18-agu-2024 sla refactor çalışması
        info.slaName = data?.taskGenerals?.[0]?.slaConnection?.edges?.[0]?.node?.name;
      });

      subSlaInfo.forEach((info: any) => {
        info.workingDays?.forEach((day: any) => {
          day?.workingHours?.sort((a: any, b: any) => {
            const timeA: any = new Date(`2000-01-01T${a.startTime}`);
            const timeB: any = new Date(`2000-01-01T${b.startTime}`);
            return timeA - timeB;
          });
        });
      });

      for (let i = 0; i < subSlaInfo.length; i++) {
        if (subSlaInfo[i].startState.startDate === null) {
          subSlaInfo[i].finishDate = null;
        } else {
          const startDate = parseDateTime(subSlaInfo[i].startState.startDate);
          const time = parseTimeSpan(subSlaInfo[i].startState.time);
          const finishDate = addTimeToDate(startDate, time);
          subSlaInfo[i].finishDate = finishDate;
        }
      }

      subSlaInfo.forEach((item: any) => {
        if (item.startState.startDate !== null) {
          item.activeIndex = subSlaInfo.filter((item: any) => item.startState.startDate !== null).length;
        } else if (subSlaInfo.every((item: any) => item.startState.startDate === null)) {
          item.activeIndex = undefined;
        }

        if (subSlaInfo.every((item: any) => item.endState.endDate !== null)) {
          item.activeIndex = undefined;
        }
      });

      const indexToMove = subSlaInfo.findIndex(
        (item: any) => item?.startState?.startDate !== null && item?.endState?.endDate === null,
      );
      if (indexToMove !== -1 && indexToMove !== 0) {
        const elementToMove = subSlaInfo.splice(indexToMove, 1)[0];
        subSlaInfo.unshift(elementToMove);
      }

      showSla.current = subSlaInfo.some((item: any) => item.startState.startDate !== null);

      return subSlaInfo;
    }
  };

  const memorizedSubSlaData = useMemo(() => newSubSlaData(subSlaData), [subSlaData]);

  function parseDateTime(dateTimeString: string) {
    return new Date(dateTimeString);
  }

  function parseTimeSpan(timeSpanString: string) {
    const [days, hours, minutes] = timeSpanString.split(":");
    return {
      days: parseInt(days),
      hours: parseInt(hours),
      minutes: parseInt(minutes),
    };
  }

  function addTimeToDate(startDate: Date, time: { days: number; hours: number; minutes: number }) {
    const newDate = new Date(startDate);

    newDate.setDate(newDate.getDate() + time.days);
    newDate.setHours(newDate.getHours() + time.hours);
    newDate.setMinutes(newDate.getMinutes() + time.minutes);

    return newDate;
  }

  function sumSubSlaExtensionTimes(item: any, fieldName: "time" | "deliveredTime"): string {
    if (!item.node?.subSlaExtendedTimeConnection?.edges?.length) {
      return "000:00:00";
    }

    let totalMinutes = 0;

    item.node.subSlaExtendedTimeConnection.edges.forEach((edge: any) => {
      const timeStr = edge?.node?.[fieldName];
      if (!timeStr) return;

      const [daysStr, hoursStr, minutesStr] = timeStr.split(":");
      const days = parseInt(daysStr, 10);
      const hours = parseInt(hoursStr, 10);
      const minutes = parseInt(minutesStr, 10);

      totalMinutes += days * 24 * 60 + hours * 60 + minutes;
    });

    const totalDays = Math.floor(totalMinutes / (24 * 60));
    const totalHours = Math.floor((totalMinutes % (24 * 60)) / 60);
    const totalMinutesLeft = totalMinutes % 60;

    const padded = (num: number) => String(num).padStart(2, "0");
    const paddedDays = String(totalDays).padStart(3, "0");

    return `${paddedDays}:${padded(totalHours)}:${padded(totalMinutesLeft)}`;
  }

  useEffect(() => {
    if (shouldRefetch) {
      taskDetailRefetch();
      setShouldRefetch(false);
    }
  }, [activeIndex, shouldRefetch]);

  const taskHeaderTemplate = (options: any, header: string) => {
    return (
      <div
        className={options.className}
        onClick={options.onClick}
        style={{
          cursor: "pointer",
          fontWeight: options?.selected === true ? "800" : "500",
        }}
      >
        <p className="text-base">{header} </p>
      </div>
    );
  };

  const [taskName, setTaskName] = useState<string>("");

  useEffect(() => {
    if (memoizedTaskDetailData) {
      setTaskName(memoizedTaskDetailData?.name);
    }
    let componentRefId = taskDetailData?.taskGenerals?.[0]?.requestedComponentsConnection.edges?.[0]?.node?.referenceId;
    if (componentRefId) {
      getComponentDetails(+componentRefId);
    }
  }, [taskDetailData]);

  return taskDetailLoading ? (
    <div className="flex align-items-center justify-content-center w-full h-full">
      <ProgressSpinner strokeWidth="1" style={{ width: "40%", height: "40%" }} />
    </div>
  ) : (
    <div className=" open-work-order-panel">
      <div className="grid">
        <div
          className={
            !isClosedTask
              ? memoizedTaskDetailData?.taskType === TaskType.Fault ||
                memoizedTaskDetailData?.taskType === TaskType.MaterialRequest ||
                memoizedTaskDetailData?.taskType === TaskType.Maintenance ||
                memoizedTaskDetailData?.taskType === TaskType.Issue ||
                memoizedTaskDetailData?.taskType === TaskType.Support ||
                memoizedTaskDetailData?.taskType === TaskType.AdditionalSupport ||
                memoizedTaskDetailData?.taskType === TaskType.Complaint
                ? "col-8 task-card"
                : "col-12"
              : "col-12"
          }
        >
          {memoizedTaskDetailData?.taskType === TaskType.Fault && (
            <>
              <div className="tab-title-container grid">
                {showSla.current && !subSlaLoading ? (
                  <div className="col-12 mt-4">
                    <div className="h-2rem mt-4">
                      <SLALine memorizedSubSlaData={memorizedSubSlaData} />
                    </div>
                  </div>
                ) : showSla.current && subSlaLoading ? (
                  <div className="col-12 flex h-7rem text-lg font-semibold ml-4">Loading...</div>
                ) : null}

                <div className="col-12 h-1rem ml-3 -mt-4">
                  <div className="flex align-items-center gap-2">
                    <span className="tab-title">{memoizedTaskDetailData?.taskCode} </span>
                    {/* <span className="tab-title-text">{memoizedTaskDetailData?.name}</span> */}
                    <span className="tab-title-text">{taskName}</span>
                    {customerCode === Customers.AlHakeem && <Translator text={taskName} setText={setTaskName} />}
                  </div>
                </div>
              </div>
              <TabView activeIndex={activeIndex} onTabChange={(e) => setActiveIndex(e.index)}>
                <TabPanel
                  headerTemplate={(options) => {
                    return taskHeaderTemplate(options, t("Summary"));
                  }}
                  className="workorder-tab-title"
                >
                  <FaultTaskSummary
                    taskData={memoizedTaskDetailData}
                    isClosedTask={isClosedTask}
                    handleCloseTaskTab={handleCloseTaskTab}
                  />
                </TabPanel>

                <TabPanel
                  headerTemplate={(options) => {
                    return taskHeaderTemplate(options, t("Detail"));
                  }}
                >
                  <FaultTaskDetail
                    taskData={memoizedTaskDetailData}
                    loading={taskDetailLoading}
                    shouldRefetch={shouldRefetch} //todo merve
                    setShouldRefetch={setShouldRefetch} //todo merve
                    refetchHandler={refetchHandler}
                  />
                </TabPanel>

                <TabPanel
                  headerTemplate={(options) => {
                    return taskHeaderTemplate(options, t("History"));
                  }}
                >
                  <FaultTaskHistory taskData={memoizedTaskDetailData} />
                </TabPanel>
              </TabView>
            </>
          )}

          {memoizedTaskDetailData?.taskType === TaskType.MaterialRequest && (
            <>
              <div className="tab-title-container grid">
                {showSla.current && !subSlaLoading ? (
                  <div className="col-12 mt-4">
                    <div className="h-2rem mt-4">
                      <SLALine memorizedSubSlaData={memorizedSubSlaData} />
                    </div>
                  </div>
                ) : showSla.current && subSlaLoading ? (
                  <div className="col-12 flex h-7rem text-lg font-semibold ml-4">Loading...</div>
                ) : null}

                <div className="col-12 h-1rem ml-3 -mt-4">
                  <div className="flex align-items-center gap-2">
                    <span className="tab-title">{memoizedTaskDetailData?.taskCode} </span>
                    {/* <span className="tab-title-text">{memoizedTaskDetailData?.name}</span> */}
                    <span className="tab-title-text">{taskName}</span>
                    {customerCode === Customers.AlHakeem && <Translator text={taskName} setText={setTaskName} />}
                  </div>
                </div>
              </div>
              <TabView activeIndex={activeIndex} onTabChange={(e) => setActiveIndex(e.index)}>
                <TabPanel
                  headerTemplate={(options) => {
                    return taskHeaderTemplate(options, t("Summary"));
                  }}
                >
                  <MaterialRequestTaskSummary taskData={memoizedTaskDetailData} />
                </TabPanel>

                <TabPanel
                  headerTemplate={(options) => {
                    return taskHeaderTemplate(options, t("Detail"));
                  }}
                >
                  <MaterialRequestTaskDetail
                    taskData={memoizedTaskDetailData}
                    loading={taskDetailLoading}
                    setShouldRefetch={setShouldRefetch}
                    refetchHandler={refetchHandler}
                  />
                </TabPanel>

                <TabPanel
                  headerTemplate={(options) => {
                    return taskHeaderTemplate(options, t("History"));
                  }}
                >
                  <MaterialRequestTaskHistory taskData={memoizedTaskDetailData} />
                </TabPanel>
              </TabView>
            </>
          )}

          {memoizedTaskDetailData?.taskType === TaskType.Maintenance && (
            <>
              <div className="tab-title-container grid">
                {showSla.current && !subSlaLoading ? (
                  <div className="col-12 mt-4">
                    <div className="h-2rem mt-4">
                      <SLALine memorizedSubSlaData={memorizedSubSlaData} />
                    </div>
                  </div>
                ) : showSla.current && subSlaLoading ? (
                  <div className="col-12 flex h-7rem text-lg font-semibold ml-4">Loading...</div>
                ) : null}

                <div className="col-12 h-1rem ml-3 -mt-4">
                  <div className="flex align-items-center gap-2">
                    <span className="tab-title">{memoizedTaskDetailData?.taskCode} </span>
                    {/* <span className="tab-title-text">{memoizedTaskDetailData?.name}</span> */}
                    <span className="tab-title-text">{taskName}</span>
                    {customerCode === Customers.AlHakeem && <Translator text={taskName} setText={setTaskName} />}
                  </div>
                </div>
              </div>
              <TabView activeIndex={activeIndex} onTabChange={(e) => setActiveIndex(e.index)}>
                <TabPanel
                  headerTemplate={(options) => {
                    return taskHeaderTemplate(options, t("Summary"));
                  }}
                >
                  <MaintenanceTaskSummary taskData={memoizedTaskDetailData} />
                </TabPanel>

                <TabPanel
                  headerTemplate={(options) => {
                    return taskHeaderTemplate(options, t("Detail"));
                  }}
                >
                  <MaintenanceTaskDetail
                    taskData={memoizedTaskDetailData}
                    loading={taskDetailLoading}
                    setShouldRefetch={setShouldRefetch}
                    refetchHandler={refetchHandler}
                  />
                </TabPanel>

                <TabPanel
                  headerTemplate={(options) => {
                    return taskHeaderTemplate(options, t("History"));
                  }}
                >
                  <MaintenanceTaskHistory taskData={memoizedTaskDetailData} />
                </TabPanel>
                <TabPanel
                  headerTemplate={(options) => {
                    return taskHeaderTemplate(options, t("Scope"));
                  }}
                >
                  <MaintenanceTaskScope
                    shouldRefecthScopesData={shouldRefecthScopesData}
                    setShouldRefecthScopesData={setShouldRefecthScopesData}
                    taskData={memoizedTaskDetailData}
                  />
                </TabPanel>
              </TabView>
            </>
          )}

          {memoizedTaskDetailData?.taskType === TaskType.Support && (
            <>
              <div className="tab-title-container grid">
                {showSla.current && !subSlaLoading ? (
                  <div className="col-12 mt-4">
                    <div className="h-2rem mt-4">
                      <SLALine memorizedSubSlaData={memorizedSubSlaData} />
                    </div>
                  </div>
                ) : showSla.current && subSlaLoading ? (
                  <div className="col-12 flex h-7rem text-lg font-semibold ml-4">Loading...</div>
                ) : null}

                <div className="col-12 h-1rem ml-3 -mt-4">
                  <div className="flex align-items-center gap-2">
                    <span className="tab-title">{memoizedTaskDetailData?.taskCode} </span>
                    {/* <span className="tab-title-text">{memoizedTaskDetailData?.name}</span> */}
                    <span className="tab-title-text">{taskName}</span>
                    {customerCode === Customers.AlHakeem && <Translator text={taskName} setText={setTaskName} />}
                  </div>
                </div>
              </div>
              <TabView activeIndex={activeIndex} onTabChange={(e) => setActiveIndex(e.index)}>
                <TabPanel
                  headerTemplate={(options) => {
                    return taskHeaderTemplate(options, t("Summary"));
                  }}
                >
                  <SupportTaskSummary taskData={memoizedTaskDetailData} />
                </TabPanel>

                <TabPanel
                  headerTemplate={(options) => {
                    return taskHeaderTemplate(options, t("Detail"));
                  }}
                >
                  <SupportTaskDetail
                    taskData={memoizedTaskDetailData}
                    loading={taskDetailLoading}
                    shouldRefetch={shouldRefetch}
                    setShouldRefetch={setShouldRefetch}
                    refetchHandler={refetchHandler}
                  />
                </TabPanel>

                <TabPanel
                  headerTemplate={(options) => {
                    return taskHeaderTemplate(options, t("History"));
                  }}
                >
                  <SupportTaskHistory taskData={memoizedTaskDetailData} />
                </TabPanel>
                <TabPanel
                  headerTemplate={(options) => {
                    return taskHeaderTemplate(options, t("Scope"));
                  }}
                >
                  <SupportTaskScope
                    shouldRefecthScopesData={shouldRefecthScopesData}
                    setShouldRefecthScopesData={setShouldRefecthScopesData}
                    taskData={memoizedTaskDetailData}
                  />
                </TabPanel>
              </TabView>
            </>
          )}
          {/* YYS entegrasyon test için konuldu */}
          {memoizedTaskDetailData?.taskType === TaskType.Issue && (
            <>
              {/* <div className="text-xl font-bold surface-300">YYS Entegrasyon test ekranıdır</div> */}
              <div className="tab-title-container grid">
                {showSla.current && !subSlaLoading ? (
                  <div className="col-12 mt-4">
                    <div className="h-2rem mt-4">
                      <SLALine memorizedSubSlaData={memorizedSubSlaData} />
                    </div>
                  </div>
                ) : showSla.current && subSlaLoading ? (
                  <div className="col-12 flex h-7rem text-lg font-semibold ml-4">Loading...</div>
                ) : null}

                <div className="col-12 h-1rem ml-3 -mt-4">
                  <div className="flex align-items-center gap-2">
                    <span className="tab-title">{memoizedTaskDetailData?.taskCode} </span>
                    {/* <span className="tab-title-text">{memoizedTaskDetailData?.name}</span> */}
                    <span className="tab-title-text">{taskName}</span>
                    {customerCode === Customers.AlHakeem && <Translator text={taskName} setText={setTaskName} />}
                  </div>
                </div>
              </div>
              {/* //todo merve */}
              {memoizedTaskDetailData?.integrationSource && (
                <div className="tab-title-container">
                  <div>
                    <>
                      <span className="text-lg font-bold">Request Source: </span>
                      <span className="font-bold">
                        {memoizedTaskDetailData?.integrationSource ? memoizedTaskDetailData?.integrationSource : "-"}
                      </span>
                    </>
                  </div>
                  <div>
                    <>
                      <span className="text-lg font-bold">Request No: </span>
                      <span className="font-bold">
                        {memoizedTaskDetailData?.integrationCode ? memoizedTaskDetailData?.integrationCode : "-"}
                      </span>
                    </>
                  </div>
                </div>
              )}
              <TabView activeIndex={activeIndex} onTabChange={(e) => setActiveIndex(e.index)}>
                <TabPanel
                  headerTemplate={(options) => {
                    return taskHeaderTemplate(options, t("Summary"));
                  }}
                  className="workorder-tab-title"
                >
                  <IssueTaskSummary
                    taskData={memoizedTaskDetailData}
                    isClosedTask={isClosedTask}
                    handleCloseTaskTab={handleCloseTaskTab}
                  />
                </TabPanel>

                <TabPanel
                  headerTemplate={(options) => {
                    return taskHeaderTemplate(options, t("Detail"));
                  }}
                >
                  <IssueTaskDetail
                    taskData={memoizedTaskDetailData}
                    loading={taskDetailLoading}
                    shouldRefetch={shouldRefetch}
                    setShouldRefetch={setShouldRefetch}
                    refetchHandler={refetchHandler}
                  />
                </TabPanel>

                <TabPanel
                  headerTemplate={(options) => {
                    return taskHeaderTemplate(options, t("History"));
                  }}
                >
                  <IssueTaskHistory taskData={memoizedTaskDetailData} />
                </TabPanel>

                <TabPanel
                  headerTemplate={(options) => {
                    return taskHeaderTemplate(options, t("Related Works"));
                  }}
                >
                  <IssueCreatedWorkOrders issueId={memoizedTaskDetailData?.id} />
                </TabPanel>

                {isShowPenaltyTab && (
                  <TabPanel
                    headerTemplate={(options) => {
                      return taskHeaderTemplate(options, t("SLA Info"));
                    }}
                  >
                    <Penalty taskData={memoizedTaskDetailData} memorizedSubSlaData={memorizedSubSlaData} />
                  </TabPanel>
                )}

                {callCenterFlag && (
                  <TabPanel
                    headerTemplate={(options) => {
                      return taskHeaderTemplate(options, t("Related Calls"));
                    }}
                  >
                    <IssueTaskRelatedCall taskData={memoizedTaskDetailData} />
                  </TabPanel>
                )}
              </TabView>
            </>
          )}
          {memoizedTaskDetailData?.taskType === TaskType.AdditionalSupport && (
            <>
              <div className="tab-title-container grid">
                {showSla?.current && !subSlaLoading ? (
                  <div className="col-12 mt-4">
                    <div className="h-2rem mt-4">
                      <SLALine memorizedSubSlaData={memorizedSubSlaData} />
                    </div>
                  </div>
                ) : showSla?.current && subSlaLoading ? (
                  <div className="col-12 flex h-7rem text-lg font-semibold ml-4">Loading...</div>
                ) : null}

                <div className="col-12 h-1rem ml-3 -mt-4">
                  <div className="flex align-items-center gap-2">
                    <span className="tab-title">{memoizedTaskDetailData?.taskCode} </span>
                    {/* <span className="tab-title-text">{memoizedTaskDetailData?.name}</span> */}
                    <span className="tab-title-text">{taskName}</span>
                    {customerCode === Customers.AlHakeem && <Translator text={taskName} setText={setTaskName} />}
                  </div>
                </div>
              </div>
              <TabView activeIndex={activeIndex} onTabChange={(e) => setActiveIndex(e.index)}>
                <TabPanel
                  headerTemplate={(options) => {
                    return taskHeaderTemplate(options, t("Summary"));
                  }}
                  className="workorder-tab-title"
                >
                  <AdditionalServiceSummary taskData={memoizedTaskDetailData} isClosedTask={isClosedTask} />
                </TabPanel>

                <TabPanel
                  headerTemplate={(options) => {
                    return taskHeaderTemplate(options, t("Detail"));
                  }}
                >
                  <AdditionalServiceDetail
                    taskData={memoizedTaskDetailData}
                    loading={taskDetailLoading}
                    shouldRefetch={shouldRefetch}
                    setShouldRefetch={setShouldRefetch}
                    refetchHandler={refetchHandler}
                  />
                </TabPanel>

                <TabPanel
                  headerTemplate={(options) => {
                    return taskHeaderTemplate(options, t("History"));
                  }}
                >
                  <AdditionalServiceHistory taskData={memoizedTaskDetailData} />
                </TabPanel>
              </TabView>
            </>
          )}
          {memoizedTaskDetailData?.taskType === TaskType.Complaint && (
            <>
              <div className="tab-title-container grid">
                {showSla?.current && !subSlaLoading ? (
                  <div className="col-12 mt-4">
                    <div className="h-2rem mt-4">
                      <SLALine memorizedSubSlaData={memorizedSubSlaData} />
                    </div>
                  </div>
                ) : showSla?.current && subSlaLoading ? (
                  <div className="col-12 flex h-7rem text-lg font-semibold ml-4">Loading...</div>
                ) : null}

                <div className="col-12 h-1rem ml-3 -mt-4">
                  <div className="flex align-items-center gap-2">
                    <span className="tab-title">{memoizedTaskDetailData?.taskCode} </span>
                  </div>
                </div>
              </div>
              <TabView activeIndex={activeIndex} onTabChange={(e) => setActiveIndex(e.index)}>
                <TabPanel
                  headerTemplate={(options) => {
                    return taskHeaderTemplate(options, t("Summary"));
                  }}
                  className="workorder-tab-title"
                >
                  <ComplaintTaskSummary taskData={memoizedTaskDetailData} isClosedTask={isClosedTask} />
                </TabPanel>

                <TabPanel
                  headerTemplate={(options) => {
                    return taskHeaderTemplate(options, t("Detail"));
                  }}
                >
                  <ComplaintTaskDetail
                    taskData={memoizedTaskDetailData}
                    loading={taskDetailLoading}
                    shouldRefetch={shouldRefetch}
                    setShouldRefetch={setShouldRefetch}
                    refetchHandler={refetchHandler}
                  />
                </TabPanel>

                <TabPanel
                  headerTemplate={(options) => {
                    return taskHeaderTemplate(options, t("History"));
                  }}
                >
                  <ComplaintTaskHistory taskData={memoizedTaskDetailData} />
                </TabPanel>
              </TabView>
            </>
          )}
        </div>
        {!isClosedTask ? (
          memoizedTaskDetailData?.taskType === TaskType.Fault ||
          memoizedTaskDetailData?.taskType === TaskType.MaterialRequest ||
          memoizedTaskDetailData?.taskType === TaskType.Maintenance ||
          memoizedTaskDetailData?.taskType === TaskType.Support ||
          memoizedTaskDetailData?.taskType === TaskType.Issue ||
          memoizedTaskDetailData?.taskType === TaskType.AdditionalSupport ||
          memoizedTaskDetailData?.taskType === TaskType.Complaint ? (
            <div className="col-3 action-bar">
              <ActionsBar
                taskData={memoizedTaskDetailData}
                setTabLabelActiveIndex={setTabLabelActiveIndex}
                tabLabel={tabLabel}
                setOpenTaskTab={setOpenTaskTab}
                loading={taskDetailLoading}
                setShouldRefetch={setShouldRefetch}
                handleCloseTaskTab={handleCloseTaskTab}
                fromHelpDesk={fromHelpDesk}
                handleRefreshTaskLists={handleRefreshTaskLists}
                helpDeskTabType={helpDeskTabType}
                sourceModule={sourceModule}
                subSlaRefetch={subSlaRefetch}
                refetchHandler={refetchHandler}
              />
            </div>
          ) : null
        ) : null}
      </div>
    </div>
  );
};
