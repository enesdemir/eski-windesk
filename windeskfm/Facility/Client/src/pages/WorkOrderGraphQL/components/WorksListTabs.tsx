import { useEffect, useMemo, useState } from "react";
import { TabPanel, TabView } from "primereact/tabview";
import { useTranslation } from "react-i18next";
import { SignumToolbar } from "@/components/SignumComponents";
import {
  useOurTasksListQuery,
  useWorkSpaceWorkFlowStatesConnectionLazyQuery,
} from "@/graphql/queries/workorder/workOrderTaskList.queries.general.hooks";
import {
  useGetUserAssigneeTaskStatesQuery,
  useGetUserGroupTaskStatesQuery,
} from "@/graphql/queries/workorder/workOrderTaskList.queries.hooks";
import useToast from "@/hooks/useToast";
import addAttributeToRelatedText from "@/utils/addAttributeToComponent";
import { TasksTable } from "./TasksTable";
import { IFilter } from "../interfaces";
import { TabLabel, TabType } from "@/Enums/Workorder/workorder.enum";
import { SortDirection } from "@/Enums/Common/common.enum";
import { TaskType } from "@/Enums/Workorder/workorder.enum";
import { useParams } from "react-router-dom";
import { useAppSelector } from "@/app/hook";
import CreateFaultTaskForm from "@/pages/WorkSpaces/WorkOrder/Task/forms/FaultTask/CreateFaultTaskForm";
import AdditionalServiceForm from "@/pages/WorkSpaces/WorkOrder/Task/forms/AdditionalService/AdditionalServiceForm";
import { convertToUTCDateTime } from "@/utils/timezone.utils";
import useGetSpacesByIdMultiple from "@/hooks/useGetSpacesMultiple";
import useGetUsersByIdMultiple from "@/hooks/useGetUsersMultiple";
import useGetWSGroupByIdMultiple from "@/hooks/useGetWSGroupsMultiple";
import useGetAssetComponentsByIdMultiple from "@/hooks/useGetAssetComponentsMultiple";
import { HelpDeskTabType } from "@/pages/HelpDesk/hooks/useGetTasks";
import { WorkOrderSearchPanel } from "./search/WorkOrderSearchPanel";
import "../styles/MyWorks.css";

const baseFilter: IFilter = {
  taskCode: "",
  serviceRequestNo: null,
  summary: "",
  requestedSpaces: null,
  requestedSpacesMultiple: null,
  selectedSpacesKeys: null,
  selectedSpaceMultipleKeys: null,
  requestedBy: null,
  woCategory: null,
  priority: null,
  workspace: null,
  assignedUser: null,
  taskType: null,
  status: null,
  faultRequestType: null,
  faultRequestTypeKeys: null,
  additionalRequestType: null,
  additionalRequestTypeKeys: null,
  requestedComponents: null,
  createdAt: null,
  assignedGroup: null,
  searchName: "",
};

export default function WorksListTabs() {
  useEffect(() => {
    addAttributeToRelatedText([
      { targetText: "My Works", attribute: "demotest-myworks" },
      { targetText: "Our Works", attribute: "demotest-ourworks" },
      { targetText: "Pending Works", attribute: "demotest-pendingworks" },
    ]);
  }, []);

  const { t } = useTranslation(["common"]);
  const language = localStorage.getItem("i18nextLng")?.toString();
  const [activeIndexWorkOrder, setActiveIndexWorkOrder] = useState(0);
  const [openTaskTab, setOpenTaskTab] = useState<boolean>(false);
  const [filter, setFilter] = useState<IFilter>(baseFilter);

  const [tasksLazyParams, setTasksLazyParams] = useState({
    first: 0,
    rows: 10,
    page: 0,
    orderBy: "DESC",
    orderByColumn: ["taskNo"],
    sortField: "taskNo",
    sortOrder: -1,
    filters: {},
  });

  const escapeRegExp = (str: string): string => str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const { taskType } = useParams();
  const auth = useAppSelector((state) => state.auth);
  const sessionUser = auth.auth.id;
  const [showFaultTaskForm, setShowFaultTaskForm] = useState(false);
  const [showAdditionalServiceForm, setShowAdditionalServiceForm] = useState(false);
  const timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone;
  const defaultWorkSpace = useAppSelector((state) => state.defaultWorkSpace.items);
  const [relatedTask, setRelatedTask] = useState<any>(null);

  const allowedFieldsByTab: Record<
    TabLabel,
    Array<
      | "taskCode"
      | "status"
      | "priority"
      | "createdAt"
      | "requestedBy"
      | "assignedUser"
      | "assignedGroup"
      | "serviceRequestNo"
      | "requestedSpacesMultiple"
      | "faultRequestType"
      | "additionalRequestType"
    >
  > = {
    [TabLabel.MyTasks]: [
      "taskCode",
      "status",
      "priority",
      "createdAt",
      "requestedBy",
      "serviceRequestNo",
      "requestedSpacesMultiple",
      "faultRequestType",
      "additionalRequestType",
    ],
    [TabLabel.OurTasks]: [
      "taskCode",
      "status",
      "priority",
      "createdAt",
      "requestedBy",
      "assignedUser",
      "assignedGroup",
      "serviceRequestNo",
      "requestedSpacesMultiple",
      "faultRequestType",
      "additionalRequestType",
    ],
    [TabLabel.ApproveSentForApproval]: [
      "taskCode",
      "status",
      "priority",
      "createdAt",
      "requestedBy",
      "serviceRequestNo",
      "requestedSpacesMultiple",
      "faultRequestType",
      "additionalRequestType",
    ],
    [TabLabel.ApproveTasks]: [
      "taskCode",
      "status",
      "priority",
      "createdAt",
      "requestedBy",
      "serviceRequestNo",
      "requestedSpacesMultiple",
      "faultRequestType",
      "additionalRequestType",
    ],
    [TabLabel.AllOpenTasks]: [
      "taskCode",
      "status",
      "priority",
      "createdAt",
      "requestedBy",
      "assignedUser",
      "assignedGroup",
      "serviceRequestNo",
      "requestedSpacesMultiple",
      "faultRequestType",
      "additionalRequestType",
    ],
  };

  const currentTabLabel =
    activeIndexWorkOrder === 0
      ? TabLabel.MyTasks
      : activeIndexWorkOrder === 1
        ? TabLabel.OurTasks
        : activeIndexWorkOrder === 2
          ? TabLabel.ApproveSentForApproval
          : activeIndexWorkOrder === 3
            ? TabLabel.ApproveTasks
            : TabLabel.AllOpenTasks;

  const effectiveFilter = useMemo(() => {
    const allowed = new Set(allowedFieldsByTab[currentTabLabel] ?? []);
    if (allowed.size === 0) {
      return filter;
    }

    return {
      ...baseFilter,
      taskCode: allowed.has("taskCode") ? filter.taskCode : baseFilter.taskCode,
      status: allowed.has("status") ? filter.status : baseFilter.status,
      priority: allowed.has("priority") ? filter.priority : baseFilter.priority,
      createdAt: allowed.has("createdAt") ? filter.createdAt : baseFilter.createdAt,
      requestedBy: allowed.has("requestedBy") ? filter.requestedBy : baseFilter.requestedBy,
      assignedUser: allowed.has("assignedUser") ? filter.assignedUser : baseFilter.assignedUser,
      assignedGroup: allowed.has("assignedGroup") ? filter.assignedGroup : baseFilter.assignedGroup,
      serviceRequestNo: allowed.has("serviceRequestNo") ? filter.serviceRequestNo : baseFilter.serviceRequestNo,
      requestedSpacesMultiple: allowed.has("requestedSpacesMultiple")
        ? filter.requestedSpacesMultiple
        : baseFilter.requestedSpacesMultiple,
      faultRequestType: allowed.has("faultRequestType") ? filter.faultRequestType : baseFilter.faultRequestType,
      faultRequestTypeKeys: allowed.has("faultRequestType")
        ? filter.faultRequestTypeKeys
        : baseFilter.faultRequestTypeKeys,
      additionalRequestType: allowed.has("additionalRequestType")
        ? filter.additionalRequestType
        : baseFilter.additionalRequestType,
      additionalRequestTypeKeys: allowed.has("additionalRequestType")
        ? filter.additionalRequestTypeKeys
        : baseFilter.additionalRequestTypeKeys,
    };
  }, [filter, currentTabLabel]);

  const {
    data: myTaskIDsAndStateIDsData,
    loading: myTaskIDsAndStateIDsLoading,
    error: myTaskIDsAndStateIDsError,
    refetch: refetchMyTaskIDsAndStateIDs,
  } = useGetUserAssigneeTaskStatesQuery({
    variables: {
      ...(effectiveFilter.assignedUser !== undefined &&
        effectiveFilter.assignedUser !== null && {
          userId: effectiveFilter.assignedUser,
        }),
    },
  });

  const {
    data: ourTaskIDsAndStateIDsData,
    loading: ourTaskIDsAndStateIDsLoading,
    error: ourTaskIDsAndStateIDsError,
    refetch: refetchOurTaskIDsAndStateIDs,
  } = useGetUserGroupTaskStatesQuery({
    variables: {},
  });

  const mappedMyTaskIDsAndStateIDs = (taskIDsAndStateIDsData: any) => {
    let taskIds = taskIDsAndStateIDsData?.getUserAssigneeTaskStates?.id1;
    let stateIds = taskIDsAndStateIDsData?.getUserAssigneeTaskStates?.id2;

    return { taskIds, stateIds };
  };

  const mappedOurTaskIDsAndStateIDs = (taskIDsAndStateIDsData: any) => {
    let taskIds = taskIDsAndStateIDsData?.getUserGroupTaskStates?.id1;
    let stateIds = taskIDsAndStateIDsData?.getUserGroupTaskStates?.id2;

    return { taskIds, stateIds };
  };

  const memoizedMyTaskIDsAndStateIDs = useMemo(
    () => mappedMyTaskIDsAndStateIDs(myTaskIDsAndStateIDsData),
    [myTaskIDsAndStateIDsData],
  );

  const memoizedOurTaskIDsAndStateIDs = useMemo(
    () => mappedOurTaskIDsAndStateIDs(ourTaskIDsAndStateIDsData),
    [ourTaskIDsAndStateIDsData],
  );

  const {
    data: tasksData,
    loading: tasksLoading,
    error: tasksError,
    refetch: tasksRefetch,
  } = useOurTasksListQuery({
    variables: {
      where: {
        id_IN:
          currentTabLabel === TabLabel.ApproveTasks ||
          currentTabLabel === TabLabel.AllOpenTasks ||
          currentTabLabel === TabLabel.ApproveSentForApproval
            ? undefined
            : (effectiveFilter.assignedUser !== undefined && effectiveFilter.assignedUser !== null) ||
                currentTabLabel === TabLabel.MyTasks
              ? memoizedMyTaskIDsAndStateIDs?.taskIds
              : memoizedOurTaskIDsAndStateIDs?.taskIds,
        isDeleted: false,
        taskType_SOME: {
          code_IN: [taskType].filter((code): code is string => code !== undefined),
        },
        isIdentityCardTask: false,
        ...(effectiveFilter.taskCode ? { taskCode_MATCHES: `(?i).*${escapeRegExp(effectiveFilter.taskCode)}.*` } : {}),
        ...(effectiveFilter.serviceRequestNo
          ? {
              originatedBy_SOME: {
                taskCode_MATCHES: `(?i).*${escapeRegExp(effectiveFilter.serviceRequestNo)}.*`,
              },
            }
          : {}),
        ...(effectiveFilter.summary ? { name_MATCHES: `(?i).*${escapeRegExp(effectiveFilter.summary)}.*` } : {}),
        ...(effectiveFilter.priority !== undefined &&
          effectiveFilter.priority !== null && {
            priorityConnection_SOME: {
              edge: {
                isDeleted: false,
              },
              node: {
                code: effectiveFilter.priority,
              },
            },
          }),
        ...(effectiveFilter.requestedSpaces !== undefined &&
          effectiveFilter.requestedSpaces !== null && {
            requestedSpacesConnection_SOME: {
              edge: {
                isDeleted: false,
              },
              node: {
                referenceId: effectiveFilter.requestedSpaces,
              },
            },
          }),
        ...(effectiveFilter &&
          effectiveFilter.requestedSpacesMultiple &&
          effectiveFilter.requestedSpacesMultiple !== undefined &&
          effectiveFilter.requestedSpacesMultiple !== null &&
          effectiveFilter.requestedSpacesMultiple.length > 0 && {
            requestedSpacesConnection_SOME: {
              edge: {
                isDeleted: false,
              },
              node: {
                referenceId_IN: effectiveFilter.requestedSpacesMultiple,
              },
            },
          }),
        ...(effectiveFilter.requestedBy !== undefined &&
          effectiveFilter.requestedBy !== null && {
            requestedByConnection: {
              edge: {
                isDeleted: false,
              },
              node: {
                referenceId: effectiveFilter.requestedBy,
              },
            },
          }),
        ...(effectiveFilter.woCategory !== undefined &&
          effectiveFilter.woCategory !== null && {
            woCategoryConnection_SOME: {
              edge: {
                isDeleted: false,
              },
              node: {
                code: effectiveFilter.woCategory,
              },
            },
          }),
        ...(effectiveFilter.taskType !== undefined &&
          effectiveFilter.taskType !== null && {
            taskType_SOME: {
              code: effectiveFilter.taskType,
            },
          }),
        ...(effectiveFilter &&
          effectiveFilter.faultRequestType &&
          effectiveFilter.faultRequestType !== undefined &&
          effectiveFilter.faultRequestType !== null &&
          effectiveFilter.faultRequestType.length > 0 && {
            requestTypeConnection_SOME: {
              edge: {
                isDeleted: false,
              },
              node: {
                code_IN: effectiveFilter.faultRequestType,
              },
            },
          }),
        ...(effectiveFilter &&
          effectiveFilter.additionalRequestType &&
          effectiveFilter.additionalRequestType !== undefined &&
          effectiveFilter.additionalRequestType !== null &&
          effectiveFilter.additionalRequestType.length > 0 && {
            additionalSupportRequestTypeConnection_SOME: {
              edge: {
                isDeleted: false,
              },
              node: {
                code_IN: effectiveFilter.additionalRequestType,
              },
            },
          }),
        workSpaceCurrrentStateConnection_SOME:
          effectiveFilter?.status !== undefined && effectiveFilter?.status !== null
            ? {
                OR: [
                  {
                    AND: [
                      {
                        node: {
                          isFinalState: true,
                          id: effectiveFilter.status,
                        },
                        edge: {
                          endDate_GT: "1971-01-01T00:00:00",
                          hasDone: true,
                        },
                      },
                    ],
                  },
                  {
                    AND: [
                      {
                        node: {
                          id: effectiveFilter.status,
                        },
                        edge: {
                          hasDone: false,
                        },
                      },
                    ],
                  },
                  ...(currentTabLabel === TabLabel.ApproveTasks
                    ? [
                        {
                          edge: {
                            isDeleted: false,
                            isCanceled: false,
                            hasDone: true,
                            hasAssignedToUser: true,
                            hasApproved: false,
                          },
                          node: {
                            isDeleted: false,
                            willApproveByUserGroupsConnection_SOME: {
                              node: {
                                isDeleted: false,
                                hasMemberUsers_SOME: {
                                  isDeleted: false,
                                  referenceId: sessionUser,
                                },
                              },
                              edge: {
                                isDeleted: false,
                              },
                            },
                          },
                        },
                      ]
                    : []),
                  ...(currentTabLabel === TabLabel.ApproveSentForApproval
                    ? [
                        {
                          edge: {
                            isDeleted: false,
                            isCanceled: false,
                            hasDone: true,
                            hasAssignedToUser: true,
                            hasApproved: false,
                          },
                          node: {
                            isDeleted: false,
                          },
                        },
                      ]
                    : []),
                  ...(currentTabLabel === TabLabel.AllOpenTasks
                    ? [
                        {
                          edge: {
                            isDeleted: false,
                            isCanceled: false,
                            hasDone: false,
                          },
                          node: {
                            isDeleted: false,
                          },
                        },
                      ]
                    : []),
                ],
              }
            : currentTabLabel === TabLabel.ApproveTasks
              ? {
                  edge: {
                    isDeleted: false,
                    isCanceled: false,
                    hasDone: true,
                    hasAssignedToUser: true,
                    hasApproved: false,
                  },
                  node: {
                    isDeleted: false,
                    willApproveByUserGroupsConnection_SOME: {
                      node: {
                        isDeleted: false,
                        hasMemberUsers_SOME: {
                          isDeleted: false,
                          referenceId: sessionUser,
                        },
                      },
                      edge: {
                        isDeleted: false,
                      },
                    },
                  },
                }
              : currentTabLabel === TabLabel.ApproveSentForApproval
                ? {
                    edge: {
                      isDeleted: false,
                      isCanceled: false,
                      hasDone: true,
                      hasAssignedToUser: true,
                      hasApproved: false,
                    },
                    node: {
                      isDeleted: false,
                    },
                  }
                : currentTabLabel === TabLabel.AllOpenTasks
                  ? {
                      edge: {
                        isDeleted: false,
                        isCanceled: false,
                        hasDone: false,
                      },
                      node: {
                        isDeleted: false,
                      },
                    }
                  : undefined,
        ...(effectiveFilter.requestedComponents !== undefined &&
          effectiveFilter.requestedComponents !== null &&
          effectiveFilter.requestedComponents !== "" && {
            requestedComponentsConnection_SOME: {
              edge: {
                isDeleted: false,
              },
              node: {
                referenceId: effectiveFilter.requestedComponents,
              },
            },
          }),
        createdAt_GTE:
          effectiveFilter && effectiveFilter.createdAt && effectiveFilter.createdAt !== null
            ? convertToUTCDateTime(effectiveFilter.createdAt[0], timeZone)
            : undefined,
        createdAt_LTE:
          effectiveFilter && effectiveFilter.createdAt && effectiveFilter.createdAt !== null
            ? convertToUTCDateTime(effectiveFilter.createdAt[1], timeZone)
            : undefined,
        ...(effectiveFilter.assignedGroup !== undefined &&
          effectiveFilter.assignedGroup !== null && {
            workSpaceCurrrentStateConnection_SOME: {
              edge: {
                isDeleted: false,
                selectedUserGroupId: effectiveFilter.assignedGroup,
                hasDone: false,
              },
            },
          }),
        parentWorkSpace_SOME: {
          id: defaultWorkSpace?.id ? defaultWorkSpace?.id : null,
          isDeleted: false,
        },
      },
      workSpaceCurrrentStateConnectionWhere2: {
        edge: {
          isDeleted: false,
          // hasDone: false,
        },
        node: {
          id_IN:
            currentTabLabel === TabLabel.ApproveTasks ||
            currentTabLabel === TabLabel.AllOpenTasks ||
            currentTabLabel === TabLabel.ApproveSentForApproval
              ? undefined
              : (effectiveFilter.assignedUser !== undefined && effectiveFilter.assignedUser !== null) ||
                  currentTabLabel === TabLabel.MyTasks
                ? memoizedMyTaskIDsAndStateIDs?.stateIds
                : memoizedOurTaskIDsAndStateIDs?.stateIds,
          isDeleted: false,
        },
      },
      createdByConnectionWhere2: {
        edge: {
          isDeleted: false,
        },
        node: {
          isDeleted: false,
        },
      },
      priorityConnectionWhere2: {
        edge: {
          isDeleted: false,
        },
        node: {
          isDeleted: false,
          language: language,
        },
      },
      requestTypeConnectionWhere2: {
        edge: {
          isDeleted: false,
        },
        node: {
          isDeleted: false,
          language: language,
        },
      },
      additionalSupportRequestTypeConnectionWhere2: {
        edge: {
          isDeleted: false,
        },
        node: {
          isDeleted: false,
          language: language,
        },
      },
      requestedByConnectionWhere2: {
        edge: {
          isDeleted: false,
        },
        node: {
          isDeleted: false,
        },
      },
      requestedComponentsConnectionWhere2: {
        edge: {
          isDeleted: false,
        },
        node: {
          isDeleted: false,
        },
      },
      requestedSpacesConnectionWhere2: {
        edge: {
          isDeleted: false,
        },
        node: {
          isDeleted: false,
        },
      },

      woCategoryConnectionWhere2: {
        edge: {
          isDeleted: false,
        },
        node: {
          isDeleted: false,
          language: language,
        },
      },
      workSpaceDependedOnConnectionWhere2: {
        edge: {
          isDeleted: false,
        },
        node: {
          isDeleted: false,
        },
      },
      subSlaWhere2: {
        isDeleted: false,
      },
      taskGeneralsConnectionWhere2: {
        id_IN:
          currentTabLabel === TabLabel.ApproveTasks ||
          currentTabLabel === TabLabel.AllOpenTasks ||
          currentTabLabel === TabLabel.ApproveSentForApproval
            ? undefined
            : (effectiveFilter.assignedUser !== undefined && effectiveFilter.assignedUser !== null) ||
                currentTabLabel === TabLabel.MyTasks
              ? memoizedMyTaskIDsAndStateIDs?.taskIds
              : memoizedOurTaskIDsAndStateIDs?.taskIds,
        isDeleted: false,
        taskType_SOME: {
          code_IN: [taskType].filter((code): code is string => code !== undefined),
        },
        isIdentityCardTask: false,
        ...(effectiveFilter.taskCode ? { taskCode_MATCHES: `(?i).*${escapeRegExp(effectiveFilter.taskCode)}.*` } : {}),
        ...(effectiveFilter.serviceRequestNo
          ? {
              originatedBy_SOME: {
                taskCode_MATCHES: `(?i).*${escapeRegExp(effectiveFilter.serviceRequestNo)}.*`,
              },
            }
          : {}),
        ...(effectiveFilter.summary ? { name_MATCHES: `(?i).*${escapeRegExp(effectiveFilter.summary)}.*` } : {}),
        ...(effectiveFilter.priority !== undefined &&
          effectiveFilter.priority !== null && {
            priorityConnection_SOME: {
              edge: {
                isDeleted: false,
              },
              node: {
                code: effectiveFilter.priority,
              },
            },
          }),
        ...(effectiveFilter.requestedSpaces !== undefined &&
          effectiveFilter.requestedSpaces !== null && {
            requestedSpacesConnection_SOME: {
              edge: {
                isDeleted: false,
              },
              node: {
                referenceId: effectiveFilter.requestedSpaces,
              },
            },
          }),

        ...(effectiveFilter &&
          effectiveFilter.requestedSpacesMultiple &&
          effectiveFilter.requestedSpacesMultiple !== undefined &&
          effectiveFilter.requestedSpacesMultiple !== null &&
          effectiveFilter.requestedSpacesMultiple.length > 0 && {
            requestedSpacesConnection_SOME: {
              edge: {
                isDeleted: false,
              },
              node: {
                referenceId_IN: effectiveFilter.requestedSpacesMultiple,
              },
            },
          }),
        ...(effectiveFilter.requestedBy !== undefined &&
          effectiveFilter.requestedBy !== null && {
            requestedByConnection: {
              edge: {
                isDeleted: false,
              },
              node: {
                referenceId: effectiveFilter.requestedBy,
              },
            },
          }),
        ...(effectiveFilter.woCategory !== undefined &&
          effectiveFilter.woCategory !== null && {
            woCategoryConnection_SOME: {
              edge: {
                isDeleted: false,
              },
              node: {
                code: effectiveFilter.woCategory,
              },
            },
          }),
        ...(effectiveFilter.taskType !== undefined &&
          effectiveFilter.taskType !== null && {
            taskType_SOME: {
              code: effectiveFilter.taskType,
            },
          }),
        ...(effectiveFilter &&
          effectiveFilter.faultRequestType &&
          effectiveFilter.faultRequestType !== undefined &&
          effectiveFilter.faultRequestType !== null &&
          effectiveFilter.faultRequestType.length > 0 && {
            requestTypeConnection_SOME: {
              edge: {
                isDeleted: false,
              },
              node: {
                code_IN: effectiveFilter.faultRequestType,
              },
            },
          }),
        ...(effectiveFilter &&
          effectiveFilter.additionalRequestType &&
          effectiveFilter.additionalRequestType !== undefined &&
          effectiveFilter.additionalRequestType !== null &&
          effectiveFilter.additionalRequestType.length > 0 && {
            additionalSupportRequestTypeConnection_SOME: {
              edge: {
                isDeleted: false,
              },
              node: {
                code_IN: effectiveFilter.additionalRequestType,
              },
            },
          }),
        workSpaceCurrrentStateConnection_SOME:
          effectiveFilter?.status !== undefined && effectiveFilter?.status !== null
            ? {
                OR: [
                  {
                    AND: [
                      {
                        node: {
                          isFinalState: true,
                          id: effectiveFilter.status,
                        },
                        edge: {
                          endDate_GT: "1971-01-01T00:00:00",
                          hasDone: true,
                        },
                      },
                    ],
                  },
                  {
                    AND: [
                      {
                        node: {
                          id: effectiveFilter.status,
                        },
                        edge: {
                          hasDone: false,
                        },
                      },
                    ],
                  },
                  ...(currentTabLabel === TabLabel.ApproveTasks
                    ? [
                        {
                          edge: {
                            isDeleted: false,
                            isCanceled: false,
                            hasDone: true,
                            hasAssignedToUser: true,
                            hasApproved: false,
                          },
                          node: {
                            isDeleted: false,
                            willApproveByUserGroupsConnection_SOME: {
                              node: {
                                isDeleted: false,
                                hasMemberUsers_SOME: {
                                  isDeleted: false,
                                  referenceId: sessionUser,
                                },
                              },
                              edge: {
                                isDeleted: false,
                              },
                            },
                          },
                        },
                      ]
                    : []),
                  ...(currentTabLabel === TabLabel.ApproveSentForApproval
                    ? [
                        {
                          edge: {
                            isDeleted: false,
                            isCanceled: false,
                            hasDone: true,
                            hasAssignedToUser: true,
                            hasApproved: false,
                          },
                          node: {
                            isDeleted: false,
                          },
                        },
                      ]
                    : []),
                  ...(currentTabLabel === TabLabel.AllOpenTasks
                    ? [
                        {
                          edge: {
                            isDeleted: false,
                            isCanceled: false,
                            hasDone: false,
                          },
                          node: {
                            isDeleted: false,
                          },
                        },
                      ]
                    : []),
                ],
              }
            : currentTabLabel === TabLabel.ApproveTasks
              ? {
                  edge: {
                    isDeleted: false,
                    isCanceled: false,
                    hasDone: true,
                    hasAssignedToUser: true,
                    hasApproved: false,
                  },
                  node: {
                    isDeleted: false,
                    willApproveByUserGroupsConnection_SOME: {
                      node: {
                        isDeleted: false,
                        hasMemberUsers_SOME: {
                          isDeleted: false,
                          referenceId: sessionUser,
                        },
                      },
                      edge: {
                        isDeleted: false,
                      },
                    },
                  },
                }
              : currentTabLabel === TabLabel.ApproveSentForApproval
                ? {
                    edge: {
                      isDeleted: false,
                      isCanceled: false,
                      hasDone: true,
                      hasAssignedToUser: true,
                      hasApproved: false,
                    },
                    node: {
                      isDeleted: false,
                    },
                  }
                : currentTabLabel === TabLabel.AllOpenTasks
                  ? {
                      edge: {
                        isDeleted: false,
                        isCanceled: false,
                        hasDone: false,
                      },
                      node: {
                        isDeleted: false,
                      },
                    }
                  : undefined,

        ...(effectiveFilter.requestedComponents !== undefined &&
          effectiveFilter.requestedComponents !== null &&
          effectiveFilter.requestedComponents !== "" && {
            requestedComponentsConnection_SOME: {
              edge: {
                isDeleted: false,
              },
              node: {
                referenceId: effectiveFilter.requestedComponents,
              },
            },
          }),
        createdAt_GTE:
          effectiveFilter && effectiveFilter.createdAt && effectiveFilter.createdAt !== null
            ? convertToUTCDateTime(effectiveFilter.createdAt[0], timeZone)
            : undefined,
        createdAt_LTE:
          effectiveFilter && effectiveFilter.createdAt && effectiveFilter.createdAt !== null
            ? convertToUTCDateTime(effectiveFilter.createdAt[1], timeZone)
            : undefined,
        ...(effectiveFilter.assignedGroup !== undefined &&
          effectiveFilter.assignedGroup !== null && {
            workSpaceCurrrentStateConnection_SOME: {
              edge: {
                isDeleted: false,
                selectedUserGroupId: effectiveFilter.assignedGroup,
                hasDone: false,
              },
            },
          }),
        parentWorkSpace_SOME: {
          id: defaultWorkSpace?.id ? defaultWorkSpace?.id : null,
          isDeleted: false,
        },
      },
      taskTypeWhere2: {
        isDeleted: false,
        language: language,
      },
      subSlaOutConnectionWhere3: {
        edge: {
          isDeleted: false,
          isCanceled: false,
          isDone: false,
          subSlaStartDate_GT: "1971-01-01T00:00:00",
        },
        node: {
          isDeleted: false,
          isCanceled: false,
        },
      },
      sort: [
        {
          edge: {
            startDate: SortDirection.Desc,
          },
        },
      ],
      options: {
        limit: tasksLazyParams?.rows,
        offset: tasksLazyParams?.first,
        sort: [
          {
            [`${tasksLazyParams.sortField}`]: tasksLazyParams.sortOrder === 1 ? SortDirection.Asc : SortDirection.Desc,
          },
        ],
      },
    },
  });

  // Lazy query for workspace states to fetch assigned user data
  const [
    getWorkSpaceStates,
    { data: workSpaceStatesData, loading: workSpaceStatesLoading, error: workSpaceStatesError },
  ] = useWorkSpaceWorkFlowStatesConnectionLazyQuery();

  // Call the lazy query when tasks data changes
  useEffect(() => {
    if (tasksData?.taskGenerals && !workSpaceStatesLoading) {
      // Extract state IDs and task IDs from the tasks data
      const stateIds = tasksData.taskGenerals
        .flatMap((task: any) => task?.workSpaceCurrrentStateConnection?.edges?.map((edge: any) => edge?.node?.id))
        .filter(Boolean);

      const taskIds = tasksData.taskGenerals.map((task: any) => task.id);

      if (stateIds.length > 0) {
        getWorkSpaceStates({
          variables: {
            where: {
              id_IN: stateIds,
              isDeleted: false,
            },
            assignedUserConnectionWhere2: {
              edge: {
                hasDone: false,
                taskId_IN: taskIds,
                isDeleted: false,
              },
            },
          },
        });
      }
    }
  }, [tasksData]);

  // Helper function to get assigned users for a task (similar to useGetTasks)
  const getAssignedUsersForTask = (taskId: string) => {
    if (!workSpaceStatesData?.workSpaceWorkFlowStatesConnection?.edges) {
      return [];
    }

    const assignedUsers = workSpaceStatesData.workSpaceWorkFlowStatesConnection.edges.flatMap(
      (edge: any) =>
        edge.node.assignedUserConnection?.edges
          ?.filter((userEdge: any) => userEdge?.taskId == taskId && !userEdge?.hasDone)
          ?.map((userEdge: any) => userEdge.node) || [],
    );

    // Remove duplicates based on referenceId
    const uniqueUsers = assignedUsers.filter(
      (user: any, index: number, self: any[]) =>
        index === self.findIndex((u: any) => u.referenceId === user.referenceId),
    );

    return uniqueUsers;
  };

  useEffect(() => {
    if (memoizedMyTaskIDsAndStateIDs) {
      tasksRefetch();
    }
  }, [memoizedMyTaskIDsAndStateIDs]);

  const mappedOurTasks = (tasksData: any) => {
    let mappedOurTasks = tasksData?.taskGenerals?.map((task: any) => {
      const taskId = task.id;

      // Get the original state connection data
      const originalStateConnection = task.workSpaceCurrrentStateConnection?.edges?.[0];
      const stateId = originalStateConnection?.node?.id;

      // Get assigned users for this task (similar to useGetTasks)
      const assignedUsers = getAssignedUsersForTask(taskId.toString());

      // Extract reference IDs from assigned users
      const matchedAssignUserReferenceIds = assignedUsers.map((user: any) => user.referenceId).filter(Boolean);
      const requestedSpaceReferenceIds =
        task?.requestedSpacesConnection?.edges?.map((edge: any) => edge?.node?.referenceId).filter(Boolean) || [];

      const requestedByReferenceIds =
        task?.requestedByConnection?.edges?.map((edge: any) => edge?.node?.referenceId).filter(Boolean) || [];

      const assignGroupIds =
        task?.workSpaceCurrrentStateConnection?.edges?.map((edge: any) => edge?.selectedUserGroupId).filter(Boolean) ||
        [];

      const requestedComponentReferenceIds =
        task?.requestedComponentsConnection?.edges?.map((edge: any) => edge?.node?.referenceId).filter(Boolean) || [];

      return {
        id: task?.id,
        name: task?.name,
        timeZone: task?.timeZone,
        description: task?.description,
        priority: task?.priorityConnection?.edges[0]?.node,
        additionalServiceRequestType: task?.additionalSupportRequestTypeConnection?.edges?.[0]?.node,
        requestType: task?.requestTypeConnection?.edges[0]?.node,
        requestedBy: requestedByReferenceIds,
        requestedComponents: requestedComponentReferenceIds,
        requestedSpaces: requestedSpaceReferenceIds,
        woCategory: task?.woCategoryConnection?.edges[0]?.node,
        currentState: task?.workSpaceCurrrentStateConnection?.edges[0]?.node,
        currentStateEdge: task?.workSpaceCurrrentStateConnection?.edges[0],
        state: task?.workSpaceCurrrentStateConnection,
        workflow: task?.workSpaceDependedOnConnection?.edges[0]?.node,
        taskType: task?.taskType?.[0]?.name,
        assignUser: assignedUsers, // Store the actual user objects like useGetTasks
        expectedSubSlaEndTime: task?.subSlaOutConnection?.edges[0]?.expectedEndTime,
        createdAt: task?.createdAt,
        taskNo: task?.taskNo,
        taskCode: task?.taskCode,
        subSla: task?.subSla,
        assignGroup: assignGroupIds,
        workspace: task?.parentWorkSpace,
        originatedBy: task?.originatedBy,
      };
    });

    return mappedOurTasks;
  };

  const memoizedOurTasks = useMemo(() => mappedOurTasks(tasksData), [tasksData, tasksLazyParams, workSpaceStatesData]);

  // Get requestedSpace information

  const allRequestedSpaceReferenceIds = useMemo(() => {
    return tasksData?.taskGenerals?.flatMap((task: any) => {
      return task?.requestedSpacesConnection?.edges?.map((edge: any) => +edge?.node?.referenceId).filter(Boolean) || [];
    });
  }, [tasksData]);

  const { data: requestedSpaceData, loading: spacesLoading } = useGetSpacesByIdMultiple(
    allRequestedSpaceReferenceIds || [],
  );

  const getSpaceData = (spaceReferenceId: string) => {
    return requestedSpaceData?.find((space) => space.space.id === Number(spaceReferenceId)) || null;
  };

  // Get requestedBy user information

  const allRequestedByReferenceIds = useMemo(() => {
    return tasksData?.taskGenerals?.flatMap((task: any) => {
      return task?.requestedByConnection?.edges?.map((edge: any) => edge?.node?.referenceId).filter(Boolean) || [];
    });
  }, [tasksData]);

  const { data: requestedByData, loading: requestedByLoading } = useGetUsersByIdMultiple(
    allRequestedByReferenceIds || [],
  );

  const getRequestedByData = (userReferenceId: string) => {
    return requestedByData?.find((user) => user.referenceId === userReferenceId) || null;
  };

  // Get assignGroup information

  const allAssignGroupIds = useMemo(() => {
    return tasksData?.taskGenerals?.flatMap((task: any) => {
      return (
        task?.workSpaceCurrrentStateConnection?.edges?.map((edge: any) => +edge?.selectedUserGroupId).filter(Boolean) ||
        []
      );
    });
  }, [tasksData]);

  const { data: assignGroupData, loading: assignGroupLoading } = useGetWSGroupByIdMultiple(allAssignGroupIds || []);

  const getAssignGroupData = (assignGroupId: string) => {
    const numericId = Number(assignGroupId);

    // Flatten all user groups from all workspaces
    const allGroups =
      assignGroupData?.flatMap((workspace: any) => workspace?.usingWorkspaceAsUserGroupUserGroups || []) || [];

    return allGroups.find((group: any) => group.id == numericId) || null;
  };

  // Get requestedComponent information
  const allRequestedComponentReferenceIds = useMemo(() => {
    return tasksData?.taskGenerals?.flatMap((task: any) => {
      return (
        task?.requestedComponentsConnection?.edges?.map((edge: any) => +edge?.node?.referenceId).filter(Boolean) || []
      );
    });
  }, [tasksData]);

  const { data: requestedComponentData, loading: requestedComponentLoading } = useGetAssetComponentsByIdMultiple(
    allRequestedComponentReferenceIds || [],
  );

  const getRequestedComponentData = (componentReferenceId: string) => {
    return requestedComponentData?.find((component) => component.id === Number(componentReferenceId)) || null;
  };

  const finalMappedOurTasks = useMemo(() => {
    return Array.isArray(memoizedOurTasks)
      ? memoizedOurTasks.map((task: any) => {
          const requestedSpaces = task.requestedSpaces?.map((spaceReferenceId: string) => {
            return getSpaceData(spaceReferenceId);
          });

          const requestedBy = task.requestedBy?.map((userReferenceId: string) => {
            return getRequestedByData(userReferenceId);
          });

          // assignUser is already an array of user objects from getAssignedUsersForTask
          const assignUser = task.assignUser;

          const assignGroup = task.assignGroup?.map((groupId: string) => {
            return getAssignGroupData(groupId);
          });

          const requestedComponents = task.requestedComponents?.map((componentReferenceId: string) => {
            return getRequestedComponentData(componentReferenceId);
          });

          return {
            ...task,
            requestedSpaces: requestedSpaces,
            requestedBy: requestedBy,
            assignUser: assignUser,
            assignGroup: assignGroup,
            requestedComponents: requestedComponents,
          };
        })
      : [];
  }, [
    memoizedOurTasks,
    requestedSpaceData,
    requestedByData,
    assignGroupData,
    requestedComponentData,
    workSpaceStatesData,
  ]);

  const mappedOurTasksTotalCount = (tasksData: any) => {
    let totalCount = tasksData?.taskGeneralsConnection?.totalCount;

    return totalCount;
  };

  const memoizedOurTasksTotalCount = useMemo(() => mappedOurTasksTotalCount(tasksData), [tasksData]);

  useEffect(() => {
    if (currentTabLabel === TabLabel.MyTasks) {
      refetchMyTaskIDsAndStateIDs()
        .then(() => {
          tasksRefetch();
        })
        .catch((error) => {
          console.log("error", error);
        });
    }
    if (currentTabLabel === TabLabel.OurTasks) {
      refetchOurTaskIDsAndStateIDs()
        .then(() => {
          tasksRefetch();
        })
        .catch((error) => {
          console.log("error", error);
        });
    }
    if (currentTabLabel === TabLabel.ApproveTasks || currentTabLabel === TabLabel.ApproveSentForApproval) {
      refetchOurTaskIDsAndStateIDs()
        .then(() => {
          tasksRefetch();
        })
        .catch((error) => {
          console.log("error", error);
        });
    }
    if (currentTabLabel === TabLabel.AllOpenTasks) {
      refetchOurTaskIDsAndStateIDs()
        .then(() => {
          tasksRefetch();
        })
        .catch((error) => {
          console.log("error", error);
        });
    }
  }, [tasksLazyParams, activeIndexWorkOrder]);

  const handleCloseTaskTab = () => {
    setOpenTaskTab(false);
    if (currentTabLabel === TabLabel.MyTasks) {
      refetchMyTaskIDsAndStateIDs()
        .then(() => {
          tasksRefetch();
        })
        .catch((error) => {
          console.log("error", error);
        });
    }
    if (currentTabLabel === TabLabel.OurTasks) {
      refetchOurTaskIDsAndStateIDs()
        .then(() => {
          tasksRefetch();
        })
        .catch((error) => {
          console.log("error", error);
        });
    }
  };

  const handleRefreshTaskLists = (relatedTaskToShow?: any, tabName?: HelpDeskTabType | TabType) => {
    tasksRefetch();

    setTasksLazyParams({
      first: 0,
      rows: 10,
      page: 0,
      orderBy: "DESC",
      orderByColumn: ["taskNo"],
      sortField: "taskNo",
      sortOrder: -1,
      filters: {},
    });

    if (relatedTaskToShow) {
      tabName === TabType.OurWorks ? setActiveIndexWorkOrder(1) : setActiveIndexWorkOrder(0);

      if (tabName === TabType.MyWorks) {
        setActiveIndexWorkOrder(0);
      } else if (tabName === TabType.OurWorks) {
        setActiveIndexWorkOrder(1);
      } else if (tabName === TabType.ApproveWorkOrders) {
        setActiveIndexWorkOrder(2);
      } else if (tabName === TabType.OpenWorkOrders) {
        setActiveIndexWorkOrder(3);
      }
      setRelatedTask(relatedTaskToShow);
    }
  };

  return (
    <div>
      <div className="grid" style={{ marginLeft: "1.43rem" }}>
        {taskType === TaskType.Fault || taskType === TaskType.AdditionalSupport ? (
          <div className="col-12 p-0">
            <SignumToolbar
              addTitle={t("Create Task")}
              handleAdd={() => {
                taskType === TaskType.Fault && setShowFaultTaskForm(true);
                taskType === TaskType.AdditionalSupport && setShowAdditionalServiceForm(true);
              }}
            />
          </div>
        ) : null}

        {showFaultTaskForm && (
          <CreateFaultTaskForm
            showFaultTaskForm={showFaultTaskForm}
            setShowFaultTaskForm={setShowFaultTaskForm}
            selectedTaskType={taskType || ""}
            isMyWork={true}
            handleRefreshTaskLists={handleRefreshTaskLists}
          />
        )}

        {showAdditionalServiceForm && (
          <AdditionalServiceForm
            showAdditionalServiceForm={showAdditionalServiceForm}
            setShowAdditionalServiceForm={setShowAdditionalServiceForm}
            selectedTaskType={taskType || ""}
            isMyWork={true}
            handleRefreshTaskLists={handleRefreshTaskLists}
          />
        )}

        <div className="col-12 card">
          <TabView activeIndex={activeIndexWorkOrder} onTabChange={(e) => setActiveIndexWorkOrder(e.index)}>
            <TabPanel header={t("Tasks assigned to you")}>
              <WorkOrderSearchPanel
                filter={filter}
                setFilter={setFilter}
                tabLabel={TabLabel.MyTasks}
                allowedFields={[
                  "taskCode",
                  "status",
                  "priority",
                  "createdAt",
                  "requestedBy",
                  "serviceRequestNo",
                  "requestedSpacesMultiple",
                  "faultRequestType",
                  "additionalRequestType",
                ]}
              />
              <TasksTable
                taskData={finalMappedOurTasks}
                tasksTotalCount={memoizedOurTasksTotalCount}
                tasksLazyParams={tasksLazyParams}
                setTasksLazyParams={setTasksLazyParams}
                setTabLabelActiveIndex={setActiveIndexWorkOrder}
                tasksLoading={tasksLoading}
                activeIndexWorkOrder={activeIndexWorkOrder}
                openTaskTab={openTaskTab}
                setOpenTaskTab={setOpenTaskTab}
                handleCloseTaskTab={handleCloseTaskTab}
                filter={filter}
                setFilter={setFilter}
                tabLabel={TabLabel.MyTasks}
                relatedTask={relatedTask}
                setRelatedTask={setRelatedTask}
                handleRefreshTaskLists={handleRefreshTaskLists}
              />
            </TabPanel>

            <TabPanel header={t("Tasks assigned to your group")}>
              <WorkOrderSearchPanel
                filter={filter}
                setFilter={setFilter}
                tabLabel={TabLabel.OurTasks}
                allowedFields={[
                  "taskCode",
                  "status",
                  "priority",
                  "createdAt",
                  "requestedBy",
                  "assignedUser",
                  "assignedGroup",
                  "serviceRequestNo",
                  "requestedSpacesMultiple",
                  "faultRequestType",
                  "additionalRequestType",
                ]}
              />
              <TasksTable
                taskData={finalMappedOurTasks}
                tasksTotalCount={memoizedOurTasksTotalCount}
                tasksLazyParams={tasksLazyParams}
                setTasksLazyParams={setTasksLazyParams}
                setTabLabelActiveIndex={setActiveIndexWorkOrder}
                tasksLoading={tasksLoading}
                activeIndexWorkOrder={activeIndexWorkOrder}
                openTaskTab={openTaskTab}
                setOpenTaskTab={setOpenTaskTab}
                handleCloseTaskTab={handleCloseTaskTab}
                filter={filter}
                setFilter={setFilter}
                tabLabel={TabLabel.OurTasks}
                relatedTask={relatedTask}
                setRelatedTask={setRelatedTask}
                handleRefreshTaskLists={handleRefreshTaskLists}
              />
            </TabPanel>

            <TabPanel header={t("Tasks awaiting approval")}>
              <WorkOrderSearchPanel
                filter={filter}
                setFilter={setFilter}
                tabLabel={TabLabel.ApproveSentForApproval}
                allowedFields={[
                  "taskCode",
                  "status",
                  "priority",
                  "createdAt",
                  "requestedBy",
                  "serviceRequestNo",
                  "requestedSpacesMultiple",
                  "faultRequestType",
                  "additionalRequestType",
                ]}
              />
              <TasksTable
                taskData={finalMappedOurTasks}
                tasksTotalCount={memoizedOurTasksTotalCount}
                tasksLazyParams={tasksLazyParams}
                setTasksLazyParams={setTasksLazyParams}
                setTabLabelActiveIndex={setActiveIndexWorkOrder}
                tasksLoading={tasksLoading}
                activeIndexWorkOrder={activeIndexWorkOrder}
                openTaskTab={openTaskTab}
                setOpenTaskTab={setOpenTaskTab}
                handleCloseTaskTab={handleCloseTaskTab}
                filter={filter}
                setFilter={setFilter}
                tabLabel={TabLabel.ApproveSentForApproval}
                relatedTask={relatedTask}
                setRelatedTask={setRelatedTask}
                handleRefreshTaskLists={handleRefreshTaskLists}
              />
            </TabPanel>

            <TabPanel header={t("Tasks awaiting my approval")}>
              <WorkOrderSearchPanel
                filter={filter}
                setFilter={setFilter}
                tabLabel={TabLabel.ApproveTasks}
                allowedFields={[
                  "taskCode",
                  "status",
                  "priority",
                  "createdAt",
                  "requestedBy",
                  "serviceRequestNo",
                  "requestedSpacesMultiple",
                  "faultRequestType",
                  "additionalRequestType",
                ]}
              />
              <TasksTable
                taskData={finalMappedOurTasks}
                tasksTotalCount={memoizedOurTasksTotalCount}
                tasksLazyParams={tasksLazyParams}
                setTasksLazyParams={setTasksLazyParams}
                setTabLabelActiveIndex={setActiveIndexWorkOrder}
                tasksLoading={tasksLoading}
                activeIndexWorkOrder={activeIndexWorkOrder}
                openTaskTab={openTaskTab}
                setOpenTaskTab={setOpenTaskTab}
                handleCloseTaskTab={handleCloseTaskTab}
                filter={filter}
                setFilter={setFilter}
                tabLabel={TabLabel.ApproveTasks}
                relatedTask={relatedTask}
                setRelatedTask={setRelatedTask}
                handleRefreshTaskLists={handleRefreshTaskLists}
              />
            </TabPanel>

            <TabPanel header={t("All open tasks")}>
              <WorkOrderSearchPanel
                filter={filter}
                setFilter={setFilter}
                tabLabel={TabLabel.AllOpenTasks}
                allowedFields={[
                  "taskCode",
                  "status",
                  "priority",
                  "createdAt",
                  "requestedBy",
                  "assignedUser",
                  "assignedGroup",
                  "serviceRequestNo",
                  "requestedSpacesMultiple",
                  "faultRequestType",
                  "additionalRequestType",
                ]}
              />
              <TasksTable
                taskData={finalMappedOurTasks}
                tasksTotalCount={memoizedOurTasksTotalCount}
                tasksLazyParams={tasksLazyParams}
                setTasksLazyParams={setTasksLazyParams}
                setTabLabelActiveIndex={setActiveIndexWorkOrder}
                tasksLoading={tasksLoading}
                activeIndexWorkOrder={activeIndexWorkOrder}
                openTaskTab={openTaskTab}
                setOpenTaskTab={setOpenTaskTab}
                handleCloseTaskTab={handleCloseTaskTab}
                filter={filter}
                setFilter={setFilter}
                tabLabel={TabLabel.AllOpenTasks}
                relatedTask={relatedTask}
                setRelatedTask={setRelatedTask}
                handleRefreshTaskLists={handleRefreshTaskLists}
              />
            </TabPanel>
          </TabView>
        </div>
      </div>
    </div>
  );
}
