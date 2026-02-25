import React, { forwardRef, useEffect, useMemo, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { useParams } from "react-router-dom";
import { Tooltip } from "primereact/tooltip";
import useToast from "../../../hooks/useToast";

import { useAppSelector } from "../../../app/hook";
import { TreeTable } from "primereact/treetable";
import { Column } from "primereact/column";
import { TreeNode } from "primereact/treenode";
import { NodeService } from "./NodeService";
import FacilityStructureService from "../../../services/facilitystructure";
import FacilityStructureLazyService from "../../../services/facilitystructurelazy";
import { Tag } from "primereact/tag";
import { InputText } from "primereact/inputtext";
import { SignumSlidingDialog, SignumToolbar } from "@/components/SignumComponents";
import { useTaskDetailQuery } from "@/graphql/queries/workorder/workOrderTaskDetail.queries.general.hooks";
import { useWorkSpaceWorkFlowStatesConnectionLazyQuery } from "@/graphql/queries/workorder/workOrderTaskList.queries.general.hooks";
import TaskService from "@/services/tasks";
import { useGetUsersWithoutWorkspacesByIdQuery } from "@/graphql/queries/user/userGetAllWithoutWorkspaces.general.hooks";
import FloorPlan from "@/pages/FloorPlan/FloorPlan";
import { TaskTreeCards } from "./TaskTreeCards";
import { useSubSlaInTaskQuery } from "@/graphql/queries/workorder/slaTask.queries.general.hooks";
import { TaskDetailSplitterPanel } from "./TaskDetailSplitterPanel";
// import { useAnalytical_FTask_ClassificationQuery } from "@/graphql/queries/hasura/asTaskClassification.queries.general.hooks";
// import { useAnalytical_FTask_Tree_CountQuery } from "@/graphql/queries/hasura/taskTreeTotalCount.queries.general.hooks";
// import { useAnalytical_FTask_Tree_TableQuery } from "@/graphql/queries/hasura/supportTaskTreeTable.queries.general.hooks";
import { convertToLocalDateTimeFromUTC } from "@/utils/timezone.utils";
import moment from "moment";
import { Button } from "primereact/button";
import { Calendar } from "primereact/calendar";
import { useAnalytical_ITask_Tree_CountQuery } from "@/graphql/queries/hasura/taskTreeTotalCount.queries.general.hooks";
import { useAnalytical_ITask_Tree_TableQuery } from "@/graphql/queries/hasura/supportTaskTreeTable.queries.general.hooks";
import { useBrdg_ClassificationQuery } from "@/graphql/queries/hasura/allClassifications.queries.general.hooks";
import { HelpDeskModuleType } from "@/Enums/Workorder/workorder.enum";
import SignumTable from "@/components/SignumTable/SignumTable";
import useTable from "@/hooks/useTable";
import { useLazyParams } from "@/hooks/useLazyParams";
import { IColumn, ILazyParams, ITableProps } from "@/interfaces/signumTable";
import { Task, TaskTreeTableProps, TaskTotals, TaskTreeCountItem } from "./TaskTreeTable.types";

export const TaskTreeTable = forwardRef<HTMLDivElement, TaskTreeTableProps>((props, ref) => {
  const { helpDeskType } = props;
  const { t } = useTranslation(["common"]);
  const { toast } = useToast();
  const { lazyParams, setLazyParams } = useLazyParams({ sortFieldParams: "Task_CreatedDate", sortTypeParams: "DESC" });
  const [allTasksLazyParams, setAllTasksLazyParams] = useState({
    first: 0,
    rows: 10,
    page: 0,
    orderByColumn: ["Task_CreatedDate"],
    sortField: "Task_CreatedDate",
    sortOrder: 1,
    filters: {},
  });

  const dtRef = useRef<any>(null);

  const auth = useAppSelector((state) => state.auth);
  const language = useAppSelector((state) => state.language.language);
  const [nodes, setNodes] = useState<TreeNode[]>([]);
  const [data, setData] = useState<TreeNode[]>([]);
  const [loadedNode, setLoadedNode] = useState<any>({});
  const [expandedKeys, setExpandedKeys] = useState({});
  const [selectedTasks, setSelectedTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedTaskData, setSelectedTaskData] = useState<Task | null>(null);
  const [openTaskTab, setOpenTaskTab] = useState<boolean>(false);
  const [taskHistoryData, setTaskHistoryData] = useState<Array<Record<string, unknown>>>([]);
  const [taskHistoryLoading, setTaskHistoryLoading] = useState(false);
  const [userPhoto, setUserPhoto] = useState<string | null>(null);
  const [totals, setTotals] = useState<TaskTotals | null>(null);
  const [tasksTotalRecords, setTasksTotalRecords] = useState<number>(0);
  const [showMapModal, setShowMapModal] = useState<boolean>(false);
  const [selectedSpace, setSelectedSpace] = useState<{ id?: number; name?: string; [key: string]: unknown } | null>(null);
  const [selectedSpaceId, setSelectedSpaceId] = useState<number | null>(null);
  const [createdDateFilter, setCreatedDateFilter] = useState<Date[] | null>(null);
  const [activeTabIndex, setActiveTabIndex] = useState<number>(0);
  // const workspaceId = localStorage.getItem("selectedWorkSpaceId"); //for hasura queries
  const workspaceId = useAppSelector((state) => state.defaultWorkSpace.items.id);

  let showSla = useRef<boolean>(false);

  const {
    data: taskTreeCountData,
    loading: taskTreeCountLoading,
    error: taskTreeCountError,
  } = useAnalytical_ITask_Tree_CountQuery({
    variables: {
      where: {
        WorkSpace_Id: {
          _eq: workspaceId,
        },
        Request_Type: {
          _eq: helpDeskType,
        },
      },
    },
    skip: !workspaceId,
  });

  const newTaskTreeData = (res: { analytical_ITask_Tree_Count?: TaskTreeCountItem[] } | null | undefined): TaskTreeCountItem[] => {
    if (!res?.analytical_ITask_Tree_Count?.length) return [];
    return res.analytical_ITask_Tree_Count;
  };

  const memoizedNewTaskTreeData = useMemo(() => newTaskTreeData(taskTreeCountData), [taskTreeCountData]);

  const calculateTotals = (data: TaskTreeCountItem[]): TaskTotals => {
    return data.reduce(
      (acc, curr) => {
        return {
          totalOpenTasks: acc.totalOpenTasks + parseInt(String(curr.Total_Open_Tasks || "0"), 10),
          totalOnTimeTasks: acc.totalOnTimeTasks + parseInt(String(curr.On_Time_Tasks || "0"), 10),
          totalOverdueTasks: acc.totalOverdueTasks + parseInt(String(curr.Overdue_Tasks || "0"), 10),
        };
      },
      {
        totalOpenTasks: 0,
        totalOnTimeTasks: 0,
        totalOverdueTasks: 0,
      },
    );
  };

  useEffect(() => {
    const justBuildingTotalCount = taskTreeCountData?.analytical_ITask_Tree_Count?.filter(
      (item) => item.Facility_Type === "Building",
    );

    if (justBuildingTotalCount) {
      const calculatedTotals = calculateTotals(justBuildingTotalCount);
      setTotals(calculatedTotals);
    }
  }, [taskTreeCountData]);

  // Build date filter condition for Hasura
  const dateFilterCondition = useMemo(() => {
    if (!createdDateFilter?.length) return {};

    const [start, end] = createdDateFilter;

    // Start date her durumda var
    const startDate = moment(start).startOf("day").utc().format("YYYY-MM-DD HH:mm:ss");

    // End yoksa (tek gün seçilmişse) aynı günün endOf("day")
    const endDate = moment(end || start)
      .endOf("day")
      .utc()
      .format("YYYY-MM-DD HH:mm:ss");

    return {
      Task_CreatedDate: {
        _gte: startDate,
        _lte: endDate,
      },
    };
  }, [createdDateFilter]);

  useEffect(() => {
    NodeService.getTreeTableNodes().then((data) => setNodes(data));
  }, []);

  useEffect(() => {
    getFacilityStructure();
  }, []);

  const getFacilityStructure = async () => {
    setLoadedNode({});
    await FacilityStructureLazyService.findAll()
      .then((res) => {
        setData(res.data.children || []);
        setExpandedKeys({}); // All nodes will be collapsed
      })
      .catch((err) => {
        toast?.current?.show({
          severity: "error",
          summary: t("Error"),
          detail: err.response ? err.response.data.message : err.message,
          life: 3000,
        });
      });
  };

  const getHistoryInfo = (selectedNodeId: string | number) => {
    setTaskHistoryLoading(true);

    TaskService.findTaskStateHistory(String(selectedNodeId))
      .then(async (res: any) => {
        const historyData = res.data.map((tmp: any) => tmp.state);
        historyData.map((hData: any) => {
          hData.status = hData.name;
          hData.date = hData.stateDate;
          hData.user = hData.stateUser;
          hData.stateStatu = hData.stateStatu;
        });
        setTaskHistoryData(historyData);
        setTaskHistoryLoading(false);
      })
      .catch((err: any) => {
        toast?.current?.show({
          severity: "error",
          summary: t("Error"),
          detail: err.response ? err.response.data.message : err.message,
          life: 3000,
        });
        console.error("err from my open workorders", err);
        setTaskHistoryLoading(false);
      });
  };

  useEffect(() => {
    if (selectedTaskData?.Task_Id) {
      getHistoryInfo(selectedTaskData.Task_Id);
    }
  }, [selectedTaskData?.Task_Id]);

  const {
    data: taskDetailData,
    loading: taskDetailLoading,
    error: taskDetailError,
    refetch: taskDetailRefetch,
  } = useTaskDetailQuery({
    variables: {
      where: {
        isDeleted: false,
        id: selectedTaskData?.Task_Id || 0,
        // id: 3798
      },
      workSpaceCurrrentStateConnectionWhere2: {
        edge: {
          isDeleted: false,
          hasDone: false,
        },
        node: {
          // id_IN: taskIDsAndStateIDs?.stateIds,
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
      rootCauseConnectionWhere2: {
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
      issueRequestTypeConnectionWhere2: {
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
      taskTypeWhere2: {
        isDeleted: false,
      },

      notesConnectionWhere2: {
        edge: {
          isDeleted: false,
        },
      },
      requestedMaterialsConnectionWhere2: {
        edge: {
          isDeleted: false,
        },
        node: {
          isDeleted: false,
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
      originatedByWhere2: {
        isDeleted: false,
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
        },
      },
      resourcesAdderUsersForRequestWhere2: {
        isDeleted: false,
        isCanceled: false,
      },
      deliveredResourcesOfConnectionWhere2: {
        edge: {
          isDeleted: false,
        },
        node: {
          isDeleted: false,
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
      },
    },
    skip: !selectedTaskData?.Task_Id,
  });

  // Lazy query for workspace states to get assigned users
  const [
    getWorkSpaceStates,
    { data: workSpaceStatesData, loading: workSpaceStatesLoading, error: workSpaceStatesError },
  ] = useWorkSpaceWorkFlowStatesConnectionLazyQuery();

  // Call the lazy query when task detail data changes
  // Extract primitive values for stable dependencies
  const taskId = selectedTaskData?.Task_Id;
  const taskGeneralId = taskDetailData?.taskGenerals?.[0]?.id;
  
  useEffect(() => {
    if (taskDetailData?.taskGenerals?.[0] && taskId && !workSpaceStatesLoading) {
      const task = taskDetailData.taskGenerals[0];

      // Extract state IDs from the task data
      const stateIds = task?.workSpaceCurrrentStateConnection?.edges
        ?.map((edge: any) => edge?.node?.id)
        .filter(Boolean);

      if (stateIds && stateIds.length > 0) {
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
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [taskGeneralId, taskId, workSpaceStatesLoading]);

  // Helper function to get assigned users for a task
  const getAssignedUsersForTask = (taskId: string | number) => {
    if (!workSpaceStatesData?.workSpaceWorkFlowStatesConnection?.edges) {
      return [];
    }

    const returnValue = workSpaceStatesData.workSpaceWorkFlowStatesConnection.edges.flatMap(
      (edge: { node?: { assignedUserConnection?: { edges?: Array<{ taskId?: number | string; hasDone?: boolean; node?: unknown }> } } }) =>
        edge.node?.assignedUserConnection?.edges
          ?.filter((userEdge) => String(userEdge?.taskId) === String(taskId) && !userEdge?.hasDone)
          ?.map((userEdge) => userEdge.node) || [],
    );
    return returnValue;
  };

  const mappedTaskDetailData = (taskData: { taskGenerals?: Array<Record<string, unknown>> } | null | undefined) => {
    if (!taskData?.taskGenerals) return undefined;
    
    const mappedTaskData = taskData.taskGenerals.map((task: Record<string, unknown>) => {
      return {
        id: task.id,
        name: task.name,
        key: task.key,
        description: task.description,
        timeZone: task.timeZone,
        createdAt: task?.createdAt,
        appointmentDate: task.appointmentDate,
        requestedDate: task.createdAt,
        createdBy: (task.createdByConnection as { edges?: Array<{ node?: unknown }> })?.edges?.[0]?.node,
        documents: (task.documentsConnection as { edges?: Array<{ node?: unknown }> })?.edges?.map((doc) => {
          return {
            ...(doc.node as Record<string, unknown>),
          };
        }),
        priority: (task.priorityConnection as { edges?: Array<{ node?: unknown }> })?.edges?.[0]?.node,
        rootCause: (task.rootCauseConnection as { edges?: Array<{ node?: unknown }> })?.edges?.map((rootCause) => {
          return {
            ...(rootCause.node as Record<string, unknown>),
          };
        }),
        issueRequestType: (task.issueRequestTypeConnection as { edges?: Array<{ node?: unknown }> })?.edges?.[0]?.node,
        requestedBy: (task.requestedByConnection as { edges?: Array<{ node?: unknown }> })?.edges?.[0]?.node,
        requestedSpaces: (task.requestedSpacesConnection as { edges?: Array<{ node?: unknown }> })?.edges?.[0]?.node,
        woCategory: (task.woCategoryConnection as { edges?: Array<{ node?: unknown }> })?.edges?.[0]?.node,
        currentState: {
          ...((task.workSpaceCurrrentStateConnection as { edges?: Array<{ node?: unknown; selectedUserGroupId?: unknown }> })?.edges?.[0]?.node || {}),
          selectedUserGroupId: (task.workSpaceCurrrentStateConnection as { edges?: Array<{ selectedUserGroupId?: unknown }> })?.edges?.[0]?.selectedUserGroupId,
        },
        taskType: (task.taskType as Array<{ code?: unknown }>)?.[0]?.code,
        workOrderType: (task.workSpaceDependedOnConnection as { edges?: Array<{ node?: unknown }> })?.edges?.[0]?.node,
        workspace: (task.parentWorkSpace as Array<unknown>)?.[0],
        taskCode: task.taskCode,

        hasAssignedToUser: (task.workSpaceCurrrentStateConnection as { edges?: Array<{ hasAssignedToUser?: boolean }> })?.edges?.[0]?.hasAssignedToUser,
        assignedUser: getAssignedUsersForTask(task.id as string | number)?.[0] || null,
        notes: (task.notesConnection as { edges?: Array<{ node?: Record<string, unknown> }> })?.edges?.map((note) => {
          return {
            id: note.node?.id,
            createdAt: note.node?.createdAt,
            note: note.node?.note,
            isDeleted: note.node?.isDeleted,
            noteDate: note.node?.noteDate,
            username: (note.node?.owner as Array<{ name?: string }>)?.[0]?.name,
            userReferenceId: (note.node?.owner as Array<{ referenceId?: string }>)?.[0]?.referenceId,
          };
        }),

        originatedByIn: task?.originatedByIn,
        subSla: task?.subSla,
        hasuraPriority: selectedTaskData?.Priority,
        hasuraTaskTargetEndDate: selectedTaskData?.Target_End_Date,
        hasuraTaskTimeZone: selectedTaskData?.Task_TimeZone,
      };
    });

    return mappedTaskData?.[0];
  };

  const memoizedTaskDetailData = useMemo(() => mappedTaskDetailData(taskDetailData), [taskDetailData]);
  const { data: userData, loading: userDataLoading } = useGetUsersWithoutWorkspacesByIdQuery({
    variables: {
      where: {
        isDeleted: false,
        realm: auth?.auth?.realm,
      },
      parentOfUsersWhere2: {
        isDeleted: false,
        referenceId: (memoizedTaskDetailData?.requestedBy as { referenceId?: string })?.referenceId,
      },
    },
    skip: !(memoizedTaskDetailData?.requestedBy as { referenceId?: string })?.referenceId,
  });

  const memoizedUserData = useMemo(() => userData, [userData]);

  useEffect(() => {
    const userImage = (memoizedUserData?.users?.[0] as { parentOfUsers?: Array<{ image?: Array<{ url?: string }> }> })?.parentOfUsers?.[0]?.image?.[0]?.url;
    if (userImage && openTaskTab) {
      setUserPhoto(userImage);
    }
  }, [memoizedUserData, openTaskTab]);

  const fixNodesSearch = (nodes: TreeNode[]) => {
    if (!nodes || nodes.length === 0) {
      return;
    }
    for (let node of nodes) {
      if (node.children && node.children.length > 0) {
        fixNodesSearch(node.children);
        const nodeKey = node.key as string;
        setExpandedKeys((prev) => ({ ...prev, [nodeKey]: true }));
      }
    }
  };

  const handleKeyDownSearch = async (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      e.preventDefault();
      const searchKey = e.currentTarget.value;
      if (!searchKey.trim()) return;
      
      setLoading(true);
      FacilityStructureService.lazyLoadSearch(searchKey)
        .then((response: { data: TreeNode }) => {
          setExpandedKeys({});
          fixNodesSearch([response.data]);
          setData([response.data]);
          setLoading(false);
        })
        .catch((err: { response?: { data?: { message?: string } }; message?: string }) => {
          toast?.current?.show({
            severity: "error",
            summary: t("Error"),
            detail: err.response?.data?.message || err.message || t("An error occurred"),
            life: 3000,
          });
          setLoading(false);
        });
    }
  };

  const handleChangeSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.value === "") {
      setExpandedKeys({});
      getFacilityStructure();
    }
  };

  const getHeader = () => {
    return (
      <div className="flex justify-between items-center">
        <span className="flex" style={{ alignItems: "center" }}>
          <h5 style={{ marginBottom: "0" }}>{t("Location-Based Task Tree")}</h5>
          {/* <h5 style={{ marginBottom: "0" }}>{t("Request Type-Based Task Tree")}</h5> */}
        </span>
        <span className="p-input-icon-left flex items-center ml-auto">
          <i className="pi pi-search" />
          <InputText
            type="search"
            onKeyDown={(e) => handleKeyDownSearch(e)}
            onChange={handleChangeSearch}
            placeholder={t("Search")}
          />
        </span>
      </div>
    );
  };

  let header = getHeader();

  const loadOnExpand = (event: { node: TreeNode }) => {
    if (!event.node.children || event.node.children.length === 0) {
      const nodeKey = String(event.node.key || "");
      if (!nodeKey) return;
      
      const nodeParameters = {
        key: nodeKey,
        leafType: "Space",
        rootLabels: [(event.node as { nodeType?: string }).nodeType || ""],
      };

      setLoading(true);
      FacilityStructureLazyService.lazyLoadByKey(nodeParameters)
        .then((res: { data: { children: TreeNode[] } }) => {
          setLoadedNode((prev: Record<string, string[]>) => {
            const newLoadedNode = { ...prev };
            for (const item of res.data.children) {
              const nodeKey = String(item.key);
              const parentKey = String(event.node.key);
              newLoadedNode[nodeKey] = newLoadedNode[parentKey] ? [...newLoadedNode[parentKey], parentKey] : [parentKey];
            }
            return newLoadedNode;
          });

          event.node.children = res.data.children.map((child) => ({
            ...child,
            id: child.id,
            leaf: child.leaf,
          }));
          setData([...data]);
          setExpandedKeys((prev) => ({ ...prev, [String(event.node.key)]: true }));
          setLoading(false);
        })
        .catch((err: { response?: { data?: { message?: string } }; message?: string }) => {
          toast?.current?.show({
            severity: "error",
            summary: t("Error"),
            detail: err.response?.data?.message || err.message || t("An error occurred"),
            life: 3000,
          });
          setLoading(false);
        });
    }
  };

  const nameTemplate = (rowData: TreeNode) => {
    const nodeName = (rowData as { name?: string }).name || "";
    const nodeId = rowData.id ? Number(rowData.id) : undefined;
    
    return (
      <span
        style={{
          color: rowData.leaf ? "black" : "gray",
          cursor: rowData.leaf ? "pointer" : "default",
          display: "inline-flex",
          alignItems: "center",
          maxWidth: "150px",
          whiteSpace: "nowrap",
          overflow: "hidden",
          textOverflow: "ellipsis",
          verticalAlign: "middle",
        }}
        title={nodeName}
      >
        {auth?.auth?.realm !== "IFM" && rowData.leaf && (
          <i
            className="pi pi-map"
            style={{
              color: "#4CAF50",
              cursor: "pointer",
              paddingRight: "0.5rem",
              flexShrink: 0,
            }}
            onClick={(e) => {
              e.stopPropagation();
              setSelectedSpace({ ...rowData, id: nodeId, name: nodeName } as { id?: number; name?: string; [key: string]: unknown });
              setShowMapModal(true);
            }}
          />
        )}
        <span
          style={{
            overflow: "hidden",
            textOverflow: "ellipsis",
            whiteSpace: "nowrap",
            flexGrow: 1,
          }}
        >
          {nodeName}
        </span>
      </span>
    );
  };

  const totalOpenTasksTemplate = (rowData: { id?: number }) => {
    const matchingData = memoizedNewTaskTreeData.find((item) => item.Facility_Id === rowData.id);
    return matchingData ? <span style={{ fontWeight: "bold" }}>{matchingData.Total_Open_Tasks}</span> : "-";
  };
  
  const overdueTasksTemplate = (rowData: { id?: number }) => {
    const matchingData = memoizedNewTaskTreeData.find((item) => item.Facility_Id === rowData.id);
    return matchingData ? (
      <span style={{ fontWeight: "bold", color: "#d32f2f" }}>{matchingData.Overdue_Tasks}</span>
    ) : (
      "-"
    );
  };
  
  const onTimeTasksTemplate = (rowData: { id?: number }) => {
    const matchingData = memoizedNewTaskTreeData.find((item) => item.Facility_Id === rowData.id);
    return matchingData ? matchingData.On_Time_Tasks : "-";
  };

  const handleRowClick = (event: { node: TreeNode }) => {
    const { node } = event;
    if (node.leaf && node.id) {
      setSelectedSpaceId(Number(node.id));
    }
  };

  const { data: brdg_Classification } = useBrdg_ClassificationQuery({
    variables: {
      where: {
        language: {
          _eq: language,
        },
      },
    },
  });

  const priorityBodyTemplate = (rowData: Task) => {
    const matchedPriority = brdg_Classification?.brdg_Classification.find(
      (item) => item.Classification_Code === rowData.Priority_Code,
    );

    const getPrioritySeverity = (priority: string) => {
      switch (priority) {
        case "Acil - Kritik Durum":
          return "danger";
        case "Orta":
          return "warning";
        case "Düşük":
          return "success";
        case "Yüksek":
          return "info";
        default:
          return null;
      }
    };

    const getCustomStyle = (priority: string) => {
      const baseStyle = { whiteSpace: "nowrap" };
      switch (priority) {
        case "Acil - Kritik Durum":
          return { ...baseStyle, background: "#F8D7DA", color: "#58151C", border: "none" };
        case "Orta":
          return { ...baseStyle, background: "#FFF3CD", color: "#664D03", border: "none" };
        case "Düşük":
          return { ...baseStyle, background: "#C7E2C7", color: "#0A3622", border: "none" };
        case "Yüksek":
          return { ...baseStyle, background: "#f973167a", color: "#664D03", border: "none" };
        default:
          return baseStyle;
      }
    };

    return (
      <>
        {rowData.Priority_Code ? (
          <Tag
            value={matchedPriority?.Classification_Name || ""}
            severity={getPrioritySeverity(rowData.Priority || "")}
            style={getCustomStyle(rowData.Priority || "")}
          />
        ) : (
          "-"
        )}
      </>
    );
  };

  const requestedTypeBodyTemplate = (rowData: Task) => {
    const matchedRequestedType = brdg_Classification?.brdg_Classification.find(
      (item) => item.Classification_Code === rowData?.Request_Type4_Code,
    );

    return <span>{matchedRequestedType?.Classification_Name}</span>;
  };
  const supportTaskTypeTemplate = (rowData: Task) => {
    if (!rowData.Type) return null;

    return (
      <i
        className={`pi ${rowData.Type === "Additional Support Task" ? "pi-shopping-bag" : "pi-calendar-plus"}`}
        style={{ fontSize: "1rem", color: "#6c757d" }}
      />
    );
  };

  const overdueHeaderTemplate = () => {
    return (
      <div className="relative">
        <span className="cursor-help" data-pr-tooltip={t("Overdue Tasks")}>
          🔴
        </span>
        <Tooltip
          target=".cursor-help"
          className="custom-tooltip"
          position="top"
          style={{
            backgroundColor: "gray",
            color: "#ffffff",
            fontSize: "12px",
            padding: "8px 12px",
            borderRadius: "4px",
            boxShadow: "0 2px 4px rgba(0,0,0,0.2)",
          }}
        />
      </div>
    );
  };

  const onTimeTasksHeaderTemplate = () => {
    return (
      <div className="relative">
        <span className="cursor-help" data-pr-tooltip={t("On-Time Tasks")}>
          🟢
        </span>
        <Tooltip
          target=".cursor-help"
          className="custom-tooltip"
          position="top"
          style={{
            backgroundColor: "gray",
            color: "#ffffff",
            fontSize: "12px",
            padding: "8px 12px",
            borderRadius: "4px",
            boxShadow: "0 2px 4px rgba(0,0,0,0.2)",
          }}
        />
      </div>
    );
  };

  const formatDate = (rowData: Task): string => {
    if (!rowData.Task_CreatedDate) return "-";
    const date = String(rowData.Task_CreatedDate);
    const timeZone = rowData?.Task_TimeZone ? String(rowData.Task_TimeZone) : "";
    const convertDate = convertToLocalDateTimeFromUTC(date, timeZone);
    return convertDate || "-";
  };

  const formatTargetEndDate = (rowData: Task): string => {
    if (!rowData.Target_End_Date) return "-";
    const date = String(rowData.Target_End_Date);
    const timeZone = rowData?.Task_TimeZone ? String(rowData.Task_TimeZone) : "";
    const convertDate = convertToLocalDateTimeFromUTC(date, timeZone);
    return convertDate || "-";
  };

  const defaultTemplate = (rowData: Task, field: string) => {
    return rowData[field as keyof Task] || "-";
  };

  // Column definitions for SignumTable
  const columns: IColumn[] = useMemo(
    () => [
      {
        field: "Type",
        header: "",
        sortable: false,
        template: (rowData: Task) => supportTaskTypeTemplate(rowData),
      },
      {
        field: "Task_Code",
        header: "#",
        sortable: true,
        template: (rowData: Task) => defaultTemplate(rowData, "Task_Code"),
      },
      {
        field: "Priority",
        header: t("Priority"),
        sortable: true,
        template: (rowData: Task) => priorityBodyTemplate(rowData),
      },
      {
        field: "Requested_By",
        header: t("Requested By"),
        sortable: true,
        template: (rowData: Task) => defaultTemplate(rowData, "Requested_By"),
      },
      {
        field: "Request_Type4",
        header: t("Requested Type"),
        sortable: false,
        template: (rowData: Task) => requestedTypeBodyTemplate(rowData),
      },
      {
        field: "Task_CreatedDate",
        header: t("Creation Date"),
        sortable: true,
        template: (rowData: Task) => formatDate(rowData),
      },
      {
        field: "Target_End_Date",
        header: t("Target End Date"),
        sortable: true,
        template: (rowData: Task) => formatTargetEndDate(rowData),
      },
      {
        field: "State_Name",
        header: t("Status"),
        sortable: false,
      },
    ],
    [t, brdg_Classification],
  );

  // Data mapper for SignumTable
  const taskMapper = (queryResult: any) => {
    const tasks = queryResult?.analytical_ITask_Tree_Table || [];

    return {
      data: tasks,
      totalCount: queryResult?.analytical_ITask_Tree_Table_aggregate?.aggregate?.count || 0,
    };
  };

  // Query wrapper for useTable
  const useTaskTreeQuery = ({ variables, options }: any) => {
    return useAnalytical_ITask_Tree_TableQuery({
      variables: {
        ...variables,
      },
      skip: !selectedSpaceId || !workspaceId,
      ...options,
    });
  };

  const { data: allOverdueTasksData, loading: allOverdueTasksLoading } = useAnalytical_ITask_Tree_TableQuery({
    variables: {
      where: {
        WorkSpace_Id: {
          _eq: workspaceId,
        },
        SLA_Status: {
          _eq: 0,
        },
        Space_Name: {
          _is_null: false,
        },
        Request_Type: {
          _eq: helpDeskType,
        },
        ...dateFilterCondition,
      },
      limit: allTasksLazyParams.rows,
      offset: allTasksLazyParams.first,
      orderBy: [
        {
          [`${allTasksLazyParams.sortField}`]: allTasksLazyParams.sortOrder === 1 ? "desc" : "asc",
        },
      ],
      analyticalITaskTreeTableAggregateWhere2: {
        WorkSpace_Id: {
          _eq: workspaceId,
        },
        Space_Name: {
          _is_null: false,
        },
        SLA_Status: {
          _eq: 0,
        },
        Request_Type: {
          _eq: helpDeskType,
        },
        ...dateFilterCondition,
      },
    },
    skip: !workspaceId,
  });

  const { data: allOnTimeTasks, loading: allOnTimeTasksLoading } = useAnalytical_ITask_Tree_TableQuery({
    variables: {
      where: {
        WorkSpace_Id: {
          _eq: workspaceId,
        },
        Space_Name: {
          _is_null: false,
        },
        SLA_Status: {
          _in: [1, 2],
        },
        Request_Type: {
          _eq: helpDeskType,
        },
        ...dateFilterCondition,
      },
      limit: allTasksLazyParams.rows,
      offset: allTasksLazyParams.first,
      orderBy: [
        {
          [`${allTasksLazyParams.sortField}`]: allTasksLazyParams.sortOrder === 1 ? "desc" : "asc",
        },
      ],
      analyticalITaskTreeTableAggregateWhere2: {
        WorkSpace_Id: {
          _eq: workspaceId,
        },
        Space_Name: {
          _is_null: false,
        },
        SLA_Status: {
          _in: [1, 2],
        },
        Request_Type: {
          _eq: helpDeskType,
        },
        ...dateFilterCondition,
      },
    },
    skip: !workspaceId,
  });

  const {
    data: subSlaData,
    loading: subSlaLoading,
    refetch: subSlaRefetch,
  } = useSubSlaInTaskQuery({
    fetchPolicy: "no-cache",
    notifyOnNetworkStatusChange: true,
    variables: {
      where: {
        edge: {
          hasDone: false,
          taskId: selectedTaskData?.Task_Id,
        },
      },
      startStateConnectionWhere2: {
        edge: {
          isDeleted: false,
        },
      },
      endStateConnectionWhere2: {
        edge: {
          isDeleted: false,
        },
      },
      taskGeneralsWhere2: {
        id: selectedTaskData?.Task_Id,
      },
      currentStateConnectionWhere2: {
        edge: {
          taskId: selectedTaskData?.Task_Id,
        },
      },
      calendarOfSubSlaConnectionWhere2: {
        edge: {
          isDeleted: false,
        },
      },
      parentOfDayConnectionWhere2: {
        edge: {
          isDeleted: false,
        },
      },
      parentOfWorkingHourConnectionWhere2: {
        edge: {
          isDeleted: false,
        },
      },
    },
    skip: selectedTaskData?.Task_Id ? false : true,
  });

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
  const newSubSlaData = (data: { taskGenerals?: Array<Record<string, unknown>> } | null | undefined) => {
    const taskGeneral = data?.taskGenerals?.[0] as {
      subSlaConnection?: { edges?: Array<Record<string, unknown>> };
      sla?: Array<{ blockStatesConnection?: { edges?: Array<{ node?: { id?: string; name?: string } }> } }>;
      workSpaceCurrrentStateConnection?: { edges?: Array<{ node?: { id?: string; name?: string }; startDate?: string }> };
      timeZone?: string;
    } | undefined;

    const subSlaEdges = taskGeneral?.subSlaConnection?.edges;
    if (!subSlaEdges || subSlaEdges.length === 0) {
      return undefined;
    }

    const subSlaInfo = subSlaEdges.map((item: Record<string, unknown>) => {
      const node = item.node as {
        startStateConnection?: { edges?: Array<{ node?: { id?: string; name?: string } }> };
        endStateConnection?: { edges?: Array<{ node?: { id?: string; name?: string } }> };
        time?: string;
        name?: string;
      } | undefined;

      const calendarData = taskGeneral?.subSlaConnection?.edges?.[0]?.node as {
        calendarOfSubSlaConnection?: {
          edges?: Array<{
            node?: {
              parentOfDayConnection?: {
                edges?: Array<{
                  node?: {
                    code?: string;
                    parentOfWorkingHourConnection?: {
                      edges?: Array<{ node?: { startTime?: string; endTime?: string } }>;
                    };
                  };
                }>;
              };
            };
          }>;
        };
      } | undefined;

      return {
        startState: {
          id: node?.startStateConnection?.edges?.[0]?.node?.id,
          name: node?.startStateConnection?.edges?.[0]?.node?.name,
          startDate: item.subSlaStartDate as string | null,
          time: node?.time as string | undefined,
        },
        endState: {
          id: node?.endStateConnection?.edges?.[0]?.node?.id,
          name: node?.endStateConnection?.edges?.[0]?.node?.name,
          endDate: item.subSlaEndDate as string | null,
        },
        blockStatesTime: item.blockStatesTime as string | undefined,
        blockState: taskGeneral?.sla?.[0]?.blockStatesConnection?.edges?.map((blockItem) => ({
          id: blockItem.node?.id,
          name: blockItem.node?.name,
        })) || [],
        currentState: {
          id: taskGeneral?.workSpaceCurrrentStateConnection?.edges?.[0]?.node?.id,
          name: taskGeneral?.workSpaceCurrrentStateConnection?.edges?.[0]?.node?.name,
          startDate: taskGeneral?.workSpaceCurrrentStateConnection?.edges?.[0]?.startDate,
        },
        workingDays:
          calendarData?.calendarOfSubSlaConnection?.edges?.[0]?.node?.parentOfDayConnection?.edges?.map(
            (dayItem) => ({
              code: dayItem.node?.code,
              workingHours:
                dayItem.node?.parentOfWorkingHourConnection?.edges?.map((hourItem) => ({
                  startTime: hourItem.node?.startTime
                    ? new Date(hourItem.node.startTime).toLocaleTimeString([], { hour12: false })
                    : "",
                  endTime: hourItem.node?.endTime
                    ? new Date(hourItem.node.endTime).toLocaleTimeString([], { hour12: false })
                    : "",
                })) || [],
            }),
          ) || [],
        isDone: item.isDone as boolean | undefined,
        isSucces: item.isSucces as boolean | undefined,
        realTime: item.realTime as string | undefined,
        subSlaName: node?.name as string | undefined,
        expectedEndTime: item.expectedEndTime as string | undefined,
      };
    });

    subSlaInfo.forEach((info: Record<string, unknown>) => {
      const workingDays = (info.workingDays as Array<{ code?: string }>) || [];
      workingDays.sort((a, b) => {
        const days = ["sunday", "monday", "tuesday", "wednesday", "thursday", "friday", "saturday"];
        return days.indexOf(a.code || "") - days.indexOf(b.code || "");
      });
      info.timeZone = taskGeneral?.timeZone;
    });

    subSlaInfo.forEach((info: Record<string, unknown>) => {
      const workingDays = (info.workingDays as Array<{ workingHours?: Array<{ startTime?: string }> }>) || [];
      workingDays.forEach((day) => {
        const workingHours = day.workingHours || [];
        workingHours.sort((a, b) => {
          const timeA = new Date(`2000-01-01T${a.startTime || ""}`);
          const timeB = new Date(`2000-01-01T${b.startTime || ""}`);
          return timeA.getTime() - timeB.getTime();
        });
      });
    });

    for (let i = 0; i < subSlaInfo.length; i++) {
      const info = subSlaInfo[i] as Record<string, unknown>;
      const startState = info.startState as { startDate?: string | null; time?: string };
      if (startState.startDate === null) {
        info.finishDate = null;
      } else if (startState.startDate && startState.time) {
        const startDate = parseDateTime(startState.startDate);
        const time = parseTimeSpan(startState.time);
        const finishDate = addTimeToDate(startDate, time);
        info.finishDate = finishDate;
      }
    }

    subSlaInfo.forEach((item: Record<string, unknown>) => {
      const startState = item.startState as { startDate?: string | null };
      const endState = item.endState as { endDate?: string | null };
      
      if (startState.startDate !== null) {
        item.activeIndex = subSlaInfo.filter((i) => (i.startState as { startDate?: string | null }).startDate !== null).length;
      } else if (subSlaInfo.every((i) => (i.startState as { startDate?: string | null }).startDate === null)) {
        item.activeIndex = undefined;
      }

      if (subSlaInfo.every((i) => (i.endState as { endDate?: string | null }).endDate !== null)) {
        item.activeIndex = undefined;
      }
    });

    const indexToMove = subSlaInfo.findIndex(
      (item) => item.startState.startDate !== null && item.endState.endDate === null,
    );
    if (indexToMove !== -1 && indexToMove !== 0) {
      const elementToMove = subSlaInfo.splice(indexToMove, 1)[0];
      subSlaInfo.unshift(elementToMove);
    }

    showSla.current = subSlaInfo.some((item) => item.startState.startDate !== null);

    return subSlaInfo;
  };

  const memoizedSubSlaData = useMemo(() => newSubSlaData(subSlaData), [subSlaData]);

  function generateCaseVariations(helpDeskType: HelpDeskModuleType): string[] {
    // Base words in English and Turkish with their special case variations
    const baseWords =
      helpDeskType === HelpDeskModuleType.All
        ? [
            "support",
            "technical",
            "destek",
            "teknik",
            "teknik", // \u0130 is the Unicode for 'İ'
          ]
        : helpDeskType === HelpDeskModuleType.Technic
          ? ["technical", "teknik"]
          : helpDeskType === HelpDeskModuleType.Support
            ? ["support", "destek"]
            : [];

    const variations: string[] = [];

    for (const word of baseWords) {
      // Original word
      variations.push(word);

      // Special handling for Turkish 'i' -> 'İ'
      const turkishUpper = word.replace(/i/g, "İ").toUpperCase();
      variations.push(turkishUpper);

      // Regular uppercase (for English words)
      variations.push(word.toUpperCase());

      // First letter uppercase (both Turkish and English)
      if (word.startsWith("i")) {
        variations.push("İ" + word.slice(1));
      }
      variations.push(word.charAt(0).toUpperCase() + word.slice(1));

      // All possible combinations
      for (let i = 0; i < word.length; i++) {
        const chars = word.split("");
        // Handle Turkish 'i' -> 'İ' case
        if (chars[i].toLowerCase() === "i") {
          chars[i] = "İ";
        } else {
          chars[i] = chars[i].toUpperCase();
        }
        variations.push(chars.join(""));
      }
    }

    // Remove duplicates
    return [...new Set(variations)];
  }

  // Table props for SignumTable
  const tableProps: ITableProps = useMemo(
    () => ({
      lazy: true,
      paginator: true,
      removableSort: true,
      rowsPerPageOptions: [5, 10, 25],
      emptyMessage: t("No tasks found"),
      selectionMode: "single",
      showGridlines: false,
      onSelectionChange: (e: any) => {
        setOpenTaskTab(true);
        setSelectedTaskData(e.value);
      },
    }),
    [t],
  );

  // Query context for SignumTable - memoized to update when dependencies change
  const queryContext = useMemo(
    () => ({
      variables: {
        where: {
          Request_Type: {
            _eq: helpDeskType,
          },
          WorkSpace_Id: {
            _eq: workspaceId,
          },
          Space_Id: {
            _eq: selectedSpaceId,
          },
          ...dateFilterCondition,
        },
        analyticalITaskTreeTableAggregateWhere2: {
          Request_Type: {
            ...(helpDeskType === HelpDeskModuleType.Operation
              ? { _nin: generateCaseVariations(HelpDeskModuleType.All) }
              : {}),
            ...(helpDeskType === HelpDeskModuleType.Technic
              ? { _in: generateCaseVariations(HelpDeskModuleType.Technic) }
              : {}),
            ...(helpDeskType === HelpDeskModuleType.Support
              ? { _in: generateCaseVariations(HelpDeskModuleType.Support) }
              : {}),
          },
          WorkSpace_Id: {
            _eq: workspaceId,
          },
          Space_Id: {
            _eq: selectedSpaceId,
          },
          ...dateFilterCondition,
        },
      },
    }),
    [helpDeskType, workspaceId, selectedSpaceId, dateFilterCondition],
  );

  // Table context for SignumTable
  const tableContext = useTable({
    columns,
    dataMapper: taskMapper,
    query: useTaskTreeQuery,
    queryContext,
    onOptions: (params: ILazyParams) => {
      return {
        limit: params.rows,
        offset: params.first,
        orderBy: [
          {
            [`${params.sortField || "Task_CreatedDate"}`]: params.sortOrder === 1 ? "desc" : "asc",
          },
        ],
      };
    },
    lazyParams,
    setLazyParams,
    tableProps,
  });

  // Update selectedTasks when table data changes
  // Use a ref to track the previous data to prevent unnecessary updates
  const prevTableDataRef = useRef<any[] | undefined>(undefined);
  
  useEffect(() => {
    const currentData = tableContext?.memoizedData?.data;
    
    if (currentData) {
      // Compare by reference first (fastest check)
      if (prevTableDataRef.current === currentData) {
        return; // Same reference, no update needed
      }
      
      // Compare by length and first item ID to detect actual changes
      const prevData = prevTableDataRef.current;
      const hasChanged = 
        !prevData || 
        prevData.length !== currentData.length ||
        (currentData.length > 0 && prevData[0]?.Task_Id !== currentData[0]?.Task_Id);
      
      if (hasChanged) {
        prevTableDataRef.current = currentData;
        setSelectedTasks(currentData);
      }
    }
  }, [tableContext?.memoizedData?.data]);

  const onPageAllTasks = (event: any) => {
    setAllTasksLazyParams(event);
  };
  const onSortAllTasks = (event: any) => {
    setAllTasksLazyParams((prev) => {
      return { ...prev, ...event };
    });
  };

  return (
    <>
      <div className="w-full pb-2" style={{ textAlign: "right" }}>
        <Button icon="pi pi-refresh" rounded text raised onClick={() => window.location.reload()}></Button>
      </div>
      <TaskTreeCards
        totals={totals}
        allOverdueTasks={allOverdueTasksData?.analytical_ITask_Tree_Table}
        setOpenTaskTab={setOpenTaskTab}
        setSelectedTaskData={setSelectedTaskData}
        supportTaskTypeTemplate={supportTaskTypeTemplate}
        defaultTemplate={defaultTemplate}
        priorityBodyTemplate={priorityBodyTemplate}
        formatDate={formatDate}
        formatTargetEndDate={formatTargetEndDate}
        allOnTimeTasks={allOnTimeTasks?.analytical_ITask_Tree_Table}
        requestedTypeBodyTemplate={requestedTypeBodyTemplate}
        allOverdueTasksLoading={allOverdueTasksLoading}
        allOnTimeTasksLoading={allOnTimeTasksLoading}
        allOverdueTasksTotalRecords={allOverdueTasksData?.analytical_ITask_Tree_Table_aggregate?.aggregate?.count ?? 0}
        allOnTimeTasksTotalRecords={allOnTimeTasks?.analytical_ITask_Tree_Table_aggregate?.aggregate?.count ?? 0}
        lazyParams={allTasksLazyParams}
        onPage={onPageAllTasks}
        onSort={onSortAllTasks}
        helpDeskType={helpDeskType}
        createdDateFilter={createdDateFilter}
        setCreatedDateFilter={setCreatedDateFilter}
        onActiveTabChange={setActiveTabIndex}
      />

      {/* Hide Location-Based Task Tree and Help Desk Panel when SLA tab is active */}
      {activeTabIndex !== 1 && (
        <div className="grid crud-demo" id="ComponentGrid">
          <div className="col-4" id="ComponentColumn">
            <div className="card" id="ComponentCard">
              <TreeTable
                value={data}
                loading={loading}
                header={header}
                tableStyle={{ minWidth: "30rem" }}
                scrollable
                scrollHeight="calc(91vh - 200px)"
                onExpand={loadOnExpand}
                expandedKeys={expandedKeys}
                onToggle={(e) => setExpandedKeys(e.value)}
                onRowClick={handleRowClick}
              >
                <Column field="name" header={t("Name")} expander body={nameTemplate}></Column>
                <Column
                  field="totalOpenTasks"
                  header={t("Total")}
                  body={totalOpenTasksTemplate}
                  style={{ width: "12%", textAlign: "center" }}
                ></Column>
                <Column
                  field="overdueTasks"
                  header={overdueHeaderTemplate()}
                  body={overdueTasksTemplate}
                  style={{ width: "8%", textAlign: "center" }}
                ></Column>
                <Column
                  field="onTimeTasks"
                  header={onTimeTasksHeaderTemplate()}
                  body={onTimeTasksTemplate}
                  style={{ width: "8%", textAlign: "center" }}
                ></Column>

                {/* <Column field="type" header="Type" style={{width:"10%"}} ></Column> */}
              </TreeTable>
            </div>
          </div>
          <div className="col-8" id="ComponentColumn">
            <div className="card" id="ComponentCard">
              <div className="flex justify-content-between align-items-center mb-3">
                <span style={{ fontSize: "1.5rem", fontWeight: "normal" }}>{t("Help Desk Panel")}</span>
                <div className="flex align-items-center gap-2">
                  <label className="text-sm font-medium">{t("Created On")}:</label>
                  <Calendar
                    value={createdDateFilter}
                    onChange={(e) => setCreatedDateFilter(e.value as Date[] | null)}
                    selectionMode="range"
                    dateFormat="dd/mm/yy"
                    showIcon
                    placeholder={t("Select date range")}
                    locale={language}
                    style={{ width: "250px" }}
                    showButtonBar
                    readOnlyInput
                  />
                  {createdDateFilter && (
                    <Button
                      icon="pi pi-times"
                      className="p-button-rounded p-button-text p-button-sm"
                      onClick={() => setCreatedDateFilter(null)}
                      title={t("Clear filter")}
                    />
                  )}
                </div>
              </div>
              <SignumTable registerTable={tableContext} />
            </div>
          </div>
        </div>
      )}
        {selectedTaskData && (
          <TaskDetailSplitterPanel
            openTaskTab={openTaskTab}
            key={selectedTaskData.Task_Id}
            setOpenTaskTab={setOpenTaskTab}
            setSelectedTaskData={setSelectedTaskData}
            userPhoto={userPhoto || ""}
            memorizedUserData={memoizedUserData}
            memorizedTaskDetailData={memoizedTaskDetailData}
            memorizedSubSlaData={memoizedSubSlaData || []}
            showSla={showSla}
            subSlaLoading={subSlaLoading}
            taskHistoryData={taskHistoryData}
            taskHistoryLoading={taskHistoryLoading}
            loading={loading}
            setUserPhoto={setUserPhoto}
          />
        )}
        {showMapModal && (
          <SignumSlidingDialog
            show={showMapModal}
            setShow={setShowMapModal}
            modal={false}
            dialogStyle={{ width: "85vw" }}
            onHide={() => {
              setSelectedSpace(null);
            }}
            position="right"
            title={selectedSpace?.name}
          >
            <FloorPlan
              selectedSpaceId={selectedSpace?.id}
              selectedSpaceName={selectedSpace?.name}
              height={"70vh"}
              allOverdueTasksData={allOverdueTasksData?.analytical_ITask_Tree_Table}
            />
          </SignumSlidingDialog>
        )}
    </>
  );
});
