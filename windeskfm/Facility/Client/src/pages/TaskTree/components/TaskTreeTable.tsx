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
import { DataTable } from "primereact/datatable";
import { Tag } from "primereact/tag";
import { InputText } from "primereact/inputtext";
import { SignumSlidingDialog, SignumToolbar } from "@/components/SignumComponents";
import { useTaskDetailQuery } from "@/graphql/queries/workorder/workOrderTaskDetail.queries.general.hooks";
import { useWorkSpaceWorkFlowStatesConnectionLazyQuery } from "@/graphql/queries/workorder/workOrderTaskList.queries.general.hooks";
import TaskService from "@/services/tasks";
import { useGetUsersWithoutWorkspacesByIdQuery } from "@/graphql/queries/user/userGetAllWithoutWorkspaces.general.hooks";
import FloorPlan from "@/pages/FloorPlan/FloorPlan";
import { TaskTreeCards } from "./TaskTreeCards";
import { useAnalytical_AsTask_Tree_CountQuery } from "@/graphql/queries/hasura/taskTreeTotalCount.queries.general.hooks";
import { useSubSlaInTaskQuery } from "@/graphql/queries/workorder/slaTask.queries.general.hooks";
import { TaskDetailSplitterPanel } from "./TaskDetailSplitterPanel";
import { useBrdg_ClassificationQuery } from "@/graphql/queries/hasura/allClassifications.queries.general.hooks";
import { useAnalytical_AsTask_Tree_TableQuery } from "@/graphql/queries/hasura/supportTaskTreeTable.queries.general.hooks";
import { useAnalytical_All_Overdue_TasksQuery } from "@/graphql/queries/hasura/allOverdueTasks.queries.general.hooks";
import { useAnalytical_All_On_Time_TasksQuery } from "@/graphql/queries/hasura/allOnTimeTasks.queries.general.hooks";
import moment from "moment";
import { convertToLocalDateTimeFromUTC } from "@/utils/timezone.utils";
import { Button } from "primereact/button";

interface Task {
  __typename?: "analytical_ASTask_Tree_Table";
  Priority?: any;
  Request_Type?: any;
  Requested_By?: any;
  SLA_Status?: any;
  Space_Id?: any;
  Space_Name?: any;
  State_Name?: any;
  State_Type?: any;
  Task_Code?: any;
  Task_CreatedDate?: any;
  Type?: any;
  Target_End_Date?: any;
  Task_Id?: any;
  Request_Type_Code?: any;
  Task_TimeZone?: any;
  Priority_Code?: any;
}

export const TaskTreeTable = forwardRef(({}, ref: React.Ref<any>) => {
  const { t } = useTranslation(["common"]);
  const { toast } = useToast();
  const workspaceId = localStorage.getItem("selectedWorkSpaceId"); //for hasura queries

  const [lazyParams, setLazyParams] = useState({
    first: 0,
    rows: 10,
    page: 0,
    orderByColumn: ["Task_CreatedDate"],
    sortField: "Task_CreatedDate",
    sortOrder: 1,
    filters: {},
  });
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
  const [selectedTaskData, setSelectedTaskData] = useState<any>();
  const [openTaskTab, setOpenTaskTab] = useState<boolean>(false);
  const [taskHistoryData, setTaskHistoryData] = useState<any>([]);
  const [taskHistoryLoading, setTaskHistoryLoading] = useState(false);
  const [userPhoto, setUserPhoto] = useState<any>(null);
  const [totals, setTotals] = useState<any>();
  const [tasksTotalRecords, setTasksTotalRecords] = useState<number>(0);
  const [showMapModal, setShowMapModal] = useState<boolean>(false);
  const [selectedSpace, setSelectedSpace] = useState<any>(null);
  const [selectedSpaceId, setSelectedSpaceId] = useState<any>(null);

  let showSla = useRef<boolean>(false);

  const {
    data: taskTreeCountData,
    loading: taskTreeCountLoading,
    error,
  } = useAnalytical_AsTask_Tree_CountQuery({
    variables: {
      where: {
        WorkSpace_Id: {
          _eq: Number(workspaceId),
        },
      },
    },
  });

  const newTaskTreeData = (res: any) => {
    if (!res?.analytical_ASTask_Tree_Count.length) return [];

    return res?.analytical_ASTask_Tree_Count;
  };

  const memorizedNewTaskTreeData = useMemo(() => newTaskTreeData(taskTreeCountData), [taskTreeCountData]);

  const calculateTotals = (data: any[]) => {
    return data.reduce(
      (acc, curr) => {
        return {
          totalOpenTasks: acc.totalOpenTasks + parseInt(curr.Total_Open_Tasks || "0"),
          totalOnTimeTasks: acc.totalOnTimeTasks + parseInt(curr.On_Time_Tasks || "0"),
          totalOverdueTasks: acc.totalOverdueTasks + parseInt(curr.Overdue_Tasks || "0"),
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
    const justBuildingTotalCount = taskTreeCountData?.analytical_ASTask_Tree_Count?.filter(
      (item: any) => item.Facility_Type === "Building",
    );

    const totals = calculateTotals(justBuildingTotalCount || []);
    setTotals(totals);
  }, [taskTreeCountData]);

  const {
    data: selectedSpacesTasks,
    loading: treeTasksLoading,
    error: treeTasksErr,
  } = useAnalytical_AsTask_Tree_TableQuery({
    variables: {
      where: {
        WorkSpace_Id: {
          _eq: Number(workspaceId),
        },
        Space_Id: {
          _eq: selectedSpaceId,
        },
      },

      analyticalAsTaskTreeTableAggregateWhere2: {
        WorkSpace_Id: {
          _eq: Number(workspaceId),
        },
        Space_Id: {
          _eq: selectedSpaceId,
        },
      },
      limit: lazyParams.rows,
      offset: lazyParams.first,
      orderBy: [
        {
          [`${lazyParams.sortField}`]: lazyParams.sortOrder === 1 ? "desc" : "asc",
        },
      ],
    },
  });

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
        console.log(err);
        toast?.current?.show({
          severity: "error",
          summary: t("Error"),
          detail: err.response ? err.response.data.message : err.message,
          life: 3000,
        });
      });
  };

  const getHistoryInfo = (selectedNodeId: string) => {
    setTaskHistoryLoading(true);

    TaskService.findTaskStateHistory(selectedNodeId)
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
    getHistoryInfo(selectedTaskData?.Task_Id);
  }, [selectedTaskData]);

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
  });

  // Lazy query for workspace states to get assigned users
  const [
    getWorkSpaceStates,
    { data: workSpaceStatesData, loading: workSpaceStatesLoading, error: workSpaceStatesError },
  ] = useWorkSpaceWorkFlowStatesConnectionLazyQuery();

  // Call the lazy query when task detail data changes
  useEffect(() => {
    if (taskDetailData?.taskGenerals?.[0] && selectedTaskData?.Task_Id && !workSpaceStatesLoading) {
      const task = taskDetailData.taskGenerals[0];

      // Extract state IDs from the task data
      const stateIds = task?.workSpaceCurrrentStateConnection?.edges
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
                taskId_IN: [selectedTaskData.Task_Id],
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
  }, [taskDetailData, selectedTaskData?.Task_Id]);

  // Helper function to get assigned users for a task
  const getAssignedUsersForTask = (taskId: string) => {
    if (!workSpaceStatesData?.workSpaceWorkFlowStatesConnection?.edges) {
      return [];
    }

    return workSpaceStatesData.workSpaceWorkFlowStatesConnection.edges.flatMap(
      (edge: any) =>
        edge.node.assignedUserConnection?.edges
          ?.filter((userEdge: any) => userEdge?.taskId == taskId && !userEdge?.hasDone)
          ?.map((userEdge: any) => userEdge.node) || [],
    );
  };

  const mappedTaskDetailData = (taskData: any) => {
    let mappedTaskData = taskData?.taskGenerals?.map((task: any) => {
      return {
        id: task.id,
        name: task.name,
        key: task.key,
        description: task.description,
        timeZone: task.timeZone,
        createdAt: task?.createdAt,
        appointmentDate: task.appointmentDate,
        requestedDate: task.createdAt,
        createdBy: task?.createdByConnection?.edges?.[0]?.node,
        documents: task?.documentsConnection?.edges?.map((doc: any) => {
          return {
            ...doc?.node,
          };
        }),
        priority: task.priorityConnection?.edges[0]?.node,
        rootCause: task.rootCauseConnection?.edges?.map((rootCause: any) => {
          return {
            ...rootCause?.node,
          };
        }),
        issueRequestType: task.issueRequestTypeConnection?.edges?.[0]?.node,
        requestedBy: task.requestedByConnection?.edges[0]?.node,
        requestedSpaces: task.requestedSpacesConnection?.edges[0]?.node,
        woCategory: task.woCategoryConnection?.edges[0]?.node,
        currentState: {
          ...task.workSpaceCurrrentStateConnection?.edges[0]?.node,
          selectedUserGroupId: task.workSpaceCurrrentStateConnection.edges[0]?.selectedUserGroupId,
        },
        taskType: task.taskType?.[0].code,
        workOrderType: task?.workSpaceDependedOnConnection?.edges?.[0]?.node,
        workspace: task?.parentWorkSpace?.[0],
        taskCode: task.taskCode,

        hasAssignedToUser: task?.workSpaceCurrrentStateConnection?.edges?.[0]?.hasAssignedToUser,
        assignedUser: getAssignedUsersForTask(task.id)?.[0] || null,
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

        originatedByIn: task?.originatedByIn,
        subSla: task?.subSla,
        hasuraPriority: selectedTaskData?.Priority,
        hasuraTaskTargetEndDate: selectedTaskData?.Target_End_Date,
        hasuraTaskTimeZone: selectedTaskData?.Task_TimeZone,
      };
    });

    return mappedTaskData?.[0];
  };

  const memorizedTaskDetailData = useMemo(() => mappedTaskDetailData(taskDetailData), [taskDetailData]);
  const { data: userData, loading: userDataLoading } = useGetUsersWithoutWorkspacesByIdQuery({
    variables: {
      where: {
        isDeleted: false,
        realm: auth?.auth?.realm,
      },
      parentOfUsersWhere2: {
        isDeleted: false,
        referenceId: memorizedTaskDetailData?.requestedBy?.referenceId,
      },
    },
    skip: memorizedTaskDetailData?.requestedBy?.referenceId !== undefined ? false : true,
  });

  const memorizedUserData = useMemo(() => userData, [userData]);

  useEffect(() => {
    if (memorizedUserData?.users?.[0]?.parentOfUsers?.[0]?.image && openTaskTab) {
      setUserPhoto(memorizedUserData?.users?.[0]?.parentOfUsers?.[0]?.image?.[0]?.url);
    }
  }, [userData, openTaskTab]);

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

  const handleKeyDownSearch = async (e: any) => {
    if (e.key === "Enter") {
      e.preventDefault();
      let _searchKey = await e.target.value;
      setLoading(true);
      FacilityStructureService.lazyLoadSearch(_searchKey)
        .then((response: any) => {
          setExpandedKeys({});
          fixNodesSearch([response.data]);
          setData([response.data]);
          _searchKey = "";
          setLoading(false);
        })
        .catch((err) => {
          toast?.current?.show({
            severity: "error",
            summary: t("Error"),
            detail: err.response ? err.response.data.message : err.message,
            life: 3000,
          });
          setLoading(false);
        });
    }
  };

  const handleChangeSearch = (e: any) => {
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

  // console.log("data", data);
  // console.log("nodes", nodes);

  const loadOnExpand = (event: any) => {
    if (!event.node.children || event?.node?.children?.length === 0) {
      let nodeParameters: any = {};
      nodeParameters = {
        key: event.node.key,
        leafType: "Space",
        rootLabels: [event.node.nodeType],
      };

      setLoading(true);
      FacilityStructureLazyService.lazyLoadByKey(nodeParameters)
        .then((res) => {
          setLoadedNode((prev: any) => {
            for (const item of res.data.children) {
              prev[item.key] = prev[event.node.key] ? [...prev[event.node.key], event.node.key] : [event.node.key];
            }

            return prev;
          });

          event.node.children = res.data.children.map((child: any) => ({
            ...child,
            id: child.id,
            leaf: child.leaf,
          }));
          setData([...data]);
          setExpandedKeys((prev) => ({ ...prev, [event.node.key]: true }));
          setLoading(false);
        })
        .catch((err) => {
          toast?.current?.show({
            severity: "error",
            summary: t("Error"),
            detail: err.response ? err.response.data.message : err.message,
            life: 3000,
          });
        });
    }
  };

  const nameTemplate = (rowData: any) => {
    return (
      <span
        style={{
          color: rowData.leaf ? "black" : "gray",
          cursor: rowData.leaf ? "pointer" : "default",
          display: "inline-flex",
          alignItems: "center",
          maxWidth: "150px", // Genişlik sınırı
          whiteSpace: "nowrap",
          overflow: "hidden",
          textOverflow: "ellipsis",
          verticalAlign: "middle",
        }}
        title={rowData.name}
      >
        {auth?.auth?.realm !== "IFM" && rowData.leaf && (
          <i
            className="pi pi-map"
            style={{
              color: "#4CAF50",
              cursor: "pointer",
              paddingRight: "0.5rem",
              flexShrink: 0, // İkonun küçülmesini önler
            }}
            onClick={(e) => {
              e.stopPropagation();
              setSelectedSpace(rowData);
              setShowMapModal(true);
            }}
          />
        )}
        <span
          style={{
            overflow: "hidden",
            textOverflow: "ellipsis",
            whiteSpace: "nowrap",
            flexGrow: 1, // Metnin kalan alanı kullanmasını sağlar
          }}
        >
          {rowData.name}
        </span>
      </span>
    );
  };

  const totalOpenTasksTemplate = (rowData: any) => {
    const matchingData = memorizedNewTaskTreeData.find((item: any) => item.Facility_Id === rowData.id);
    // const matchingData = localTaskTreeDatas.find((item: any) => item.Facility_Id === rowData.id);
    return matchingData ? <span style={{ fontWeight: "bold" }}>{matchingData.Total_Open_Tasks}</span> : "-";
  };
  const overdueTasksTemplate = (rowData: any) => {
    const matchingData = memorizedNewTaskTreeData.find((item: any) => item.Facility_Id === rowData.id);
    // const matchingData = localTaskTreeDatas.find((item: any) => item.Facility_Id === rowData.id);
    return matchingData ? (
      <span style={{ fontWeight: "bold", color: "#d32f2f" }}>{matchingData.Overdue_Tasks}</span>
    ) : (
      "-"
    );
  };
  const onTimeTasksTemplate = (rowData: any) => {
    const matchingData = memorizedNewTaskTreeData.find((item: any) => item.Facility_Id === rowData.id);
    // const matchingData = localTaskTreeDatas.find((item: any) => item.Facility_Id === rowData.id);
    return matchingData ? matchingData.On_Time_Tasks : "-";
  };

  const handleRowClick = (event: any) => {
    const { node } = event;
    if (node.leaf) {
      setLoading(true);
      setSelectedSpaceId(node.id);
      // setQueryVariables({
      //   where: {
      //     Space_Id: {
      //       _eq: node.id,
      //     },
      //   },

      //   analyticalAsTaskTreeTableAggregateWhere2: {
      //     Space_Id: {
      //       _eq: node.id,
      //     },
      //   },
      //   limit: lazyParams.rows,
      //   offset: lazyParams.first,
      //   orderBy: [
      //     {
      //       [`${lazyParams.sortField}`]: lazyParams.sortOrder === 1 ? "desc" : "asc",
      //     },
      //   ],
      // });

      // If you have the data from the query, use it to update selectedTasks
      if (selectedSpacesTasks?.analytical_ASTask_Tree_Table) {
        setSelectedTasks(selectedSpacesTasks?.analytical_ASTask_Tree_Table);
        setTasksTotalRecords(selectedSpacesTasks?.analytical_ASTask_Tree_Table_aggregate?.aggregate?.count || 0);
      }
      setLoading(false);
    }
  };

  useEffect(() => {
    if (selectedSpacesTasks?.analytical_ASTask_Tree_Table) {
      setSelectedTasks(selectedSpacesTasks.analytical_ASTask_Tree_Table);
    }
  }, [selectedSpacesTasks]);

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
            value={matchedPriority?.Classification_Name}
            severity={getPrioritySeverity(rowData.Priority)}
            style={getCustomStyle(rowData.Priority)}
          />
        ) : (
          "-"
        )}
      </>
    );
  };

  const requestedTypeBodyTemplate = (rowData: Task) => {
    const matchedRequestedType = brdg_Classification?.brdg_Classification.find(
      (item) => item.Classification_Code === rowData.Request_Type_Code,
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

  const formatDate = (rowData: Task) => {
    console.log("rowData", rowData);
    if (!rowData.Task_CreatedDate) return "-";
    const date = rowData.Task_CreatedDate;
    console.log("date", date);
    const convertDate = convertToLocalDateTimeFromUTC(date, rowData?.Task_TimeZone);
    console.log("convertDate", convertDate);
    return convertDate;
  };

  const formatTargetEndDate = (rowData: Task) => {
    if (!rowData.Target_End_Date) return "-";
    const date = rowData.Target_End_Date;
    const convertDate = convertToLocalDateTimeFromUTC(date, rowData?.Task_TimeZone);

    return convertDate;
  };

  const defaultTemplate = (rowData: Task, field: string) => {
    return rowData[field as keyof Task] || "-";
  };

  const { data: allOverdueTasksData, loading: allOverduesTasksLoading } = useAnalytical_All_Overdue_TasksQuery({
    variables: {
      where: {
        WorkSpace_Id: {
          _eq: Number(workspaceId),
        },
        SLA_Status: {
          _eq: 0,
        },
        Space_Name: {
          _is_null: false,
        },
      },
      limit: allTasksLazyParams.rows,
      offset: allTasksLazyParams.first,
      orderBy: [
        {
          [`${allTasksLazyParams.sortField}`]: allTasksLazyParams.sortOrder === 1 ? "desc" : "asc",
        },
      ],
      analyticalAsTaskTreeTableAggregateWhere2: {
        WorkSpace_Id: {
          _eq: Number(workspaceId),
        },
        Space_Name: {
          _is_null: false,
        },
        SLA_Status: {
          _eq: 0,
        },
      },
    },
  });

  const { data: allOnTimeTasks, loading: allOnTimeTasksLoading } = useAnalytical_All_On_Time_TasksQuery({
    variables: {
      where: {
        WorkSpace_Id: {
          _eq: Number(workspaceId),
        },
        Space_Name: {
          _is_null: false,
        },
        SLA_Status: {
          _in: [1, 2],
        },
      },
      limit: allTasksLazyParams.rows,
      offset: allTasksLazyParams.first,
      orderBy: [
        {
          [`${allTasksLazyParams.sortField}`]: allTasksLazyParams.sortOrder === 1 ? "desc" : "asc",
        },
      ],
      analyticalAsTaskTreeTableAggregateWhere2: {
        WorkSpace_Id: {
          _eq: Number(workspaceId),
        },
        Space_Name: {
          _is_null: false,
        },
        SLA_Status: {
          _in: [1, 2],
        },
      },
    },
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
    skip: !selectedTaskData?.Task_Id,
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
          blockState: data?.taskGenerals?.[0]?.sla?.[0]?.blockStatesConnection?.edges.map((item: any) => {
            return {
              id: item?.node?.id,
              name: item?.node?.name,
            };
          }),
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
        };
      });

      subSlaInfo.forEach((info: any) => {
        info.workingDays.sort((a: any, b: any) => {
          const days = ["sunday", "monday", "tuesday", "wednesday", "thursday", "friday", "saturday"];
          return days.indexOf(a.code) - days.indexOf(b.code);
        });
        info.timeZone = data?.taskGenerals?.[0]?.timeZone; // 18-agu-2024 sla refactor çalışması
      });

      subSlaInfo.forEach((info: any) => {
        info.workingDays.forEach((day: any) => {
          day.workingHours.sort((a: any, b: any) => {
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

  const onPage = (event: any) => {
    setLazyParams(event);
  };

  const onSort = (event: any) => {
    setLazyParams((prev) => {
      return { ...prev, ...event };
    });
  };

  const onPageAllTasks = (event: any) => {
    setAllTasksLazyParams(event);
  };
  const onSortAllTasks = (event: any) => {
    setAllTasksLazyParams((prev) => {
      return { ...prev, ...event };
    });
  };

  const countTemplate = () => {
    let counts;

    if (!treeTasksLoading) {
      counts = t("No tasks found");
    } else {
      counts = t("Showing {first} to {last} of {totalRecords} records");
    }
    return treeTasksLoading === true ? "Loading..." : counts;
  };

  return (
    <>
      <div className="w-full pb-2" style={{ textAlign: "right" }}>
        <Button icon="pi pi-refresh" rounded text raised onClick={() => window.location.reload()}></Button>
      </div>
      <TaskTreeCards
        totals={totals}
        allOverdueTasks={allOverdueTasksData?.analytical_ASTask_Tree_Table}
        setOpenTaskTab={setOpenTaskTab}
        setSelectedTaskData={setSelectedTaskData}
        supportTaskTypeTemplate={supportTaskTypeTemplate}
        defaultTemplate={defaultTemplate}
        priorityBodyTemplate={priorityBodyTemplate}
        formatDate={formatDate}
        formatTargetEndDate={formatTargetEndDate}
        allOnTimeTasks={allOnTimeTasks?.analytical_ASTask_Tree_Table}
        requestedTypeBodyTemplate={requestedTypeBodyTemplate}
        allOverduesTasksLoading={allOverduesTasksLoading}
        allOnTimeTasksLoading={allOnTimeTasksLoading}
        allOverdueTasksTotalRecords={allOverdueTasksData?.analytical_ASTask_Tree_Table_aggregate?.aggregate?.count ?? 0}
        allOnTimeTasksTotalRecords={allOnTimeTasks?.analytical_ASTask_Tree_Table_aggregate?.aggregate?.count ?? 0}
        lazyParams={allTasksLazyParams}
        onPage={onPageAllTasks}
        onSort={onSortAllTasks}
      />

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
            <DataTable
              // value={dummyTaskDatas}
              value={selectedTasks}
              paginator
              rowsPerPageOptions={[5, 10, 25]}
              loading={treeTasksLoading}
              emptyMessage={t("No tasks found")}
              header={<h3>{t("Service Panel")}</h3>}
              selectionMode="single"
              onSelectionChange={(e: any) => {
                setOpenTaskTab(true);
                setSelectedTaskData(e?.value);
              }}
              onPage={onPage}
              onSort={onSort}
              rows={lazyParams.rows}
              first={lazyParams.first}
              sortField={lazyParams.sortField}
              sortOrder={lazyParams.sortOrder as any}
              currentPageReportTemplate={countTemplate()}
              paginatorTemplate="CurrentPageReport FirstPageLink PrevPageLink PageLinks NextPageLink LastPageLink RowsPerPageDropdown"
              lazy
              totalRecords={selectedSpacesTasks?.analytical_ASTask_Tree_Table_aggregate?.aggregate?.count}
            >
              <Column field="Task_Code" header={t("")} body={supportTaskTypeTemplate} />
              <Column
                field="Task_Code"
                header={t("#")}
                body={(rowData) => defaultTemplate(rowData, "Task_Code")}
                sortable
              />
              <Column field="Priority" header={t("Priority")} body={priorityBodyTemplate} sortable />
              <Column
                field="Requested_By"
                header={t("Requested By")}
                body={(rowData) => defaultTemplate(rowData, "Requested_By")}
                sortable
              />
              <Column field="Request_Type" header={t("Requested Type")} body={requestedTypeBodyTemplate} />
              <Column field="Task_CreatedDate" header={t("Creation Date")} body={formatDate} sortable />
              <Column field="Target_End_Date" header={t("Target End Date")} body={formatTargetEndDate} sortable />
              <Column field="State_Name" header={t("Status")} />
            </DataTable>
          </div>
        </div>
        {selectedTaskData && (
          <TaskDetailSplitterPanel
            openTaskTab={openTaskTab}
            key={selectedTaskData.Task_Id}
            setOpenTaskTab={setOpenTaskTab}
            setSelectedTaskData={setSelectedTaskData}
            userPhoto={userPhoto}
            memorizedUserData={memorizedUserData}
            memorizedTaskDetailData={memorizedTaskDetailData}
            memorizedSubSlaData={memorizedSubSlaData}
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
              allOverdueTasksData={allOverdueTasksData?.analytical_ASTask_Tree_Table}
            />
          </SignumSlidingDialog>
        )}
      </div>
    </>
  );
});
