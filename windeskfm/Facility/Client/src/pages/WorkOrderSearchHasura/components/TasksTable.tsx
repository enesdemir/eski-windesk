import React, { useEffect, useState } from "react";
import { Column } from "primereact/column";
import { DataTable } from "primereact/datatable";
import { Paginator } from "primereact/paginator";
import { useTranslation } from "react-i18next";
import { useParams } from "react-router-dom";

import { SignumSlidingDialog } from "@/components/SignumComponents";
import { convertToLocalDateTimeFromUTC, convertToLocalDateTimeFromUTCShowTimeZone } from "@/utils/timezone.utils";
import useGetSpacesById from "@/hooks/useGetSpaces";
import useGetUsersById from "@/hooks/useGetUsers";
import { OpenWorkOrder } from "@/pages/WorkOrderGraphQL/components/OpenWorkOrder";
import useGetWSGroupById from "@/hooks/useGetWSGroups";
import { TaskType } from "@/Enums/Workorder/workorder.enum";
import "./TaskTable.css";

interface Params {
  taskData: any;
  tasksLazyParams: any;
  setTasksLazyParams: React.Dispatch<React.SetStateAction<any>>;
  setTabLabelActiveIndex: React.Dispatch<React.SetStateAction<number>>;
  tasksTotalCount: number;
  tasksLoading: boolean;
  openTaskTab: boolean;
  setOpenTaskTab: React.Dispatch<React.SetStateAction<boolean>>;
  handleCloseTaskTab: () => void;
  taskType?: TaskType;
}
export const TasksTable = ({
  taskData,
  tasksLazyParams,
  setTasksLazyParams,
  setTabLabelActiveIndex,
  tasksTotalCount,
  tasksLoading,
  openTaskTab,
  setOpenTaskTab,
  handleCloseTaskTab,
  taskType,
}: Params) => {
  const [selectedTaskData, setSelectedTaskData] = useState<any>();

  const { t } = useTranslation(["common"]);
  // const { taskType } = useParams();

  const onPageChange = (event: any) => {
    setTasksLazyParams((prev: any) => {
      return { ...prev, ...event };
    });
  };

  const woIdTemplate = (rowData: any) => {
    return <span>{rowData?.No ? rowData?.No : "-"}</span>;
  };
  const woTaskTypeTemplate = (rowData: any) => {
    // TODO
    return <span>{rowData?.taskType ? rowData?.taskType : "-"}</span>;
  };

  const requestTypeTemplate = (rowData: any) => {
    return <span>{rowData?.Request_Type ? rowData?.Request_Type : "-"}</span>; // TODO after service topic subject implemetation fix this
  };

  const additionalServiceRequestTypeTemplate = (rowData: any) => {
    return <span>{rowData?.Request_Type ? rowData?.Request_Type : "-"}</span>;
  };

  const issueRequestTypeTemplate = (rowData: any) => {
    return <span>{rowData?.Topic ? rowData?.Topic : "-"}</span>;
  };

  const woNameTemplate = (rowData: any) => {
    return <span>{rowData?.Summary ? rowData?.Summary : "-"}</span>;
  };

  const woStatusTemplate = (rowData: any) => {
    return <span>{rowData?.Status1 ? rowData?.Status1 : "-"}</span>;
  };

  const ownerTemplate = (rowData: any) => {
    // const { data, loading } = useGetUsersById(rowData?.requestedBy?.referenceId);

    // if (loading) return <span> {t("Loading...")} </span>;

    // const user = data?.[0];
    // const userName =
    //   user?.firstName && user?.lastName ? `${user.firstName} ${user.lastName}` : user?.username ? user.username : "-";

    return <span>{rowData?.RequestedBy ? rowData?.RequestedBy : "-"}</span>;
  };

  const woCategoryTemplate = (rowData: any) => {
    return <span>{rowData?.woCategory ? rowData?.woCategory?.name : "-"}</span>;
  };

  const locationTemplate = (rowData: any) => {
    // const { data, loading } = useGetSpacesById(rowData?.requestedSpaces?.referenceId);

    // if (loading) return <span> {t("Loading...")} </span>;

    // if (!data || data.length === 0) return <span>-</span>;

    // const { space, floor, block, building } = data[0];

    // const locationName = [building?.name, block?.name, floor?.name, space?.name].filter(Boolean).join(" / ");

    return <span>{rowData?.Location ? rowData?.Location : "-"}</span>;
  };

  const componentTemplate = (rowData: any) => {
    return <span>{rowData.Component ? rowData?.Component : "-"}</span>;
  };

  const priorityTemplate = (rowData: any) => {
    return <span>{rowData?.priority?.Classification_Name ? rowData?.priority?.Classification_Name : "-"}</span>;
  };

  const descriptionTemplate = (rowData: any) => {
    return <span>{rowData?.description ? rowData?.description : "-"}</span>;
  };

  const planNameTemplate = (rowData: any) => {
    return <span>{rowData?.Plan_Name ? rowData?.Plan_Name : "-"}</span>;
  };

  const expectedSubSlaEndTimeTemplate = (rowData: any) => {
    return (
      <span>
        {rowData?.SLA_Due_Date ? convertToLocalDateTimeFromUTCShowTimeZone(rowData?.SLA_Due_Date, "UTC") : "-"}
      </span>
    );
  };

  const openingDateTemplate = (rowData: any) => {
    return (
      <span>{rowData?.CreatedAt ? convertToLocalDateTimeFromUTC(rowData?.CreatedAt, "UTC") : "-"}</span> // TODO after timezone implementation fix this
    );
  };

  const completedDateTemplate = (rowData: any) => {
    return (
      <span>{rowData?.Completed_Date ? convertToLocalDateTimeFromUTC(rowData?.Completed_Date, "UTC") : "-"}</span>
    );
  };

  const assignUserTemplate = (rowData: any) => {
    // const { data, loading } = useGetUsersById(rowData?.assignUser?.[0]?.referenceId);

    // if (loading) return <span> {t("Loading...")} </span>;

    // const user = data?.[0];
    // const userName =
    //   user?.firstName && user?.lastName ? `${user.firstName} ${user.lastName}` : user?.username ? user.username : "-";

    return <span>{rowData?.Assigned_User ? rowData?.Assigned_User : "-"}</span>;
  };

  const assignGroupTemplate = (rowData: any) => {
    // const { data, loading } = useGetWSGroupById({
    //   workspaceId: rowData?.workspace?.[0]?.id,
    //   workspaceGroupId: rowData?.assignGroup,
    // });

    // if (loading) return <span> {t("Loading...")} </span>;

    // const group = data?.[0];

    return <span>{rowData?.Assigned_Group ? rowData?.Assigned_Group : "-"}</span>;
  };

  const originatedByTemplate = (rowData: any) => {
    return <span>{rowData?.SR_No ? rowData?.SR_No : "-"}</span>;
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

  // console.log("TaskType.Fault", taskType);

  const visibleColumnsMap: Partial<Record<TaskType, string[]>> = {
    [TaskType.Fault]: [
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
    ],
    [TaskType.MaterialRequest]: [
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
    [TaskType.Maintenance]: [
      "taskNo",
      "planName",
      "currentState",
      "priority",
      "createdAt",
      "completedAt",
      "requestedBy",
      "assignedUser",
      "assignGroup",
      "originatedBy",
    ],
    [TaskType.Support]: [
      "taskNo",
      "currentState",
      "priority",
      "createdAt",
      "requestedBy",
      "assignedUser",
      "assignGroup",
      "originatedBy",
      "planName",
    ],
    [TaskType.AdditionalSupport]: [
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
    [TaskType.Issue]: [
      "taskNo",
      "name",
      "currentState",
      "issueRequestType",
      "priority",
      "requestedSpaces",
      "createdAt",
      "expectedSubSlaEndTime",
      "requestedBy",
      "assignedUser",
      "assignGroup",
      "originatedBy",
    ],
  };

  const visibleColumns = visibleColumnsMap[taskType as TaskType] || [];

  // Kolonları filtreleyerek render et
  const columns = [
    { field: "taskNo", body: woIdTemplate, header: t("Task No"), style: { width: "10%" }, sortable: true },
    { field: "name", body: woNameTemplate, header: t("Summary2"), style: { width: "10%" } },
    { field: "currentState", body: woStatusTemplate, header: t("Status"), style: { width: "10%" } },
    { field: "requestType", body: requestTypeTemplate, header: t("Request Type"), style: { width: "10%" } },
    {
      field: "additionalServiceRequestType",
      body: additionalServiceRequestTypeTemplate,
      header: t("Request Type"),
      style: { width: "10%" },
    },
    { field: "issueRequestType", body: issueRequestTypeTemplate, header: t("Request Type"), style: { width: "10%" } },
    { field: "priority", body: priorityTemplate, header: t("Priority"), style: { width: "10%" } },
    { field: "requestedSpaces", body: locationTemplate, header: t("Location"), style: { width: "10%" } },
    { field: "requestedComponents", body: componentTemplate, header: t("Component"), style: { width: "10%" } },
    { field: "createdAt", body: openingDateTemplate, header: t("Created At"), style: { width: "10%" } },
    { field: "completedAt", body: completedDateTemplate, header: t("Closed Date"), style: { width: "10%" } },
    { field: "expectedSubSlaEndTime", body: expectedSubSlaEndTimeTemplate, header: t("SLA Due Date") },
    { field: "requestedBy", body: ownerTemplate, header: t("Requested By"), style: { width: "10%" } },
    { field: "assignedUser", body: assignUserTemplate, header: t("Assigned User") },
    { field: "assignGroup", body: assignGroupTemplate, header: t("Assigned Group"), style: { width: "10%" } },
    { field: "originatedBy", body: originatedByTemplate, header: t("Service Request No"), style: { width: "10%" } },
    { field: "planName", body: planNameTemplate, header: t("Plan Name"), style: { width: "10%" } },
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
            // console.log("e valueeeeeee", e?.value);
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
                sortable={col.sortable}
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
        >
          <OpenWorkOrder
            task={selectedTaskData}
            setTabLabelActiveIndex={setTabLabelActiveIndex}
            handleCloseTaskTab={handleCloseTaskTab}
            fromHelpDesk={true}
            isClosedTask={true}
          />
        </SignumSlidingDialog>
      )}
    </>
  );
};
