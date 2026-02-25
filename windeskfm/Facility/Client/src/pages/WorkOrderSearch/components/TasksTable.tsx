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
}: Params) => {
  const [selectedTaskData, setSelectedTaskData] = useState<any>();

  const { t } = useTranslation(["common"]);
  const { taskType } = useParams();

  const onPageChange = (event: any) => {
    setTasksLazyParams((prev: any) => {
      return { ...prev, ...event };
    });
  };

  const woIdTemplate = (rowData: any) => {
    return <span>{rowData?.id ? rowData?.taskCode : "-"}</span>;
  };
  const woTaskTypeTemplate = (rowData: any) => {
    return <span>{rowData?.taskType ? rowData?.taskType : "-"}</span>;
  };

  const requestTypeTemplate = (rowData: any) => {
    return <span>{rowData?.requestType ? rowData?.requestType?.name : "-"}</span>;
  };

  const additionalServiceRequestTypeTemplate = (rowData: any) => {
    return <span>{rowData?.additionalServiceRequestType ? rowData?.additionalServiceRequestType?.name : "-"}</span>;
  };

  const issueRequestTypeTemplate = (rowData: any) => {
    return <span>{rowData?.issueRequestType ? rowData?.issueRequestType?.name : "-"}</span>;
  };

  const woNameTemplate = (rowData: any) => {
    return <span>{rowData?.name ? rowData?.name : "-"}</span>;
  };

  const woStatusTemplate = (rowData: any) => {
    return <span>{rowData?.currentState?.name ? rowData?.currentState?.name : "-"}</span>;
  };

  const ownerTemplate = (rowData: any) => {
    const userData = rowData?.requestedBy?.[0];

    if (userData) {
      let user = '-';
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
    return <span>{rowData?.priority ? rowData?.priority?.name : "-"}</span>;
  };

  const descriptionTemplate = (rowData: any) => {
    return <span>{rowData?.description ? rowData?.description : "-"}</span>;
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

  const assignUserTemplate = (rowData: any) => {
    const userData = rowData?.assignUser?.[0];

    if (userData) {
      let user = '-';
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
      "name",
      "currentState",
      "priority",
      "createdAt",
      "requestedBy",
      "assignedUser",
      "assignGroup",
      "originatedBy",
    ],
    [TaskType.Support]: [
      "taskNo",
      "name",
      "currentState",
      "priority",
      "createdAt",
      "requestedBy",
      "assignedUser",
      "assignGroup",
      "originatedBy",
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
    { field: "expectedSubSlaEndTime", body: expectedSubSlaEndTimeTemplate, header: t("SLA Due Date") },
    { field: "requestedBy", body: ownerTemplate, header: t("Requested By"), style: { width: "10%" } },
    { field: "assignedUser", body: assignUserTemplate, header: t("Assigned User") },
    { field: "assignGroup", body: assignGroupTemplate, header: t("Assigned Group"), style: { width: "10%" } },
    { field: "originatedBy", body: originatedByTemplate, header: t("Service Request No"), style: { width: "10%" } },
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
