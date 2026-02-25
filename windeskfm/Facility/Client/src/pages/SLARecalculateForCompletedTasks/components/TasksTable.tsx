import React, { useEffect, useState, useRef } from "react";
import { Column } from "primereact/column";
import { DataTable } from "primereact/datatable";
import { Paginator } from "primereact/paginator";
import { useTranslation } from "react-i18next";
import { useParams } from "react-router-dom";
import { Menu } from "primereact/menu";
import { Button } from "primereact/button";
import { ProgressSpinner } from "primereact/progressspinner";

import { SignumSlidingDialog } from "@/components/SignumComponents";
import { convertToLocalDateTimeFromUTC, convertToLocalDateTimeFromUTCShowTimeZone } from "@/utils/timezone.utils";
import useGetSpacesById from "@/hooks/useGetSpaces";
import useGetUsersById from "@/hooks/useGetUsers";
import { OpenWorkOrder } from "@/pages/WorkOrderGraphQL/components/OpenWorkOrder";
import useGetWSGroupById from "@/hooks/useGetWSGroups";
import TaskService from "@/services/tasks";
import useToast from "@/hooks/useToast";
import { TaskType } from "@/Enums/Workorder/workorder.enum";
import SLAChangeAndRecalculateForm from "./SLAChangeAndRecalculateForm";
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
  tasksRefetch?: () => void;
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
  tasksRefetch
}: Params) => {
  const [selectedTaskData, setSelectedTaskData] = useState<any>();
  const [slaRecalculateLoading, setSlaRecalculateLoading] = useState(false);
  const { toast } = useToast();
  const { t } = useTranslation(["common"]);
  const [formDia, setFormDia] = useState<boolean>(false);

  // const { taskType } = useParams();

  const taskType = "Issue001"; // Dynamic task type can be set here or passed as a prop

  const onPageChange = (event: any) => {
    setTasksLazyParams((prev: any) => {
      return { ...prev, ...event };
    });
  };

  const woIdTemplate = (rowData: any) => {
    return <span>{rowData?.id ? rowData?.taskCode : "-"}</span>;
  };

  const slaNameTemplate = (rowData: any) => {
    return <span>{rowData?.sla?.name ? rowData?.sla?.name : "-"}</span>;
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
      "slaName",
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
      "slaName",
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
      "slaName",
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
      "slaName",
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
      "slaName",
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
      "slaName",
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
    { field: "name", body: slaNameTemplate, header: t("SLA"), style: { width: "10%" } },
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
    // { field: "expectedSubSlaEndTime", body: expectedSubSlaEndTimeTemplate, header: t("SLA Due Date") },
    { field: "requestedBy", body: ownerTemplate, header: t("Requested By"), style: { width: "10%" } },
    // { field: "assignedUser", body: assignUserTemplate, header: t("Assigned User") },
    // { field: "assignGroup", body: assignGroupTemplate, header: t("Assigned Group"), style: { width: "10%" } },
    { field: "originatedBy", body: originatedByTemplate, header: t("Service Request No"), style: { width: "10%" } },
  ];

  const slaRecalculateTemplate = (rowData: any) => {
    const menuRef = useRef<Menu>(null);
    
    const menuItems = [
      {
        label: t("Calculate with the same SLA"),
        command: () => {
          slaRecalculate(rowData);
        },
      },
      {
        label: t("Calculate after changing SLA"),
        command: () => {
          setSelectedTaskData(rowData);
          setFormDia(true);
        },
      },
    ];

    return (
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          textAlign: "center",
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <Menu ref={menuRef} model={menuItems} popup />

        <span
          className="cursor-pointer three-dots text-0"
          onClick={(e) => {
            e.stopPropagation();
            menuRef.current?.toggle(e);
          }}
          style={{ color: "white" }}
        >
          <i className="pi pi-ellipsis-h" />
        </span>
      </div>
    );
  };

  const slaRecalculate = async (rowData: any) => {
    const taskId = rowData?.id?.toString();
    const calculateParameter = "-1";

    setSlaRecalculateLoading(true);

    await TaskService.recalculateSLAForCompletedTask(taskId, calculateParameter)
      .then(async (res) => {
        toast?.current?.show({
          severity: "success",
          summary: t("Successful"),
          detail: t("SLA recalculated successfully"),
          life: 3000,
        });
      })
      .catch((err) => {
        toast?.current?.show({
          severity: "error",
          summary: t("Error"),
          detail: err.response ? err.response.data.message : err.message,
          life: 3000,
        });
      })
      .finally(() => {
        setSlaRecalculateLoading(false);
      });
  };

  const handleFormClose = () => {
    setSelectedTaskData(null);
    setFormDia(false);
  };

  const handleFormSubmit = () => {
    setSelectedTaskData(null);
    setFormDia(false);
    tasksRefetch && tasksRefetch();
  };
  
  return (
    <>
      {slaRecalculateLoading && (
        <div
          style={{
            position: "fixed",
            top: 0,
            left: 0,
            width: "100vw",
            height: "100vh",
            backgroundColor: "rgba(0, 0, 0, 0.5)",
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            zIndex: 9999,
          }}
        >
          <div style={{ textAlign: "center", color: "white" }}>
            <ProgressSpinner
              style={{ width: "50px", height: "50px" }}
              strokeWidth="8"
              fill="transparent"
              animationDuration=".5s"
            />
            <p style={{ marginTop: "10px", fontSize: "1.2em" }}>{t("SLA recalculating...")}</p>
          </div>
        </div>
      )}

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
          <Column
            header={t("SLA Recalculate")}
            body={slaRecalculateTemplate}
            style={{ width: "10%", textAlign: "center" }}
          />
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

      {formDia === true && (
        <SLAChangeAndRecalculateForm
          selectedTaskData={selectedTaskData}
          handleFormClose={handleFormClose}
          handleFormSubmit={handleFormSubmit}
          taskType={taskType}
        />
      )}
    </>
  );
};
