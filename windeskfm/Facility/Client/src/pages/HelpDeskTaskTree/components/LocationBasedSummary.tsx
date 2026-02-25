import { useAppSelector } from "@/app/hook";
import { SignumSlidingDialog } from "@/components/SignumComponents";
import { Chart } from "primereact/chart";
import { Column } from "primereact/column";
import { DataTable } from "primereact/datatable";
import React, { useMemo } from "react";
import { useTranslation } from "react-i18next";
import { useAnalytical_ITask_Classification_CountQuery } from "@/graphql/queries/hasura/supportRequestTypeAndPriority.queries.general.hooks";
import { Calendar } from "primereact/calendar";
import { Button } from "primereact/button";
import { CHART_COLORS, CHART_CONFIG, PRIORITY_COLORS, PRIORITY_HOVER_COLORS, REQUEST_TYPE_COLORS, REQUEST_TYPE_HOVER_COLORS } from "./TaskTreeCards.constants";
import { groupClassificationDataByRequestType, processClassificationData } from "./TaskTreeCards.utils";
import { TaskTreeCardsProps, LazyParams, Task } from "./TaskTreeCards.types";

interface LocationBasedSummaryProps {
  totals: TaskTreeCardsProps["totals"];
  allOverdueTasks: TaskTreeCardsProps["allOverdueTasks"];
  allOnTimeTasks: TaskTreeCardsProps["allOnTimeTasks"];
  allOverdueTasksLoading: boolean;
  allOnTimeTasksLoading: boolean;
  allOverdueTasksTotalRecords: number;
  allOnTimeTasksTotalRecords: number;
  lazyParams: LazyParams;
  onPage: (event: LazyParams) => void;
  onSort: (event: Partial<LazyParams>) => void;
  helpDeskType?: string | null;
  createdDateFilter: Date[] | null;
  setCreatedDateFilter: (dates: Date[] | null) => void;
  setOpenTaskTab: (open: boolean) => void;
  setSelectedTaskData: (task: Task | null) => void;
  supportTaskTypeTemplate: TaskTreeCardsProps["supportTaskTypeTemplate"];
  defaultTemplate: TaskTreeCardsProps["defaultTemplate"];
  priorityBodyTemplate: TaskTreeCardsProps["priorityBodyTemplate"];
  formatDate: TaskTreeCardsProps["formatDate"];
  formatTargetEndDate: TaskTreeCardsProps["formatTargetEndDate"];
  requestedTypeBodyTemplate: TaskTreeCardsProps["requestedTypeBodyTemplate"];
}

export const LocationBasedSummary: React.FC<LocationBasedSummaryProps> = ({
  totals,
  allOverdueTasks,
  allOnTimeTasks,
  allOverdueTasksLoading,
  allOnTimeTasksLoading,
  allOverdueTasksTotalRecords,
  allOnTimeTasksTotalRecords,
  lazyParams,
  onPage,
  onSort,
  helpDeskType,
  createdDateFilter,
  setCreatedDateFilter,
  setOpenTaskTab,
  setSelectedTaskData,
  supportTaskTypeTemplate,
  defaultTemplate,
  priorityBodyTemplate,
  formatDate,
  formatTargetEndDate,
  requestedTypeBodyTemplate,
}) => {
  const { t } = useTranslation(["common"]);
  const language = useAppSelector((state) => state.language.language);
  const workspaceId = useAppSelector((state) => state.defaultWorkSpace.items.id);
  const [showAllOverdueTasksDialog, setShowAllOverdueTasksDialog] = React.useState(false);
  const [showOnTimeTasksDialog, setShowOnTimeTasksDialog] = React.useState(false);

  // Fetch only classification data needed for this component
  const {
    data: supportReqTypePriorityData,
    loading: classificationLoading,
  } = useAnalytical_ITask_Classification_CountQuery({
    variables: {
      where: {
        WorkSpace_Id: {
          _eq: Number(workspaceId),
        },
        language: {
          _eq: language,
        },
        Request_Type: {
          _eq: helpDeskType,
        },
      },
    },
    skip: !workspaceId || !helpDeskType,
  });

  // Process classification data
  const processedClassificationData = useMemo(() => {
    if (!supportReqTypePriorityData?.analytical_ITask_Classification_Count) {
      return { priorityTotalCount: {}, requestedTypeCount: {} };
    }
    return processClassificationData(supportReqTypePriorityData.analytical_ITask_Classification_Count);
  }, [supportReqTypePriorityData]);

  const prioritiesTotalCount = processedClassificationData.priorityTotalCount;
  const requestedTypesTotalCount = processedClassificationData.requestedTypeCount;

  // Chart data - use memoized values directly
  const chartData = useMemo(() => {
    return {
      labels: [t("Overdue"), t("On-Time")],
      datasets: [
        {
          data: [totals?.totalOverdueTasks || 0, totals?.totalOnTimeTasks || 0],
          backgroundColor: [CHART_COLORS.OVERDUE, CHART_COLORS.ON_TIME],
          hoverBackgroundColor: [CHART_COLORS.OVERDUE_HOVER, CHART_COLORS.ON_TIME_HOVER],
        },
      ],
    };
  }, [totals, t]);

  const chartOptions = useMemo(() => {
    return {
      maintainAspectRatio: false,
      cutout: CHART_CONFIG.CUTOUT_PERCENTAGE,
      layout: {
        padding: {
          right: 20,
        },
      },
      plugins: {
        legend: {
          display: true,
          position: "right",
          align: "start",
          fullSize: false,
          rtl: false,
          maxWidth: 200,
          labels: {
            usePointStyle: true,
            boxWidth: 12,
            boxHeight: 12,
            padding: 15,
            font: {
              size: 12,
            },
            generateLabels: (chart: { data: { labels?: string[]; datasets?: Array<{ backgroundColor?: string[] }> } }) => {
              const data = chart.data;
              const datasets = data.datasets;
              if (data.labels && data.labels.length && datasets && datasets.length && datasets[0]) {
                return data.labels.map((label: string, i: number) => ({
                  text: label,
                  fillStyle: datasets[0]?.backgroundColor?.[i],
                  strokeStyle: datasets[0]?.backgroundColor?.[i],
                  hidden: false,
                  index: i,
                }));
              }
              return [];
            },
          },
        },
      },
    };
  }, []);

  // Priority chart data
  const priorityChartData = useMemo(() => {
    if (!prioritiesTotalCount || Object.keys(prioritiesTotalCount).length === 0) {
      return { labels: [], datasets: [{ data: [], backgroundColor: [], hoverBackgroundColor: [] }] };
    }

    const labels = Object.keys(prioritiesTotalCount);
    const dataValues = Object.values(prioritiesTotalCount);

    const backgroundColors = labels.map((_, index) => PRIORITY_COLORS[index % PRIORITY_COLORS.length]);
    const hoverBackgroundColors = labels.map((_, index) => PRIORITY_HOVER_COLORS[index % PRIORITY_HOVER_COLORS.length]);

    return {
      labels,
      datasets: [
        {
          data: dataValues,
          backgroundColor: backgroundColors,
          hoverBackgroundColor: hoverBackgroundColors,
        },
      ],
    };
  }, [prioritiesTotalCount]);

  const priorityChartOptions = useMemo(() => ({
    cutout: CHART_CONFIG.CUTOUT_PERCENTAGE,
    plugins: {
      legend: {
        position: "right",
        align: "start",
        labels: {
          usePointStyle: true,
        },
      },
    },
  }), []);

  // Requested type chart data
  const requestedTypeChartData = useMemo(() => {
    if (!requestedTypesTotalCount || Object.keys(requestedTypesTotalCount).length === 0) {
      return { labels: [], datasets: [{ data: [], backgroundColor: [], hoverBackgroundColor: [] }] };
    }

    const labels = Object.keys(requestedTypesTotalCount);
    const data = Object.values(requestedTypesTotalCount);

    const backgroundColors = labels.map((_, index) => REQUEST_TYPE_COLORS[index % REQUEST_TYPE_COLORS.length]);
    const hoverBackgroundColors = labels.map((_, index) => REQUEST_TYPE_HOVER_COLORS[index % REQUEST_TYPE_HOVER_COLORS.length]);

    return {
      labels,
      datasets: [
        {
          data,
          backgroundColor: backgroundColors,
          hoverBackgroundColor: hoverBackgroundColors,
        },
      ],
    };
  }, [requestedTypesTotalCount]);

  const requestedTypeChartOptions = useMemo(() => ({
    cutout: CHART_CONFIG.CUTOUT_PERCENTAGE,
    plugins: {
      legend: {
        position: "right",
        align: "start",
        labels: {
          usePointStyle: true,
        },
      },
    },
  }), []);

  // Request type bar chart data
  const requestTypeChartData = useMemo(() => {
    const rawData = supportReqTypePriorityData?.analytical_ITask_Classification_Count || [];
    const groupedData = groupClassificationDataByRequestType(rawData);
    const labels = Object.keys(groupedData).filter((key) => isNaN(Number(key)));
    const overdueData = labels.map((label) => groupedData[label].overdue);
    const onTimeData = labels.map((label) => groupedData[label].onTime);

    return {
      labels,
      datasets: [
        {
          type: "bar",
          label: t("Overdue"),
          backgroundColor: CHART_COLORS.OVERDUE,
          hoverBackgroundColor: CHART_COLORS.OVERDUE_HOVER,
          data: overdueData,
        },
        {
          type: "bar",
          label: t("On-Time"),
          backgroundColor: CHART_COLORS.ON_TIME,
          hoverBackgroundColor: CHART_COLORS.ON_TIME_HOVER,
          data: onTimeData,
        },
      ],
    };
  }, [supportReqTypePriorityData, t]);

  const requestTypeChartOptions = useMemo(() => {
    const documentStyle = getComputedStyle(document.documentElement);
    const textColor = documentStyle.getPropertyValue("--text-color");
    const textColorSecondary = documentStyle.getPropertyValue("--text-color-secondary");
    const surfaceBorder = documentStyle.getPropertyValue("--surface-border");

    return {
      responsive: true,
      resizeDelay: CHART_CONFIG.RESIZE_DELAY,
      maintainAspectRatio: false,
      animation: {
        duration: CHART_CONFIG.ANIMATION_DURATION,
        easing: CHART_CONFIG.ANIMATION_EASING,
      },
      interaction: {
        mode: "index",
        intersect: false,
      },
      plugins: {
        tooltip: {
          enabled: true,
          mode: "index",
          intersect: false,
          callbacks: {
            title: (tooltipItems: Array<{ dataIndex?: number }>) => {
              const index = tooltipItems[0]?.dataIndex;
              const labels = requestTypeChartData.labels;
              return index !== undefined && labels[index] ? labels[index] : "";
            },
            label: (context: { dataset: { label?: string }; parsed: { y?: number } }) => {
              const label = context.dataset.label || "";
              const value = context.parsed.y || 0;
              return `${label}: ${value}`;
            },
          },
        },
        legend: {
          labels: {
            color: textColor,
          },
        },
      },
      scales: {
        x: {
          stacked: true,
          offset: true,
          ticks: {
            color: textColorSecondary,
            maxRotation: 0,
            autoSkip: false,
            padding: 8,
            callback: function (this: { chart?: { data?: { labels?: string[] } } }, value: unknown, index: number) {
              const labels = this.chart?.data?.labels || requestTypeChartData.labels;
              const label = labels[index];
              if (!label) return "";
              const maxLength = CHART_CONFIG.MAX_LABEL_LENGTH;
              if (label.length > maxLength) {
                return label.substring(0, maxLength) + "…";
              }
              return label;
            },
          },
          grid: {
            color: surfaceBorder,
            display: false,
          },
        },
        y: {
          stacked: true,
          ticks: {
            color: textColorSecondary,
          },
          grid: {
            color: surfaceBorder,
          },
        },
      },
    };
  }, [requestTypeChartData, t]);

  const countTemplate = () => {
    const counts = t("Showing {first} to {last} of {totalRecords} records");
    return allOverdueTasksLoading ? "Loading..." : counts;
  };

  return (
    <div className="grid">
      <div className="col-12">
        <div className="card grid-nogutter widget-overview-box widget-overview-box-2">
          <span className="overview-icon">
            <i className="pi pi-users"></i>
          </span>
          <span className="overview-title text-sm md:text-base lg:text-lg">{t("Request Type")}</span>
          <div className="grid overview-detail">
            <div className="col-12 flex">
              <div
                style={{
                  position: "relative",
                  width: "100%",
                  minHeight: CHART_CONFIG.MIN_CHART_HEIGHT,
                  height: CHART_CONFIG.MIN_CHART_HEIGHT,
                }}
              >
                <Chart type="bar" data={requestTypeChartData} options={requestTypeChartOptions} />
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="col-12 md:col-6 xl:col-4">
        <div
          className="card grid-nogutter widget-overview-box widget-overview-box-1"
          style={{ padding: "1rem", marginBottom: "10px", borderLeftColor: CHART_COLORS.OVERDUE, cursor: "pointer" }}
          onClick={() => setShowAllOverdueTasksDialog(true)}
        >
          <span className="overview-icon overdue-alarm" style={{ backgroundColor: CHART_COLORS.OVERDUE, color: "#f8d7da" }}>
            <i className="pi pi-calendar"></i>
          </span>
          <span className="overview-title text-sm md:text-base lg:text-lg" style={{ color: CHART_COLORS.OVERDUE }}>
            {t("Overdue")}
          </span>
          <div className="grid overview-detail">
            <div className="col-6">
              <div className="overview-number">{totals?.totalOpenTasks ? totals?.totalOpenTasks : "-"}</div>
              <div className="overview-subtext text-xs md:text-base lg:text-sm">{t("Total")}</div>
            </div>
            <div className="col-6">
              <div className="overview-number overdue-alarm-text" style={{ color: CHART_COLORS.OVERDUE }}>
                {totals?.totalOverdueTasks ? totals?.totalOverdueTasks : "-"}
              </div>
              <div
                className="overview-subtext text-xs md:text-base lg:text-sm overdue-alarm-text"
                style={{ color: CHART_COLORS.OVERDUE }}
              >
                {t("Overdue")}
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="col-12 md:col-6 xl:col-4">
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

      <div className="col-12 md:col-6 xl:col-4">
        <div
          className="card grid-nogutter widget-overview-box widget-overview-box-3"
          style={{ padding: "1rem", marginBottom: "10px" }}
        >
          <span className="overview-icon">
            <i className="pi pi-users"></i>
          </span>
          <span className="overview-title text-sm md:text-base lg:text-lg">{t("Overdue & On-Time Tasks")}</span>
          <div className="grid overview-detail">
            <div
              className="col-12 flex align-items-center justify-content-center"
              style={{ minHeight: "40px", width: "100%" }}
            >
              <Chart type="doughnut" data={chartData} options={chartOptions} height="40px" width="300px" />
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
          onHide={() => {}}
          position="right"
        >
          <div className="card" id="ComponentCard">
            <DataTable
              value={allOverdueTasks || []}
              paginator
              totalRecords={allOverdueTasksTotalRecords}
              rows={lazyParams?.rows}
              first={lazyParams?.first}
              sortField={lazyParams.sortField}
              sortOrder={lazyParams.sortOrder as 0 | 1 | -1 | null}
              rowsPerPageOptions={[5, 10, 25, 50]}
              lazy
              loading={allOverdueTasksLoading}
              paginatorTemplate="CurrentPageReport FirstPageLink PrevPageLink PageLinks NextPageLink LastPageLink RowsPerPageDropdown"
              emptyMessage={t("No tasks found")}
              currentPageReportTemplate={countTemplate()}
              header={
                <div className="flex justify-content-between align-items-center">
                  <h3>{t("All Overdue Tasks")}</h3>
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
              }
              selectionMode="single"
              onSelectionChange={(e: { value?: Task }) => {
                setOpenTaskTab(true);
                setSelectedTaskData(e?.value || null);
              }}
              onPage={(e) => onPage(e as unknown as LazyParams)}
              onSort={(e) => onSort(e as unknown as Partial<LazyParams>)}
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
          onHide={() => {}}
          position="right"
        >
          <div className="card" id="ComponentCard">
            <DataTable
              value={allOnTimeTasks || []}
              paginator
              rows={lazyParams?.rows}
              first={lazyParams?.first}
              sortField={lazyParams.sortField}
              sortOrder={lazyParams.sortOrder as 0 | 1 | -1 | null}
              totalRecords={allOnTimeTasksTotalRecords}
              rowsPerPageOptions={[5, 10, 25, 50]}
              lazy
              loading={allOnTimeTasksLoading}
              paginatorTemplate="CurrentPageReport FirstPageLink PrevPageLink PageLinks NextPageLink LastPageLink RowsPerPageDropdown"
              currentPageReportTemplate={countTemplate()}
              emptyMessage={t("No tasks found")}
              header={
                <div className="flex justify-content-between align-items-center">
                  <h3>{t("All On-Time Tasks")}</h3>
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
              }
              selectionMode="single"
              onSelectionChange={(e: { value?: Task }) => {
                setOpenTaskTab(true);
                setSelectedTaskData(e?.value || null);
              }}
              onPage={(e) => onPage(e as unknown as LazyParams)}
              onSort={(e) => onSort(e as unknown as Partial<LazyParams>)}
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
    </div>
  );
};
