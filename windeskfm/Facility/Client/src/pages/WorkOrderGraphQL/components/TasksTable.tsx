import React, { useEffect, useState } from "react";
import { Column } from "primereact/column";
import { DataTable } from "primereact/datatable";
import { Paginator } from "primereact/paginator";
import { useTranslation } from "react-i18next";
import { useParams } from "react-router-dom";
import { SignumSlidingDialog } from "@/components/SignumComponents";
import { OpenWorkOrder } from "./OpenWorkOrder";
import { IFilter } from "../interfaces";
import { WorkOrderSearch } from "./search/WorkOrderSearch";
import { TabLabel, TabType, TaskType } from "@/Enums/Workorder/workorder.enum";
import { useSearchParams } from "react-router-dom";
import { convertToLocalDateTimeFromUTC, convertToLocalDateTimeFromUTCShowTimeZone } from "@/utils/timezone.utils";
import Translator from "@/components/Translater/Translater";
import { HelpDeskTabType } from "@/pages/HelpDesk/hooks/useGetTasks";
import env from "@env";
import { Customers } from "@/Enums/Common/common.enum";
import "../styles/MyWorks.css";
interface Params {
  taskData: any;
  tasksLazyParams: any;
  setTasksLazyParams: React.Dispatch<React.SetStateAction<any>>;
  setTabLabelActiveIndex: React.Dispatch<React.SetStateAction<number>>;
  tasksTotalCount: number;
  tasksLoading: boolean;
  activeIndexWorkOrder: number;
  openTaskTab: boolean;
  setOpenTaskTab: React.Dispatch<React.SetStateAction<boolean>>;
  handleCloseTaskTab: () => void;
  filter: IFilter;
  setFilter: React.Dispatch<React.SetStateAction<IFilter>>;
  tabLabel: TabLabel;
  relatedTask: any;
  setRelatedTask: React.Dispatch<React.SetStateAction<any>>;
  handleRefreshTaskLists: (createdIssue?: any, tabName?: HelpDeskTabType | TabType) => void;
}
export const TasksTable = ({
  taskData,
  tasksLazyParams,
  setTasksLazyParams,
  setTabLabelActiveIndex,
  tasksTotalCount,
  tasksLoading,
  activeIndexWorkOrder,
  openTaskTab,
  setOpenTaskTab,
  handleCloseTaskTab,
  filter,
  setFilter,
  tabLabel,
  relatedTask,
  setRelatedTask,
  handleRefreshTaskLists,
}: Params) => {
  const [selectedTaskData, setSelectedTaskData] = useState<any>();
  const { t } = useTranslation(["common"]);
  const { taskType } = useParams();
  const customerCode = env.VITE_API_CUSTOMER_CODE as string;

  useEffect(() => {
    if (relatedTask) {
      setSelectedTaskData(relatedTask);
      setOpenTaskTab(true);
      setRelatedTask(null); // Reset after opening
    }
  }, [relatedTask]);


  // useEffect(() => {
  //   setTasksLazyParams({
  //     first: 0,
  //     rows: 10,
  //     page: 0,
  //     orderBy: "DESC",
  //     orderByColumn: ["taskNo"],
  //     sortField: "taskNo",
  //     sortOrder: -1,
  //     filters: {},
  //   });
  // }, [activeIndexWorkOrder]);

  const onPageChange = (event: any) => {
    setTasksLazyParams((prev: any) => {
      return { ...prev, ...event };
    });
  };

  const woIdTemplate = (rowData: any) => {
    return <span>{rowData?.taskCode ? rowData?.taskCode : "-"}</span>;
  };
  // const woTaskTypeTemplate = (rowData: any) => {
  //   return <span>{rowData?.taskType ? rowData?.taskType : "-"}</span>;
  // };
  const requestTypeTemplate = (rowData: any) => {
    return <span>{rowData?.requestType ? rowData?.requestType?.name : "-"}</span>;
  };
  const additionalServiceRequestTypeTemplate = (rowData: any) => {
    return <span>{rowData?.additionalServiceRequestType ? rowData?.additionalServiceRequestType?.name : "-"}</span>;
  };
  const woNameTemplate = (rowData: any) => {
    // return <span>{rowData?.name ? rowData?.name : "-"}</span>;
    const [rowTaskName, setRowTaskName] = useState<string>("");
    useEffect(() => {
      setRowTaskName(rowData?.name ? rowData?.name : "-");
    }, [rowData]);

    // return (
    //   <span>
    //     {rowTaskName} <Translator text={rowTaskName} setText={setRowTaskName} />
    //   </span>
    // );

    return customerCode === Customers.AlHakeem ? (
      <span>
        {rowTaskName} <Translator text={rowTaskName} setText={setRowTaskName} />
      </span>
    ) : (
      <span>{rowData?.name ? rowData?.name : "-"}</span>
    );
  };

  const descTemplate = (rowData: any) => {
    const [rowTaskDescription, setRowTaskDescription] = useState<string>("");
    useEffect(() => {
      setRowTaskDescription(rowData?.description ? rowData?.description : "-");
    }, [rowData]);

    return <span>{rowTaskDescription}</span>;
  };

  const woStatusTemplate = (rowData: any) => {
    const currentState = rowData?.state?.edges?.[0]?.node?.name;

    const selectedStateId = rowData?.state?.edges?.[0]?.selectedState;
    const nextStateEdge = rowData?.state?.edges?.[0]?.node?.nextStateStatesConnection?.edges.find(
      (edge: any) => edge?.node?.id === selectedStateId,
    );
    const nextState = nextStateEdge?.node?.name;

    if (rowData?.currentStateEdge?.hasApproved === false && rowData?.currentStateEdge?.hasDone === true) {
      return (
        <>
          <p>{t("Waiting for Approval")}</p>
          {currentState && nextState && <p>{`[${nextState}]`}</p>}
        </>
      );
    } else {
      const stateColor = rowData?.currentState?.stateColor;
      let backgroundColor = undefined;

      if (stateColor) {
        const color = stateColor.startsWith("#") ? stateColor : `#${stateColor}`;
        if (color.toLowerCase() !== "#ffffff") {
          backgroundColor = color;
        }
      }

      return (
        <span
          style={{
            ...(backgroundColor && {
              backgroundColor,
              display: "inline-block",
              padding: "0.25rem 0.5rem",
              borderRadius: "0.25rem",
            }),
          }}
        >
          {rowData?.currentState?.name ? rowData?.currentState?.name : "-"}
        </span>
      );
    }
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
      const hasTag = !!component?.tagNumber;

      return (
        <span style={{ display: "flex", flexDirection: "column" }}>
          {hasTag && <span>({component.tagNumber})</span>}
          <span>{component?.name || "-"}</span>
        </span>
      );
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
    const [rowTaskDescription, setRowTaskDescription] = useState<string>("");
    useEffect(() => {
      setRowTaskDescription(rowData?.description ? rowData?.description : "-");
    }, [rowData]);
    return (
      <span>
        {rowTaskDescription} <Translator text={rowTaskDescription} setText={setRowTaskDescription} />
      </span>
    );
    // return <span>{rowData?.description ? rowData?.description : "-"}</span>;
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

  const originatedByTemplate = (rowData: any) => {
    return <span>{rowData?.originatedBy?.[0]?.taskCode ? rowData?.originatedBy?.[0]?.taskCode : "-"}</span>;
  };

  const onSort = (event: any) => {
    setTasksLazyParams((prev: any) => {
      return { ...prev, ...event };
    });
  };

  const onPage = (event: any) => {
    setTasksLazyParams((prev: any) => {
      return { ...prev, ...event };
    });
  };
  if (isNaN(tasksTotalCount)) {
    tasksTotalCount = 0;
  }

  const [searchParams, setSearchParams] = useSearchParams();

  useEffect(() => {
    const taskId = searchParams.get("taskId");
    if (taskId) {
      if (taskId) {
        setSelectedTaskData({
          id: +taskId,
        });
        setSearchParams("");
        setOpenTaskTab(true);
      }
    }
    const dialogParam = searchParams.get("dialog");
    if (dialogParam) {
      setSelectedTaskData({
        id: +dialogParam,
      });
      setOpenTaskTab(true);
    }
  }, [searchParams]);

  const visibleColumnsMap: Partial<Record<TaskType, Partial<Record<TabLabel, string[]>>>> = {
    [TaskType.Fault]: {
      [TabLabel.MyTasks]: [
        "taskNo",
        "name",
        "currentState",
        "requestType",
        "priority",
        "requestedSpaces",
        "requestedComponents",
        "createdAt",
        "expectedSubSlaEndTime",
        "requestedBy",
        "originatedBy",
        "description",
      ],
      [TabLabel.OurTasks]: [
        "taskNo",
        "name",
        "currentState",
        "requestType",
        "priority",
        "requestedSpaces",
        "requestedComponents",
        "createdAt",
        "expectedSubSlaEndTime",
        "requestedBy",
        "assignedUser",
        "assignGroup",
        "originatedBy",
        "description",
      ],
      [TabLabel.ApproveSentForApproval]: [
        "taskNo",
        "name",
        "currentState",
        "requestType",
        "priority",
        "requestedSpaces",
        "requestedComponents",
        "createdAt",
        "expectedSubSlaEndTime",
        "requestedBy",
        "originatedBy",
        "description",
      ],
      [TabLabel.ApproveTasks]: [
        "taskNo",
        "name",
        "currentState",
        "requestType",
        "priority",
        "requestedSpaces",
        "requestedComponents",
        "createdAt",
        "expectedSubSlaEndTime",
        "requestedBy",
        "originatedBy",
        "description",
      ],
      [TabLabel.AllOpenTasks]: [
        "taskNo",
        "name",
        "currentState",
        "requestType",
        "priority",
        "requestedSpaces",
        "requestedComponents",
        "createdAt",
        "expectedSubSlaEndTime",
        "requestedBy",
        "assignedUser",
        "assignGroup",
        "originatedBy",
        "description",
      ],
    },

    [TaskType.MaterialRequest]: {
      [TabLabel.MyTasks]: [
        "taskNo",
        "name",
        "currentState",
        "createdAt",
        "expectedSubSlaEndTime",
        "requestedBy",
        "assignedUser",
        "assignGroup",
        "originatedBy",
      ],
      [TabLabel.OurTasks]: [
        "taskNo",
        "name",
        "currentState",
        "createdAt",
        "expectedSubSlaEndTime",
        "requestedBy",
        "assignedUser",
        "assignGroup",
        "originatedBy",
      ],
      [TabLabel.ApproveSentForApproval]: [
        "taskNo",
        "name",
        "currentState",
        "requestType",
        "priority",
        "requestedSpaces",
        "requestedComponents",
        "createdAt",
        "expectedSubSlaEndTime",
        "requestedBy",
        "originatedBy",
        "description",
      ],
      [TabLabel.ApproveTasks]: [
        "taskNo",
        "name",
        "currentState",
        "createdAt",
        "expectedSubSlaEndTime",
        "requestedBy",
        "originatedBy",
      ],
      [TabLabel.AllOpenTasks]: [
        "taskNo",
        "name",
        "currentState",
        "createdAt",
        "expectedSubSlaEndTime",
        "requestedBy",
        "assignedUser",
        "assignGroup",
        "originatedBy",
      ],
    },

    [TaskType.Maintenance]: {
      [TabLabel.MyTasks]: [
        "taskNo",
        "name",
        "currentState",
        "priority",
        "createdAt",
        "expectedSubSlaEndTime",
        "requestedBy",
      ],
      [TabLabel.OurTasks]: [
        "taskNo",
        "name",
        "currentState",
        "priority",
        "createdAt",
        "expectedSubSlaEndTime",
        "requestedBy",
        "assignedUser",
        "assignGroup",
      ],
      [TabLabel.ApproveSentForApproval]: [
        "taskNo",
        "name",
        "currentState",
        "requestType",
        "priority",
        "requestedSpaces",
        "requestedComponents",
        "createdAt",
        "expectedSubSlaEndTime",
        "requestedBy",
        "originatedBy",
        "description",
      ],
      [TabLabel.ApproveTasks]: [
        "taskNo",
        "name",
        "currentState",
        "priority",
        "createdAt",
        "expectedSubSlaEndTime",
        "requestedBy",
      ],
      [TabLabel.AllOpenTasks]: [
        "taskNo",
        "name",
        "currentState",
        "priority",
        "createdAt",
        "expectedSubSlaEndTime",
        "requestedBy",
        "assignedUser",
        "assignGroup",
      ],
    },

    [TaskType.AdditionalSupport]: {
      [TabLabel.MyTasks]: [
        "taskNo",
        "name",
        "currentState",
        "additionalServiceRequestType",
        "priority",
        "requestedSpaces",
        "createdAt",
        "expectedSubSlaEndTime",
        "requestedBy",
        "originatedBy",
      ],
      [TabLabel.OurTasks]: [
        "taskNo",
        "name",
        "currentState",
        "additionalServiceRequestType",
        "priority",
        "requestedSpaces",
        "createdAt",
        "expectedSubSlaEndTime",
        "requestedBy",
        "assignedUser",
        "assignGroup",
        "originatedBy",
      ],
      [TabLabel.ApproveSentForApproval]: [
        "taskNo",
        "name",
        "currentState",
        "requestType",
        "priority",
        "requestedSpaces",
        "requestedComponents",
        "createdAt",
        "expectedSubSlaEndTime",
        "requestedBy",
        "originatedBy",
        "description",
      ],
      [TabLabel.ApproveTasks]: [
        "taskNo",
        "name",
        "currentState",
        "additionalServiceRequestType",
        "priority",
        "requestedSpaces",
        "createdAt",
        "expectedSubSlaEndTime",
        "requestedBy",
        "assignedUser",
        "assignGroup",
        "originatedBy",
      ],
      [TabLabel.AllOpenTasks]: [
        "taskNo",
        "name",
        "currentState",
        "additionalServiceRequestType",
        "priority",
        "requestedSpaces",
        "createdAt",
        "expectedSubSlaEndTime",
        "requestedBy",
        "assignedUser",
        "assignGroup",
        "originatedBy",
      ],
    },

    [TaskType.Support]: {
      [TabLabel.MyTasks]: [
        "taskNo",
        "name",
        "currentState",
        "priority",
        "createdAt",
        "expectedSubSlaEndTime",
        "requestedBy",
      ],
      [TabLabel.OurTasks]: [
        "taskNo",
        "name",
        "currentState",
        "priority",
        "createdAt",
        "expectedSubSlaEndTime",
        "requestedBy",
        "assignedUser",
        "assignGroup",
      ],
      [TabLabel.ApproveSentForApproval]: [
        "taskNo",
        "name",
        "currentState",
        "requestType",
        "priority",
        "requestedSpaces",
        "requestedComponents",
        "createdAt",
        "expectedSubSlaEndTime",
        "requestedBy",
        "originatedBy",
        "description",
      ],
      [TabLabel.ApproveTasks]: [
        "taskNo",
        "name",
        "currentState",
        "priority",
        "createdAt",
        "expectedSubSlaEndTime",
        "requestedBy",
      ],
      [TabLabel.AllOpenTasks]: [
        "taskNo",
        "name",
        "currentState",
        "priority",
        "createdAt",
        "expectedSubSlaEndTime",
        "requestedBy",
        "assignedUser",
        "assignGroup",
      ],
    },
  };

  // Eğer `taskType` ve `tabType` uyumlu değilse varsayılan olarak boş bir dizi döndür
  const visibleColumns = visibleColumnsMap[taskType as TaskType]?.[tabLabel] || [];

  // **Tüm kolonları listele**
  const columns = [
    { field: "taskNo", body: woIdTemplate, header: t("Task No"), style: { width: "10%" }, sortable: true },
    { field: "name", body: woNameTemplate, header: t("Summary2"), style: { width: "10%" }, sortable: false },
    { field: "currentState", body: woStatusTemplate, header: t("Status"), style: { width: "10%" }, sortable: false },
    {
      field: "requestType",
      body: requestTypeTemplate,
      header: t("Request Type"),
      style: { width: "10%" },
      sortable: false,
    },
    {
      field: "additionalServiceRequestType",
      body: additionalServiceRequestTypeTemplate,
      header: t("Request Type"),
      style: { width: "10%" },
      sortable: false,
    },
    { field: "priority", body: priorityTemplate, header: t("Priority"), style: { width: "10%" }, sortable: false },
    { field: "description", body: descTemplate, header: t("Description"), style: { width: "10%" }, sortable: true },
    {
      field: "requestedSpaces",
      body: locationTemplate,
      header: t("Location"),
      style: { width: "10%" },
      sortable: false,
    },
    {
      field: "requestedComponents",
      body: componentTemplate,
      header: t("Component"),
      style: { width: "10%" },
      sortable: false,
    },
    { field: "createdAt", body: openingDateTemplate, header: t("Created At"), style: { width: "10%" }, sortable: true },
    { field: "expectedSubSlaEndTime", body: expectedSubSlaEndTimeTemplate, header: t("SLA Due Date"), sortable: false },
    { field: "requestedBy", body: ownerTemplate, header: t("Requested By"), style: { width: "10%" }, sortable: false },
    { field: "assignedUser", body: assignUserTemplate, header: t("Assigned User"), sortable: false },
    {
      field: "assignGroup",
      body: assignGroupTemplate,
      header: t("Assigned Group"),
      style: { width: "10%" },
      sortable: false,
    },
    {
      field: "originatedBy",
      body: originatedByTemplate,
      header: t("Service Request No"),
      style: { width: "10%" },
      sortable: false,
    },
  ];

  return (
    <>
      <div className="col-12 pl-0">
        <DataTable
          value={taskData || []}
          tableStyle={{
            minWidth: "50rem",
            color: "#1F8CE3",
          }}
          size="normal"
          showGridlines
          selectionMode="single"
          onSelectionChange={(e: any) => {
            setTimeout(() => window.scrollTo({ top: 0, left: 0, behavior: "smooth" }), 60);
            setOpenTaskTab(true);
            // let workOrder = taskData.filter((d: any) => d.task.id === e.value.id)[0];
            setSelectedTaskData(e?.value);
          }}
          emptyMessage={t("No Data Found")}
          loading={tasksLoading}
          sortField={tasksLazyParams?.sortField}
          sortOrder={tasksLazyParams?.sortOrder}
          onSort={onSort}
          rows={tasksLazyParams.rows}
          totalRecords={tasksTotalCount}
          first={tasksLazyParams.first}
          onPage={onPage}
        >
          {columns
            .filter((col) => visibleColumns.includes(col.field))
            .map((col) => (
              <Column
                key={col.field}
                field={col.field}
                body={col.body}
                header={col.header}
                style={col.style}
                sortable={col.sortable === true}
              ></Column>
            ))}
        </DataTable>
      </div>
      <div>
        <Paginator
          first={tasksLazyParams?.first}
          rows={tasksLazyParams?.rows}
          totalRecords={tasksTotalCount}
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
            tabLabel={tabLabel}
            handleRefreshTaskLists={handleRefreshTaskLists}
            isClosedTask={
              tabLabel === TabLabel.AllOpenTasks || tabLabel === TabLabel.ApproveSentForApproval ? true : false
            }
          />
        </SignumSlidingDialog>
      )}
    </>
  );
};
