import { useCallback, useEffect, useMemo, useState } from "react";
import { Column } from "primereact/column";
import { DataTable } from "primereact/datatable";
import { Paginator } from "primereact/paginator";
import { useTranslation } from "react-i18next";
import { FilterMatchMode } from "primereact/api";
import { Calendar } from "primereact/calendar";
import { SignumSlidingDialog } from "@/components/SignumComponents";
import { OpenWorkOrder } from "@/pages/WorkOrderGraphQL/components/OpenWorkOrder";
import { IssueTabLabel, TabLabel, TaskType } from "@/Enums/Workorder/workorder.enum";
import { Button } from "primereact/button";
import {
  convertToLocalDateTimeFromUTC,
  convertToLocalDateTimeFromUTCShowTimeZone,
  convertToUTCDateTime,
} from "@/utils/timezone.utils";
import Translator from "@/components/Translater/Translater";
import { SourceModule, Customers } from "@/Enums/Common/common.enum";
import env from "@env";
import {
  useOurTasksListQuery,
  useWorkSpaceWorkFlowStatesConnectionLazyQuery,
} from "@/graphql/queries/workorder/workOrderTaskList.queries.general.hooks";
import {
  useGetUserAssigneeTaskStatesQuery,
  useGetUserGroupTaskStatesQuery,
} from "@/graphql/queries/workorder/workOrderTaskList.queries.hooks";
import { IFilter } from "@/pages/WorkOrderGraphQL/interfaces";
import { useAppSelector } from "@/app/hook";
import { SortDirection } from "@/Enums/Common/common.enum";
import { uniqArray } from "@/utils/array.utils";
import { useParams } from "react-router-dom";
import useGetSpacesByIdMultiple from "@/hooks/useGetSpacesMultiple";
import useGetUsersByIdMultiple from "@/hooks/useGetUsersMultiple";
import useGetWSGroupByIdMultiple from "@/hooks/useGetWSGroupsMultiple";
import useGetAssetComponentsByIdMultiple from "@/hooks/useGetAssetComponentsMultiple";
import { ProgressSpinner } from "primereact/progressspinner";
import { WorkOrderSearchPanel } from "@/pages/WorkOrderGraphQL/components/search/WorkOrderSearchPanel";
import { useRefreshTableForWorkorder } from "@/pages/WorkOrderGraphQL/hooks/useRefreshTableForWorkorder";
import { useFeatureFlag } from "@signumtte/feature-flag-react-sdk";
interface Params {
  setActiveIndex: React.Dispatch<React.SetStateAction<number>>;
  setRefetchTableData: React.Dispatch<React.SetStateAction<boolean>>;
  refetchTableData: boolean;
  sourceModule?: SourceModule;
}

export const WorkOrdersInMyGroupTable = ({
  setActiveIndex,
  setRefetchTableData,
  refetchTableData,
  sourceModule,
}: Params) => {
  const { t } = useTranslation(["common"]);
  const customerCode = env.VITE_API_CUSTOMER_CODE as string;
  const priorityFlag = useFeatureFlag("priority_flag");
  const escapeRegExp = (str: string): string => str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const [selectedTaskData, setSelectedTaskData] = useState<any>();
  const [tableResetKey, setTableResetKey] = useState<number>(0);
  const [openTaskTab, setOpenTaskTab] = useState<boolean>(false);
  const auth = useAppSelector((state) => state.auth);
  const sessionUser = auth.auth.id;
  const { taskType } = useParams();

  const language = localStorage.getItem("i18nextLng")?.toString();
  const timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone;
  const [tabLabelActiveIndex, setTabLabelActiveIndex] = useState<number>(0);
  const defaultWorkSpace = useAppSelector((state) => state.defaultWorkSpace.items);

  const defaultFilterState = useMemo<IFilter>(
    () => ({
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
      status: null,
      faultRequestType: null,
      faultRequestTypeKeys: {},
      additionalRequestType: null,
      additionalRequestTypeKeys: {},
      requestedComponents: null,
      createdAt: null,
      assignedGroup: null,
    }),
    [],
  );

  const [filter, setFilter] = useState<IFilter>(defaultFilterState);

  const [ourWorksLazyParams, setOurWorksLazyParams] = useState({
    first: 0,
    rows: 10,
    page: 0,
    orderBy: "DESC",
    orderByColumn: ["id"],
    sortField: "id",
    sortOrder: -1,
    filters: {
      taskNo: { value: null, matchMode: FilterMatchMode.CONTAINS },
      createdAt: { value: null, matchMode: FilterMatchMode.EQUALS },
      description: { value: null, matchMode: FilterMatchMode.CONTAINS },
    },
  });

  const matchModes = [
    { label: t("Starts With"), value: FilterMatchMode.STARTS_WITH },
    { label: t("Ends With"), value: FilterMatchMode.ENDS_WITH },
    { label: t("Contains"), value: FilterMatchMode.CONTAINS },
    { label: t("Equals"), value: FilterMatchMode.EQUALS },
    { label: t("Not Equals"), value: FilterMatchMode.NOT_EQUALS },
  ];

  const getPrimeFilterFirst = (field: string): { value: any; matchMode?: string } => {
    const filters = (ourWorksLazyParams?.filters || {}) as Record<string, any>;
    const meta = filters[field];
    if (!meta) return { value: null };
    if (
      Object.prototype.hasOwnProperty.call(meta, "constraints") &&
      Array.isArray((meta as any).constraints) &&
      (meta as any).constraints[0]
    ) {
      return { value: (meta as any).constraints[0].value, matchMode: (meta as any).constraints[0].matchMode };
    }
    return { value: (meta as any).value, matchMode: (meta as any).matchMode };
  };

  const columnTaskNo = getPrimeFilterFirst("taskNo");
  const columnDescription = getPrimeFilterFirst("description");
  const columnCreatedAt = getPrimeFilterFirst("createdAt");

  const columnTaskNoRaw = typeof columnTaskNo.value === "string" ? columnTaskNo.value.trim() : "";
  const columnTaskNoParsed =
    columnTaskNoRaw.length > 0 && !Number.isNaN(Number(columnTaskNoRaw)) ? Number(columnTaskNoRaw) : null;

  const columnTaskNoClause =
    columnTaskNoRaw.length > 0
      ? {
          OR: [
            ...(columnTaskNoParsed !== null ? [{ taskNo: columnTaskNoParsed }] : []),
            { taskCode_CONTAINS: columnTaskNoRaw },
            { taskCode_MATCHES: `(?i).*${escapeRegExp(columnTaskNoRaw)}.*` },
          ],
        }
      : undefined;

  const columnDescriptionRaw = typeof columnDescription.value === "string" ? columnDescription.value.trim() : "";
  const columnDescriptionClause =
    columnDescriptionRaw.length > 0
      ? {
          description_MATCHES: `(?i).*${escapeRegExp(columnDescriptionRaw)}.*`,
        }
      : undefined;

  const columnCreatedAtClause = (() => {
    const v = columnCreatedAt.value;
    if (!v) return undefined;
    const d = v instanceof Date ? v : new Date(v);
    if (Number.isNaN(d.getTime())) return undefined;
    const start = new Date(d);
    start.setHours(0, 0, 0, 0);
    const end = new Date(d);
    end.setHours(23, 59, 59, 999);
    return {
      createdAt_GTE: convertToUTCDateTime(start as any, timeZone),
      createdAt_LTE: convertToUTCDateTime(end as any, timeZone),
    };
  })();

  const filterApplyTemplate = (options: any) => {
    return (
      <div style={{ display: "flex", justifyContent: "flex-end" }}>
        <Button
          type="button"
          icon="pi pi-check"
          label={t("Apply")}
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            options.filterApplyCallback?.();
          }}
          className="p-button-sm"
          style={{ width: "auto", display: "inline-flex" }}
        />
      </div>
    );
  };

  const filterClearTemplate = () => null;

  const onFilterApplyClick = (e: any) => {
    const value = e?.constraints?.constraints?.[0]?.value ?? e?.constraints?.value ?? null;
    const matchMode =
      e?.constraints?.constraints?.[0]?.matchMode ?? e?.constraints?.matchMode ?? FilterMatchMode.CONTAINS;

    setOurWorksLazyParams((prev: any) => ({
      ...prev,
      first: 0,
      page: 0,
      filters: {
        ...(prev.filters || {}),
        [e.field]: { value, matchMode },
      },
    }));
  };

  const createdAtFilterElement = (options: any) => {
    return (
      <Calendar
        value={options?.value ?? null}
        onChange={(e) => options.filterCallback?.(e.value)}
        dateFormat="dd/mm/yy"
        showIcon
        showButtonBar
        locale={language}
        placeholder={t("Select Date")}
        readOnlyInput
        style={{ width: "100%" }}
        footerTemplate={() => (
          <div className="flex gap-2 justify-end pt-2">
            <Button
              label={t("Apply")}
              icon="pi pi-check"
              onClick={() => options.filterApplyCallback?.()}
              className="p-button-sm"
            />
          </div>
        )}
      />
    );
  };

  const {
    data: myTaskIDsAndStateIDsData,
    loading: myTaskIDsAndStateIDsLoading,
    error: myTaskIDsAndStateIDsError,
    refetch: refetchMyTaskIDsAndStateIDs,
  } = useGetUserAssigneeTaskStatesQuery({
    variables: {
      ...(filter.assignedUser !== undefined &&
        filter.assignedUser !== null && {
          userId: filter.assignedUser,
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
    data: ourTasksData,
    loading: ourTasksLoading,
    error: ourTasksError,
    refetch: refetchOurTasks,
  } = useOurTasksListQuery({
    variables: {
      where: {
        id_IN: memoizedOurTaskIDsAndStateIDs?.taskIds,
        isDeleted: false,
        taskType_SOME: {
          code_IN: [TaskType.Fault],
        },
        parentWorkSpace_SOME: {
          id: defaultWorkSpace?.id ? defaultWorkSpace?.id : null,
          isDeleted: false,
        },
        ...(columnTaskNoClause || {}),
        ...(columnDescriptionClause || {}),
        ...(columnCreatedAtClause || {}),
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
        ...(filter.taskType !== undefined &&
          filter.taskType !== null && {
            taskType_SOME: {
              code: filter.taskType,
            },
          }),
      },
      workSpaceCurrrentStateConnectionWhere2: {
        edge: {
          isDeleted: false,
          hasDone: false,
        },
        node: {
          id_IN: memoizedOurTaskIDsAndStateIDs?.stateIds,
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
        id_IN: memoizedOurTaskIDsAndStateIDs?.taskIds,
        isDeleted: false,
        taskType_SOME: {
          code_IN: [TaskType.Fault],
        },
        parentWorkSpace_SOME: {
          id: defaultWorkSpace?.id ? defaultWorkSpace?.id : null,
          isDeleted: false,
        },
        ...(columnTaskNoClause || {}),
        ...(columnDescriptionClause || {}),
        ...(columnCreatedAtClause || {}),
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
        ...(filter.taskType !== undefined &&
          filter.taskType !== null && {
            taskType_SOME: {
              code: filter.taskType,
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
  });

  const handleRefreshTable = useRefreshTableForWorkorder({
    setFilter,
    setLazyParams: setOurWorksLazyParams,
    setTableResetKey,
    refetchTasks: refetchOurTasks,
    defaultFilterState,
  });

  useEffect(() => {
    if (refetchTableData) {
      handleRefreshTable();
      setRefetchTableData(false);
    }
  }, [refetchTableData]);

  // Lazy query for workspace states to fetch assigned user data
  const [
    getWorkSpaceStates,
    { data: workSpaceStatesData, loading: workSpaceStatesLoading, error: workSpaceStatesError },
  ] = useWorkSpaceWorkFlowStatesConnectionLazyQuery();

  // Call the lazy query when tasks data changes
  useEffect(() => {
    if (ourTasksData?.taskGenerals && !workSpaceStatesLoading) {
      // Extract state IDs and task IDs from the tasks data
      const stateIds = uniqArray(
        ourTasksData.taskGenerals
          .flatMap((task: any) => task?.workSpaceCurrrentStateConnection?.edges?.map((edge: any) => edge?.node?.id)),
      );

      const taskIds = uniqArray(ourTasksData.taskGenerals.map((task: any) => task.id));

      if (stateIds && stateIds.length > 0) {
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
        approveState: task?.selectedStateName,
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

  // Get assignUser information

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

  const memoizedOurTasksTotalCount = useMemo(() => mappedOurTasksTotalCount(ourTasksData), [ourTasksData]);

  const handleCloseTaskTab = () => {
    setOpenTaskTab(false);
    refetchOurTasks();
  };

  const onSort = (event: any) => {
    setOurWorksLazyParams((prev: any) => {
      return { ...prev, ...event };
    });
  };

  const onPage = (event: any) => {
    setOurWorksLazyParams((prev: any) => {
      return { ...prev, ...event };
    });
  };

  const onPageChange = (event: any) => {
    setOurWorksLazyParams((prev: any) => {
      return { ...prev, ...event };
    });
  };

  const woIdTemplate = (rowData: any) => {
    return <span>{rowData?.taskCode ? rowData?.taskCode : "-"}</span>;
  };
  const woTaskTypeTemplate = (rowData: any) => {
    return <span>{rowData?.taskType ? rowData?.taskType : "-"}</span>;
  };
  const requestTypeTemplate = (rowData: any) => {
    return <span>{rowData?.requestType ? rowData?.requestType?.name : "-"}</span>;
  };
  const woNameTemplate = (rowData: any) => {
    return <span>{rowData?.name ? rowData?.name : "-"}</span>;
  };

  const woStatusTemplate = (rowData: any) => {
    return (
      <span className={rowData?.currentState?.code === "Completed" ? "text-green-500" : ""}>
        {rowData?.currentState?.name ? rowData?.currentState?.name : "-"}
      </span>
    );
  };

  const ownerTemplate = (rowData: any) => {
    const userData = rowData?.requestedBy?.[0];

    if (userData) {
      let user = "-";
      if (userData?.firstName && userData?.lastName) {
        user = `${userData.firstName} ${userData.lastName}`;
      } else if (userData?.username) {
        user = userData.username;
      } else if (userData?.name) {
        user = userData.name;
      }

      return <span>{user}</span>;
    }

    return <span>-</span>;
  };

  const woCategoryTemplate = (rowData: any) => {
    return <span>{rowData?.woCategory ? rowData?.woCategory?.name : "-"}</span>;
  };

  const locationTemplate = (rowData: any) => {
    const location = rowData?.requestedSpaces?.[0];

    if (location) {
      const { space, floor, block, building } = location;
      const locationName = [building?.name, block?.name, floor?.name, space?.name].filter(Boolean).join(" / ");

      return <span>{locationName || "-"}</span>;
    }

    return <span>-</span>;
  };

  const componentTemplate = (rowData: any) => {
    const component = rowData?.requestedComponents?.[0];

    if (component) {
      return <span>{component?.name || "-"}</span>;
    }

    return <span>-</span>;
  };

  const priorityTemplate = (rowData: any) => {
    const getIcon = () => {
      if (rowData?.subSla?.length <= 0) {
        return { icon: "pi pi-circle-fill", color: "gray" };
      }

      switch (rowData?.priority?.code) {
        case "Priority1":
          return { icon: "pi pi-circle-fill", color: "green" };
        case "Priority2":
          return { icon: "pi pi-circle-fill", color: "orange" };
        case "Priority3":
          return { icon: "pi pi-circle-fill", color: "#ea580c" };
        case "Priority4":
          return { icon: "pi pi-circle-fill", color: "red" };
        default:
          return { icon: "pi pi-circle-fill", color: "gray" };
      }
    };

    if (!rowData?.priority?.code) {
      return <span>-</span>;
    }

    const { icon, color } = getIcon();
    return (
      <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
        <i className={icon} style={{ color, fontSize: "1rem" }} />
        <span>{rowData?.priority?.name || "-"}</span>
      </div>
    );
  };

  const descriptionTemplate = (rowData: any) => {
    return customerCode === Customers.AlHakeem ? (
      <Translator text={rowData?.description ? rowData?.description : "-"}></Translator>
    ) : (
      <span>{rowData?.description ? rowData?.description : "-"}</span>
    );
  };

  const assignUserTemplate = (rowData: any) => {
    const userData = rowData?.assignUser?.[0];

    if (userData) {
      let user = "-";
      if (userData?.firstName && userData?.lastName) {
        user = `${userData.firstName} ${userData.lastName}`;
      } else if (userData?.username) {
        user = userData.username;
      } else if (userData?.name) {
        user = userData.name;
      }

      return <span>{user}</span>;
    }

    return <span>-</span>;
  };

  const expectedSubSlaEndTimeTemplate = (rowData: any) => {
    return (
      <span>
        {rowData?.expectedSubSlaEndTime
          ? convertToLocalDateTimeFromUTCShowTimeZone(rowData?.expectedSubSlaEndTime, rowData?.timeZone)
          : "-"}
      </span>
    );
  };

  const openingDateTemplate = (rowData: any) => {
    return (
      <span>{rowData?.createdAt ? convertToLocalDateTimeFromUTC(rowData?.createdAt, rowData?.timeZone) : "-"}</span>
    );
  };

  const assignGroupTemplate = (rowData: any) => {
    const group = rowData?.assignGroup?.[0];

    if (group) {
      return <span>{group?.name || "-"}</span>;
    }

    return <span>-</span>;
  };

  const relatedTaskTemplate = (rowData: any) => {
    return <span>{rowData?.originatedBy?.[0]?.taskCode ? rowData?.originatedBy?.[0]?.taskCode : "-"}</span>;
  };

  const originatedByTemplate = (rowData: any) => {
    return <span>{rowData?.originatedBy?.[0]?.taskCode ? rowData?.originatedBy?.[0]?.taskCode : "-"}</span>;
  };
  const visibleColumnsMap: Partial<Record<TaskType, Partial<Record<TabLabel, string[]>>>> = {
    [TaskType.Fault]: {
      [TabLabel.MyTasks]: [
        "taskNo",
        "name",
        "description",
        "currentState",
        "requestType",
        ...(priorityFlag ? ["priority"] : []),
        "requestedSpaces",
        "requestedComponents",
        "createdAt",
        "expectedSubSlaEndTime",
        "requestedBy",
        "originatedBy",
      ],
      [TabLabel.OurTasks]: [
        "taskNo",
        "name",
        "description",
        "currentState",
        "requestType",
        ...(priorityFlag ? ["priority"] : []),
        "requestedSpaces",
        "requestedComponents",
        "createdAt",
        "expectedSubSlaEndTime",
        "requestedBy",
        "assignedUser",
        "assignGroup",
        "originatedBy",
      ],
      [TabLabel.ApproveTasks]: [
        "taskNo",
        "name",
        "description",
        "currentState",
        "requestType",
        ...(priorityFlag ? ["priority"] : []),
        "requestedSpaces",
        "requestedComponents",
        "createdAt",
        "expectedSubSlaEndTime",
        "requestedBy",
        "originatedBy",
      ],
      [TabLabel.AllOpenTasks]: [
        "taskNo",
        "name",
        "description",
        "currentState",
        "requestType",
        ...(priorityFlag ? ["priority"] : []),
        "requestedSpaces",
        "requestedComponents",
        "createdAt",
        "expectedSubSlaEndTime",
        "requestedBy",
        "assignedUser",
        "assignGroup",
        "originatedBy",
      ],
    },
  };

  const visibleColumns = visibleColumnsMap[TaskType.Fault as TaskType]?.[TabLabel.OurTasks] || [];

  const columns = [
    {
      field: "taskNo",
      body: woIdTemplate,
      header: t("Task No"),
      style: { width: "10%" },
      sortable: true,
      filter: true,
      filterPlaceholder: t("Search"),
      filterMatchModeOptions: matchModes,
      filterApply: filterApplyTemplate,
      filterClear: filterClearTemplate,
      onFilterApplyClick: onFilterApplyClick,
      showFilterOperator: false,
      showAddButton: false,
    },
    { field: "name", body: woNameTemplate, header: t("Summary2"), style: { width: "10%" } },
    {
      field: "description",
      body: descriptionTemplate,
      header: t("Description"),
      style: { width: "10%" },
      sortable: true,
      filter: true,
      filterPlaceholder: t("Search"),
      filterMatchModeOptions: matchModes,
      filterApply: filterApplyTemplate,
      filterClear: filterClearTemplate,
      onFilterApplyClick: onFilterApplyClick,
      showFilterOperator: false,
      showAddButton: false,
    },
    { field: "currentState", body: woStatusTemplate, header: t("Status"), style: { width: "10%" } },
    ...(priorityFlag ? [{ field: "priority", body: priorityTemplate, header: t("Priority"), style: { width: "10%" } }] : []),
    { field: "requestType", body: requestTypeTemplate, header: t("Request Type"), style: { width: "10%" } },
    { field: "requestedSpaces", body: locationTemplate, header: t("Location"), style: { width: "10%" } },
    { field: "requestedComponents", body: componentTemplate, header: t("Component"), style: { width: "10%" } },
    {
      field: "createdAt",
      body: openingDateTemplate,
      header: t("Created At"),
      style: { width: "10%" },
      sortable: true,
      filter: true,
      filterElement: createdAtFilterElement,
      filterMatchMode: FilterMatchMode.EQUALS,
      showFilterMatchModes: false,
      filterApply: filterApplyTemplate,
      filterClear: filterClearTemplate,
      onFilterApplyClick: onFilterApplyClick,
      showFilterOperator: false,
      showAddButton: false,
    },
    { field: "expectedSubSlaEndTime", body: expectedSubSlaEndTimeTemplate, header: t("SLA Due Date") },
    { field: "requestedBy", body: ownerTemplate, header: t("Requested By"), style: { width: "10%" } },
    { field: "assignedUser", body: assignUserTemplate, header: t("Assigned User") },
    { field: "assignGroup", body: assignGroupTemplate, header: t("Assigned Group"), style: { width: "10%" } },
    { field: "originatedBy", body: originatedByTemplate, header: t("Service Request No"), style: { width: "10%" } },
  ];

  type TableColumnDef = { field: string; [key: string]: any };

  const baseColumnFields = useMemo(() => columns.map((c: TableColumnDef) => c.field), [columns]);
  const baseColumnFieldsSignature = useMemo(() => baseColumnFields.join("|"), [baseColumnFields]);
  const [columnOrder, setColumnOrder] = useState<string[]>(() => baseColumnFields);

  // Keep user's order when columns are added/removed, and keep hidden columns in place.
  useEffect(() => {
    setColumnOrder((prev) => {
      const existing = prev.filter((k) => baseColumnFields.includes(k));
      const missing = baseColumnFields.filter((k) => !existing.includes(k));
      return [...existing, ...missing];
    });
  }, [baseColumnFieldsSignature]);

  const columnsByField = useMemo(() => {
    const map: Record<string, TableColumnDef> = {};
    (columns as TableColumnDef[]).forEach((c) => {
      map[c.field] = c;
    });
    return map;
  }, [columns]);

  const isColumnVisible = useCallback(
    (field: string) => {
      if (!visibleColumns || visibleColumns.length === 0) return true;
      return visibleColumns.includes(field);
    },
    [visibleColumns],
  );

  const renderedFields = useMemo(() => {
    return columnOrder.filter((field) => isColumnVisible(field) && Boolean(columnsByField[field]));
  }, [columnOrder, columnsByField, isColumnVisible]);

  const dynamicColumns = useMemo(() => {
    return renderedFields.map((field) => {
      const col = columnsByField[field];
      return <Column key={field} columnKey={field} {...(col as any)} />;
    });
  }, [columnsByField, renderedFields]);

  const onColReorder = (e: any) => {
    setColumnOrder((prev) => {
      const from = e?.dragIndex;
      const to = e?.dropIndex;
      if (typeof from !== "number" || typeof to !== "number" || from === to) return prev;

      // Reorder only the currently rendered (visible) columns, then merge back into full order.
      const currentRendered = prev.filter((field) => isColumnVisible(field) && Boolean(columnsByField[field]));
      const nextRendered = [...currentRendered];
      const [moved] = nextRendered.splice(from, 1);
      nextRendered.splice(to, 0, moved);

      let idx = 0;
      return prev.map((field) => {
        if (isColumnVisible(field) && Boolean(columnsByField[field])) {
          const replacement = nextRendered[idx++];
          return replacement ?? field;
        }
        return field;
      });
    });
  };

  return (
    <>
      <div>
        <WorkOrderSearchPanel filter={filter} setFilter={setFilter} tabLabel={IssueTabLabel.WorkOrdersInMyGroup} />
        <div className="col-12 pl-0">
          {ourTasksLoading ? (
            <div className="flex align-items-center justify-content-center w-full h-full">
              <ProgressSpinner strokeWidth="1" style={{ width: "20%", height: "20%" }} />
            </div>
          ) : (
            <DataTable
              key={tableResetKey}
              value={finalMappedOurTasks || []}
              tableStyle={{
                minWidth: "50rem",
                color: "#1F8CE3",
              }}
              size="normal"
              showGridlines
              lazy
              filters={ourWorksLazyParams.filters}
              selectionMode="single"
              onSelectionChange={(e: any) => {
                setTimeout(() => window.scrollTo({ top: 0, left: 0, behavior: "smooth" }), 60);
                setOpenTaskTab(true);
                // let workOrder = taskData.filter((d: any) => d.task.id === e.value.id)[0];
                setSelectedTaskData(e?.value);
              }}
              emptyMessage={t("No Data Found")}
              loading={ourTasksLoading}
              sortField={ourWorksLazyParams?.sortField}
              sortOrder={ourWorksLazyParams?.sortOrder as 0 | 1 | -1 | null | undefined}
              removableSort
              onSort={onSort}
              rows={ourWorksLazyParams.rows}
              totalRecords={memoizedOurTasksTotalCount}
              first={ourWorksLazyParams.first}
              onPage={onPage}
              reorderableColumns
              onColReorder={onColReorder}
            >
              {dynamicColumns}
            </DataTable>
          )}
        </div>
        <div>
          <Paginator
            first={ourWorksLazyParams?.first}
            rows={ourWorksLazyParams?.rows}
            totalRecords={memoizedOurTasksTotalCount}
            onPageChange={onPageChange}
            currentPageReportTemplate={t("Showing {first} to {last} of {totalRecords} records")}
            template={{
              layout:
                "CurrentPageReport FirstPageLink PrevPageLink PageLinks NextPageLink LastPageLink RowsPerPageDropdown",
            }}
            rowsPerPageOptions={[10, 25, 50]}
          />
        </div>

        {selectedTaskData && (
          <SignumSlidingDialog
            show={openTaskTab}
            setShow={setOpenTaskTab}
            modal={false}
            dialogStyle={{ width: "70%", height: "80%" }}
            onHide={() => {
              setSelectedTaskData(null);
            }}
            dialogIdentifier={selectedTaskData.id.toString()}
          >
            <OpenWorkOrder
              task={selectedTaskData}
              setTabLabelActiveIndex={setTabLabelActiveIndex}
              handleCloseTaskTab={handleCloseTaskTab}
              tabLabel={TabLabel.OurTasks}
            />
          </SignumSlidingDialog>
        )}
      </div>
    </>
  );
};
