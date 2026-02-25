import { SortDirection, SourceModule } from "@/Enums/Common/common.enum";
import { ComplaintTabLabel, TabLabel, TaskType } from "@/Enums/Workorder/workorder.enum";
import { useOurTasksListQuery } from "@/graphql/queries/workorder/workOrderTaskList.queries.general.hooks";
import {
  useGetUserAssigneeTaskStatesQuery,
  useGetUserGroupTaskStatesQuery,
} from "@/graphql/queries/workorder/workOrderTaskList.queries.hooks";
import { useWorkSpaceWorkFlowStatesConnectionLazyQuery } from "@/graphql/queries/workorder/workOrderTaskList.queries.general.hooks";
import { useEffect, useMemo, useState, useRef, useCallback } from "react";
import { useAppSelector } from "@/app/hook";
import { IFilterIssue } from "../interfaces";
import { uniqArray } from "@/utils/array.utils";
import { convertToUTCDateTime } from "@/utils/timezone.utils";
import { sumTimeStrings } from "@/utils/duration.utils";
import useGetSpacesByIdMultiple from "@/hooks/useGetSpacesMultiple";
import useGetUsersByIdMultiple from "@/hooks/useGetUsersMultiple";
import useGetWSGroupByIdMultiple from "@/hooks/useGetWSGroupsMultiple";
import useGetAssetComponentsByIdMultiple from "@/hooks/useGetAssetComponentsMultiple";
import { useGetWorkorderIssueRequestTypeMultiple } from "@/hooks/useGetWorkorderClassification";
import { useFeatureFlag } from "@signumtte/feature-flag-react-sdk";
import { useSocketListener } from "@/socket/useSocketListener";
import { useSocket } from "@/socket/socket.provider";

export type LazyParams = {
  first: number;
  rows: number;
  page: number;
  orderBy: "ASC" | "DESC";
  orderByColumn: string[];
  sortField: string;
  sortOrder: number;
  filters: Record<string, any>;
};

export enum TaskAssignStatus {
  MyTasks = "MyTasks",
  OurTasks = "OurTasks",
  AllTasks = "AllTasks",
  ApproveTasks = "ApproveTasks",
  AllWorkOrders = "AllWorkOrders",
}
interface Params {
  taskTypes: TaskType[];
  lazyParams: LazyParams;
  hasAssignedToUser?: boolean;
  taskAssignStatus?: TaskAssignStatus;
  filter?: IFilterIssue;
  setFilter?: React.Dispatch<React.SetStateAction<IFilterIssue>>;
  taskFinishedStatus?: boolean;
  requestedBy?: { referenceId: string };
  tabLabel?: string;
}

const useGetIdCardTasks = ({
  taskTypes,
  lazyParams,
  hasAssignedToUser,
  taskAssignStatus,
  filter,
  setFilter,
  taskFinishedStatus,
  requestedBy,
  tabLabel,
}: Params) => {
  const language = localStorage.getItem("i18nextLng")?.toString();
  const auth = useAppSelector((state) => state.auth);
  const sessionUser = auth.auth.id;
  const timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone;
  const escapeRegExp = (str: string): string => str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const defaultWorkSpace = useAppSelector((state) => state.defaultWorkSpace.items);

  const showAssignedTaskInGroupList = useFeatureFlag("show_assigned_task_in_group_list");

  useEffect(() => {
    if (filter && memoizedOurTaskIDsAndStateIDs?.taskIds?.length && memoizedOurTaskIDsAndStateIDs?.stateIds?.length) {
      refetchAllTasks();
    }
  }, [filter]);

  const {
    data: taskIDsAndStateIDsData,
    loading: taskIDsAndStateIDsLoading,
    error: taskIDsAndStateIDsError,
    refetch: refetchTaskIDsAndStateIDs,
  } = useGetUserAssigneeTaskStatesQuery({
    variables: {
      ...(filter?.assignedUser != null &&
        String(filter.assignedUser).trim() !== "" && {
          userId: String(filter.assignedUser).trim(),
        }),
    },
    skip:
      taskAssignStatus !== TaskAssignStatus.MyTasks &&
      !(filter?.assignedUser != null && String(filter.assignedUser).trim() !== ""),
    fetchPolicy: "cache-and-network",
  });

  const mappedTaskIDsAndStateIDs = (taskIDsAndStateIDsData: any) => {
    const taskIds = uniqArray(taskIDsAndStateIDsData?.getUserAssigneeTaskStates?.id1);
    const stateIds = uniqArray(taskIDsAndStateIDsData?.getUserAssigneeTaskStates?.id2);

    return { taskIds, stateIds };
  };

  const memoizedTaskIDsAndStateIDs = useMemo(
    () => mappedTaskIDsAndStateIDs(taskIDsAndStateIDsData),
    [taskIDsAndStateIDsData],
  );

  const {
    data: ourTaskIDsAndStateIDsData,
    loading: ourTaskIDsAndStateIDsLoading,
    error: ourTaskIDsAndStateIDsError,
    refetch: refetchOurTaskIDsAndStateIDs,
  } = useGetUserGroupTaskStatesQuery({
    variables: {},
    skip: !(taskAssignStatus === TaskAssignStatus.OurTasks || taskAssignStatus === TaskAssignStatus.AllTasks),
  });

  const mappedOurTaskIDsAndStateIDs = (taskIDsAndStateIDsData: any) => {
    let taskIds = taskIDsAndStateIDsData?.getUserGroupTaskStates?.id1;
    let stateIds = taskIDsAndStateIDsData?.getUserGroupTaskStates?.id2;

    return { taskIds, stateIds };
  };

  const memoizedOurTaskIDsAndStateIDs = useMemo(
    () => mappedOurTaskIDsAndStateIDs(ourTaskIDsAndStateIDsData),
    [ourTaskIDsAndStateIDsData],
  );

  const {
    data: allTasksData,
    loading: allTasksLoading,
    error: allTasksError,
    refetch: refetchAllTasks,
  } = useOurTasksListQuery({
    variables: {
      where: {
        id_IN:
          taskAssignStatus === TaskAssignStatus.AllTasks
            ? undefined
            : taskFinishedStatus
              ? filter?.assignedUser != null && String(filter.assignedUser).trim() !== ""
                ? memoizedTaskIDsAndStateIDs?.taskIds
                : undefined
              : filter?.assignedUser != null && String(filter.assignedUser).trim() !== ""
                ? memoizedTaskIDsAndStateIDs?.taskIds
                : taskAssignStatus === TaskAssignStatus.MyTasks
                  ? memoizedTaskIDsAndStateIDs?.taskIds
                  : taskAssignStatus === TaskAssignStatus.OurTasks ||
                      taskAssignStatus === (TaskAssignStatus.AllTasks as TaskAssignStatus)
                    ? memoizedOurTaskIDsAndStateIDs?.taskIds
                    : undefined,
        isDeleted: false,
        taskType_SOME: {
          code_IN: taskTypes || TaskType.Complaint,
        },
        originatedBy_SOME:
          taskAssignStatus === TaskAssignStatus.AllTasks
            ? {
                taskType_SOME: {
                  code: TaskType.Issue,
                },
              }
            : undefined,

        taskCode_MATCHES:
          filter && filter.taskCode && filter.taskCode !== "" && filter.taskCode !== null
            ? `(?i).*${escapeRegExp(filter.taskCode)}.*`
            : undefined,

        createdAt_GTE:
          filter?.createdAt &&
          Array.isArray(filter.createdAt) &&
          filter.createdAt.length >= 2 &&
          filter.createdAt[0] != null &&
          filter.createdAt[1] != null
            ? convertToUTCDateTime(String(filter.createdAt[0]), timeZone)
            : undefined,
        createdAt_LTE:
          filter?.createdAt &&
          Array.isArray(filter.createdAt) &&
          filter.createdAt.length >= 2 &&
          filter.createdAt[0] != null &&
          filter.createdAt[1] != null
            ? convertToUTCDateTime(String(filter.createdAt[1]), timeZone)
            : undefined,
        description_MATCHES:
          filter && filter.summary && filter.summary !== "" && filter.summary !== null
            ? `(?i).*${escapeRegExp(filter.summary)}.*`
            : undefined,

        parentWorkSpace_SOME: {
          id: defaultWorkSpace?.id ? defaultWorkSpace?.id : null,
          isDeleted: false,
        },
        workSpaceCurrrentStateConnection_SOME:
          tabLabel === ComplaintTabLabel.MyComplaints
            ? {
                edge: {
                  isDeleted: false,
                  hasDone: taskFinishedStatus ? true : false,
                  hasAssignedToUser: hasAssignedToUser,
                  NOT: {
                    endDate: taskFinishedStatus ? "1971-01-01T00:00:00" : undefined,
                  },
                  ...(filter?.assignedGroup != null ? { selectedUserGroupId: filter.assignedGroup } : {}),
                },
              }
            : tabLabel === ComplaintTabLabel.OurComplaints
              ? {
                  edge: {
                    isCanceled: false,
                    isDeleted: false,
                    //isGroupSelected: true, sla için başa dönen task görünmediği için kaldırıldı.
                    ...(showAssignedTaskInGroupList ? {} : { hasAssignedToUser: false }),
                  },
                }
              : tabLabel === TabLabel.ApproveTasks
                ? {
                    edge: {
                      isDeleted: false,
                      isCanceled: false,
                      hasDone: true,
                      hasApproved: false,
                      hasAssignedToUser: true,
                    },
                    node: {
                      isDeleted: false,
                      willApproveByUserGroupsConnection_SOME: {
                        node: {
                          isDeleted: false,
                          hasMemberUsersConnection_SOME: {
                            node: {
                              isDeleted: false,
                              referenceId: sessionUser,
                            },
                            edge: {
                              isDeleted: false,
                            },
                          },
                        },
                        edge: {
                          isDeleted: false,
                        },
                      },
                    },
                  }
                : undefined,

        ...(tabLabel === ComplaintTabLabel.CompletedComplaints && {
          finished: true,
          rejected: false,
        }),
        ...(tabLabel === ComplaintTabLabel.RejectedComplaints && {
          finished: true,
          rejected: true,
        }),
        ...((tabLabel === ComplaintTabLabel.MyComplaints ||
          tabLabel === ComplaintTabLabel.OurComplaints ||
          tabLabel === TabLabel.ApproveTasks) && {
          finished: false,
        }),

        ...((tabLabel === ComplaintTabLabel.CompletedComplaints ||
          tabLabel === ComplaintTabLabel.RejectedComplaints) && {
          workSpaceCurrrentStateConnection_SOME: {
            edge: {
              isDeleted: false,
              ...(tabLabel === ComplaintTabLabel.CompletedComplaints &&
                filter?.assignedGroup != null && { selectedUserGroupId: filter.assignedGroup }),
              endDate_GTE: convertToUTCDateTime(
                (() => {
                  const today = new Date();
                  const year = today.getFullYear();
                  const month = String(today.getMonth() + 1).padStart(2, "0");
                  const day = String(today.getDate()).padStart(2, "0");
                  return `${year}-${month}-${day}T00:00:00`;
                })(),
                timeZone,
              ),
              endDate_LT: convertToUTCDateTime(
                (() => {
                  const tomorrow = new Date();
                  tomorrow.setDate(tomorrow.getDate() + 1);
                  const year = tomorrow.getFullYear();
                  const month = String(tomorrow.getMonth() + 1).padStart(2, "0");
                  const day = String(tomorrow.getDate()).padStart(2, "0");
                  return `${year}-${month}-${day}T00:00:00`;
                })(),
                timeZone,
              ),
            },
            ...(filter?.status != null && { node: { id: filter.status } }),
          },
        }),

        ...(filter &&
          filter?.requestedSpaces &&
          filter?.requestedSpaces !== undefined &&
          filter?.requestedSpaces !== null && {
            requestedSpacesConnection_SOME: {
              edge: {
                isDeleted: false,
              },
              node: {
                isDeleted: false,
                referenceId:
                  filter.requestedSpaces && filter.requestedSpaces !== null ? filter.requestedSpaces : undefined,
              },
            },
          }),
        ...(filter &&
          filter.requestedSpacesMultiple &&
          filter.requestedSpacesMultiple !== undefined &&
          filter.requestedSpacesMultiple !== null &&
          filter.requestedSpacesMultiple.length > 0 && {
            requestedSpacesConnection_SOME: {
              edge: {
                isDeleted: false,
              },
              node: {
                referenceId_IN: filter.requestedSpacesMultiple,
              },
            },
          }),
        ...(filter &&
          (!requestedBy ||
            (requestedBy?.referenceId === null && requestedBy?.referenceId === undefined) ||
            requestedBy?.referenceId === "") &&
          filter.requestedBy &&
          filter.requestedBy !== undefined &&
          filter.requestedBy !== null && {
            requestedByConnection: {
              edge: {
                isDeleted: false,
              },
              node: {
                referenceId: filter.requestedBy && filter.requestedBy !== null ? filter.requestedBy : undefined,
              },
            },
          }),
        ...(requestedBy?.referenceId &&
          requestedBy?.referenceId !== undefined &&
          requestedBy?.referenceId !== null &&
          requestedBy?.referenceId !== "" && {
            requestedByConnection: {
              edge: {
                isDeleted: false,
              },
              node: {
                referenceId: requestedBy?.referenceId,
              },
            },
          }),
        ...(filter &&
          filter.issueRequestType &&
          filter.issueRequestType !== undefined &&
          filter.issueRequestType !== null &&
          filter.issueRequestType.length > 0 && {
            issueRequestTypeConnection_SOME: {
              edge: {
                isDeleted: false,
              },
              node: {
                code_IN: filter.issueRequestType,
              },
            },
          }),
        ...(filter &&
          filter.additionalSupportRequestType &&
          filter.additionalSupportRequestType !== undefined &&
          filter.additionalSupportRequestType !== null && {
            additionalSupportRequestType: {
              code: filter.additionalSupportRequestType,
            },
          }),
        ...(filter &&
          filter.priority &&
          filter.priority !== undefined &&
          filter.priority !== null && {
            priorityConnection_SOME: {
              edge: {
                isDeleted: false,
              },
              node: {
                code: filter.priority,
              },
            },
          }),
        ...(filter &&
          filter.taskType &&
          filter.taskType !== undefined &&
          filter.taskType !== null && {
            taskType_SOME: {
              code: filter.taskType,
            },
          }),
        ...(filter &&
          filter?.createdBy != null &&
          String(filter.createdBy).trim() !== "" && {
            createdByConnection: {
              edge: {
                isDeleted: false,
              },
              node: {
                referenceId: String(filter.createdBy).trim(),
              },
            },
          }),

        ...(filter &&
          filter?.closedAt &&
          filter?.closedAt !== undefined &&
          filter?.closedAt !== null && {
            workSpaceCurrrentStateConnection_SOME: {
              edge: {
                endDate_GTE: convertToUTCDateTime(filter.closedAt[0], timeZone),
                endDate_LTE: convertToUTCDateTime(filter.closedAt[1], timeZone),
              },
            },
          }),
      },
      notesConnectionWhere2: {
        edge: {
          isDeleted: false,
        },
        node: {
          isDeleted: false,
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
      rootCauseConnectionWhere2: {
        edge: {
          isDeleted: false,
        },
        node: {
          isDeleted: false,
          language: language,
        },
      },
      workSpaceCurrrentStateConnectionWhere2: {
        edge: {
          isDeleted: false,
          hasAssignedToUser:
            tabLabel !== ComplaintTabLabel.OurComplaints && tabLabel !== TabLabel.ApproveTasks
              ? hasAssignedToUser
              : undefined,
          // isGroupSelected: helpDeskTabType === HelpDeskTabType.OurIssues ? true : undefined,
          NOT: {
            endDate: taskFinishedStatus ? "1971-01-01T00:00:00" : undefined,
          },
        },
        node: {
          id_IN: taskFinishedStatus
            ? filter?.assignedUser != null && String(filter.assignedUser).trim() !== ""
              ? memoizedTaskIDsAndStateIDs?.stateIds
              : filter?.status != null
                ? [filter.status]
                : undefined
            : filter?.assignedUser != null && String(filter.assignedUser).trim() !== ""
              ? memoizedTaskIDsAndStateIDs?.stateIds
              : taskAssignStatus === TaskAssignStatus.MyTasks
                ? memoizedTaskIDsAndStateIDs?.stateIds
                : taskAssignStatus === TaskAssignStatus.OurTasks || taskAssignStatus === TaskAssignStatus.AllTasks
                  ? memoizedOurTaskIDsAndStateIDs?.stateIds
                  : undefined,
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
          referenceId:
            filter && filter.requestedSpaces && filter.requestedSpaces !== null ? filter.requestedSpaces : undefined,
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
      originatedByWhere2: {
        isDeleted: false,
      },
      issueRequestTypeConnectionWhere2: {
        edge: {
          isDeleted: false,
        },
        node: {
          isDeleted: false,
          language: language,
        },
      },
      taskGeneralsConnectionWhere2: {
        id_IN:
          taskAssignStatus === TaskAssignStatus.AllTasks
            ? undefined
            : taskFinishedStatus
              ? filter?.assignedUser != null && String(filter.assignedUser).trim() !== ""
                ? memoizedTaskIDsAndStateIDs?.taskIds
                : undefined
              : filter?.assignedUser != null && String(filter.assignedUser).trim() !== ""
                ? memoizedTaskIDsAndStateIDs?.taskIds
                : taskAssignStatus === TaskAssignStatus.MyTasks
                  ? memoizedTaskIDsAndStateIDs?.taskIds
                  : taskAssignStatus === TaskAssignStatus.OurTasks ||
                      taskAssignStatus === (TaskAssignStatus.AllTasks as TaskAssignStatus)
                    ? memoizedOurTaskIDsAndStateIDs?.taskIds
                    : undefined,
        isDeleted: false,
        taskType_SOME: {
          code_IN: taskTypes || TaskType.Complaint,
        },
        originatedBy_SOME:
          taskAssignStatus === TaskAssignStatus.AllTasks
            ? {
                taskType_SOME: {
                  code: TaskType.Issue,
                },
              }
            : undefined,
        // yeniiiiiii
        taskCode_MATCHES:
          filter && filter.taskCode && filter.taskCode !== "" && filter.taskCode !== null
            ? `(?i).*${escapeRegExp(filter.taskCode)}.*`
            : undefined,
        createdAt_GTE:
          filter?.createdAt &&
          Array.isArray(filter.createdAt) &&
          filter.createdAt.length >= 2 &&
          filter.createdAt[0] != null &&
          filter.createdAt[1] != null
            ? convertToUTCDateTime(String(filter.createdAt[0]), timeZone)
            : undefined,
        createdAt_LTE:
          filter?.createdAt &&
          Array.isArray(filter.createdAt) &&
          filter.createdAt.length >= 2 &&
          filter.createdAt[0] != null &&
          filter.createdAt[1] != null
            ? convertToUTCDateTime(String(filter.createdAt[1]), timeZone)
            : undefined,

        description_MATCHES:
          filter && filter.summary && filter.summary !== "" && filter.summary !== null
            ? `(?i).*${escapeRegExp(filter.summary)}.*`
            : undefined,

        parentWorkSpace_SOME: {
          id: defaultWorkSpace?.id ? defaultWorkSpace?.id : null,
          isDeleted: false,
        },

        workSpaceCurrrentStateConnection_SOME:
          tabLabel === ComplaintTabLabel.MyComplaints
            ? {
                edge: {
                  isDeleted: false,
                  hasDone: taskFinishedStatus ? true : false,
                  hasAssignedToUser: hasAssignedToUser,
                  NOT: {
                    endDate: taskFinishedStatus ? "1971-01-01T00:00:00" : undefined,
                  },
                  ...(filter?.assignedGroup != null ? { selectedUserGroupId: filter.assignedGroup } : {}),
                },
              }
            : tabLabel === ComplaintTabLabel.OurComplaints
              ? {
                  edge: {
                    isCanceled: false,
                    isDeleted: false,
                    //isGroupSelected: true, sla için başa dönen task görünmediği için kaldırıldı.
                    ...(showAssignedTaskInGroupList ? {} : { hasAssignedToUser: false }),
                  },
                }
              : tabLabel === TabLabel.ApproveTasks
                ? {
                    edge: {
                      isDeleted: false,
                      isCanceled: false,
                      hasDone: true,
                      hasApproved: false,
                      hasAssignedToUser: true,
                    },
                    node: {
                      isDeleted: false,
                      willApproveByUserGroupsConnection_SOME: {
                        node: {
                          isDeleted: false,
                          hasMemberUsersConnection_SOME: {
                            node: {
                              isDeleted: false,
                              referenceId: sessionUser,
                            },
                            edge: {
                              isDeleted: false,
                            },
                          },
                        },
                        edge: {
                          isDeleted: false,
                        },
                      },
                    },
                  }
                : undefined,

        ...(tabLabel === ComplaintTabLabel.CompletedComplaints
          ? { finished: true, rejected: false }
          : tabLabel === ComplaintTabLabel.RejectedComplaints
            ? { finished: true, rejected: true }
            : { finished: false }),

        ...((tabLabel === ComplaintTabLabel.CompletedComplaints ||
          tabLabel === ComplaintTabLabel.RejectedComplaints) && {
          workSpaceCurrrentStateConnection_SOME: {
            edge: {
              isDeleted: false,
              ...(tabLabel === ComplaintTabLabel.CompletedComplaints &&
                filter?.assignedGroup != null && { selectedUserGroupId: filter.assignedGroup }),
              endDate_GTE: convertToUTCDateTime(
                (() => {
                  const today = new Date();
                  const year = today.getFullYear();
                  const month = String(today.getMonth() + 1).padStart(2, "0");
                  const day = String(today.getDate()).padStart(2, "0");
                  return `${year}-${month}-${day}T00:00:00`;
                })(),
                timeZone,
              ),
              endDate_LT: convertToUTCDateTime(
                (() => {
                  const tomorrow = new Date();
                  tomorrow.setDate(tomorrow.getDate() + 1);
                  const year = tomorrow.getFullYear();
                  const month = String(tomorrow.getMonth() + 1).padStart(2, "0");
                  const day = String(tomorrow.getDate()).padStart(2, "0");
                  return `${year}-${month}-${day}T00:00:00`;
                })(),
                timeZone,
              ),
            },
            ...(filter?.status != null && { node: { id: filter.status } }),
          },
        }),

        ...(filter &&
          filter?.requestedSpaces &&
          filter?.requestedSpaces !== undefined &&
          filter?.requestedSpaces !== null && {
            requestedSpacesConnection_SOME: {
              edge: {
                isDeleted: false,
              },
              node: {
                isDeleted: false,
                referenceId:
                  filter.requestedSpaces && filter.requestedSpaces !== null ? filter.requestedSpaces : undefined,
              },
            },
          }),
        ...(filter &&
          filter.requestedSpacesMultiple &&
          filter.requestedSpacesMultiple !== undefined &&
          filter.requestedSpacesMultiple !== null &&
          filter.requestedSpacesMultiple.length > 0 && {
            requestedSpacesConnection_SOME: {
              edge: {
                isDeleted: false,
              },
              node: {
                referenceId_IN: filter.requestedSpacesMultiple,
              },
            },
          }),
        ...(filter &&
          (!requestedBy ||
            (requestedBy?.referenceId === null && requestedBy?.referenceId === undefined) ||
            requestedBy?.referenceId === "") &&
          filter.requestedBy &&
          filter.requestedBy !== undefined &&
          filter.requestedBy !== null && {
            requestedByConnection: {
              edge: {
                isDeleted: false,
              },
              node: {
                referenceId: filter.requestedBy && filter.requestedBy !== null ? filter.requestedBy : undefined,
              },
            },
          }),
        ...(requestedBy?.referenceId &&
          requestedBy?.referenceId !== undefined &&
          requestedBy?.referenceId !== null &&
          requestedBy?.referenceId !== "" && {
            requestedByConnection: {
              edge: {
                isDeleted: false,
              },
              node: {
                referenceId: requestedBy?.referenceId,
              },
            },
          }),
        ...(filter &&
          filter.issueRequestType &&
          filter.issueRequestType !== undefined &&
          filter.issueRequestType !== null &&
          filter.issueRequestType.length > 0 && {
            issueRequestTypeConnection_SOME: {
              edge: {
                isDeleted: false,
              },
              node: {
                code_IN: filter.issueRequestType,
              },
            },
          }),
        ...(filter &&
          filter.additionalSupportRequestType &&
          filter.additionalSupportRequestType !== undefined &&
          filter.additionalSupportRequestType !== null && {
            additionalSupportRequestType: {
              code: filter.additionalSupportRequestType,
            },
          }),
        ...(filter &&
          filter.priority &&
          filter.priority !== undefined &&
          filter.priority !== null && {
            priorityConnection_SOME: {
              edge: {
                isDeleted: false,
              },
              node: {
                code: filter.priority,
              },
            },
          }),
        ...(filter &&
          filter.taskType &&
          filter.taskType !== undefined &&
          filter.taskType !== null && {
            taskType_SOME: {
              code: filter.taskType,
            },
          }),
        ...(filter &&
          filter?.createdBy != null &&
          String(filter.createdBy).trim() !== "" && {
            createdByConnection: {
              edge: {
                isDeleted: false,
              },
              node: {
                referenceId: String(filter.createdBy).trim(),
              },
            },
          }),
        ...(filter &&
          filter?.closedAt &&
          filter?.closedAt !== undefined &&
          filter?.closedAt !== null && {
            workSpaceCurrrentStateConnection_SOME: {
              edge: {
                endDate_GTE: convertToUTCDateTime(filter.closedAt[0], timeZone),
                endDate_LTE: convertToUTCDateTime(filter.closedAt[1], timeZone),
              },
            },
          }),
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
      originatedByInConnectionWhere2: {
        edge: {
          isDeleted: false,
        },
        node: {
          isDeleted: false,
        },
      },
      originatedByConnectionWhere2: {
        edge: {
          isDeleted: false,
        },
        node: {
          isDeleted: false,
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
      subSlaExtendedTimeConnectionWhere3: {
        edge: {
          isDeleted: false,
          isCanceled: false,
        },
        node: {
          isDeleted: false,
          isCanceled: false,
        },
      },
      subSlaConnectionWhere3: {
        edge: {
          isDeleted: false,
          isCanceled: false,
        },
        node: {
          isDeleted: false,
          isCanceled: false,
        },
      },
      parentOfSlaConnectionWhere2: {
        edge: {
          isDeleted: false,
          isCanceled: false,
        },
        node: {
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
      sort: [
        {
          edge: {
            startDate: SortDirection.Desc,
          },
        },
      ],

      options: {
        limit: lazyParams?.rows,
        offset: lazyParams?.first,
        sort: [
          {
            [`${lazyParams.sortField}`]: lazyParams.sortOrder === 1 ? SortDirection.Asc : SortDirection.Desc,
          },
        ],
      },
    },
    skip: taskIDsAndStateIDsLoading || ourTaskIDsAndStateIDsLoading,
  });

  // Lazy query for workspace states
  const [getWorkSpaceStates, { loading: workSpaceStatesLoading, error: workSpaceStatesError }] =
    useWorkSpaceWorkFlowStatesConnectionLazyQuery();

  // State to store workspace states data
  const [workSpaceStatesData, setWorkSpaceStatesData] = useState<any>(null);

  // Call the lazy query when tasks data changes
  useEffect(() => {
    if (allTasksData?.taskGenerals && !workSpaceStatesLoading) {
      // Extract state IDs and task IDs from the tasks data
      const stateIds = allTasksData.taskGenerals
        .flatMap((task: any) => task?.workSpaceCurrrentStateConnection?.edges?.map((edge: any) => edge?.node?.id))
        .filter(Boolean);

      const taskIds = allTasksData.taskGenerals.map((task: any) => task.id);

      if (stateIds.length > 0) {
        getWorkSpaceStates({
          variables: {
            where: {
              id_IN: stateIds,
              isDeleted: false,
              // Add the same workspace state filters from the main query
              ...(tabLabel !== ComplaintTabLabel.CompletedComplaints
                ? {
                    NOT: {
                      AND: [
                        {
                          isFinalState: true,
                        },
                      ],
                    },
                  }
                : {
                    AND: [
                      {
                        isFinalState: true,
                      },
                    ],
                  }),
              // Add approval filters for approve issues
              ...(tabLabel === TabLabel.ApproveTasks && {
                willApproveByUserGroupsConnection_SOME: {
                  node: {
                    isDeleted: false,
                    hasMemberUsersConnection_SOME: {
                      node: {
                        isDeleted: false,
                        referenceId: sessionUser,
                      },
                      edge: {
                        isDeleted: false,
                      },
                    },
                  },
                  edge: {
                    isDeleted: false,
                  },
                },
              }),
              // Add status filter if specified
              ...(filter?.status &&
                filter?.status !== undefined &&
                filter?.status !== null && {
                  id: filter.status,
                }),
            },
            assignedUserConnectionWhere2: {
              edge: {
                taskId_IN: taskIds,
                isDeleted: false,
                // Copy only valid fields for AssignedtoPropertiesWhere schema
                ...(tabLabel === ComplaintTabLabel.MyComplaints
                  ? {
                      hasDone: taskFinishedStatus ? true : false,
                    }
                  : tabLabel === ComplaintTabLabel.OurComplaints
                    ? {
                        isCanceled: false,
                      }
                    : tabLabel === TabLabel.ApproveTasks
                      ? {
                          hasDone: true,
                          isCanceled: false,
                          hasApproved: false,
                        }
                      : {
                          hasDone: false,
                        }),
              },
            },
          },
        })
          .then((result) => {
            // Set the state with the query result data
            if (result.data) {
              setWorkSpaceStatesData(result.data);
            }
          })
          .catch((error) => {
            console.error("Error fetching workspace states:", error);
            setWorkSpaceStatesData(null);
          });
      } else {
        // Clear state if no stateIds
        setWorkSpaceStatesData(null);
      }
    }
  }, [allTasksData, tabLabel, sessionUser, hasAssignedToUser, filter?.status]);

  // Helper function to get assigned users for a task (similar to OpenWorkOrder)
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

  const mappedTasks = (tasksData: any) => {
    let mappedTasks = tasksData?.taskGenerals?.map((task: any) => {
      const taskId = task.id;

      // Get the original state connection data
      const originalStateConnection = task.workSpaceCurrrentStateConnection?.edges?.[0];
      const stateId = originalStateConnection?.node?.id;

      // Get assigned users for this task (similar to OpenWorkOrder)
      const assignedUsers = getAssignedUsersForTask(taskId.toString());

      // Extract reference IDs from assigned users
      const matchedAssignUserReferenceIds = assignedUsers.map((user: any) => user.referenceId).filter(Boolean);

      const requestedSpaceReferenceIds =
        task?.requestedSpacesConnection?.edges?.map((edge: any) => edge?.node?.referenceId).filter(Boolean) || [];

      const requestedByReferenceIds =
        task?.requestedByConnection?.edges?.map((edge: any) => edge?.node?.referenceId).filter(Boolean) || [];

      // const assignGroupIds =
      //   task?.workSpaceCurrrentStateConnection?.edges?.map((edge: any) => +edge?.selectedUserGroupId).filter(Boolean) ||
      //   [];

      const assignGroupIds =
        [task?.workSpaceCurrrentStateConnection?.edges?.[0]?.selectedUserGroupId].filter(Boolean) || [];

      const requestedComponentReferenceIds =
        task?.requestedComponentsConnection?.edges?.map((edge: any) => edge?.node?.referenceId).filter(Boolean) || [];

      const createdByReferenceIds =
        task?.createdByConnection?.edges?.map((edge: any) => edge?.node?.referenceId).filter(Boolean) || [];

      const issueRequestTypeCodes =
        task?.issueRequestTypeConnection?.edges?.map((edge: any) => edge?.node?.code).filter(Boolean) || [];

      return {
        id: task?.id,
        name: task?.name,
        description: task?.description,
        timeZone: task?.timeZone,
        priority: task?.priorityConnection?.edges[0]?.node,
        requestType: task?.requestTypeConnection?.edges[0]?.node,
        requestedBy: requestedByReferenceIds,
        requestedComponents: requestedComponentReferenceIds,
        requestedSpaces: requestedSpaceReferenceIds,
        woCategory: task?.woCategoryConnection?.edges[0]?.node,
        currentState: task?.workSpaceCurrrentStateConnection?.edges[0]?.node,
        currentStateEdge: originalStateConnection,
        approveState: task?.workSpaceCurrrentStateConnection,
        workflow: task?.workSpaceDependedOnConnection?.edges[0]?.node,
        taskType: task?.taskType?.[0]?.name, //todo rthis line after fizing other pages to the taskTypeObject
        taskTypeObject: task?.taskType?.[0],
        taskNo: task?.taskNo,
        taskCode: task?.taskCode,
        notes: task?.notesConnection?.edges?.map((note: any) => {
          return {
            id: note?.node?.id,
            note: note?.node?.note,
            noteDate: note?.node?.noteDate,
            userReferenceId: note?.node?.owner?.[0]?.referenceId,
          };
        }),
        documents: task?.documentsConnection?.edges?.map((doc: any) => {
          return {
            ...doc?.node,
          };
        }),
        subSla: task?.subSla,
        expectedSubSlaEndTime: task?.subSlaOutConnection?.edges[0]?.expectedEndTime,
        assignUser: matchedAssignUserReferenceIds, // Store the actual user objects like OpenWorkOrder
        assignGroup: assignGroupIds,
        workspace: task?.parentWorkSpace,
        createdAt: task?.createdAt,
        originatedBy: task?.originatedBy,
        createdBy: createdByReferenceIds,
        issueRequestType: task?.issueRequestTypeConnection?.edges?.[0]?.node,
        issueRequestTypeMultiple: issueRequestTypeCodes,
        closedAt: task?.workSpaceCurrrentStateConnection?.edges?.[0]?.endDate,
        originatedByIn: task?.originatedByInConnection?.edges?.map((edge: any) => {
          return {
            id: edge?.node?.id,
            name: edge?.node?.name,
            taskCode: edge?.node?.taskCode,
          };
        }),
        originatedByOut: task?.originatedByConnection?.edges?.map((edge: any) => {
          return {
            id: edge?.node?.id,
            name: edge?.node?.name,
            taskCode: edge?.node?.taskCode,
          };
        }),
        rootCauseDescription: task?.rootCauseDescription,
        rootCauses: task?.rootCauseConnection?.edges?.map((edge: any) => {
          return {
            rootCausesName: edge?.node?.upperRootCause?.[0]?.name
              ? edge?.node?.upperRootCause?.[0]?.name + " >> " + edge?.node?.name
              : edge?.node?.name,
          };
        }),
        taskFinishedStatus: task?.finished,
        canceledByRequester: task?.canceledByRequester,
        call: task?.callConnection?.edges?.map((edge: any) => edge?.node) || [],
        sla: {
          ...task?.slaConnection?.edges?.[0]?.node,
          slaCalculationPenaltyRate: task?.slaConnection?.edges?.[0]?.slaCalculationPenaltyRate,
          slaCalculationErrorScore: task?.slaConnection?.edges?.[0]?.slaCalculationErrorScore,
        },
        slaCountDown: (() => {
          const result: any = {
            fxpp: null,
            rspp: null,
          };

          // Get current state ID and start date
          const currentStateId = task?.workSpaceCurrrentStateConnection?.edges?.[0]?.node?.id;
          const currentStateStartDate = task?.workSpaceCurrrentStateConnection?.edges?.[0]?.startDate;

          // Process subSlaConnection edges
          task?.subSlaConnection?.edges?.forEach((edge: any) => {
            const subSlaType = edge?.node?.subSlaType?.toLowerCase();
            if (subSlaType === "fxpp" || subSlaType === "rspp") {
              // Check if current state is a block state for this subSla
              const blockStates =
                edge?.node?.parentOfSlaConnection?.edges?.[0]?.node?.blockStatesConnection?.edges || [];
              const isBlockState = blockStates.some((blockEdge: any) => blockEdge?.node?.id === currentStateId);

              result[subSlaType] = {
                name: edge?.node?.name,
                subSlaType: edge?.node?.subSlaType,
                time: edge?.node?.time,
                id: edge?.node?.id,
                blockStatesTime: edge?.blockStatesTime,
                delayPeriod: edge?.delayPeriod,
                expectedEndTime: edge?.expectedEndTime,
                isDone: edge?.isDone,
                isSucces: edge?.isSucces,
                realTime: edge?.realTime,
                subSlaEndDate: edge?.subSlaEndDate,
                subSlaStartDate: edge?.subSlaStartDate,
                extendedTime: null,
                deliveredTime: null,
                totalTime: edge?.node?.time,
                isBlockState: isBlockState,
                currentStateStartDate: currentStateStartDate,
              };
            }
          });

          // Process subSlaExtendedTimeConnection edges to add extendedTime and deliveredTime
          task?.subSlaExtendedTimeConnection?.edges?.forEach((extendedEdge: any) => {
            const extendedSubSlaId = extendedEdge?.node?.subSlaConnection?.edges?.[0]?.node?.id;
            const extendedTime = extendedEdge?.node?.time;
            const deliveredTime = extendedEdge?.node?.deliveredTime;

            // Find matching subSla in result and update extendedTime, deliveredTime, and totalTime
            Object.keys(result).forEach((key) => {
              if (result[key] && result[key].id === extendedSubSlaId) {
                result[key].extendedTime = extendedTime;
                result[key].deliveredTime = deliveredTime;
                // Calculate totalTime: if deliveredTime exists, sum it with time, otherwise just use time
                result[key].totalTime = deliveredTime
                  ? sumTimeStrings(result[key].time, deliveredTime)
                  : result[key].time;
              }
            });
          });

          return result;
        })(),
        additionalSupportRequestType:
          task?.additionalSupportRequestTypeConnection?.edges?.map((edge: any) => {
            return edge?.node;
          }) || [],
      };
    });

    return mappedTasks;
  };

  const memoizedTasks = useMemo(() => mappedTasks(allTasksData), [allTasksData, lazyParams, workSpaceStatesData]);

  // Get requestedSpace information

  const allRequestedSpaceReferenceIds = useMemo(() => {
    return allTasksData?.taskGenerals?.flatMap((task: any) => {
      return task?.requestedSpacesConnection?.edges?.map((edge: any) => +edge?.node?.referenceId).filter(Boolean) || [];
    });
  }, [allTasksData]);

  const { data: requestedSpaceData, loading: spacesLoading } = useGetSpacesByIdMultiple(
    allRequestedSpaceReferenceIds || [],
  );

  const getSpaceData = (spaceReferenceId: string) => {
    return requestedSpaceData?.find((space) => space.space.id === Number(spaceReferenceId)) || null;
  };

  // Get requestedBy user information

  const allRequestedByReferenceIds = useMemo(() => {
    return allTasksData?.taskGenerals?.flatMap((task: any) => {
      return task?.requestedByConnection?.edges?.map((edge: any) => edge?.node?.referenceId).filter(Boolean) || [];
    });
  }, [allTasksData]);

  const { data: requestedByData, loading: requestedByLoading } = useGetUsersByIdMultiple(
    allRequestedByReferenceIds || [],
  );

  const getRequestedByData = (userReferenceId: string) => {
    return requestedByData?.find((user) => user.referenceId === userReferenceId) || null;
  };

  // Get assign user information

  const allAssignUserReferenceIds = useMemo(() => {
    return allTasksData?.taskGenerals?.flatMap((task: any) => {
      const assignedUsers = getAssignedUsersForTask(task.id.toString());

      return assignedUsers.map((user: any) => user.referenceId).filter(Boolean);
    });
  }, [allTasksData, workSpaceStatesData]);

  const { data: assignUserData, loading: assignUserLoading } = useGetUsersByIdMultiple(allAssignUserReferenceIds || []);

  const getAssignUserData = (userReferenceId: string) => {
    return assignUserData?.find((user) => user.referenceId === userReferenceId) || null;
  };

  // Get assignGroup information

  const allAssignGroupIds = useMemo(() => {
    if (!allTasksData?.taskGenerals) {
      return [];
    }
    const ids = allTasksData.taskGenerals.flatMap((task: any) => {
      return (
        task?.workSpaceCurrrentStateConnection?.edges?.map((edge: any) => +edge?.selectedUserGroupId).filter(Boolean) ||
        []
      );
    });
    return ids;
  }, [allTasksData]);

  const {
    data: assignGroupData,
    loading: assignGroupLoading,
    error: assignGroupError,
  } = useGetWSGroupByIdMultiple(allAssignGroupIds || []);

  const getAssignGroupData = (assignGroupId: string) => {
    const numericId = Number(assignGroupId);

    // Flatten all user groups from all workspaces
    const allGroups =
      assignGroupData?.flatMap((workspace: any) => workspace.usingWorkspaceAsUserGroupUserGroups || []) || [];

    const result = allGroups.find((group: any) => group.id == numericId) || null;
    return result;
  };

  // Get requestedComponent information
  const allRequestedComponentReferenceIds = useMemo(() => {
    return allTasksData?.taskGenerals?.flatMap((task: any) => {
      return (
        task?.requestedComponentsConnection?.edges?.map((edge: any) => +edge?.node?.referenceId).filter(Boolean) || []
      );
    });
  }, [allTasksData]);

  const { data: requestedComponentData, loading: requestedComponentLoading } = useGetAssetComponentsByIdMultiple(
    allRequestedComponentReferenceIds || [],
  );

  const getRequestedComponentData = (componentReferenceId: string) => {
    return requestedComponentData?.find((component) => component.id === Number(componentReferenceId)) || null;
  };

  // Get createdBy information
  const allCreatedByReferenceIds = useMemo(() => {
    return allTasksData?.taskGenerals?.flatMap((task: any) => {
      return task?.createdByConnection?.edges?.map((edge: any) => edge?.node?.referenceId).filter(Boolean) || [];
    });
  }, [allTasksData]);

  const { data: createdByData, loading: createdByLoading } = useGetUsersByIdMultiple(allCreatedByReferenceIds || []);

  const getCreatedByData = (userReferenceId: string) => {
    return createdByData?.find((user) => user.referenceId === userReferenceId) || null;
  };

  // Get issueRequestType information
  const allIssueRequestTypeCodes = useMemo(() => {
    return allTasksData?.taskGenerals?.flatMap((task: any) => {
      return task?.issueRequestTypeConnection?.edges?.map((edge: any) => edge?.node?.code).filter(Boolean) || [];
    });
  }, [allTasksData]);

  const { data: issueRequestTypeData, loading: issueRequestTypeLoading } = useGetWorkorderIssueRequestTypeMultiple(
    allIssueRequestTypeCodes || [],
  );

  const getIssueRequestTypeData = (issueRequestTypeCode: string) => {
    return (
      issueRequestTypeData?.find((issueRequestType: any) => issueRequestType?.code === issueRequestTypeCode) || null
    );
  };

  // Get noteUser information
  const allNoteUserReferenceIds = useMemo(() => {
    return allTasksData?.taskGenerals?.flatMap((task: any) => {
      return task?.notesConnection?.edges
        ?.map((noteEdge: any) => noteEdge?.node?.owner?.[0]?.referenceId)
        .filter(Boolean);
    });
  }, [allTasksData]);

  const { data: noteUserData, loading: noteUserLoading } = useGetUsersByIdMultiple(allNoteUserReferenceIds || []);

  const getNoteUserData = (userReferenceId: string) => {
    return noteUserData?.find((user) => user.referenceId === userReferenceId) || null;
  };

  const finalMappedTasks = useMemo(() => {
    return Array.isArray(memoizedTasks)
      ? memoizedTasks.map((task: any) => {
          const requestedSpaces = task.requestedSpaces?.map((spaceReferenceId: string) => {
            return getSpaceData(spaceReferenceId);
          });

          const requestedBy = task.requestedBy?.map((userReferenceId: string) => {
            return getRequestedByData(userReferenceId);
          });

          // assignUser is already an array of user objects from getAssignedUsersForTask
          const assignUser = task.assignUser?.map((user: any) => {
            return getAssignUserData(user);
          });

          const assignGroup = task.assignGroup?.map((groupId: any) => {
            return getAssignGroupData(groupId.toString());
          });

          const requestedComponents = task.requestedComponents?.map((componentReferenceId: string) => {
            return getRequestedComponentData(componentReferenceId);
          });

          const createdBy = task.createdBy?.map((userReferenceId: string) => {
            return getCreatedByData(userReferenceId);
          });

          const issueRequestTypeMultiple = task.issueRequestTypeMultiple?.map((issueRequestTypeCode: string) => {
            return getIssueRequestTypeData(issueRequestTypeCode);
          });

          const notes = task.notes?.map((note: any) => {
            return {
              ...note,
              user: getNoteUserData(note.userReferenceId),
            };
          });

          return {
            ...task,
            requestedSpaces: requestedSpaces,
            requestedBy: requestedBy,
            assignUser: assignUser,
            assignGroup: assignGroup,
            requestedComponents: requestedComponents,
            createdBy: createdBy,
            issueRequestTypeMultiple: issueRequestTypeMultiple,
            notes: notes,
          };
        })
      : [];
  }, [
    memoizedTasks,
    requestedSpaceData,
    requestedByData,
    assignGroupData,
    requestedComponentData,
    createdByData,
    workSpaceStatesData,
    assignUserData,
    issueRequestTypeData,
    noteUserData,
  ]);

  const mappedTasksTotalCount = (tasksData: any) => {
    let totalCount = tasksData?.taskGeneralsConnection?.totalCount;
    return totalCount;
  };

  const memoizedTasksTotalCount = useMemo(() => mappedTasksTotalCount(allTasksData), [allTasksData]);

  const refetchTasks = () => {
    refetchAllTasks();
    refetchOurTaskIDsAndStateIDs();
    refetchTaskIDsAndStateIDs();
    if (taskAssignStatus === TaskAssignStatus.MyTasks) {
      refetchTaskIDsAndStateIDs();
    } else if (taskAssignStatus === TaskAssignStatus.OurTasks || taskAssignStatus === TaskAssignStatus.AllTasks) {
      refetchOurTaskIDsAndStateIDs();
    }
    // Refetch workspace states if they were loaded
    if (workSpaceStatesData && allTasksData?.taskGenerals) {
      const stateIds = allTasksData.taskGenerals
        .flatMap((task: any) => task?.workSpaceCurrrentStateConnection?.edges?.map((edge: any) => edge?.node?.id))
        .filter(Boolean);

      const taskIds = allTasksData.taskGenerals.map((task: any) => task.id);

      getWorkSpaceStates({
        variables: {
          where: {
            id_IN: stateIds,
            isDeleted: false,
            // Add the same workspace state filters from the main query
            ...(tabLabel !== ComplaintTabLabel.CompletedComplaints
              ? {
                  NOT: {
                    AND: [
                      {
                        isFinalState: true,
                      },
                    ],
                  },
                }
              : {
                  AND: [
                    {
                      isFinalState: true,
                    },
                  ],
                }),
            // Add approval filters for approve issues
            ...(tabLabel === TabLabel.ApproveTasks && {
              willApproveByUserGroupsConnection_SOME: {
                node: {
                  isDeleted: false,
                  hasMemberUsersConnection_SOME: {
                    node: {
                      isDeleted: false,
                      referenceId: sessionUser,
                    },
                    edge: {
                      isDeleted: false,
                    },
                  },
                },
                edge: {
                  isDeleted: false,
                },
              },
            }),
            // Add status filter if specified
            ...(filter?.status &&
              filter?.status !== undefined &&
              filter?.status !== null && {
                id: filter.status,
              }),
          },
          assignedUserConnectionWhere2: {
            edge: {
              taskId_IN: taskIds,
              isDeleted: false,
              // Copy only valid fields for AssignedtoPropertiesWhere schema
              ...(tabLabel === ComplaintTabLabel.MyComplaints
                ? {
                    hasDone: taskFinishedStatus ? true : false,
                  }
                : tabLabel === ComplaintTabLabel.OurComplaints
                  ? {
                      isCanceled: false,
                    }
                  : tabLabel === TabLabel.ApproveTasks
                    ? {
                        hasDone: true,
                        isCanceled: false,
                        hasApproved: false,
                      }
                    : {
                        hasDone: false,
                      }),
            },
          },
        },
      })
        .then((result) => {
          // Set the state with the query result data
          if (result.data) {
            setWorkSpaceStatesData(result.data);
          }
        })
        .catch((error) => {
          console.error("Error refetching workspace states:", error);
          setWorkSpaceStatesData(null);
        });
    }
  };

  // Socket functionality
  const { socketController } = useSocket();
  const [isRefetchingBySocket, setIsRefetchingBySocket] = useState(false);
  const debounceTimerRef = useRef<NodeJS.Timeout | null>(null);
  const refetchTasksRef = useRef<(() => void) | null>(null);
  const DEBOUNCE_DELAY = 1000; // 1 second debounce

  // Store refetchTasks in ref so it can be used in debounced callback
  useEffect(() => {
    refetchTasksRef.current = refetchTasks;
  }, [refetchTasks]);

  // Debounced refetch function
  const debouncedRefetch = useCallback(() => {
    if (debounceTimerRef.current) {
      clearTimeout(debounceTimerRef.current);
    }

    debounceTimerRef.current = setTimeout(() => {
      setIsRefetchingBySocket(true);
      if (refetchTasksRef.current) {
        refetchTasksRef.current();
      }
      // Reset loading state after a short delay to allow queries to start
      // The actual loading will be handled by individual query loading states
      setTimeout(() => {
        setIsRefetchingBySocket(false);
      }, 200);
    }, DEBOUNCE_DELAY);
  }, []);

  // Join task-list channel
  useEffect(() => {
    if (socketController?.socket) {
      socketController.joinChannel("task-list");

      return () => {
        socketController.leaveChannel("task-list");
      };
    }
  }, [socketController?.socket]);

  // Listen for task-created events
  useSocketListener("task-created", (data: any) => {
    console.log("Task created event received:", data);
    debouncedRefetch();
  });

  // Listen for task-updated events
  useSocketListener("task-updated", (data: any) => {
    console.log("Task updated event received:", data);
    debouncedRefetch();
  });

  // Cleanup debounce timer on unmount
  useEffect(() => {
    return () => {
      if (debounceTimerRef.current) {
        clearTimeout(debounceTimerRef.current);
      }
    };
  }, []);

  return {
    finalMappedTasks,
    memoizedTasks,
    memoizedTasksTotalCount,
    refetchAllTasks,
    memoizedTaskIDsAndStateIDs,
    taskIDsAndStateIDsError,
    tasksLoading: isRefetchingBySocket
      ? false
      : tabLabel === ComplaintTabLabel.MyComplaints
        ? taskIDsAndStateIDsLoading || allTasksLoading
        : tabLabel === ComplaintTabLabel.OurComplaints
          ? ourTaskIDsAndStateIDsLoading || allTasksLoading
          : allTasksLoading,
    tasksError: taskIDsAndStateIDsError || allTasksError,
    refetchTasks: refetchTasks,
    // New workspace states data
    workSpaceStatesData,
    workSpaceStatesLoading,
    workSpaceStatesError,
    filter,
    setFilter,
    showAssignedTaskInGroupList,
    isRefetchingBySocket,
  };
};

export default useGetIdCardTasks;
