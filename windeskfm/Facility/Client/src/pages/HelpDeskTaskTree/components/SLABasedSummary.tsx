import { useAppSelector } from "@/app/hook";
import { SignumSlidingDialog } from "@/components/SignumComponents";
import { Chart } from "primereact/chart";
import React, { useState, useMemo, useRef, useCallback, useEffect } from "react";
import { useTranslation } from "react-i18next";
import useToast from "@/hooks/useToast";
import { DragDropContext, Droppable, Draggable, DropResult } from "react-beautiful-dnd";
import {
  useAnalytical_ITask_Mym_Information_ScreenQuery,
  useAnalytical_ITask_Mym_Information_Screen_AggregateQuery,
  useAnalytical_ITask_Mym_Information_Screen_Correction_AggregateQuery,
  useAnalytical_ITask_Mym_Information_Screen_Open_Calls_AggregateQuery,
} from "@/graphql/queries/hasura/analyticalITaskMYMInformationScreen.queries.general.hooks";
import { CHART_COLORS, CHART_CONFIG, HOURS_IN_DAY, REQUEST_TYPE_COLORS } from "./TaskTreeCards.constants";
import { formatDateForClickHouse, processMonthlyServiceData, processHourlyData, processDailyData } from "./TaskTreeCards.utils";
import { DashboardStats, ServiceDetail } from "./TaskTreeCards.types";

interface MemoChartProps {
  type: "bar" | "line";
  data: any;
  options: any;
  chartRef?: React.RefObject<any>;
  isDragging?: boolean;
}

const MemoChart = React.memo<MemoChartProps>(
  ({ type, data, options, chartRef, isDragging }) => {
    if (isDragging) {
      return (
        <div
          style={{
            height: CHART_CONFIG.CHART_HEIGHT,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            backgroundColor: "#f9fafb",
            borderRadius: "4px",
          }}
        >
          <span style={{ color: "#9ca3af", fontSize: "14px" }}>Loading...</span>
        </div>
      );
    }

    return <Chart ref={chartRef} type={type} data={data} options={options} />;
  },
  (prevProps, nextProps) => {
    if (prevProps.isDragging !== nextProps.isDragging) return false;
    if (prevProps.type !== nextProps.type) return false;
    if (prevProps.data !== nextProps.data) return false;
    if (prevProps.options !== nextProps.options) return false;
    return true;
  }
);

MemoChart.displayName = "MemoChart";

const createTooltipTitleMap = (t: (key: string) => string) => ({
  "hourly-closed": t("KAPALI"),
  "hourly-opened": t("AÇILDI"),
});

const TOOLTIP_COLOR_MAP = {
  "hourly-closed": CHART_COLORS.ON_TIME,
  "hourly-opened": "#3b82f6",
} as const;

const createTooltipCountLabelMap = (t: (key: string) => string) => ({
  "hourly-closed": t("Kapandı"),
  "hourly-opened": t("Açıldı"),
});

interface ChartConfig {
  id: string;
  title: string;
  borderColor: string;
  type: "bar" | "line";
  dataKey: "monthlyOpened" | "monthlyClosed" | "hourlyOpened" | "hourlyClosed";
  optionsKey: "monthlyOpened" | "monthlyClosed" | "hourlyOpened" | "hourlyClosed";
  chartRef?: React.RefObject<any>;
  onClick?: (event: any, activeElements: any[], chart: any) => void;
}

export const SLABasedSummary: React.FC = () => {
  const { t } = useTranslation(["common"]);
  const workspaceId = useAppSelector((state) => state.defaultWorkSpace.items.id);
  const language = useAppSelector((state) => state.language.language);
  const { toast } = useToast();
  const [showHourlyServiceDialog, setShowHourlyServiceDialog] = useState(false);
  const [selectedHour, setSelectedHour] = useState<number | null>(null);
  const [selectedHourType, setSelectedHourType] = useState<"opened" | "closed" | null>(null);
  
  // View mode state for hourly charts (daily/monthly)
  const [hourlyOpenedViewMode, setHourlyOpenedViewMode] = useState<"daily" | "monthly">("monthly");
  const [hourlyClosedViewMode, setHourlyClosedViewMode] = useState<"daily" | "monthly">("monthly");
  
  // Chart refs
  const hourlyOpenedChartRef = useRef<any>(null);
  const hourlyClosedChartRef = useRef<any>(null);
  const monthlyOpenedChartRef = useRef<any>(null);
  
  // Drag state - prevents chart rendering during drag
  const [isDragging, setIsDragging] = useState(false);
  
  // Custom tooltip state
  const [tooltipData, setTooltipData] = useState<{
    visible: boolean;
    pinned: boolean;
    x: number;
    y: number;
    type: "hourly-opened" | "hourly-closed" | null;
    service?: string;
    count?: number;
    hour?: number;
    hourIndex?: number;
    date?: string;
  }>({
    visible: false,
    pinned: false,
    x: 0,
    y: 0,
    type: null,
  });

  // Chart order state for drag and drop
  const [chartOrder, setChartOrder] = useState<string[]>([
    "monthly-opened",
    "monthly-closed",
    "hourly-opened",
    "hourly-closed",
  ]);

  // Last updated timestamp - set when component mounts
  const [lastUpdated] = useState(() => new Date());

  // Date calculations - calculated fresh on component mount/refresh
  // Dates will be current when the page loads, and users can refresh to get updated data
  const dateCalculations = useMemo(() => {
    const now = new Date();
    return {
      now,
      todayStart: new Date(now.getFullYear(), now.getMonth(), now.getDate()),
      monthStart: new Date(now.getFullYear(), now.getMonth(), 1),
    };
  }, []); // Empty deps - calculated once on mount, fresh on each page refresh

  // Format last updated timestamp based on language
  const formattedLastUpdated = useMemo(() => {
    const locale = language === "tr" ? "tr-TR" : language === "ar" ? "ar-SA" : "en-US";
    return lastUpdated.toLocaleString(locale, {
      year: "numeric",
      month: "long",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  }, [lastUpdated, language]);

  // Get current month name
  const getCurrentMonthName = useMemo(() => {
    const monthNames = {
      tr: ["Ocak", "Şubat", "Mart", "Nisan", "Mayıs", "Haziran", "Temmuz", "Ağustos", "Eylül", "Ekim", "Kasım", "Aralık"],
      en: ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"],
      ar: ["يناير", "فبراير", "مارس", "أبريل", "مايو", "يونيو", "يوليو", "أغسطس", "سبتمبر", "أكتوبر", "نوفمبر", "ديسمبر"],
    } as const;
    const months = monthNames[language as keyof typeof monthNames] || monthNames.tr;
    return months[dateCalculations.now.getMonth()];
  }, [language, dateCalculations.now]);

  // Fetch only today's opened tasks
  const {
    data: todayOpenedData,
    loading: todayOpenedLoading,
    error: todayOpenedError,
  } = useAnalytical_ITask_Mym_Information_ScreenQuery({
    variables: {
      where: {
        WorkSpace_Id: {
          _eq: Number(workspaceId),
        },
        Task_CreatedDate: {
          _gte: formatDateForClickHouse(dateCalculations.todayStart),
          _lte: formatDateForClickHouse(dateCalculations.now),
        },
      },
    },
    skip: !workspaceId,
  });

  // Fetch only today's closed tasks
  const {
    data: todayClosedData,
    loading: todayClosedLoading,
    error: todayClosedError,
  } = useAnalytical_ITask_Mym_Information_ScreenQuery({
    variables: {
      where: {
        WorkSpace_Id: {
          _eq: Number(workspaceId),
        },
        Task_EndDate: {
          _gte: formatDateForClickHouse(dateCalculations.todayStart),
          _lte: formatDateForClickHouse(dateCalculations.now),
          _is_null: false,
        },
      },
    },
    skip: !workspaceId,
  });

  // Fetch only this month's opened tasks
  const {
    data: thisMonthOpenedData,
    loading: thisMonthOpenedLoading,
    error: thisMonthOpenedError,
  } = useAnalytical_ITask_Mym_Information_ScreenQuery({
    variables: {
      where: {
        WorkSpace_Id: {
          _eq: Number(workspaceId),
        },
        Task_CreatedDate: {
          _gte: formatDateForClickHouse(dateCalculations.monthStart),
          _lte: formatDateForClickHouse(dateCalculations.now),
        },
      },
    },
    skip: !workspaceId,
  });

  // Fetch only this month's closed tasks
  const {
    data: thisMonthClosedData,
    loading: thisMonthClosedLoading,
    error: thisMonthClosedError,
  } = useAnalytical_ITask_Mym_Information_ScreenQuery({
    variables: {
      where: {
        WorkSpace_Id: {
          _eq: Number(workspaceId),
        },
        Task_EndDate: {
          _gte: formatDateForClickHouse(dateCalculations.monthStart),
          _lte: formatDateForClickHouse(dateCalculations.now),
          _is_null: false,
        },
      },
    },
    skip: !workspaceId,
  });

  // Fetch SLA Response Success aggregate
  const {
    data: slaResponseData,
    loading: slaResponseLoading,
    error: slaResponseError,
  } = useAnalytical_ITask_Mym_Information_Screen_AggregateQuery({
    variables: {
      where: {
        WorkSpace_Id: {
          _eq: Number(workspaceId),
        },
        Task_CreatedDate: {
          _gte: formatDateForClickHouse(dateCalculations.monthStart),
          _lte: formatDateForClickHouse(dateCalculations.now),
        },
      },
    },
    skip: !workspaceId,
  });

  // Fetch SLA Correction Success aggregate
  const {
    data: slaCorrectionData,
    loading: slaCorrectionLoading,
    error: slaCorrectionError,
  } = useAnalytical_ITask_Mym_Information_Screen_Correction_AggregateQuery({
    variables: {
      where: {
        WorkSpace_Id: {
          _eq: Number(workspaceId),
        },
        Task_CreatedDate: {
          _gte: formatDateForClickHouse(dateCalculations.monthStart),
          _lte: formatDateForClickHouse(dateCalculations.now),
        },
      },
    },
    skip: !workspaceId,
  });

  // Fetch total open calls aggregate
  const {
    data: openCallsData,
    loading: openCallsLoading,
    error: openCallsError,
  } = useAnalytical_ITask_Mym_Information_Screen_Open_Calls_AggregateQuery({
    variables: {
      where: {
        WorkSpace_Id: {
          _eq: Number(workspaceId),
        },
        RSPP_End_Date: {
          _is_null: true,
        },
        RSPP_Start_Date: {
          _is_null: false,
          _gte: formatDateForClickHouse(dateCalculations.monthStart),
          _lte: formatDateForClickHouse(dateCalculations.now),
        },
      },
    },
    skip: !workspaceId,
  });

  // Fetch total overdue aggregate
  const {
    data: totalOverdueData,
    loading: totalOverdueLoading,
    error: totalOverdueError,
  } = useAnalytical_ITask_Mym_Information_ScreenQuery({
    variables: {
      where: {
        WorkSpace_Id: {
          _eq: Number(workspaceId),
        },
        _and: [
          {
            RSPP_End_Date: {
              _is_null: true,
            },
            RSPP_Start_Date: {
              _is_null: false,
              _gte: formatDateForClickHouse(dateCalculations.monthStart),
              _lt: formatDateForClickHouse(new Date(dateCalculations.now.getFullYear(), dateCalculations.now.getMonth() + 1, 1)),
            },
          },
          {
            RSPP_On_Time: {
              _eq: 0,
            },
          },
        ],
      },
    },
    skip: !workspaceId,
  });

  // Error handling for all GraphQL queries
  useEffect(() => {
    const errors = [
      { error: todayOpenedError, name: "Today Opened Tasks" },
      { error: todayClosedError, name: "Today Closed Tasks" },
      { error: thisMonthOpenedError, name: "This Month Opened Tasks" },
      { error: thisMonthClosedError, name: "This Month Closed Tasks" },
      { error: slaResponseError, name: "SLA Response Success" },
      { error: slaCorrectionError, name: "SLA Correction Success" },
      { error: openCallsError, name: "Total Open Calls" },
      { error: totalOverdueError, name: "Total Overdue" },
    ];

    errors.forEach(({ error, name }) => {
      if (error) {
        console.error(`Failed to fetch ${name}:`, error);
        toast?.current?.show({
          severity: "error",
          summary: t("Error"),
          detail: t("Failed to load dashboard data. Please refresh the page."),
          life: 5000,
        });
      }
    });
  }, [
    todayOpenedError,
    todayClosedError,
    thisMonthOpenedError,
    thisMonthClosedError,
    slaResponseError,
    slaCorrectionError,
    openCallsError,
    totalOverdueError,
    toast,
    t,
  ]);

  // Dashboard statistics
  const dashboardStats = useMemo((): DashboardStats => {
    const todayOpened = todayOpenedData?.analytical_ITask_MYM_Information_Screen?.length || 0;
    const todayClosed = todayClosedData?.analytical_ITask_MYM_Information_Screen?.length || 0;
    const thisMonthOpened = thisMonthOpenedData?.analytical_ITask_MYM_Information_Screen?.length || 0;
    const thisMonthClosed = thisMonthClosedData?.analytical_ITask_MYM_Information_Screen?.length || 0;

    const totalResponse = slaResponseData?.total?.aggregate?.count || 0;
    const successResponse = slaResponseData?.success?.aggregate?.count || 0;
    const slaResponseSuccess = totalResponse > 0 ? Math.round((successResponse / totalResponse) * 100) : 0;

    const totalCorrection = slaCorrectionData?.total?.aggregate?.count || 0;
    const successCorrection = slaCorrectionData?.success?.aggregate?.count || 0;
    const slaCorrectionSuccess = totalCorrection > 0 ? Math.round((successCorrection / totalCorrection) * 100) : 0;

    const totalOpenCalls = openCallsData?.analytical_ITask_MYM_Information_Screen_aggregate?.aggregate?.count || 0;
    const totalOverdue = totalOverdueData?.analytical_ITask_MYM_Information_Screen?.length || 0;

    return {
      todayOpened,
      todayClosed,
      thisMonthOpened,
      thisMonthClosed,
      slaResponseSuccess,
      slaCorrectionSuccess,
      totalOpenCalls,
      totalOverdue,
    };
  }, [
    todayOpenedData,
    todayClosedData,
    thisMonthOpenedData,
    thisMonthClosedData,
    slaResponseData,
    slaCorrectionData,
    openCallsData,
    totalOverdueData,
  ]);

  // Get service color by index - stable function
  const getServiceColor = useCallback((index: number): string => {
    return REQUEST_TYPE_COLORS[index % REQUEST_TYPE_COLORS.length];
  }, []);

  // Monthly service data
  const monthlyServiceData = useMemo(() => {
    return processMonthlyServiceData(
      thisMonthOpenedData?.analytical_ITask_MYM_Information_Screen,
      thisMonthClosedData?.analytical_ITask_MYM_Information_Screen
    );
  }, [thisMonthOpenedData, thisMonthClosedData]);

  // Calculate month end date
  const monthEnd = useMemo(() => {
    return new Date(dateCalculations.now.getFullYear(), dateCalculations.now.getMonth() + 1, 0);
  }, [dateCalculations.now]);

  // Daily data - monthly view (gün bazlı)
  const dailyDataMonthly = useMemo(() => {
    return processDailyData(
      thisMonthOpenedData?.analytical_ITask_MYM_Information_Screen,
      thisMonthClosedData?.analytical_ITask_MYM_Information_Screen,
      dateCalculations.monthStart,
      monthEnd
    );
  }, [thisMonthOpenedData, thisMonthClosedData, dateCalculations.monthStart, monthEnd]);

  // Hourly data - monthly view (saat bazlı - daily view için)
  const hourlyDataMonthly = useMemo(() => {
    return processHourlyData(
      thisMonthOpenedData?.analytical_ITask_MYM_Information_Screen,
      thisMonthClosedData?.analytical_ITask_MYM_Information_Screen
    );
  }, [thisMonthOpenedData, thisMonthClosedData]);

  // Hourly data - daily view
  const hourlyDataDaily = useMemo(() => {
    return processHourlyData(
      todayOpenedData?.analytical_ITask_MYM_Information_Screen,
      todayClosedData?.analytical_ITask_MYM_Information_Screen
    );
  }, [todayOpenedData, todayClosedData]);

  // Data based on view mode
  const hourlyDataOpened = useMemo(() => {
    return hourlyOpenedViewMode === "daily" ? hourlyDataDaily : dailyDataMonthly;
  }, [hourlyOpenedViewMode, hourlyDataDaily, dailyDataMonthly]);

  const hourlyDataClosed = useMemo(() => {
    return hourlyClosedViewMode === "daily" ? hourlyDataDaily : dailyDataMonthly;
  }, [hourlyClosedViewMode, hourlyDataDaily, dailyDataMonthly]);

  // Chart data - memoized
  const chartDataMap = useMemo(() => {
    const monthlyOpenedSorted = Object.entries(monthlyServiceData.opened).sort((a, b) => b[1] - a[1]);
    const monthlyClosedSorted = Object.entries(monthlyServiceData.closed).sort((a, b) => b[1] - a[1]);

    return {
      monthlyOpened: {
        labels: monthlyOpenedSorted.map(([label]) => label),
        datasets: [
          {
            label: t("Opened"),
            backgroundColor: CHART_COLORS.OVERDUE,
            data: monthlyOpenedSorted.map(([, count]) => count),
          },
        ],
      },
      monthlyClosed: {
        labels: monthlyClosedSorted.map(([label]) => label),
        datasets: [
          {
            label: t("Closed"),
            backgroundColor: CHART_COLORS.ON_TIME,
            data: monthlyClosedSorted.map(([, count]) => count),
          },
        ],
      },
      hourlyOpened: {
        labels: hourlyOpenedViewMode === "daily"
          ? Array.from({ length: HOURS_IN_DAY }, (_, i) => i.toString().padStart(2, "0"))
          : Array.from({ length: monthEnd.getDate() }, (_, i) => (i + 1).toString()),
        datasets: [
          {
            label: t("Opened"),
            data: hourlyDataOpened.opened,
            borderColor: CHART_COLORS.OVERDUE,
            backgroundColor: "rgba(211, 47, 47, 0.1)",
            tension: 0.4,
          },
        ],
      },
      hourlyClosed: {
        labels: hourlyClosedViewMode === "daily"
          ? Array.from({ length: HOURS_IN_DAY }, (_, i) => i.toString().padStart(2, "0"))
          : Array.from({ length: monthEnd.getDate() }, (_, i) => (i + 1).toString()),
        datasets: [
          {
            label: t("Closed"),
            data: hourlyDataClosed.closed,
            borderColor: CHART_COLORS.ON_TIME,
            backgroundColor: "rgba(104, 159, 56, 0.1)",
            tension: 0.4,
          },
        ],
      },
    };
  }, [monthlyServiceData, hourlyDataOpened, hourlyDataClosed, hourlyOpenedViewMode, hourlyClosedViewMode, monthEnd, t]);

  // Chart options - memoized with stable callbacks
  const chartOptionsMap = useMemo(() => {
    const documentStyle = getComputedStyle(document.documentElement);
    const textColor = documentStyle.getPropertyValue("--text-color");
    const textColorSecondary = documentStyle.getPropertyValue("--text-color-secondary");
    const surfaceBorder = documentStyle.getPropertyValue("--surface-border");

    // Stable label callback for x-axis
    const xAxisLabelCallback = function (this: { chart?: { data?: { labels?: string[] } } }, value: unknown, index: number) {
      const label = this.chart?.data?.labels?.[index];
      if (!label || typeof label !== "string") return "";
      const totalLabels = this.chart?.data?.labels?.length || 0;
      let maxLength: number;
      if (totalLabels <= CHART_CONFIG.LABEL_COUNT_THRESHOLD_SMALL) {
        maxLength = Infinity;
      } else if (totalLabels >= 4 && totalLabels <= CHART_CONFIG.LABEL_COUNT_THRESHOLD_MEDIUM) {
        maxLength = CHART_CONFIG.MAX_LABEL_LENGTH_MEDIUM;
      } else {
        maxLength = CHART_CONFIG.MAX_LABEL_LENGTH_SMALL;
      }
      if (label.length > maxLength) {
        return label.substring(0, maxLength) + "…";
      }
      return label;
    };

    // Stable y-axis callback
    const yAxisCallback = function (value: unknown) {
      if (typeof value === "number" && value >= 1000) {
        return (value / 1000).toFixed(1) + "K";
      }
      return value;
    };


    // Hourly opened tooltip handler - stable
    const hourlyOpenedTooltipHandler = (context: any) => {
      const tooltipModel = context.tooltip;
      if (!tooltipModel.opacity) {
        // Only hide if not pinned
        setTooltipData((prev) => {
          if (prev.pinned && prev.type === "hourly-opened") {
            return prev;
          }
          return { visible: false, pinned: false, x: 0, y: 0, type: null };
        });
        return;
      }

      const position = tooltipModel.chart.canvas.getBoundingClientRect();
      const dataIndex = tooltipModel.dataPoints[0]?.dataIndex;
      const label = tooltipModel.dataPoints[0]?.label || "";
      const count = tooltipModel.dataPoints[0]?.parsed?.y || 0;

      if (dataIndex !== undefined) {
        let formattedDate: string;
        let hour: number | undefined;
        
        if (hourlyOpenedViewMode === "daily") {
          // Daily view: label is hour (00-23)
          hour = parseInt(label, 10);
          formattedDate = new Date(
            dateCalculations.now.getFullYear(),
            dateCalculations.now.getMonth(),
            dateCalculations.now.getDate(),
            hour
          ).toLocaleDateString(
            language === "tr" ? "tr-TR" : language === "ar" ? "ar-SA" : "en-US",
            {
              year: "numeric",
              month: "long",
              day: "numeric",
            }
          );
        } else {
          // Monthly view: label is day (1-31)
          const day = parseInt(label, 10);
          formattedDate = new Date(
            dateCalculations.now.getFullYear(),
            dateCalculations.now.getMonth(),
            day
          ).toLocaleDateString(
            language === "tr" ? "tr-TR" : language === "ar" ? "ar-SA" : "en-US",
            {
              year: "numeric",
              month: "long",
              day: "numeric",
            }
          );
        }

        setTooltipData((prev) => ({
          visible: true,
          pinned: prev.pinned && prev.type === "hourly-opened" && prev.hourIndex === dataIndex,
          x: position.left + tooltipModel.caretX,
          y: position.top + tooltipModel.caretY,
          type: "hourly-opened",
          hour: hour,
          hourIndex: dataIndex,
          count,
          date: formattedDate,
        }));
      }
    };

    // Hourly closed tooltip handler - stable
    const hourlyClosedTooltipHandler = (context: any) => {
      const tooltipModel = context.tooltip;
      if (!tooltipModel.opacity) {
        // Only hide if not pinned
        setTooltipData((prev) => {
          if (prev.pinned && prev.type === "hourly-closed") {
            return prev;
          }
          return { visible: false, pinned: false, x: 0, y: 0, type: null };
        });
        return;
      }

      const position = tooltipModel.chart.canvas.getBoundingClientRect();
      const dataIndex = tooltipModel.dataPoints[0]?.dataIndex;
      const label = tooltipModel.dataPoints[0]?.label || "";
      const count = tooltipModel.dataPoints[0]?.parsed?.y || 0;

      if (dataIndex !== undefined) {
        let formattedDate: string;
        let hour: number | undefined;
        
        if (hourlyClosedViewMode === "daily") {
          // Daily view: label is hour (00-23)
          hour = parseInt(label, 10);
          formattedDate = new Date(
            dateCalculations.now.getFullYear(),
            dateCalculations.now.getMonth(),
            dateCalculations.now.getDate(),
            hour
          ).toLocaleDateString(
            language === "tr" ? "tr-TR" : language === "ar" ? "ar-SA" : "en-US",
            {
              year: "numeric",
              month: "long",
              day: "numeric",
            }
          );
        } else {
          // Monthly view: label is day (1-31)
          const day = parseInt(label, 10);
          formattedDate = new Date(
            dateCalculations.now.getFullYear(),
            dateCalculations.now.getMonth(),
            day
          ).toLocaleDateString(
            language === "tr" ? "tr-TR" : language === "ar" ? "ar-SA" : "en-US",
            {
              year: "numeric",
              month: "long",
              day: "numeric",
            }
          );
        }

        setTooltipData((prev) => ({
          visible: true,
          pinned: prev.pinned && prev.type === "hourly-closed" && prev.hourIndex === dataIndex,
          x: position.left + tooltipModel.caretX,
          y: position.top + tooltipModel.caretY,
          type: "hourly-closed",
          hour: hour,
          hourIndex: dataIndex,
          count,
          date: formattedDate,
        }));
      }
    };

    return {
      monthlyOpened: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            labels: {
              color: textColor,
            },
          },
          tooltip: {
            enabled: true,
            mode: "index",
            intersect: false,
          },
        },
        scales: {
          x: {
            ticks: {
              color: textColorSecondary,
              maxRotation: 0,
              autoSkip: false,
              padding: 8,
              callback: xAxisLabelCallback,
            },
            grid: {
              color: surfaceBorder,
              display: false,
            },
          },
          y: {
            ticks: {
              color: textColorSecondary,
              beginAtZero: true,
              callback: yAxisCallback,
            },
            grid: {
              color: surfaceBorder,
            },
          },
        },
      },
      monthlyClosed: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            labels: {
              color: textColor,
            },
          },
          tooltip: {
            enabled: true,
            mode: "index",
            intersect: false,
          },
        },
        scales: {
          x: {
            ticks: {
              color: textColorSecondary,
              maxRotation: 0,
              autoSkip: false,
              padding: 8,
              callback: xAxisLabelCallback,
            },
            grid: {
              color: surfaceBorder,
              display: false,
            },
          },
          y: {
            ticks: {
              color: textColorSecondary,
              beginAtZero: true,
              callback: yAxisCallback,
            },
            grid: {
              color: surfaceBorder,
            },
          },
        },
      },
      hourlyOpened: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            labels: {
              color: textColor,
            },
          },
          tooltip: {
            enabled: false,
            external: hourlyOpenedTooltipHandler,
          },
        },
        scales: {
          x: {
            ticks: {
              color: textColorSecondary,
              maxRotation: 0,
              autoSkip: false,
              padding: 8,
            },
            grid: {
              color: surfaceBorder,
              display: false,
            },
          },
          y: {
            ticks: {
              color: textColorSecondary,
              beginAtZero: true,
              callback: yAxisCallback,
            },
            grid: {
              color: surfaceBorder,
            },
          },
        },
      },
      hourlyClosed: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            labels: {
              color: textColor,
            },
          },
          tooltip: {
            enabled: false,
            external: hourlyClosedTooltipHandler,
          },
        },
        scales: {
          x: {
            ticks: {
              color: textColorSecondary,
              maxRotation: 0,
              autoSkip: false,
              padding: 8,
            },
            grid: {
              color: surfaceBorder,
              display: false,
            },
          },
          y: {
            ticks: {
              color: textColorSecondary,
              beginAtZero: true,
              callback: yAxisCallback,
            },
            grid: {
              color: surfaceBorder,
            },
          },
        },
      },
    };
  }, [t, language, dateCalculations, hourlyOpenedViewMode, hourlyClosedViewMode, monthEnd]);


  const handleHourlyOpenedClick = useCallback((event: any, activeElements: any[], chart: any) => {
    if (!chart || !event || !activeElements || activeElements.length === 0) return;
    
    const firstPoint = activeElements[0];
    const hourIndex = firstPoint.index;
    const label = chart.data.labels?.[hourIndex] || "";
    const count = chart.data.datasets[0]?.data?.[hourIndex] || 0;

    if (hourIndex !== undefined) {
      let formattedDate: string;
      let hour: number | undefined;
      
      if (hourlyOpenedViewMode === "daily") {
        // Daily view: label is hour (00-23)
        hour = parseInt(label, 10);
        formattedDate = new Date(
          dateCalculations.now.getFullYear(),
          dateCalculations.now.getMonth(),
          dateCalculations.now.getDate(),
          hour
        ).toLocaleDateString(
          language === "tr" ? "tr-TR" : language === "ar" ? "ar-SA" : "en-US",
          {
            year: "numeric",
            month: "long",
            day: "numeric",
          }
        );
      } else {
        // Monthly view: label is day (1-31)
        const day = parseInt(label, 10);
        formattedDate = new Date(
          dateCalculations.now.getFullYear(),
          dateCalculations.now.getMonth(),
          day
        ).toLocaleDateString(
          language === "tr" ? "tr-TR" : language === "ar" ? "ar-SA" : "en-US",
          {
            year: "numeric",
            month: "long",
            day: "numeric",
          }
        );
      }

      // Get mouse position - Chart.js event may have native property or we use the element position
      const canvasPosition = chart.canvas.getBoundingClientRect();
      const mouseX = (event.native?.clientX || event.clientX || firstPoint.element.x + canvasPosition.left) || 0;
      const mouseY = (event.native?.clientY || event.clientY || firstPoint.element.y + canvasPosition.top) || 0;

      setTooltipData({
        visible: true,
        pinned: true,
        x: mouseX,
        y: mouseY,
        type: "hourly-opened",
        hour: hour,
        hourIndex,
        count,
        date: formattedDate,
      });
    }
  }, [dateCalculations.now, language, hourlyOpenedViewMode]);

  const handleHourlyClosedClick = useCallback((event: any, activeElements: any[], chart: any) => {
    if (!chart || !event || !activeElements || activeElements.length === 0) return;
    
    const firstPoint = activeElements[0];
    const hourIndex = firstPoint.index;
    const label = chart.data.labels?.[hourIndex] || "";
    const count = chart.data.datasets[0]?.data?.[hourIndex] || 0;

    if (hourIndex !== undefined) {
      let formattedDate: string;
      let hour: number | undefined;
      
      if (hourlyClosedViewMode === "daily") {
        // Daily view: label is hour (00-23)
        hour = parseInt(label, 10);
        formattedDate = new Date(
          dateCalculations.now.getFullYear(),
          dateCalculations.now.getMonth(),
          dateCalculations.now.getDate(),
          hour
        ).toLocaleDateString(
          language === "tr" ? "tr-TR" : language === "ar" ? "ar-SA" : "en-US",
          {
            year: "numeric",
            month: "long",
            day: "numeric",
          }
        );
      } else {
        // Monthly view: label is day (1-31)
        const day = parseInt(label, 10);
        formattedDate = new Date(
          dateCalculations.now.getFullYear(),
          dateCalculations.now.getMonth(),
          day
        ).toLocaleDateString(
          language === "tr" ? "tr-TR" : language === "ar" ? "ar-SA" : "en-US",
          {
            year: "numeric",
            month: "long",
            day: "numeric",
          }
        );
      }

      // Get mouse position - Chart.js event may have native property or we use the element position
      const canvasPosition = chart.canvas.getBoundingClientRect();
      const mouseX = (event.native?.clientX || event.clientX || firstPoint.element.x + canvasPosition.left) || 0;
      const mouseY = (event.native?.clientY || event.clientY || firstPoint.element.y + canvasPosition.top) || 0;

      setTooltipData({
        visible: true,
        pinned: true,
        x: mouseX,
        y: mouseY,
        type: "hourly-closed",
        hour: hour,
        hourIndex,
        count,
        date: formattedDate,
      });
    }
  }, [dateCalculations.now, language, hourlyClosedViewMode]);

  // Final options map with onClick handlers
  const finalOptionsMap = useMemo(() => {
    return {
      ...chartOptionsMap,
      hourlyOpened: {
        ...chartOptionsMap.hourlyOpened,
        onClick: handleHourlyOpenedClick,
      },
      hourlyClosed: {
        ...chartOptionsMap.hourlyClosed,
        onClick: handleHourlyClosedClick,
      },
    };
  }, [chartOptionsMap, handleHourlyOpenedClick, handleHourlyClosedClick]);

  // Chart card configurations - NO JSX, only static config
  const chartCards = useMemo<Record<string, ChartConfig>>(() => {
    return {
      "monthly-opened": {
        id: "monthly-opened",
        title: t("Monthly Opened Service-Based Request Details"),
        borderColor: CHART_COLORS.OVERDUE,
        type: "bar",
        dataKey: "monthlyOpened",
        optionsKey: "monthlyOpened",
        chartRef: monthlyOpenedChartRef,
      },
      "monthly-closed": {
        id: "monthly-closed",
        title: t("Monthly Closed Service-Based Request Details"),
        borderColor: CHART_COLORS.ON_TIME,
        type: "bar",
        dataKey: "monthlyClosed",
        optionsKey: "monthlyClosed",
      },
      "hourly-opened": {
        id: "hourly-opened",
        title: hourlyOpenedViewMode === "daily" 
          ? t("Daily Opened Service-Based Hourly Request Details")
          : t("Monthly Opened Service-Based Daily Request Details"),
        borderColor: CHART_COLORS.OVERDUE,
        type: "line",
        dataKey: "hourlyOpened",
        optionsKey: "hourlyOpened",
        chartRef: hourlyOpenedChartRef,
      },
      "hourly-closed": {
        id: "hourly-closed",
        title: hourlyClosedViewMode === "daily"
          ? t("Daily Closed Service-Based Hourly Request Details")
          : t("Monthly Closed Service-Based Daily Request Details"),
        borderColor: CHART_COLORS.ON_TIME,
        type: "line",
        dataKey: "hourlyClosed",
        optionsKey: "hourlyClosed",
        chartRef: hourlyClosedChartRef,
      },
    };
  }, [t, hourlyOpenedViewMode, hourlyClosedViewMode]);

  // Handle drag and drop - with drag state management
  const handleDragStart = useCallback(() => {
    setIsDragging(true);
  }, []);

  const handleDragEnd = useCallback((result: DropResult) => {
    setIsDragging(false);
    if (!result.destination) return;

    const items = Array.from(chartOrder);
    const [reorderedItem] = items.splice(result.source.index, 1);
    items.splice(result.destination.index, 0, reorderedItem);

    setChartOrder(items);
  }, [chartOrder]);

  // Selected hour service details
  const selectedHourServiceDetails = useMemo((): ServiceDetail[] => {
    if (selectedHour === null || selectedHourType === null) return [];

    const hourlyDataForType = selectedHourType === "opened" ? hourlyDataOpened : hourlyDataClosed;
    const serviceData = hourlyDataForType[selectedHourType === "opened" ? "openedByService" : "closedByService"][selectedHour];

    if (!serviceData || Object.keys(serviceData).length === 0) return [];

    return Object.entries(serviceData)
      .sort((a, b) => b[1] - a[1])
      .map(([service, count]) => ({ service, count }));
  }, [selectedHour, selectedHourType, hourlyDataOpened, hourlyDataClosed]);

  // Common styles for all cards - SLA Observation Report style
  const cardStyle = useMemo(() => ({
    padding: "20px 16px",
    marginBottom: "10px",
    height: "auto" as const,
    minHeight: "140px",
    width: "100%",
    backgroundColor: "#ffffff",
    borderRadius: "8px",
    borderLeft: "4px solid",
    borderTop: "1px solid #e5e7eb",
    borderRight: "1px solid #e5e7eb",
    borderBottom: "1px solid #e5e7eb",
    display: "flex",
    flexDirection: "column" as const,
    gap: "14px",
    boxShadow: "0 2px 8px rgba(0, 0, 0, 0.08)",
  }), []);

  return (
    <div className="grid">
      {/* Last Updated Timestamp */}
      <div style={{ width: "100%", marginTop: "20px", marginBottom: "8px" }}>
        <div style={{ 
          display: "flex", 
          alignItems: "center", 
          justifyContent: "center",
          gap: "8px",
          fontSize: "12px",
          color: "#6b7280",
        }}>
          <i className="pi pi-clock" style={{ fontSize: "12px" }}></i>
          <span>{t("Last Updated")}: {formattedLastUpdated}</span>
        </div>
      </div>

      {/* Summary Cards */}
      <div style={{ display: "flex", flexWrap: "wrap", gap: "16px", width: "100%" }}>
      <div style={{ flex: "1 1 calc(12.5% - 14px)", minWidth: "200px", maxWidth: "100%" }}>
        <div className="card grid-nogutter widget-overview-box" style={{ ...cardStyle, borderLeftColor: CHART_COLORS.ON_TIME }}>
          {/* Title */}
          <div style={{ fontSize: "13px", fontWeight: 400, color: "#374151", textAlign: "left", lineHeight: 1.3, marginBottom: "4px" }}>
            {t("Today Opened")}
          </div>
          
          {/* Count and Large Icon Row */}
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "12px", margin: "8px 0" }}>
            {/* Count */}
            <div style={{ fontSize: "36px", fontWeight: 400, lineHeight: 1, color: "#374151", flex: 1 }}>
              {todayOpenedLoading ? "-" : dashboardStats.todayOpened.toLocaleString()}
            </div>
            
            {/* Large Icon */}
            <div style={{ width: "56px", height: "56px", borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "28px", flexShrink: 0, backgroundColor: `${CHART_COLORS.ON_TIME}30`, color: CHART_COLORS.ON_TIME }}>
              <i className="pi pi-calendar-plus" style={{ fontSize: "28px" }}></i>
            </div>
          </div>
          
          {/* Status Indicator */}
          <div style={{ display: "flex", alignItems: "center", fontSize: "13px", fontWeight: 400, lineHeight: 1.2, marginTop: "4px" }}>
            <i className="pi pi-chart-line" style={{ color: CHART_COLORS.ON_TIME, fontSize: "14px", marginRight: "6px" }}></i>
            <span style={{ color: CHART_COLORS.ON_TIME, fontSize: "13px", fontWeight: 400 }}>
              {t("New Requests Today")}
            </span>
          </div>
        </div>
      </div>

      <div style={{ flex: "1 1 calc(12.5% - 14px)", minWidth: "200px", maxWidth: "100%" }}>
        <div className="card grid-nogutter widget-overview-box" style={{ ...cardStyle, borderLeftColor: CHART_COLORS.ON_TIME }}>
          {/* Title */}
          <div style={{ fontSize: "13px", fontWeight: 400, color: "#374151", textAlign: "left", lineHeight: 1.3, marginBottom: "4px" }}>
            {t("Today Closed")}
          </div>
          
          {/* Count and Large Icon Row */}
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "12px", margin: "8px 0" }}>
            {/* Count */}
            <div style={{ fontSize: "36px", fontWeight: 400, lineHeight: 1, color: "#374151", flex: 1 }}>
              {todayClosedLoading ? "-" : dashboardStats.todayClosed.toLocaleString()}
            </div>
            
            {/* Large Icon */}
            <div style={{ width: "56px", height: "56px", borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "28px", flexShrink: 0, backgroundColor: `${CHART_COLORS.ON_TIME}30`, color: CHART_COLORS.ON_TIME }}>
              <i className="pi pi-check-circle" style={{ fontSize: "28px", color: CHART_COLORS.ON_TIME }}></i>
            </div>
          </div>
          
          {/* Status Indicator */}
          <div style={{ display: "flex", alignItems: "center", fontSize: "13px", fontWeight: 400, lineHeight: 1.2, marginTop: "4px" }}>
            <i className="pi pi-chart-line" style={{ color: CHART_COLORS.ON_TIME, fontSize: "14px", marginRight: "6px" }}></i>
            <span style={{ color: CHART_COLORS.ON_TIME, fontSize: "13px", fontWeight: 400 }}>
              {t("Completed Today")}
            </span>
          </div>
        </div>
      </div>

      <div style={{ flex: "1 1 calc(12.5% - 14px)", minWidth: "200px", maxWidth: "100%" }}>
        <div className="card grid-nogutter widget-overview-box" style={{ ...cardStyle, borderLeftColor: "#3b82f6" }}>
          {/* Title */}
          <div style={{ fontSize: "13px", fontWeight: 400, color: "#374151", textAlign: "left", lineHeight: 1.3, marginBottom: "4px" }}>
            {`${getCurrentMonthName} ${t("Opened")}`}
          </div>
          
          {/* Count and Large Icon Row */}
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "12px", margin: "8px 0" }}>
            {/* Count */}
            <div style={{ fontSize: "36px", fontWeight: 400, lineHeight: 1, color: "#374151", flex: 1 }}>
              {thisMonthOpenedLoading ? "-" : dashboardStats.thisMonthOpened.toLocaleString()}
            </div>
            
            {/* Large Icon */}
            <div style={{ width: "56px", height: "56px", borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "28px", flexShrink: 0, backgroundColor: "#3b82f630", color: "#3b82f6" }}>
              <i className="pi pi-calendar" style={{ fontSize: "28px" }}></i>
            </div>
          </div>
          
          {/* Status Indicator */}
          <div style={{ display: "flex", alignItems: "center", fontSize: "13px", fontWeight: 400, lineHeight: 1.2, marginTop: "4px" }}>
            <i className="pi pi-chart-line" style={{ color: "#3b82f6", fontSize: "14px", marginRight: "6px" }}></i>
            <span style={{ color: "#3b82f6", fontSize: "13px", fontWeight: 400 }}>
              {t("This Month Opened")}
            </span>
          </div>
        </div>
      </div>

      <div style={{ flex: "1 1 calc(12.5% - 14px)", minWidth: "200px", maxWidth: "100%" }}>
        <div className="card grid-nogutter widget-overview-box" style={{ ...cardStyle, borderLeftColor: "#3b82f6" }}>
          {/* Title */}
          <div style={{ fontSize: "13px", fontWeight: 400, color: "#374151", textAlign: "left", lineHeight: 1.3, marginBottom: "4px" }}>
            {`${getCurrentMonthName} ${t("Closed")}`}
          </div>
          
          {/* Count and Large Icon Row */}
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "12px", margin: "8px 0" }}>
            {/* Count */}
            <div style={{ fontSize: "36px", fontWeight: 400, lineHeight: 1, color: "#374151", flex: 1 }}>
              {thisMonthClosedLoading ? "-" : dashboardStats.thisMonthClosed.toLocaleString()}
            </div>
            
            {/* Large Icon */}
            <div style={{ width: "56px", height: "56px", borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "28px", flexShrink: 0, backgroundColor: "#3b82f630", color: "#3b82f6" }}>
              <i className="pi pi-calendar-times" style={{ fontSize: "28px" }}></i>
            </div>
          </div>
          
          {/* Status Indicator */}
          <div style={{ display: "flex", alignItems: "center", fontSize: "13px", fontWeight: 400, lineHeight: 1.2, marginTop: "4px" }}>
            <i className="pi pi-chart-line" style={{ color: "#3b82f6", fontSize: "14px", marginRight: "6px" }}></i>
            <span style={{ color: "#3b82f6", fontSize: "13px", fontWeight: 400 }}>
              {t("This Month Closed")}
            </span>
          </div>
        </div>
      </div>

      <div style={{ flex: "1 1 calc(12.5% - 14px)", minWidth: "200px", maxWidth: "100%" }}>
        <div className="card grid-nogutter widget-overview-box" style={{ ...cardStyle, borderLeftColor: CHART_COLORS.WARNING }}>
          {/* Title */}
          <div style={{ fontSize: "13px", fontWeight: 400, color: "#374151", textAlign: "left", lineHeight: 1.3, marginBottom: "4px" }}>
            {t("SLA Response Success")}
          </div>
          
          {/* Count and Large Icon Row */}
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "12px", margin: "8px 0" }}>
            {/* Count */}
            <div style={{ fontSize: "36px", fontWeight: 400, lineHeight: 1, color: "#374151", flex: 1 }}>
              {slaResponseLoading ? "-" : `%${dashboardStats.slaResponseSuccess}`}
            </div>
            
            {/* Large Icon */}
            <div style={{ width: "56px", height: "56px", borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "28px", flexShrink: 0, backgroundColor: `${CHART_COLORS.WARNING}30`, color: CHART_COLORS.WARNING }}>
              <i className="pi pi-stopwatch" style={{ fontSize: "28px" }}></i>
            </div>
          </div>
          
          {/* Status Indicator */}
          <div style={{ display: "flex", alignItems: "center", fontSize: "13px", fontWeight: 400, lineHeight: 1.2, marginTop: "4px" }}>
            <i className="pi pi-exclamation-triangle" style={{ color: CHART_COLORS.WARNING, fontSize: "14px", marginRight: "6px" }}></i>
            <span style={{ color: CHART_COLORS.WARNING, fontSize: "13px", fontWeight: 400 }}>
              {t("Response Success")}
            </span>
          </div>
        </div>
      </div>

      <div style={{ flex: "1 1 calc(12.5% - 14px)", minWidth: "200px", maxWidth: "100%" }}>
        <div className="card grid-nogutter widget-overview-box" style={{ ...cardStyle, borderLeftColor: CHART_COLORS.WARNING }}>
          {/* Title */}
          <div style={{ fontSize: "13px", fontWeight: 400, color: "#374151", textAlign: "left", lineHeight: 1.3, marginBottom: "4px" }}>
            {t("SLA Correction Success")}
          </div>
          
          {/* Count and Large Icon Row */}
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "12px", margin: "8px 0" }}>
            {/* Count */}
            <div style={{ fontSize: "36px", fontWeight: 400, lineHeight: 1, color: "#374151", flex: 1 }}>
              {slaCorrectionLoading ? "-" : `%${dashboardStats.slaCorrectionSuccess}`}
            </div>
            
            {/* Large Icon */}
            <div style={{ width: "56px", height: "56px", borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "28px", flexShrink: 0, backgroundColor: `${CHART_COLORS.WARNING}30`, color: CHART_COLORS.WARNING }}>
              <i className="pi pi-verified" style={{ fontSize: "28px" }}></i>
            </div>
          </div>
          
          {/* Status Indicator */}
          <div style={{ display: "flex", alignItems: "center", fontSize: "13px", fontWeight: 400, lineHeight: 1.2, marginTop: "4px" }}>
            <i className="pi pi-exclamation-triangle" style={{ color: CHART_COLORS.WARNING, fontSize: "14px", marginRight: "6px" }}></i>
            <span style={{ color: CHART_COLORS.WARNING, fontSize: "13px", fontWeight: 400 }}>
              {t("Correction Success")}
            </span>
          </div>
        </div>
      </div>

      <div style={{ flex: "1 1 calc(12.5% - 14px)", minWidth: "200px", maxWidth: "100%" }}>
        <div className="card grid-nogutter widget-overview-box" style={{ ...cardStyle, borderLeftColor: "#9333ea" }}>
          {/* Title */}
          <div style={{ fontSize: "13px", fontWeight: 400, color: "#374151", textAlign: "left", lineHeight: 1.3, marginBottom: "4px" }}>
            {t("Total Open Calls")}
          </div>
          
          {/* Count and Large Icon Row */}
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "12px", margin: "8px 0" }}>
            {/* Count */}
            <div style={{ fontSize: "36px", fontWeight: 400, lineHeight: 1, color: "#374151", flex: 1 }}>
              {dashboardStats.totalOpenCalls.toLocaleString()}
            </div>
            
            {/* Large Icon */}
            <div style={{ width: "56px", height: "56px", borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "28px", flexShrink: 0, backgroundColor: "#9333ea30", color: "#9333ea" }}>
              <i className="pi pi-briefcase" style={{ fontSize: "28px" }}></i>
            </div>
          </div>
          
          {/* Status Indicator */}
          <div style={{ display: "flex", alignItems: "center", fontSize: "13px", fontWeight: 400, lineHeight: 1.2, marginTop: "4px" }}>
            <i className="pi pi-chart-line" style={{ color: "#9333ea", fontSize: "14px", marginRight: "6px" }}></i>
            <span style={{ color: "#9333ea", fontSize: "13px", fontWeight: 400 }}>
              {t("Total Open Calls")}
            </span>
          </div>
        </div>
      </div>

      <div style={{ flex: "1 1 calc(12.5% - 14px)", minWidth: "200px", maxWidth: "100%" }}>
        <div className="card grid-nogutter widget-overview-box" style={{ ...cardStyle, borderLeftColor: CHART_COLORS.OVERDUE }}>
          {/* Title */}
          <div style={{ fontSize: "13px", fontWeight: 400, color: "#374151", textAlign: "left", lineHeight: 1.3, marginBottom: "4px" }}>
            {t("Total Overdue")}
          </div>
          
          {/* Count and Large Icon Row */}
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "12px", margin: "8px 0" }}>
            {/* Count */}
            <div style={{ fontSize: "36px", fontWeight: 400, lineHeight: 1, color: "#374151", flex: 1 }}>
              {totalOverdueLoading ? "-" : dashboardStats.totalOverdue.toLocaleString()}
            </div>
            
            {/* Large Icon */}
            <div style={{ width: "56px", height: "56px", borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "28px", flexShrink: 0, backgroundColor: `${CHART_COLORS.OVERDUE}30`, color: CHART_COLORS.OVERDUE }}>
              <i className="pi pi-ban" style={{ fontSize: "20px" }}></i>
            </div>
          </div>
          
          {/* Status Indicator */}
          <div style={{ display: "flex", alignItems: "center", fontSize: "13px", fontWeight: 400, lineHeight: 1.2, marginTop: "4px" }}>
            <i className="pi pi-chart-line" style={{ color: CHART_COLORS.OVERDUE, fontSize: "14px", marginRight: "6px" }}></i>
            <span style={{ color: CHART_COLORS.OVERDUE, fontSize: "13px", fontWeight: 400 }}>
              {t("Total Overdue")}
            </span>
          </div>
        </div>
      </div>
      </div>

      {/* Draggable Chart Cards */}
      <DragDropContext onDragStart={handleDragStart} onDragEnd={handleDragEnd}>
        <Droppable droppableId="charts">
          {(provided) => (
            <div
              {...provided.droppableProps}
              ref={provided.innerRef}
              className="grid"
              style={{ width: "100%" }}
            >
              {chartOrder.map((chartId, index) => {
                const chart = chartCards[chartId as keyof typeof chartCards];
                if (!chart) return null;

                const chartData = chartDataMap[chart.dataKey];
                const chartOptions = finalOptionsMap[chart.optionsKey];

                return (
                  <Draggable key={chart.id} draggableId={chart.id} index={index}>
                    {(provided, snapshot) => (
                      <div
                        ref={provided.innerRef}
                        {...provided.draggableProps}
                        className="col-12 lg:col-6"
                        style={{
                          ...provided.draggableProps.style,
                          opacity: snapshot.isDragging ? 0.8 : 1,
                          marginBottom: snapshot.isDragging ? "0" : "0",
                        }}
                      >
                        <div
                          className="card grid-nogutter widget-overview-box"
                          style={{
                            ...cardStyle,
                            borderLeftColor: chart.borderColor,
                            padding: "20px 16px",
                            minHeight: "auto",
                            cursor: snapshot.isDragging ? "grabbing" : "grab",
                            boxShadow: snapshot.isDragging ? "0 8px 16px rgba(0, 0, 0, 0.15)" : "0 2px 8px rgba(0, 0, 0, 0.08)",
                          }}
                        >
                          <div
                            style={{
                              fontSize: "13px",
                              fontWeight: 400,
                              color: "#374151",
                              textAlign: "left",
                              lineHeight: 1.3,
                              marginBottom: "16px",
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "space-between",
                              gap: "8px",
                              userSelect: "none",
                            }}
                          >
                            <div
                              {...provided.dragHandleProps}
                              style={{
                                display: "flex",
                                alignItems: "center",
                                gap: "8px",
                                flex: 1,
                              }}
                            >
                              <i className="pi pi-bars" style={{ fontSize: "12px", color: "#9ca3af" }}></i>
                              {chart.title}
                            </div>
                            {/* Toggle switch for hourly charts */}
                            {(chart.id === "hourly-opened" || chart.id === "hourly-closed") && (
                              <div
                                style={{
                                  display: "flex",
                                  alignItems: "center",
                                  backgroundColor: "#f3f4f6",
                                  borderRadius: "6px",
                                  padding: "2px",
                                  gap: "2px",
                                }}
                              >
                                <button
                                  type="button"
                                  onClick={() => {
                                    if (chart.id === "hourly-opened") {
                                      setHourlyOpenedViewMode("daily");
                                    } else {
                                      setHourlyClosedViewMode("daily");
                                    }
                                  }}
                                  style={{
                                    padding: "6px 12px",
                                    fontSize: "12px",
                                    fontWeight: 500,
                                    border: "none",
                                    borderRadius: "4px",
                                    cursor: "pointer",
                                    backgroundColor: (chart.id === "hourly-opened" ? hourlyOpenedViewMode : hourlyClosedViewMode) === "daily" ? "#ffffff" : "transparent",
                                    color: (chart.id === "hourly-opened" ? hourlyOpenedViewMode : hourlyClosedViewMode) === "daily" ? "#374151" : "#6b7280",
                                    boxShadow: (chart.id === "hourly-opened" ? hourlyOpenedViewMode : hourlyClosedViewMode) === "daily" ? "0 1px 2px rgba(0, 0, 0, 0.1)" : "none",
                                    transition: "all 0.2s ease",
                                  }}
                                >
                                  {t("Daily")}
                                </button>
                                <button
                                  type="button"
                                  onClick={() => {
                                    if (chart.id === "hourly-opened") {
                                      setHourlyOpenedViewMode("monthly");
                                    } else {
                                      setHourlyClosedViewMode("monthly");
                                    }
                                  }}
                                  style={{
                                    padding: "6px 12px",
                                    fontSize: "12px",
                                    fontWeight: 500,
                                    border: "none",
                                    borderRadius: "4px",
                                    cursor: "pointer",
                                    backgroundColor: (chart.id === "hourly-opened" ? hourlyOpenedViewMode : hourlyClosedViewMode) === "monthly" ? "#ffffff" : "transparent",
                                    color: (chart.id === "hourly-opened" ? hourlyOpenedViewMode : hourlyClosedViewMode) === "monthly" ? "#374151" : "#6b7280",
                                    boxShadow: (chart.id === "hourly-opened" ? hourlyOpenedViewMode : hourlyClosedViewMode) === "monthly" ? "0 1px 2px rgba(0, 0, 0, 0.1)" : "none",
                                    transition: "all 0.2s ease",
                                  }}
                                >
                                  {t("Monthly")}
                                </button>
                              </div>
                            )}
                          </div>
                          <div
                            style={{
                              position: "relative",
                              height: CHART_CONFIG.CHART_HEIGHT,
                              cursor: chart.onClick ? "pointer" : "default",
                            }}
                          >
                            <MemoChart
                              type={chart.type}
                              data={chartData}
                              options={chartOptions}
                              chartRef={chart.chartRef}
                              isDragging={isDragging || snapshot.isDragging}
                            />
                          </div>
                        </div>
                      </div>
                    )}
                  </Draggable>
                );
              })}
              {provided.placeholder}
            </div>
          )}
        </Droppable>
      </DragDropContext>

      {/* Custom Tooltip */}
      {tooltipData.visible && tooltipData.type && (() => {
        // Safe tooltip configuration maps
        const tooltipTitleMap = createTooltipTitleMap(t);
        const tooltipColorMap: Record<string, string> = TOOLTIP_COLOR_MAP;
        const tooltipCountLabelMap = createTooltipCountLabelMap(t);
        
        return (
          <div
            style={{
              position: "fixed",
              left: `${tooltipData.x}px`,
              top: `${tooltipData.y}px`,
              transform: "translate(-50%, -100%)",
              marginTop: "-10px",
              zIndex: 10000,
              pointerEvents: "auto",
            }}
          >
            <div
              style={{
                backgroundColor: "#1e293b",
                borderRadius: "8px",
                padding: "16px",
                minWidth: "320px",
                maxWidth: "400px",
                boxShadow: "0 4px 12px rgba(0, 0, 0, 0.3)",
                color: "#ffffff",
              }}
            >
              {/* Header */}
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "12px" }}>
                <div>
                  <div
                    style={{
                      display: "inline-block",
                      backgroundColor: tooltipColorMap[tooltipData.type] ?? "#3b82f6",
                      color: "#ffffff",
                      padding: "4px 8px",
                      borderRadius: "4px",
                      fontSize: "11px",
                      fontWeight: 600,
                      marginBottom: "8px",
                    }}
                  >
                    {tooltipTitleMap[tooltipData.type] ?? ""}
                  </div>
                    {(tooltipData.type === "hourly-opened" || tooltipData.type === "hourly-closed") && tooltipData.date && (
                  <div style={{ fontSize: "16px", fontWeight: 600, marginBottom: "4px" }}>
                    {tooltipData.date}
                  </div>
                )}
                {(tooltipData.type === "hourly-opened" || tooltipData.type === "hourly-closed") && 
                 tooltipData.hour !== undefined && 
                 ((tooltipData.type === "hourly-opened" && hourlyOpenedViewMode === "daily") ||
                  (tooltipData.type === "hourly-closed" && hourlyClosedViewMode === "daily")) && (
                  <div style={{ fontSize: "14px", color: "#cbd5e1", marginBottom: "4px" }}>
                    {t("Saat")}: {String(tooltipData.hour).padStart(2, "0")}:00
                  </div>
                )}
                {tooltipData.count !== undefined && (
                  <div style={{ fontSize: "14px", color: "#cbd5e1" }}>
                    {tooltipCountLabelMap[tooltipData.type] ? `${tooltipCountLabelMap[tooltipData.type]}: ${tooltipData.count}` : `${tooltipData.count}`}
                  </div>
                )}
              </div>
              <div style={{ display: "flex", gap: "8px" }}>
                <i className="pi pi-calendar" style={{ fontSize: "16px", color: "#94a3b8", cursor: "pointer" }}></i>
                <i
                  className="pi pi-times"
                  style={{ fontSize: "16px", color: "#94a3b8", cursor: "pointer" }}
                  onClick={() => setTooltipData({ visible: false, pinned: false, x: 0, y: 0, type: null })}
                ></i>
              </div>
            </div>

            {/* Service List */}
            {tooltipData.type === "hourly-opened" && tooltipData.hourIndex !== undefined && hourlyDataOpened.openedByService[tooltipData.hourIndex] && (
              <div
                style={{
                  borderTop: "1px solid #334155",
                  paddingTop: "12px",
                  marginTop: "12px",
                  maxHeight: "300px",
                  overflowY: "auto",
                }}
              >
                {(() => {
                  const serviceData = hourlyDataOpened.openedByService[tooltipData.hourIndex];
                  const serviceEntries = Object.entries(serviceData).sort((a, b) => b[1] - a[1]);
                  return serviceEntries.map(([service, count], index) => (
                    <div
                      key={service}
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: "8px",
                        marginBottom: index < serviceEntries.length - 1 ? "8px" : "0",
                      }}
                    >
                      <div
                        style={{
                          width: "4px",
                          height: "16px",
                          backgroundColor: getServiceColor(index),
                          borderRadius: "2px",
                          flexShrink: 0,
                        }}
                      ></div>
                      <span
                        style={{
                          fontSize: "14px",
                          flex: 1,
                          wordBreak: "break-word",
                          overflow: "hidden",
                          textOverflow: "ellipsis",
                          whiteSpace: "nowrap",
                        }}
                      >
                        {service}
                      </span>
                      <span style={{ fontSize: "14px", fontWeight: 600, color: CHART_COLORS.OVERDUE, flexShrink: 0 }}>
                        {count}
                      </span>
                    </div>
                  ));
                })()}
              </div>
            )}

            {tooltipData.type === "hourly-closed" && tooltipData.hourIndex !== undefined && hourlyDataClosed.closedByService[tooltipData.hourIndex] && (
              <div
                style={{
                  borderTop: "1px solid #334155",
                  paddingTop: "12px",
                  marginTop: "12px",
                  maxHeight: "300px",
                  overflowY: "auto",
                }}
              >
                {(() => {
                  const serviceData = hourlyDataClosed.closedByService[tooltipData.hourIndex];
                  const serviceEntries = Object.entries(serviceData).sort((a, b) => b[1] - a[1]);
                  return serviceEntries.map(([service, count], index) => (
                    <div
                      key={service}
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: "8px",
                        marginBottom: index < serviceEntries.length - 1 ? "8px" : "0",
                      }}
                    >
                      <div
                        style={{
                          width: "4px",
                          height: "16px",
                          backgroundColor: getServiceColor(index),
                          borderRadius: "2px",
                          flexShrink: 0,
                        }}
                      ></div>
                      <span
                        style={{
                          fontSize: "14px",
                          flex: 1,
                          wordBreak: "break-word",
                          overflow: "hidden",
                          textOverflow: "ellipsis",
                          whiteSpace: "nowrap",
                        }}
                      >
                        {service}
                      </span>
                      <span style={{ fontSize: "14px", fontWeight: 600, color: CHART_COLORS.ON_TIME, flexShrink: 0 }}>
                        {count}
                      </span>
                    </div>
                  ));
                })()}
              </div>
            )}

            {/* Connector line indicator */}
            <div
              style={{
                position: "absolute",
                bottom: "-10px",
                left: "50%",
                transform: "translateX(-50%)",
                width: "2px",
                height: "10px",
                backgroundColor: "#1e293b",
              }}
            ></div>
            <div
              style={{
                position: "absolute",
                bottom: "-5px",
                left: "50%",
                transform: "translateX(-50%)",
                width: "0",
                height: "0",
                borderLeft: "5px solid transparent",
                borderRight: "5px solid transparent",
                borderTop: "5px solid #1e293b",
              }}
            ></div>
          </div>
        </div>
        );
      })()}

      {/* Service Details Dialog */}
      {showHourlyServiceDialog && selectedHour !== null && selectedHourType !== null && (
        <SignumSlidingDialog
          show={showHourlyServiceDialog}
          setShow={setShowHourlyServiceDialog}
          modal={false}
          dialogStyle={{ width: "500px" }}
          onHide={() => {
            setSelectedHour(null);
            setSelectedHourType(null);
          }}
          position="right"
        >
          <div className="card">
            <h3 className="mb-3">
              {selectedHourType === "opened" ? t("Opened") : t("Closed")} - {t("Hour")}: {String(selectedHour).padStart(2, "0")}:00
            </h3>
            {selectedHourServiceDetails.length === 0 ? (
              <p>{t("No data available")}</p>
            ) : (
              <div
                style={{
                  maxHeight: selectedHourServiceDetails.length > 4 ? "400px" : "auto",
                  overflowY: selectedHourServiceDetails.length > 4 ? "auto" : "visible",
                  overflowX: "hidden",
                  width: "100%",
                }}
              >
                <div className="grid" style={{ margin: 0 }}>
                  {selectedHourServiceDetails.map((item, index) => (
                    <div
                      key={index}
                      className="col-12"
                      style={{ padding: "0.5rem", borderBottom: "1px solid #e0e0e0", margin: 0 }}
                    >
                      <div className="flex justify-content-between align-items-center">
                        <span
                          style={{
                            fontWeight: "500",
                            wordBreak: "break-word",
                            overflow: "hidden",
                            textOverflow: "ellipsis",
                          }}
                        >
                          {item.service}
                        </span>
                        <span
                          style={{
                            color: selectedHourType === "opened" ? CHART_COLORS.OVERDUE : CHART_COLORS.ON_TIME,
                            fontWeight: "600",
                            marginLeft: "0.5rem",
                            flexShrink: 0,
                          }}
                        >
                          {item.count}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </SignumSlidingDialog>
      )}
    </div>
  );
};
