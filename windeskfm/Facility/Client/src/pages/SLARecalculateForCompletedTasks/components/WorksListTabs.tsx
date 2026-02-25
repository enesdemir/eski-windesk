import { useEffect, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { useOurTasksListQuery, useWorkSpaceWorkFlowStatesConnectionLazyQuery } from "@/graphql/queries/workorder/workOrderTaskList.queries.general.hooks";
import { useGetUserAssigneeTaskStatesQuery } from "@/graphql/queries/workorder/workOrderTaskList.queries.hooks";
import useToast from "@/hooks/useToast";
import addAttributeToRelatedText from "@/utils/addAttributeToComponent";
import { TasksTable } from "./TasksTable";
import { IFilter } from "../interfaces";
import { SortDirection } from "@/Enums/Common/common.enum";
import { WorkOrderSearch } from "./search/WorkOrderSearch";
import { Card } from "primereact/card";
import { useParams } from "react-router-dom";
import { convertToUTCDateTime } from "@/utils/timezone.utils";
import { SourceModule } from "@/Enums/Common/common.enum";
import useGetSpacesByIdMultiple from "@/hooks/useGetSpacesMultiple";
import useGetUsersByIdMultiple from "@/hooks/useGetUsersMultiple";
import useGetWSGroupByIdMultiple from "@/hooks/useGetWSGroupsMultiple";
import useGetAssetComponentsByIdMultiple from "@/hooks/useGetAssetComponentsMultiple";
import { useAppSelector } from "@/app/hook";
import { TaskType } from "@/Enums/Workorder/workorder.enum";

export const WorksListTabs = () => {
  useEffect(() => {
    addAttributeToRelatedText([
      { targetText: "My Works", attribute: "demotest-myworks" },
      { targetText: "Our Works", attribute: "demotest-ourworks" },
      { targetText: "Pending Works", attribute: "demotest-pendingworks" },
    ]);
  }, []);

  const { t } = useTranslation(["common"]);
  const { toast } = useToast();
  const language = localStorage.getItem("i18nextLng")?.toString();
  const [activeIndexWorkOrder, setActiveIndexWorkOrder] = useState(0);
  const [openTaskTab, setOpenTaskTab] = useState<boolean>(false);
  const escapeRegExp = (str: string): string => str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const { sourceModule } = useParams();
  const timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone;
  const defaultWorkSpace = useAppSelector((state) => state.defaultWorkSpace.items);

  const taskType = TaskType.Issue; // Dynamic task type can be set here or passed as a prop

  const [filter, setFilter] = useState<IFilter>({
    taskCode: "",
    summary: "",
    requestedSpaces: null,
    requestedSpacesMultiple: null,
    selectedSpacesKeys: null,
    requestedBy: null,
    woCategory: null,
    priority: null,
    workspace: null,
    assignedUser: null,
    taskType: null,
    issueRequestType: null,
    issueRequestTypeKeys: null,
    faultRequestType: null,
    faultRequestTypeKeys: null,
    additionalRequestType: null,
    additionalRequestTypeKeys: null,
    status: null,
    createdAt: null,
    requestedComponents: null,
    assignedGroup: null,
  });

  const [lazyParams, setLazyParams] = useState({
    first: 0,
    rows: 10,
    page: 0,
    orderBy: "DESC",
    orderByColumn: ["updatedAt"],
    sortField: "updatedAt",
    sortOrder: -1,
    filters: {},
  });

  const {
    data: assignedTaskIDsData,
    loading: assignedTaskIDsLoading,
    error: assignedTaskIDsError,
    refetch: assignedTaskIDsRefetch,
  } = useGetUserAssigneeTaskStatesQuery({
    variables: {
      ...(filter.assignedUser !== undefined &&
        filter.assignedUser !== null && {
          userId: filter.assignedUser,
        }),
    },
  });

  const mappedAssignedTaskIDs = (taskIDsAndStateIDsData: any) => {
    let taskIds = taskIDsAndStateIDsData?.getUserAssigneeTaskStates?.id1;
    let stateIds = taskIDsAndStateIDsData?.getUserAssigneeTaskStates?.id2;

    return { taskIds, stateIds };
  };

  const memoizedAssignedTaskIDs = useMemo(() => mappedAssignedTaskIDs(assignedTaskIDsData), [assignedTaskIDsData]);

  const hasFilterValues = useMemo(() => {
    return Object.values(filter).some((value) => {
      if (Array.isArray(value)) {
        return value.length > 0;
      } else if (typeof value === "object" && value !== null) {
        return Object.keys(value).length > 0;
      }
      return value !== null && value !== undefined && value !== "";
    });
  }, [filter]);

  const {
    data: tasksData,
    loading: tasksLoading,
    error: tasksError,
    refetch: tasksRefetch,
  } = useOurTasksListQuery({
    variables: {
      where: {
        id_IN:
          filter.assignedUser !== undefined && filter.assignedUser !== null
            ? memoizedAssignedTaskIDs?.taskIds
            : undefined,
        isDeleted: false,
        taskType_SOME: {
          code_IN: [taskType].filter((code): code is TaskType => code !== undefined),
        },
        ...(filter.taskCode ? { taskCode_MATCHES: `(?i).*${escapeRegExp(filter.taskCode)}.*` } : {}),
        ...(filter.summary ? { name_MATCHES: `(?i).*${escapeRegExp(filter.summary)}.*` } : {}),
        ...(filter.priority !== undefined &&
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
        ...(filter.requestedSpaces !== undefined &&
          filter.requestedSpaces !== null && {
            requestedSpacesConnection_SOME: {
              edge: {
                isDeleted: false,
              },
              node: {
                referenceId: filter.requestedSpaces,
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
        ...(filter.requestedBy !== undefined &&
          filter.requestedBy !== null && {
            requestedByConnection: {
              edge: {
                isDeleted: false,
              },
              node: {
                referenceId: filter.requestedBy,
              },
            },
          }),
        ...(filter.woCategory !== undefined &&
          filter.woCategory !== null && {
            woCategoryConnection_SOME: {
              edge: {
                isDeleted: false,
              },
              node: {
                code: filter.woCategory,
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
        ...(sourceModule && sourceModule === SourceModule.TechnicalHelpDesk
          ? {
              issueRequestTypeConnection_ALL: {
                node: {
                  code_MATCHES: "(?i).*tekn[iİ]k.*|.*techn[iİ]c.*",
                },
              },
            }
          : sourceModule &&
            sourceModule === SourceModule.SupportHelpDesk && {
              issueRequestTypeConnection_ALL: {
                node: {
                  code_MATCHES: "(?i).*destek.*|.*support.*",
                },
              },
            }),
        ...(filter &&
          filter.faultRequestType &&
          filter.faultRequestType !== undefined &&
          filter.faultRequestType !== null &&
          filter.faultRequestType.length > 0 && {
            requestTypeConnection_SOME: {
              edge: {
                isDeleted: false,
              },
              node: {
                code_IN: filter.faultRequestType,
              },
            },
          }),
        ...(filter &&
          filter.additionalRequestType &&
          filter.additionalRequestType !== undefined &&
          filter.additionalRequestType !== null &&
          filter.additionalRequestType.length > 0 && {
            additionalSupportRequestTypeConnection_SOME: {
              edge: {
                isDeleted: false,
              },
              node: {
                code_IN: filter.additionalRequestType,
              },
            },
          }),
        ...(filter &&
          filter?.status &&
          filter?.status !== undefined &&
          filter?.status !== null && {
            workSpaceCurrrentStateConnection_SOME: {
              OR: [
                {
                  AND: [
                    {
                      node: {
                        isFinalState: true,
                        id: filter.status,
                      },
                      edge: {
                        // OR: [{ hasRejected: null }],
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
                        id: filter.status,
                      },
                      edge: {
                        hasDone: false,
                        OR: [{ hasRejected: null }],
                      },
                    },
                  ],
                },
              ],
            },
          }),
        createdAt_GTE:
          filter && filter.createdAt && filter.createdAt !== null
            ? convertToUTCDateTime(filter.createdAt[0], timeZone)
            : undefined,
        createdAt_LTE:
          filter && filter.createdAt && filter.createdAt !== null
            ? convertToUTCDateTime(filter.createdAt[1], timeZone)
            : undefined,
        ...(filter.taskType !== undefined &&
          filter.taskType !== null && {
            taskType_SOME: {
              code: filter.taskType,
            },
          }),

        ...(filter.requestedComponents !== undefined &&
          filter.requestedComponents !== null &&
          filter.requestedComponents !== "" && {
            requestedComponentsConnection_SOME: {
              edge: {
                isDeleted: false,
              },
              node: {
                referenceId: filter.requestedComponents,
              },
            },
          }),
        ...(filter.assignedGroup !== undefined &&
          filter.assignedGroup !== null && {
            workSpaceCurrrentStateConnection_SOME: {
              edge: {
                isDeleted: false,
                selectedUserGroupId: filter.assignedGroup,
                hasDone: false,
              },
            },
          }),
        parentWorkSpace_SOME: {
          id: defaultWorkSpace?.id ? defaultWorkSpace?.id : null,
          isDeleted: false,
        },
        finished: true,
      },
      workSpaceCurrrentStateConnectionWhere2: {
        edge: {
          isDeleted: false,
        },
        node: {
          id_IN:
            filter.assignedUser !== undefined && filter.assignedUser !== null
              ? memoizedAssignedTaskIDs.stateIds
              : undefined,
          isDeleted: false,
        },
      },
      statesNextStateConnectionWhere2: {
        edge: {
          isDeleted: false,
        },
        node: {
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
      taskGeneralsConnectionWhere2: {
        id_IN:
          filter.assignedUser !== undefined && filter.assignedUser !== null
            ? memoizedAssignedTaskIDs?.taskIds
            : undefined,
        isDeleted: false,
        taskType_SOME: {
          code_IN: [taskType].filter((code): code is TaskType => code !== undefined),
        },
        ...(filter.taskCode ? { taskCode_MATCHES: `(?i).*${escapeRegExp(filter.taskCode)}.*` } : {}),
        ...(filter.summary ? { name_MATCHES: `(?i).*${escapeRegExp(filter.summary)}.*` } : {}),
        ...(filter.priority !== undefined &&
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
        ...(filter.requestedSpaces !== undefined &&
          filter.requestedSpaces !== null && {
            requestedSpacesConnection_SOME: {
              edge: {
                isDeleted: false,
              },
              node: {
                referenceId: filter.requestedSpaces,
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
        ...(filter.requestedBy !== undefined &&
          filter.requestedBy !== null && {
            requestedByConnection: {
              edge: {
                isDeleted: false,
              },
              node: {
                referenceId: filter.requestedBy,
              },
            },
          }),
        ...(filter.woCategory !== undefined &&
          filter.woCategory !== null && {
            woCategoryConnection_SOME: {
              edge: {
                isDeleted: false,
              },
              node: {
                code: filter.woCategory,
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
        ...(sourceModule && sourceModule === SourceModule.TechnicalHelpDesk
          ? {
              issueRequestTypeConnection_ALL: {
                node: {
                  code_MATCHES: "(?i).*tekn[iİ]k.*|.*techn[iİ]c.*",
                },
              },
            }
          : sourceModule &&
            sourceModule === SourceModule.SupportHelpDesk && {
              issueRequestTypeConnection_ALL: {
                node: {
                  code_MATCHES: "(?i).*destek.*|.*support.*",
                },
              },
            }),
        ...(filter &&
          filter.faultRequestType &&
          filter.faultRequestType !== undefined &&
          filter.faultRequestType !== null &&
          filter.faultRequestType.length > 0 && {
            requestTypeConnection_SOME: {
              edge: {
                isDeleted: false,
              },
              node: {
                code_IN: filter.faultRequestType,
              },
            },
          }),
        ...(filter &&
          filter.additionalRequestType &&
          filter.additionalRequestType !== undefined &&
          filter.additionalRequestType !== null &&
          filter.additionalRequestType.length > 0 && {
            additionalSupportRequestTypeConnection_SOME: {
              edge: {
                isDeleted: false,
              },
              node: {
                code_IN: filter.additionalRequestType,
              },
            },
          }),
        ...(filter &&
          filter?.status &&
          filter?.status !== undefined &&
          filter?.status !== null && {
            workSpaceCurrrentStateConnection_SOME: {
              OR: [
                {
                  AND: [
                    {
                      node: {
                        isFinalState: true,
                        id: filter.status,
                      },
                      edge: {
                        // OR: [{ hasRejected: null }],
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
                        id: filter.status,
                      },
                      edge: {
                        hasDone: false,
                        OR: [{ hasRejected: null }],
                      },
                    },
                  ],
                },
              ],
            },
          }),
        createdAt_GTE:
          filter && filter.createdAt && filter.createdAt !== null
            ? convertToUTCDateTime(filter.createdAt[0], timeZone)
            : undefined,
        createdAt_LTE:
          filter && filter.createdAt && filter.createdAt !== null
            ? convertToUTCDateTime(filter.createdAt[1], timeZone)
            : undefined,

        ...(filter.requestedComponents !== undefined &&
          filter.requestedComponents !== null &&
          filter.requestedComponents !== "" && {
            requestedComponentsConnection_SOME: {
              edge: {
                isDeleted: false,
              },
              node: {
                referenceId: filter.requestedComponents,
              },
            },
          }),
        ...(filter.assignedGroup !== undefined &&
          filter.assignedGroup !== null && {
            workSpaceCurrrentStateConnection_SOME: {
              edge: {
                isDeleted: false,
                selectedUserGroupId: filter.assignedGroup,
                hasDone: false,
              },
            },
          }),
        ...(filter.taskType !== undefined &&
          filter.taskType !== null && {
            taskType_SOME: {
              code: filter.taskType,
            },
          }),
        parentWorkSpace_SOME: {
          id: defaultWorkSpace?.id ? defaultWorkSpace?.id : null,
          isDeleted: false,
        },
        finished: true,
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
      issueRequestTypeConnectionWhere2: {
        edge: {
          isDeleted: false,
        },
        node: {
          isDeleted: false,
          language: language,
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
    skip: !hasFilterValues,
  });

  // Lazy query for workspace states to fetch assigned user data
  const [getWorkSpaceStates, {
    data: workSpaceStatesData,
    loading: workSpaceStatesLoading,
    error: workSpaceStatesError,
  }] = useWorkSpaceWorkFlowStatesConnectionLazyQuery();

  // Call the lazy query when tasks data changes
  useEffect(() => {
    if (tasksData?.taskGenerals && !workSpaceStatesLoading) {
      // Extract state IDs and task IDs from the tasks data
      const stateIds = tasksData.taskGenerals
        .flatMap((task: any) => 
          task?.workSpaceCurrrentStateConnection?.edges?.map((edge: any) => edge?.node?.id)
        )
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
            }
          }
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
    const uniqueUsers = assignedUsers.filter((user: any, index: number, self: any[]) => 
      index === self.findIndex((u: any) => u.referenceId === user.referenceId)
    );
    
    return uniqueUsers;
  };

  const mappedTasks = (tasksData: any) => {
    let mappedTasks = tasksData?.taskGenerals?.map((task: any) => {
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
        description: task?.description,
        timeZone: task?.timeZone,
        priority: task?.priorityConnection?.edges[0]?.node,
        requestType: task?.requestTypeConnection?.edges[0]?.node,
        requestedBy: requestedByReferenceIds,
        requestedComponents: requestedComponentReferenceIds,
        requestedSpaces: requestedSpaceReferenceIds,
        woCategory: task?.woCategoryConnection?.edges[0]?.node,
        currentState: task?.workSpaceCurrrentStateConnection?.edges[0]?.node,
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
        issueRequestType: task?.issueRequestTypeConnection?.edges?.[0]?.node,
        additionalServiceRequestType: task?.additionalSupportRequestTypeConnection?.edges?.[0]?.node,
        sla: task?.slaConnection?.edges?.[0]?.node,
      };
    });

    return mappedTasks;
  };

  const memoizedTasks = useMemo(() => mappedTasks(tasksData), [tasksData, workSpaceStatesData]);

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
    const allGroups = assignGroupData?.flatMap((workspace: any) => 
      workspace?.usingWorkspaceAsUserGroupUserGroups || []
    ) || [];
    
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
  }, [memoizedTasks, requestedSpaceData, requestedByData, assignGroupData, requestedComponentData, workSpaceStatesData]);

  const mappedTasksTotalCount = (tasksData: any) => {
    let totalCount = tasksData?.taskGeneralsConnection?.totalCount;

    return totalCount;
  };

  const memoizedTasksTotalCount = useMemo(() => mappedTasksTotalCount(tasksData), [tasksData, lazyParams]);

  const handleCloseTaskTab = () => {
    setOpenTaskTab(false);
  };

  return (
    <div>
      <Card style={{ marginLeft: "1.43rem" }}>
        <WorkOrderSearch filter={filter} setFilter={setFilter} />
      </Card>
      <div className="grid mt-4" style={{ marginLeft: "1.43rem" }}>
        <div className="col-12 card">
          <TasksTable
            taskData={finalMappedTasks}
            tasksTotalCount={memoizedTasksTotalCount}
            tasksLazyParams={lazyParams}
            setTasksLazyParams={setLazyParams}
            setTabLabelActiveIndex={setActiveIndexWorkOrder}
            tasksLoading={tasksLoading}
            openTaskTab={openTaskTab}
            setOpenTaskTab={setOpenTaskTab}
            handleCloseTaskTab={handleCloseTaskTab}
            tasksRefetch={tasksRefetch}
          />
        </div>
      </div>
    </div>
  );
};
