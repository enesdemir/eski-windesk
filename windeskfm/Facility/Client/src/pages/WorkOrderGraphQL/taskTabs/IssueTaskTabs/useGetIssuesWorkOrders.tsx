import {
  useOurTasksListQuery,
  useWorkSpaceWorkFlowStatesConnectionLazyQuery,
} from "@/graphql/queries/workorder/workOrderTaskList.queries.general.hooks";
import { useMemo, useState, useEffect } from "react";
import { useTranslation } from "react-i18next";
import { SortDirection } from "@/Enums/Common/common.enum";
import { TaskType } from "@/Enums/Workorder/workorder.enum";
import { useGetUserGroupTaskStatesQuery } from "@/graphql/queries/workorder/workOrderTaskList.queries.hooks";
import { useAppSelector } from "@/app/hook";
import useGetSpacesByIdMultiple from "@/hooks/useGetSpacesMultiple";
import useGetUsersByIdMultiple from "@/hooks/useGetUsersMultiple";
import useGetWSGroupByIdMultiple from "@/hooks/useGetWSGroupsMultiple";
import useGetAssetComponentsByIdMultiple from "@/hooks/useGetAssetComponentsMultiple";

interface Params {
  issueId: number;
  children?: React.ReactNode;
}

export const useGetIssuesWorkOrders = ({ issueId, children }: Params) => {
  const language = localStorage.getItem("i18nextLng")?.toString();
  const { t } = useTranslation(["common"]);
  const defaultWorkSpace = useAppSelector((state) => state.defaultWorkSpace.items);

  const [ourWorksLazyParams, setOurWorksLazyParams] = useState({
    first: 0,
    rows: 10,
    page: 0,
    orderBy: "DESC",
    orderByColumn: ["createdAt"],
    sortField: "createdAt",
    sortOrder: -1,
    filters: {},
  });

  const {
    data: ourTaskIDsAndStateIDsData,
    loading: ourTaskIDsAndStateIDsLoading,
    error: ourTaskIDsAndStateIDsError,
    refetch: refetchOurTaskIDsAndStateIDs,
  } = useGetUserGroupTaskStatesQuery({
    variables: {},
  });

  const {
    data: ourTasksData,
    loading: ourTasksLoading,
    error: ourTasksError,
    refetch: refetchOurTasks,
  } = useOurTasksListQuery({
    variables: {
      where: {
        isDeleted: false,
        taskType_SOME: {
          code_IN: [TaskType.Fault, TaskType.AdditionalSupport, TaskType.Issue],
        },
        OR: [
          {
            originatedBy_SOME: {
              id: issueId || null,
            },
          },
          {
            originatedByIn_SOME: {
              id: issueId || null,
            },
          },
        ],
        parentWorkSpace_SOME: {
          id: defaultWorkSpace?.id ? defaultWorkSpace?.id : null,
          isDeleted: false,
        },
      },
      workSpaceCurrrentStateConnectionWhere2: {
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
        isDeleted: false,
        taskType_SOME: {
          code_IN: [TaskType.Fault, TaskType.AdditionalSupport, TaskType.Issue],
        },
        OR: [
          {
            originatedBy_SOME: {
              id: issueId || null,
            },
          },
          {
            originatedByIn_SOME: {
              id: issueId || null,
            },
          },
        ],
        parentWorkSpace_SOME: {
          id: defaultWorkSpace?.id ? defaultWorkSpace?.id : null,
          isDeleted: false,
        },
      },
      taskTypeWhere2: {
        isDeleted: false,
        language: language,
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
        limit: ourWorksLazyParams?.rows,
        offset: ourWorksLazyParams?.first,
        sort: [
          {
            [`${ourWorksLazyParams.sortField}`]:
              ourWorksLazyParams.sortOrder === 1 ? SortDirection.Asc : SortDirection.Desc,
          },
        ],
      },
    },
    notifyOnNetworkStatusChange: true,
  });

  // Lazy query for workspace states to fetch assigned user data
  const [
    getWorkSpaceStates,
    { data: workSpaceStatesData, loading: workSpaceStatesLoading, error: workSpaceStatesError },
  ] = useWorkSpaceWorkFlowStatesConnectionLazyQuery();

  // Call the lazy query when tasks data changes
  useEffect(() => {
    if (ourTasksData?.taskGenerals && !workSpaceStatesLoading) {
      // Extract state IDs and task IDs from the tasks data
      const stateIds = ourTasksData.taskGenerals
        .flatMap((task: any) => task?.workSpaceCurrrentStateConnection?.edges?.map((edge: any) => edge?.node?.id))
        .filter(Boolean);

      const taskIds = ourTasksData.taskGenerals.map((task: any) => task.id);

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
  }, [ourTasksData]);

  // Helper function to get workspace state data for a task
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

      const createdByReferenceIds =
        task?.createdByConnection?.edges?.map((edge: any) => edge?.node?.referenceId).filter(Boolean) || [];

      return {
        id: task?.id,
        name: task?.name,
        description: task?.description,
        priority: task?.priorityConnection?.edges[0]?.node,
        requestType: task?.requestTypeConnection?.edges[0]?.node,
        requestedBy: requestedByReferenceIds,
        requestedComponents: requestedComponentReferenceIds,
        requestedSpaces: requestedSpaceReferenceIds,
        woCategory: task?.woCategoryConnection?.edges[0]?.node,
        currentState: task?.workSpaceCurrrentStateConnection?.edges[0]?.node,
        currentStateEdge: task?.workSpaceCurrrentStateConnection?.edges[0],
        approveState: task?.selectedStateName,
        workflow: task?.workSpaceDependedOnConnection?.edges[0]?.node,
        taskType: task?.taskType?.[0]?.name,
        taskCode: task?.taskCode,
        taskNo: task?.taskCode,
        timeZone: task?.timeZone,
        createdAt: task?.createdAt,
        assignGroup: assignGroupIds,
        assignUser: assignedUsers, // Store the actual user objects like useGetTasks
        workspace: task?.parentWorkSpace,
        createdBy: createdByReferenceIds,
        sla: {
          ...task?.slaConnection?.edges?.[0]?.node,
          slaCalculationPenaltyRate: task?.slaConnection?.edges?.[0]?.slaCalculationPenaltyRate,
          slaCalculationErrorScore: task?.slaConnection?.edges?.[0]?.slaCalculationErrorScore,
        },
      };
    });

    return mappedOurTasks;
  };

  const memoizedOurTasks = useMemo(
    () => mappedOurTasks(ourTasksData),
    [ourTasksData, ourWorksLazyParams, workSpaceStatesData],
  );

  // Get requestedSpace information

  const allRequestedSpaceReferenceIds = useMemo(() => {
    return ourTasksData?.taskGenerals?.flatMap((task: any) => {
      return task?.requestedSpacesConnection?.edges?.map((edge: any) => +edge?.node?.referenceId).filter(Boolean) || [];
    });
  }, [ourTasksData]);

  const { data: requestedSpaceData, loading: spacesLoading } = useGetSpacesByIdMultiple(
    allRequestedSpaceReferenceIds || [],
  );

  const getSpaceData = (spaceReferenceId: string) => {
    return requestedSpaceData?.find((space) => space.space.id === Number(spaceReferenceId)) || null;
  };

  // Get requestedBy user information

  const allRequestedByReferenceIds = useMemo(() => {
    return ourTasksData?.taskGenerals?.flatMap((task: any) => {
      return task?.requestedByConnection?.edges?.map((edge: any) => edge?.node?.referenceId).filter(Boolean) || [];
    });
  }, [ourTasksData]);

  const { data: requestedByData, loading: requestedByLoading } = useGetUsersByIdMultiple(
    allRequestedByReferenceIds || [],
  );

  const getRequestedByData = (userReferenceId: string) => {
    return requestedByData?.find((user) => user.referenceId === userReferenceId) || null;
  };

  // Get assignGroup information

  const allAssignGroupIds = useMemo(() => {
    return ourTasksData?.taskGenerals?.flatMap((task: any) => {
      return (
        task?.workSpaceCurrrentStateConnection?.edges?.map((edge: any) => +edge?.selectedUserGroupId).filter(Boolean) ||
        []
      );
    });
  }, [ourTasksData]);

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
    return ourTasksData?.taskGenerals?.flatMap((task: any) => {
      return (
        task?.requestedComponentsConnection?.edges?.map((edge: any) => +edge?.node?.referenceId).filter(Boolean) || []
      );
    });
  }, [ourTasksData]);

  const { data: requestedComponentData, loading: requestedComponentLoading } = useGetAssetComponentsByIdMultiple(
    allRequestedComponentReferenceIds || [],
  );

  const getRequestedComponentData = (componentReferenceId: string) => {
    return requestedComponentData?.find((component) => component.id === Number(componentReferenceId)) || null;
  };

  // Get createdBy information
  const allCreatedByReferenceIds = useMemo(() => {
    return ourTasksData?.taskGenerals?.flatMap((task: any) => {
      return task?.createdByConnection?.edges?.map((edge: any) => edge?.node?.referenceId).filter(Boolean) || [];
    });
  }, [ourTasksData]);

  const { data: createdByData, loading: createdByLoading } = useGetUsersByIdMultiple(allCreatedByReferenceIds || []);

  const getCreatedByData = (userReferenceId: string) => {
    return createdByData?.find((user) => user.referenceId === userReferenceId) || null;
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

          const createdBy = task.createdBy?.map((userReferenceId: string) => {
            return getCreatedByData(userReferenceId);
          });

          return {
            ...task,
            requestedSpaces: requestedSpaces,
            requestedBy: requestedBy,
            assignUser: assignUser,
            assignGroup: assignGroup,
            requestedComponents: requestedComponents,
            createdBy: createdBy,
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
    createdByData,
  ]);

  const mappedOurTasksTotalCount = (tasksData: any) => {
    let totalCount = tasksData?.taskGeneralsConnection?.totalCount;

    return totalCount;
  };

  const memoizedOurTasksTotalCount = useMemo(() => mappedOurTasksTotalCount(ourTasksData), [ourTasksData]);

  return {
    memoizedIssuesWorkOrders: finalMappedOurTasks,
    memoizedIssuesWorkOrdersTotalCount: memoizedOurTasksTotalCount as number,
    issuesWorkOrdersLoading: ourTasksLoading,
    issuesWorkOrdersError: ourTasksError,
    refetchIssuesWorkorders: refetchOurTasks,
    issueWorkOrdersLazyParams: ourWorksLazyParams,
    setIssueWorkOrdersLazyParams: setOurWorksLazyParams,
    issuesWorkOrderTaskIDsAndStateIDsData: ourTaskIDsAndStateIDsData,
  };
};
