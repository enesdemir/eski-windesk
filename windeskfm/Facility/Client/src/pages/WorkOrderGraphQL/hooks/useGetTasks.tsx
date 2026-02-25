import { SortDirection, SourceModule } from "@/Enums/Common/common.enum";
import { TaskType } from "@/Enums/Workorder/workorder.enum";
import { useOurTasksListQuery } from "@/graphql/queries/workorder/workOrderTaskList.queries.general.hooks";
import {
  useGetUserAssigneeTaskStatesQuery,
  useGetUserGroupTaskStatesQuery,
} from "@/graphql/queries/workorder/workOrderTaskList.queries.hooks";
import { useWorkSpaceWorkFlowStatesConnectionLazyQuery } from "@/graphql/queries/workorder/workOrderTaskList.queries.general.hooks";
import { useEffect, useMemo, useState, useRef, useCallback } from "react";
import { useAppSelector } from "@/app/hook";
import { IFilterTask } from "../components/search/search-for-all-task-type/interfaces";
import { convertToUTCDateTime } from "@/utils/timezone.utils";
import { uniqArray } from "@/utils/array.utils";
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

export enum HelpDeskTabType {
  MyIssues = "MyIssues",
  OurIssues = "OurIssues",
  NewIssues = "NewIssues",
  ConvertedToWorkOrders = "ConvertedToWorkOrders",
  ReferredBackIssues = "ReferredBackIssues",
  CompletedIssues = "CompletedIssues",
  AllOpenIssues = "AllOpenIssues",
  ApproveIssues = "ApproveIssues",
  IssuesWithCompletedWorkOrders = "IssuesWithCompletedWorkOrders",
  WorkOrdersInMyGroup = "WorkOrdersInMyGroup",
  PreviousIssues = "PreviousIssues",
  EndUserMyIssues = "EndUserMyIssues",
  EndUserCompletedIssues = "EndUserCompletedIssues",
}
interface Params {
  taskTypes: TaskType[];
  lazyParams: LazyParams;
  hasAssignedToUser?: boolean;
  taskAssignStatus?: TaskAssignStatus;
  filter?: IFilterTask;
  setFilter?: React.Dispatch<React.SetStateAction<IFilterTask>>;
  taskFinishedStatus?: boolean;
  helpDeskTabType?: HelpDeskTabType;
  requestedBy?: { referenceId: string };
  sourceModule?: SourceModule;
}

const useGetTasks = ({
  taskTypes,
  lazyParams,
  hasAssignedToUser,
  taskAssignStatus,
  filter,
  setFilter,
  taskFinishedStatus,
  helpDeskTabType,
  requestedBy,
  sourceModule,
}: Params) => {
  const language = localStorage.getItem("i18nextLng")?.toString();
  const auth = useAppSelector((state) => state.auth);
  const sessionUser = auth.auth.id;
  const timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone;
  const escapeRegExp = (str: string): string => str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const defaultWorkSpace = useAppSelector((state) => state.defaultWorkSpace.items);

  const showAssignedTaskInGroupList = useFeatureFlag("show_assigned_task_in_group_list");

  useEffect(() => {
    if (
      filter &&
      memoizedOurTaskIDsAndStateIDs?.taskIds?.length &&
      memoizedOurTaskIDsAndStateIDs?.stateIds?.length
    ) {
      refetchAllTasks();
    }
  }, [filter]);

  // const {
  //   data: taskIDsAndStateIDsData,
  //   loading: taskIDsAndStateIDsLoading,
  //   error: taskIDsAndStateIDsError,
  //   refetch: refetchTaskIDsAndStateIDs,
  // } = useGetUserAssigneeTaskStatesQuery({
  //   variables: {
  //     ...(filter?.assignedUser !== undefined &&
  //       filter?.assignedUser !== null && {
  //         userId: filter?.assignedUser,
  //       }),
  //   },
  //   skip: taskAssignStatus !== TaskAssignStatus.MyTasks,
  // });

  // const mappedTaskIDsAndStateIDs = (taskIDsAndStateIDsData: any) => {
  //   let taskIds = taskIDsAndStateIDsData?.getUserAssigneeTaskStates?.id1;
  //   let stateIds = taskIDsAndStateIDsData?.getUserAssigneeTaskStates?.id2;

  //   return { taskIds, stateIds };
  // };

  // const memoizedTaskIDsAndStateIDs = useMemo(
  //   () => mappedTaskIDsAndStateIDs(taskIDsAndStateIDsData),
  //   [taskIDsAndStateIDsData],
  // );

  const {
    data: ourTaskIDsAndStateIDsData,
    loading: ourTaskIDsAndStateIDsLoading,
    error: ourTaskIDsAndStateIDsError,
    refetch: refetchOurTaskIDsAndStateIDs,
  } = useGetUserGroupTaskStatesQuery({
    variables: {},
    skip: !(taskAssignStatus  === TaskAssignStatus.OurTasks),
  });

  


  const mappedOurTaskIDsAndStateIDs = (taskIDsAndStateIDsData: any) => {
    const taskIds = uniqArray(taskIDsAndStateIDsData?.getUserGroupTaskStates?.id1);
    const stateIds = uniqArray(taskIDsAndStateIDsData?.getUserGroupTaskStates?.id2);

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
        // id_IN:
        //   (taskAssignStatus === TaskAssignStatus.OurTasks && memoizedOurTaskIDsAndStateIDs?.taskIds?.length > 0) ?
        //    memoizedOurTaskIDsAndStateIDs?.taskIds: undefined,
    
         isDeleted: false,
        // taskType_SOME: {
        //   code_IN: taskTypes || TaskType.Issue,
        // },


        // originatedBy_SOME:
        //   taskAssignStatus === TaskAssignStatus.AllTasks
        //     ? {
        //         taskType_SOME: {
        //           code: TaskType.Issue,
        //         },
        //       }
        //     : undefined,

        taskCode_MATCHES:
          filter && filter.taskCode && filter.taskCode !== "" && filter.taskCode !== null
            ? `(?i).*${escapeRegExp(filter.taskCode)}.*`
            : undefined,

        createdAt_GTE:
          filter && filter.createdAt && filter.createdAt !== null
            ? convertToUTCDateTime(filter.createdAt[0], timeZone)
            : undefined,
        createdAt_LTE:
          filter && filter.createdAt && filter.createdAt !== null
            ? convertToUTCDateTime(filter.createdAt[1], timeZone)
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
          helpDeskTabType === HelpDeskTabType.MyIssues || helpDeskTabType === HelpDeskTabType.ConvertedToWorkOrders
            ? {
                edge: {
                  isDeleted: false,
                  hasDone: taskFinishedStatus ? true : false,
                  hasAssignedToUser: hasAssignedToUser,
                  NOT: {
                    endDate: taskFinishedStatus ? "1971-01-01T00:00:00" : undefined,
                  },
                },
              }
            : helpDeskTabType === HelpDeskTabType.OurIssues
              ? {
                  edge: {
                    isCanceled: false,
                    isDeleted: false,
                    //isGroupSelected: true, sla için başa dönen task görünmediği için kaldırıldı.
                    ...(showAssignedTaskInGroupList ? {} : { hasAssignedToUser: false }),
                  },
                }
              : helpDeskTabType === HelpDeskTabType.NewIssues
                ? {
                    edge: {
                      isCanceled: false,
                      isDeleted: false,
                      hasDone: false,
                      initial: true,
                      hasAssignedToUser: false,
                    },
                  }
                : helpDeskTabType === HelpDeskTabType.ApproveIssues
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
                  : helpDeskTabType === HelpDeskTabType.AllOpenIssues || filter?.mainStatus === false
                    ? {
                        edge: {
                          hasDone: false,
                        },
                      }
                    : helpDeskTabType === HelpDeskTabType.PreviousIssues
                      ? {}
                      : undefined,

        ...(helpDeskTabType === HelpDeskTabType.PreviousIssues
          ? {}
          : filter?.mainStatus === true ||
              helpDeskTabType === HelpDeskTabType.CompletedIssues ||
              helpDeskTabType === HelpDeskTabType.EndUserCompletedIssues
            ? { finished: true }
            : { finished: false }),

        ...(helpDeskTabType === HelpDeskTabType.CompletedIssues && {
          workSpaceCurrrentStateConnection_SOME: {
            edge: {
              isDeleted: false,
              endDate_GTE: convertToUTCDateTime(new Date().toISOString().split("T")[0] + "T00:00:00", timeZone),
              endDate_LTE: convertToUTCDateTime(new Date().toISOString().split("T")[0] + "T23:59:59", timeZone),
            },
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
          filter?.status &&
          filter?.status !== undefined &&
          filter?.status !== null && {
            workSpaceCurrrentStateConnection_SOME: {
              node: {
                id: filter.status,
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

        ...(() => {
          const conditions: any[] = [];

          // IFM için teknik ve destek taleplerini ayırmak amacıyla eklendi
          if (sourceModule === SourceModule.TechnicalHelpDesk) {
            conditions.push({
              code_MATCHES: "(?i).*tekn[iİ]k.*|.*techn[iİ]c.*",
            });
          } else if (sourceModule === SourceModule.SupportHelpDesk) {
            conditions.push({
              code_MATCHES: "(?i).*destek.*|.*support.*",
            });
          }

          if (conditions.length > 0) {
            return {
              issueRequestTypeConnection_SOME: {
                node: {
                  AND: conditions,
                },
              },
            };
          }

          return {};
        })(),
        ...(helpDeskTabType === HelpDeskTabType.IssuesWithCompletedWorkOrders && {
          //this filter is for listing issues with completed work orders for more info please contact with me (me: @mervenuryazanel :) )
          originatedByInConnection_ALL: {
            edge: {
              isCanceled: false,
              isDeleted: false,
            },
            node: {
              workSpaceCurrrentStateConnection_SOME: {
                edge: {
                  isDeleted: false,
                  isCanceled: false,
                  hasDone: true,
                },
                node: {
                  isFinalState: true,
                  isDeleted: false,
                  isCanceled: false,
                  isActive: true,
                },
              },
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
          hasDone: HelpDeskTabType.AllOpenIssues ? undefined : taskFinishedStatus ? true : false,
          hasAssignedToUser:
            helpDeskTabType !== HelpDeskTabType.OurIssues && helpDeskTabType !== HelpDeskTabType.ApproveIssues
              ? hasAssignedToUser
              : undefined,
          // isGroupSelected: helpDeskTabType === HelpDeskTabType.OurIssues ? true : undefined,
          NOT: {
            endDate: taskFinishedStatus ? "1971-01-01T00:00:00" : undefined,
          },
        },
        node: {
          id_IN: (!taskFinishedStatus
            &&  taskAssignStatus === TaskAssignStatus.OurTasks)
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
        // id_IN:
        //   taskAssignStatus === TaskAssignStatus.OurTasks
        //     ?  memoizedOurTaskIDsAndStateIDs?.taskIds: undefined,
 
         isDeleted: false,
        // taskType_SOME: {
        //   code_IN: taskTypes || TaskType.Issue,
        // },
        // originatedBy_SOME:
        //   taskAssignStatus === TaskAssignStatus.OurTasks
        //     ? {
        //         taskType_SOME: {
        //           code: TaskType.Issue,
        //         },
        //       }
        //     : undefined,
        // yeniiiiiii
        taskCode_MATCHES:
          filter && filter.taskCode && filter.taskCode !== "" && filter.taskCode !== null
            ? `(?i).*${escapeRegExp(filter.taskCode)}.*`
            : undefined,
        createdAt_GTE:
          filter && filter.createdAt && filter.createdAt !== null
            ? convertToUTCDateTime(filter.createdAt[0], timeZone)
            : undefined,
        createdAt_LTE:
          filter && filter.createdAt && filter.createdAt !== null
            ? convertToUTCDateTime(filter.createdAt[1], timeZone)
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
          helpDeskTabType === HelpDeskTabType.MyIssues || helpDeskTabType === HelpDeskTabType.ConvertedToWorkOrders
            ? {
                edge: {
                  isDeleted: false,
                  hasDone: taskFinishedStatus ? true : false,
                  hasAssignedToUser: hasAssignedToUser,
                  NOT: {
                    endDate: taskFinishedStatus ? "1971-01-01T00:00:00" : undefined,
                  },
                },
              }
            : helpDeskTabType === HelpDeskTabType.OurIssues
              ? {
                  edge: {
                    isCanceled: false,
                    isDeleted: false,
                    //isGroupSelected: true, sla için başa dönen task görünmediği için kaldırıldı.
                    ...(showAssignedTaskInGroupList ? {} : { hasAssignedToUser: false }),
                  },
                }
              : helpDeskTabType === HelpDeskTabType.NewIssues
                ? {
                    edge: {
                      isCanceled: false,
                      isDeleted: false,
                      hasDone: false,
                      initial: true,
                      hasAssignedToUser: false,
                    },
                  }
                : helpDeskTabType === HelpDeskTabType.ApproveIssues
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
                  : helpDeskTabType === HelpDeskTabType.AllOpenIssues || filter?.mainStatus === false
                    ? {
                        edge: {
                          hasDone: false,
                        },
                      }
                    : helpDeskTabType === HelpDeskTabType.PreviousIssues
                      ? {}
                      : undefined,

        ...(helpDeskTabType === HelpDeskTabType.PreviousIssues
          ? {}
          : filter?.mainStatus === true ||
              helpDeskTabType === HelpDeskTabType.CompletedIssues ||
              helpDeskTabType === HelpDeskTabType.EndUserCompletedIssues
            ? { finished: true }
            : { finished: false }),

        ...(helpDeskTabType === HelpDeskTabType.CompletedIssues && {
          workSpaceCurrrentStateConnection_SOME: {
            edge: {
              isDeleted: false,
              endDate_GTE: convertToUTCDateTime(new Date().toISOString().split("T")[0] + "T00:00:00", timeZone),
              endDate_LTE: convertToUTCDateTime(new Date().toISOString().split("T")[0] + "T23:59:59", timeZone),
            },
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
          filter?.status &&
          filter?.status !== undefined &&
          filter?.status !== null && {
            workSpaceCurrrentStateConnection_SOME: {
              node: {
                id: filter.status,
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

        ...(() => {
          const conditions: any[] = [];

          // IFM için teknik ve destek taleplerini ayırmak amacıyla eklendi
          if (sourceModule === SourceModule.TechnicalHelpDesk) {
            conditions.push({
              code_MATCHES: "(?i).*tekn[iİ]k.*|.*techn[iİ]c.*",
            });
          } else if (sourceModule === SourceModule.SupportHelpDesk) {
            conditions.push({
              code_MATCHES: "(?i).*destek.*|.*support.*",
            });
          }

          if (conditions.length > 0) {
            return {
              issueRequestTypeConnection_SOME: {
                node: {
                  AND: conditions,
                },
              },
            };
          }

          return {};
        })(),
        ...(helpDeskTabType === HelpDeskTabType.IssuesWithCompletedWorkOrders && {
          //this filter is for listing issues with completed work orders for more info please contact with me (me: @mervenuryazanel :) )
          originatedByInConnection_ALL: {
            edge: {
              isCanceled: false,
              isDeleted: false,
            },
            node: {
              workSpaceCurrrentStateConnection_SOME: {
                edge: {
                  isDeleted: false,
                  isCanceled: false,
                  hasDone: true,
                },
                node: {
                  isFinalState: true,
                  isDeleted: false,
                  isCanceled: false,
                  isActive: true,
                },
              },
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
    skip:
   
      ourTaskIDsAndStateIDsLoading ||
      (helpDeskTabType === HelpDeskTabType.PreviousIssues && !requestedBy?.referenceId),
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
      const stateIds = uniqArray(
        allTasksData.taskGenerals
          .flatMap((task: any) => task?.workSpaceCurrrentStateConnection?.edges?.map((edge: any) => edge?.node?.id)),
      );

      const taskIds = uniqArray(allTasksData.taskGenerals.map((task: any) => task.id));

      if (stateIds && stateIds.length > 0) {
        getWorkSpaceStates({
          variables: {
            where: {
              id_IN: stateIds,
              isDeleted: false,
              // Add the same workspace state filters from the main query
              ...(helpDeskTabType !== HelpDeskTabType.CompletedIssues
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
              ...(helpDeskTabType === HelpDeskTabType.ApproveIssues && {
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
                ...(helpDeskTabType === HelpDeskTabType.MyIssues ||
                helpDeskTabType === HelpDeskTabType.ConvertedToWorkOrders
                  ? {
                      hasDone: taskFinishedStatus ? true : false,
                    }
                  : helpDeskTabType === HelpDeskTabType.OurIssues
                    ? {
                        isCanceled: false,
                      }
                    : helpDeskTabType === HelpDeskTabType.NewIssues
                      ? {
                          hasDone: false,
                          isCanceled: false,
                        }
                      : helpDeskTabType === HelpDeskTabType.ApproveIssues
                        ? {
                            hasDone: true,
                            isCanceled: false,
                            hasApproved: false,
                          }
                        : helpDeskTabType === HelpDeskTabType.AllOpenIssues
                          ? {
                              hasDone: false,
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
  }, [allTasksData, helpDeskTabType, sessionUser, hasAssignedToUser, filter?.status]);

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
        approveState: task?.selectedStateName,
        workflow: task?.workSpaceDependedOnConnection?.edges[0]?.node,
        taskType: task?.taskType?.[0]?.name, //todo rthis line after fizing other pages to the taskTypeObject
        taskTypeObject: task?.taskType?.[0],
        taskNo: task?.taskNo,
        taskCode: task?.taskCode,
        notes: task?.notesConnection?.edges?.map((note: any) => {
          return {
            id: note?.node?.id,
            createdAt: note?.node?.createdAt,
            note: note?.node?.note,
            isDeleted: note?.node?.isDeleted,
            noteDate: note?.node?.noteDate,
            username: note?.node?.owner?.[0]?.name,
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
        call: task?.callConnection?.edges?.map((edge: any) => edge?.node) || [],
        sla: {
          ...task?.slaConnection?.edges?.[0]?.node,
          slaCalculationPenaltyRate: task?.slaConnection?.edges?.[0]?.slaCalculationPenaltyRate,
          slaCalculationErrorScore: task?.slaConnection?.edges?.[0]?.slaCalculationErrorScore,
        },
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

          return {
            ...task,
            requestedSpaces: requestedSpaces,
            requestedBy: requestedBy,
            assignUser: assignUser,
            assignGroup: assignGroup,
            requestedComponents: requestedComponents,
            createdBy: createdBy,
            issueRequestTypeMultiple: issueRequestTypeMultiple,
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
  ]);

  const mappedTasksTotalCount = (tasksData: any) => {
    let totalCount = tasksData?.taskGeneralsConnection?.totalCount;
    return totalCount;
  };

  const memoizedTasksTotalCount = useMemo(() => mappedTasksTotalCount(allTasksData), [allTasksData]);

  const refetchTasks = () => {
    refetchAllTasks();
    refetchOurTaskIDsAndStateIDs();
  if ( taskAssignStatus === TaskAssignStatus.OurTasks

  ) {
      refetchOurTaskIDsAndStateIDs();
    }
    // Refetch workspace states if they were loaded
    if (workSpaceStatesData && allTasksData?.taskGenerals) {
      const stateIds = uniqArray(
        allTasksData.taskGenerals
          .flatMap((task: any) => task?.workSpaceCurrrentStateConnection?.edges?.map((edge: any) => edge?.node?.id)),
      );

      const taskIds = uniqArray(allTasksData.taskGenerals.map((task: any) => task.id));

      if (stateIds && stateIds.length > 0) {
      getWorkSpaceStates({
        variables: {
          where: {
            id_IN: stateIds,
            isDeleted: false,
            // Add the same workspace state filters from the main query
            ...(helpDeskTabType !== HelpDeskTabType.CompletedIssues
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
            ...(helpDeskTabType === HelpDeskTabType.ApproveIssues && {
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
              ...(helpDeskTabType === HelpDeskTabType.MyIssues ||
              helpDeskTabType === HelpDeskTabType.ConvertedToWorkOrders
                ? {
                    hasDone: taskFinishedStatus ? true : false,
                  }
                : helpDeskTabType === HelpDeskTabType.OurIssues
                  ? {
                      isCanceled: false,
                    }
                  : helpDeskTabType === HelpDeskTabType.NewIssues
                    ? {
                        hasDone: false,
                        isCanceled: false,
                      }
                    : helpDeskTabType === HelpDeskTabType.ApproveIssues
                      ? {
                          hasDone: true,
                          isCanceled: false,
                          hasApproved: false,
                        }
                      : helpDeskTabType === HelpDeskTabType.AllOpenIssues
                        ? {
                            hasDone: false,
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

    tasksLoading: isRefetchingBySocket
      ? false
          : allTasksLoading,
    tasksError:  allTasksError,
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

export default useGetTasks;
