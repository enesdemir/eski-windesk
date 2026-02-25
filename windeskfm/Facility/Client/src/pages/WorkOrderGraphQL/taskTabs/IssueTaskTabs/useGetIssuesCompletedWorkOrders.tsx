import { useOurTasksListQuery } from "@/graphql/queries/workorder/workOrderTaskList.queries.general.hooks";
import useToast from "@/hooks/useToast";
import { useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { SortDirection } from "@/Enums/Common/common.enum";
import { TaskType } from "@/Enums/Workorder/workorder.enum";

interface Params {
  issueId: number;
  children?: React.ReactNode;
}

export const useGetIssuesCompletedWorkOrders = ({ issueId, children }: Params) => {
  const language = localStorage.getItem("i18nextLng")?.toString();
  const { t } = useTranslation(["common"]);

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
    data: ourTasksData,
    loading: ourTasksLoading,
    error: ourTasksError,
    refetch: refetchOurTasks,
  } = useOurTasksListQuery({
    variables: {
      where: {
        isDeleted: false,
        taskType_SOME: {
          code_IN: [TaskType.Fault, TaskType.AdditionalSupport],
        },
        originatedBy_SOME: {
          id: issueId || null,
        },
        workSpaceCurrrentStateConnection_ALL: {
          edge: {
            isDeleted: false,
            hasDone: true,
            hasAssignedToUser: true, //????????
            NOT: {
              endDate: "1971-01-01T00:00:00",
            },
          },
          node: {
            isDeleted: false,
          },
        },
      },
      workSpaceCurrrentStateConnectionWhere2: {
        edge: {
          isDeleted: false,
          // hasDone: false, //??????????
          // hasAssignedToUser: false, //??????????
        },
        node: {
          isDeleted: false,
        },
      },
      // statesNextStateConnectionWhere2: //??????????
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
          code: TaskType.Fault,
        },
        originatedBy_SOME: {
          id: issueId || null,
        },
        workSpaceCurrrentStateConnection_ALL: {
          edge: {
            isDeleted: false,
            hasDone: true,
            hasAssignedToUser: true,
            NOT: {
              endDate: "1971-01-01T00:00:00",
            },
          },
          node: {
            isDeleted: false,
          },
        },
      },
      taskTypeWhere2: {
        isDeleted: false,
        language: language,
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

  const mappedOurTasks = (tasksData: any) => {
    let mappedOurTasks = tasksData?.taskGenerals?.map((task: any) => {
      return {
        id: task?.id,
        name: task?.name,
        description: task?.description,
        priority: task?.priorityConnection?.edges[0]?.node,
        requestType: task?.requestTypeConnection?.edges[0]?.node,
        requestedBy: task?.requestedByConnection?.edges[0]?.node,
        requestedComponents: task?.requestedComponentsConnection?.edges?.[0]?.node,
        requestedSpaces: task?.requestedSpacesConnection?.edges[0]?.node,
        woCategory: task?.woCategoryConnection?.edges[0]?.node,
        currentState: task?.workSpaceCurrrentStateConnection?.edges[0]?.node,
        workflow: task?.workSpaceDependedOnConnection?.edges[0]?.node,
        taskType: task?.taskType?.[0]?.name,
        taskCode: task?.taskCode,
        taskNo: task?.taskCode,
      };
    });

    return mappedOurTasks;
  };

  const mappedOurTasksTotalCount = (tasksData: any) => {
    let totalCount = tasksData?.taskGeneralsConnection?.totalCount;

    return totalCount;
  };

  const memoizedOurTasksTotalCount = useMemo(() => mappedOurTasksTotalCount(ourTasksData), [ourTasksData]);

  const memoizedOurTasks = useMemo(() => mappedOurTasks(ourTasksData), [ourTasksData, ourWorksLazyParams]);

  return {
    memoizedIssuesCompletedWorkOrders: memoizedOurTasks,
    memoizedIssuesCompletedWorkOrdersTotalCount: memoizedOurTasksTotalCount,
    issuesCompletedWorkOrdersLoading: ourTasksLoading,
    issuesCompletedWorkOrdersError: ourTasksError,
    refetchIssuesCompletedWorkorders: refetchOurTasks,
    issueCompletedWorkOrdersLazyParams: ourWorksLazyParams,
    setIssueCompletedWorkOrdersLazyParams: setOurWorksLazyParams,
  };
};
