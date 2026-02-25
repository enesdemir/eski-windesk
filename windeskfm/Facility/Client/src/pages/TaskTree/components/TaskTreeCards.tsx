import { useAppSelector } from "@/app/hook";
import { SignumSlidingDialog } from "@/components/SignumComponents";
import { useAnalytical_AsTask_Classification_CountQuery } from "@/graphql/queries/hasura/supportRequestTypeAndPriority.queries.general.hooks";
import { Chart } from "primereact/chart";
import { Column } from "primereact/column";
import { DataTable } from "primereact/datatable";
import React, { useState, useEffect } from "react";
import { useTranslation } from "react-i18next";

import "../style/style.css";

interface Params {
  totals: any;
  allOverdueTasks: any;
  setOpenTaskTab: any;
  setSelectedTaskData: any;
  supportTaskTypeTemplate: any;
  defaultTemplate: any;
  priorityBodyTemplate: any;
  formatDate: any;
  formatTargetEndDate: any;
  allOnTimeTasks: any;
  requestedTypeBodyTemplate: any;
  allOverduesTasksLoading: boolean;
  allOnTimeTasksLoading: boolean;
  allOverdueTasksTotalRecords: any;
  allOnTimeTasksTotalRecords: any;
  lazyParams: any;
  onPage: any;
  onSort: any;
}

interface Task {
  __typename?: "analytical_Task_Tree_Table";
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
}

export function TaskTreeCards({
  totals,
  allOverdueTasks,
  setOpenTaskTab,
  setSelectedTaskData,
  supportTaskTypeTemplate,
  defaultTemplate,
  priorityBodyTemplate,
  formatDate,
  formatTargetEndDate,
  allOnTimeTasks,
  requestedTypeBodyTemplate,
  allOnTimeTasksLoading,
  allOverduesTasksLoading,
  allOverdueTasksTotalRecords,
  allOnTimeTasksTotalRecords,
  lazyParams,
  onPage,
  onSort,
}: Params) {
  const { t } = useTranslation(["common"]);
  const language = useAppSelector((state) => state.language.language);

  const [chartData, setChartData] = useState({});
  const [chartOptions, setChartOptions] = useState({});
  const [priorityChartData, setPriorityChartData] = useState({});
  const [priorityChartOptions, setPriorityChartOptions] = useState({});
  const [requestedTypeChartData, setRequestedTypeChartData] = useState({});
  const [requestedTypeChartOptions, setRequestedTypeChartOptions] = useState({});
  const [showAllOverdueTasksDialog, setShowAllOverdueTasksDialog] = useState(false);
  const [showOnTimeTasksDialog, setShowOnTimeTasksDialog] = useState(false);
  const workspaceId = useAppSelector((state) => state.defaultWorkSpace.items.id);
  const {
    data: supportReqTypePriorityData,
    loading,
    error,
  } = useAnalytical_AsTask_Classification_CountQuery({
    variables: {
      where: {
        WorkSpace_Id: {
          _eq: workspaceId,
        },
        language: {
          _eq: language,
        },
      },
    },
  });

  const [prioritiesTotalCount, setPrioritiesTotalCount] = useState<Record<string, number>>({});
  const [requestedTypesTotalCount, setRequestedTypesTotalCount] = useState<Record<string, number>>({});

  useEffect(() => {
    if (!supportReqTypePriorityData) return;

    const priorityTotalCount = supportReqTypePriorityData?.analytical_ASTask_Classification_Count.reduce(
      (acc: any, item) => {
        const priority = item.Priority;
        const count = parseInt(item.Task_Total, 10);
        acc[priority] = (acc[priority] || 0) + count;
        return acc;
      },
      {},
    );
    const requestedTypeCount = supportReqTypePriorityData?.analytical_ASTask_Classification_Count.reduce(
      (acc: any, { Request_Type, Task_Total }) => {
        const count = parseInt(Task_Total, 10) || 0;
        acc[Request_Type] = (acc[Request_Type] || 0) + count;
        return acc;
      },
      {},
    );

    setPrioritiesTotalCount(priorityTotalCount);
    setRequestedTypesTotalCount(requestedTypeCount);
  }, [supportReqTypePriorityData]);

  useEffect(() => {
    const data = {
      labels: [t("Overdue"), t("On-Time")],
      datasets: [
        {
          data: [totals?.totalOverdueTasks || 0, totals?.totalOnTimeTasks || 0],
          backgroundColor: ["#d32f2f", "#689f38"],
          hoverBackgroundColor: ["#ff1a1a", "#33cc00"],
        },
      ],
    };
    const options = {
      cutout: "60%",
      plugins: {
        legend: {
          position: "right",
          align: "start",
          labels: {
            usePointStyle: true,
          },
        },
      },
    };

    setChartData(data);
    setChartOptions(options);
  }, [totals]);

  useEffect(() => {
    if (!prioritiesTotalCount) return;

    const labels = Object.keys(prioritiesTotalCount).map((key) => key);
    const dataValues = Object.values(prioritiesTotalCount);

    const colors = ["#d32f2f", "#689f38", "#FFC107", "#FF9800", "#9E9E9E"];
    const hoverColors = ["#ff1a1a", "#33cc00", "#ffcc00", "#ff8c1a", "#BDBDBD"];

    const backgroundColors = labels.map((_, index) => colors[index % colors.length]); // Dinamik renk atama
    const hoverBackgroundColors = labels.map((_, index) => hoverColors[index % hoverColors.length]);

    const priorityData = {
      labels,
      datasets: [
        {
          data: dataValues,
          backgroundColor: backgroundColors,
          hoverBackgroundColor: hoverBackgroundColors,
        },
      ],
    };

    const priorityOptions = {
      cutout: "60%",
      plugins: {
        legend: {
          position: "right",
          align: "start",
          labels: {
            usePointStyle: true,
          },
        },
      },
    };

    setPriorityChartData(priorityData);
    setPriorityChartOptions(priorityOptions);
  }, [prioritiesTotalCount]);

  useEffect(() => {
    if (!requestedTypesTotalCount) return;

    const labels = Object.keys(requestedTypesTotalCount).map((key) => key);
    const data = Object.values(requestedTypesTotalCount);

    const colors = ["#689f38", "#FFC107", "#d32f2f", "#FF9800", "#42A5F5", "#607D8B"];
    const hoverColors = ["#33cc00", "#ffcc00", "#ff1a1a", "#ff8c1a", "#2196F3", "#78909C"];

    const backgroundColors = labels.map((_, index) => colors[index % colors.length]); // Dinamik renk atama
    const hoverBackgroundColors = labels.map((_, index) => hoverColors[index % hoverColors.length]);

    const requestedTypeData = {
      labels,
      datasets: [
        {
          data,
          backgroundColor: backgroundColors,
          hoverBackgroundColor: hoverBackgroundColors,
        },
      ],
    };

    const requestedTypeOptions = {
      cutout: "60%",
      plugins: {
        legend: {
          position: "right",
          align: "start",
          labels: {
            usePointStyle: true,
          },
        },
      },
    };

    setRequestedTypeChartData(requestedTypeData);
    setRequestedTypeChartOptions(requestedTypeOptions);
  }, [requestedTypesTotalCount]);

  const countTemplate = () => {
    const counts = t("Showing {first} to {last} of {totalRecords} records");
    return allOverduesTasksLoading === true ? "Loading..." : counts;
  };

  return (
    <div className="grid">
      <div className="col-12 md:col-6 xl:col-3">
        <div
          className="card grid-nogutter widget-overview-box widget-overview-box-1"
          style={{ padding: "1rem", marginBottom: "10px", borderLeftColor: "#d32f2f", cursor: "pointer" }}
          onClick={() => setShowAllOverdueTasksDialog(true)}
        >
          <span className="overview-icon overdue-alarm" style={{ backgroundColor: "#d32f2f", color: "#f8d7da" }}>
            <i className="pi pi-calendar"></i>
          </span>
          <span className="overview-title text-sm md:text-base lg:text-lg" style={{ color: "#d32f2f" }}>
            {t("Overdue")}
          </span>
          <div className="grid overview-detail">
            <div className="col-6">
              <div className="overview-number">{totals?.totalOpenTasks ? totals?.totalOpenTasks : "-"}</div>
              <div className="overview-subtext text-xs md:text-base lg:text-sm">{t("Total")}</div>
            </div>
            <div className="col-6">
              <div className="overview-number overdue-alarm-text" style={{ color: "#d32f2f" }}>
                {totals?.totalOverdueTasks ? totals?.totalOverdueTasks : "-"}
              </div>
              <div
                className="overview-subtext text-xs md:text-base lg:text-sm overdue-alarm-text"
                style={{ color: "#d32f2f" }}
              >
                {t("Overdue")}
              </div>
            </div>
          </div>
        </div>
        <div
          className="card grid-nogutter widget-overview-box widget-overview-box-2"
          style={{ padding: "1rem", marginBottom: "10px", cursor: "pointer" }}
          onClick={() => setShowOnTimeTasksDialog(true)}
        >
          <span className="overview-icon">
            <i className="pi pi-building"></i>
          </span>
          <span className="overview-title text-sm md:text-base lg:text-lg">{t("On-Time")}</span>
          <div className="grid overview-detail">
            <div className="col-6">
              <div className="overview-number">{totals?.totalOpenTasks ? totals?.totalOpenTasks : "-"}</div>
              <div className="overview-subtext text-xs md:text-base lg:text-sm">{t("Total")}</div>
            </div>
            <div className="col-6">
              <div className="overview-number">{totals?.totalOnTimeTasks ? totals?.totalOnTimeTasks : "-"}</div>
              <div className="overview-subtext text-xs md:text-base lg:text-sm">{t("On-Time")}</div>
            </div>
          </div>
        </div>
      </div>

      <div className="col-12 md:col-6 xl:col-3">
        <div className="card grid-nogutter widget-overview-box widget-overview-box-3">
          <span className="overview-icon">
            <i className="pi pi-users"></i>
          </span>
          <span className="overview-title text-sm md:text-base lg:text-lg">{t("Overdue & On-Time Tasks")}</span>
          <div className="grid overview-detail">
            <div className="col-12 flex align-items-center justify-content-center">
              <Chart type="doughnut" data={chartData} options={chartOptions} height="16px" width="200px" />
            </div>
          </div>
        </div>
      </div>

      <div className="col-12 md:col-6 xl:col-3">
        <div className="card grid-nogutter widget-overview-box widget-overview-box-2">
          <span className="overview-icon">
            <i className="pi pi-users"></i>
          </span>
          <span className="overview-title text-sm md:text-base lg:text-lg">{t("Priority Distribution")}</span>
          <div className="grid overview-detail">
            <div className="col-12 flex align-items-center justify-content-center">
              <Chart
                type="doughnut"
                data={priorityChartData}
                options={priorityChartOptions}
                height="160px"
                width="200px"
              />
            </div>
          </div>
        </div>
      </div>

      <div className="col-12 md:col-6 xl:col-3">
        <div className="card grid-nogutter widget-overview-box widget-overview-box-4">
          <span className="overview-icon">
            <i className="pi pi-users"></i>
          </span>
          <span className="overview-title text-sm md:text-base lg:text-lg">{t("Requested Type Distribution")}</span>
          <div className="grid overview-detail">
            <div className="col-12 flex align-items-center justify-content-center">
              <Chart
                type="doughnut"
                data={requestedTypeChartData}
                options={requestedTypeChartOptions}
                height="160px"
                width="200px"
              />
            </div>
          </div>
        </div>
      </div>
      {showAllOverdueTasksDialog && (
        <SignumSlidingDialog
          show={showAllOverdueTasksDialog}
          setShow={setShowAllOverdueTasksDialog}
          modal={false}
          dialogStyle={{ width: "85vw" }}
          onHide={() => {
            // setSelectedSpace(null);
          }}
          position="right"
          // title={selectedSpace?.name}
        >
          <div className="card" id="ComponentCard">
            <DataTable
              value={allOverdueTasks}
              // value={selectedTasks}
              paginator
              totalRecords={allOverdueTasksTotalRecords}
              rows={lazyParams?.rows}
              first={lazyParams?.first}
              sortField={lazyParams.sortField || "Target_End_Date"}
              sortOrder={lazyParams.sortOrder || 1}
              rowsPerPageOptions={[5, 10, 25]}
              lazy
              loading={allOverduesTasksLoading}
              paginatorTemplate="CurrentPageReport FirstPageLink PrevPageLink PageLinks NextPageLink LastPageLink RowsPerPageDropdown"
              emptyMessage={t("No tasks found")}
              currentPageReportTemplate={countTemplate()}
              header={<h3>{t("All Overdue Tasks")}</h3>}
              selectionMode="single"
              onSelectionChange={(e: any) => {
                setOpenTaskTab(true);
                setSelectedTaskData(e?.value);
              }}
              onPage={onPage}
              onSort={onSort}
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
              <Column
                field="Space_Name"
                header={t("Location")}
                body={(rowData) => defaultTemplate(rowData, "Space_Name")}
              />

              <Column field="Task_CreatedDate" header={t("Creation Date")} body={formatDate} sortable />
              <Column field="Target_End_Date" header={t("Target End Date")} body={formatTargetEndDate} sortable />
              <Column field="State_Name" header={t("Status")} />
            </DataTable>
          </div>
        </SignumSlidingDialog>
      )}

      {showOnTimeTasksDialog && (
        <SignumSlidingDialog
          show={showOnTimeTasksDialog}
          setShow={setShowOnTimeTasksDialog}
          modal={false}
          dialogStyle={{ width: "85vw" }}
          onHide={() => {
            // setSelectedSpace(null);
          }}
          position="right"
          // title={selectedSpace?.name}
        >
          <div className="card" id="ComponentCard">
            <DataTable
              value={allOnTimeTasks}
              // value={selectedTasks}
              paginator
              rows={lazyParams?.rows}
              first={lazyParams?.first}
              sortField={lazyParams.sortField}
              sortOrder={lazyParams.sortOrder as any}
              totalRecords={allOnTimeTasksTotalRecords}
              rowsPerPageOptions={[5, 10, 25]}
              lazy
              loading={allOnTimeTasksLoading}
              paginatorTemplate="CurrentPageReport FirstPageLink PrevPageLink PageLinks NextPageLink LastPageLink RowsPerPageDropdown"
              currentPageReportTemplate={countTemplate()}
              emptyMessage={t("No tasks found")}
              header={<h3>{t("All On-Time Tasks")}</h3>}
              selectionMode="single"
              onSelectionChange={(e: any) => {
                setOpenTaskTab(true);
                setSelectedTaskData(e?.value);
              }}
              onPage={onPage}
              onSort={onSort}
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
              <Column
                field="Request_Type"
                header={t("Requested Type")}
                body={(rowData) => defaultTemplate(rowData, "Request_Type")}
              />
              <Column
                field="Space_Name"
                header={t("Location")}
                body={(rowData) => defaultTemplate(rowData, "Space_Name")}
              />

              <Column field="Task_CreatedDate" header={t("Creation Date")} body={formatDate} sortable />
              <Column field="Target_End_Date" header={t("Target End Date")} body={formatTargetEndDate} sortable />
              <Column field="State_Name" header={t("Status")} />
            </DataTable>
          </div>
        </SignumSlidingDialog>
      )}
    </div>
  );
}
