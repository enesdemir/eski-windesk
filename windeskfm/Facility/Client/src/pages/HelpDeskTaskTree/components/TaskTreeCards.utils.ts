import { OVERDUE_STATUS, DEFAULT_SERVICE_NAME, HOURS_IN_DAY } from "./TaskTreeCards.constants";
import { ClassificationCountItem, MYMInformationScreenItem, GroupedRequestTypeData, HourlyData, MonthlyServiceData, DailyData } from "./TaskTreeCards.types";

/**
 * Format date for ClickHouse DateTime format (YYYY-MM-DD HH:mm:ss)
 */
export const formatDateForClickHouse = (date: Date): string => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  const hours = String(date.getHours()).padStart(2, "0");
  const minutes = String(date.getMinutes()).padStart(2, "0");
  const seconds = String(date.getSeconds()).padStart(2, "0");
  return `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`;
};

/**
 * Group classification data by request type
 */
export const groupClassificationDataByRequestType = (
  rawData: ClassificationCountItem[]
): Record<string, GroupedRequestTypeData> => {
  return rawData.reduce((acc, { Is_Overdue, Request1_Type, Task_Total }) => {
    if (!Request1_Type) return acc;
    
    if (!acc[Request1_Type]) {
      acc[Request1_Type] = { overdue: 0, onTime: 0 };
    }
    
    const count = parseInt(String(Task_Total), 10) || 0;
    if (Is_Overdue === OVERDUE_STATUS.TURKISH || Is_Overdue === OVERDUE_STATUS.ENGLISH) {
      acc[Request1_Type].overdue += count;
    } else {
      acc[Request1_Type].onTime += count;
    }
    
    return acc;
  }, {} as Record<string, GroupedRequestTypeData>);
};

/**
 * Process classification data to extract priority and request type counts
 */
export const processClassificationData = (
  data: ClassificationCountItem[] | null | undefined
): { priorityTotalCount: Record<string, number>; requestedTypeCount: Record<string, number> } => {
  if (!data || data.length === 0) {
    return { priorityTotalCount: {}, requestedTypeCount: {} };
  }

  const priorityTotalCount = data.reduce((acc, item) => {
    const priority = item.Priority;
    if (!priority) return acc;
    const count = parseInt(String(item.Task_Total), 10) || 0;
    acc[priority] = (acc[priority] || 0) + count;
    return acc;
  }, {} as Record<string, number>);

  const requestedTypeCount = data.reduce((acc, { Request_Type, Task_Total }) => {
    if (!Request_Type) return acc;
    const count = parseInt(String(Task_Total), 10) || 0;
    acc[Request_Type] = (acc[Request_Type] || 0) + count;
    return acc;
  }, {} as Record<string, number>);

  return { priorityTotalCount, requestedTypeCount };
};

/**
 * Process monthly service data
 */
export const processMonthlyServiceData = (
  openedData: MYMInformationScreenItem[] | null | undefined,
  closedData: MYMInformationScreenItem[] | null | undefined
): MonthlyServiceData => {
  const opened: Record<string, number> = {};
  const closed: Record<string, number> = {};

  if (openedData) {
    openedData.forEach((task) => {
      const service = task.Service || DEFAULT_SERVICE_NAME;
      opened[service] = (opened[service] || 0) + 1;
    });
  }

  if (closedData) {
    closedData.forEach((task) => {
      if (task.Task_EndDate) {
        const service = task.Service || DEFAULT_SERVICE_NAME;
        closed[service] = (closed[service] || 0) + 1;
      }
    });
  }

  return { opened, closed };
};

/**
 * Process hourly data from monthly data
 */
export const processHourlyData = (
  openedData: MYMInformationScreenItem[] | null | undefined,
  closedData: MYMInformationScreenItem[] | null | undefined
): HourlyData => {
  const opened = Array(HOURS_IN_DAY).fill(0);
  const closed = Array(HOURS_IN_DAY).fill(0);
  const openedByService: Array<Record<string, number>> = Array(HOURS_IN_DAY)
    .fill(null)
    .map(() => ({}));
  const closedByService: Array<Record<string, number>> = Array(HOURS_IN_DAY)
    .fill(null)
    .map(() => ({}));

  if (openedData) {
    openedData.forEach((task) => {
      if (task.Task_CreatedDate) {
        const hourMatch = String(task.Task_CreatedDate).match(/(\d{2}):\d{2}:\d{2}/);
        if (hourMatch) {
          const hour = parseInt(hourMatch[1], 10);
          if (hour >= 0 && hour < HOURS_IN_DAY) {
            opened[hour] = (opened[hour] || 0) + 1;
            const service = task.Service || DEFAULT_SERVICE_NAME;
            openedByService[hour][service] = (openedByService[hour][service] || 0) + 1;
          }
        }
      }
    });
  }

  if (closedData) {
    closedData.forEach((task) => {
      if (task.Task_EndDate) {
        const hourMatch = String(task.Task_EndDate).match(/(\d{2}):\d{2}:\d{2}/);
        if (hourMatch) {
          const hour = parseInt(hourMatch[1], 10);
          if (hour >= 0 && hour < HOURS_IN_DAY) {
            closed[hour] = (closed[hour] || 0) + 1;
            const service = task.Service || DEFAULT_SERVICE_NAME;
            closedByService[hour][service] = (closedByService[hour][service] || 0) + 1;
          }
        }
      }
    });
  }

  return { opened, closed, openedByService, closedByService };
};

/**
 * Process daily data from monthly data (for monthly view)
 */
export const processDailyData = (
  openedData: MYMInformationScreenItem[] | null | undefined,
  closedData: MYMInformationScreenItem[] | null | undefined,
  monthStart: Date,
  monthEnd: Date
): DailyData => {
  // Calculate number of days in the month
  const daysInMonth = new Date(monthEnd.getFullYear(), monthEnd.getMonth() + 1, 0).getDate();
  const opened = Array(daysInMonth).fill(0);
  const closed = Array(daysInMonth).fill(0);
  const openedByService: Array<Record<string, number>> = Array(daysInMonth)
    .fill(null)
    .map(() => ({}));
  const closedByService: Array<Record<string, number>> = Array(daysInMonth)
    .fill(null)
    .map(() => ({}));

  if (openedData) {
    openedData.forEach((task) => {
      if (task.Task_CreatedDate) {
        // Parse date from string (format: YYYY-MM-DD HH:mm:ss)
        const dateMatch = String(task.Task_CreatedDate).match(/(\d{4})-(\d{2})-(\d{2})/);
        if (dateMatch) {
          const year = parseInt(dateMatch[1], 10);
          const month = parseInt(dateMatch[2], 10);
          const day = parseInt(dateMatch[3], 10);
          
          // Check if date is within the same month
          if (year === monthStart.getFullYear() && month === monthStart.getMonth() + 1) {
            const dayIndex = day - 1; // Day 1 is index 0
            if (dayIndex >= 0 && dayIndex < daysInMonth) {
              opened[dayIndex] = (opened[dayIndex] || 0) + 1;
              const service = task.Service || DEFAULT_SERVICE_NAME;
              openedByService[dayIndex][service] = (openedByService[dayIndex][service] || 0) + 1;
            }
          }
        }
      }
    });
  }

  if (closedData) {
    closedData.forEach((task) => {
      if (task.Task_EndDate) {
        // Parse date from string (format: YYYY-MM-DD HH:mm:ss)
        const dateMatch = String(task.Task_EndDate).match(/(\d{4})-(\d{2})-(\d{2})/);
        if (dateMatch) {
          const year = parseInt(dateMatch[1], 10);
          const month = parseInt(dateMatch[2], 10);
          const day = parseInt(dateMatch[3], 10);
          
          // Check if date is within the same month
          if (year === monthStart.getFullYear() && month === monthStart.getMonth() + 1) {
            const dayIndex = day - 1; // Day 1 is index 0
            if (dayIndex >= 0 && dayIndex < daysInMonth) {
              closed[dayIndex] = (closed[dayIndex] || 0) + 1;
              const service = task.Service || DEFAULT_SERVICE_NAME;
              closedByService[dayIndex][service] = (closedByService[dayIndex][service] || 0) + 1;
            }
          }
        }
      }
    });
  }

  return { opened, closed, openedByService, closedByService };
};

/**
 * Extract hour from chart click event
 */
export const extractHourFromChartClick = (
  e: React.MouseEvent<HTMLDivElement>,
  chart: any
): number | null => {
  if (!chart) return null;

  const canvasPosition = chart.canvas.getBoundingClientRect();
  const x = e.clientX - canvasPosition.left;
  const xScale = chart.scales.x;
  if (!xScale) return null;

  let hour: number | null = null;
  try {
    const value = xScale.getValueForPixel(x);
    if (value !== null && value !== undefined) {
      hour = typeof value === "string" ? parseInt(value, 10) : Math.round(Number(value));
    }
  } catch (error) {
    // Fallback to manual calculation
  }

  if (hour === null || isNaN(hour)) {
    const labels = chart.data.labels || [];
    const tickCount = labels.length;
    if (tickCount === 0) return null;

    const chartWidth = xScale.width;
    const chartLeft = xScale.left;
    const relativeX = x - chartLeft;
    const tickWidth = chartWidth / tickCount;
    const tickIndex = Math.floor(relativeX / tickWidth);
    hour = Math.max(0, Math.min(tickCount - 1, tickIndex));
  }

  if (hour >= 0 && hour < HOURS_IN_DAY) {
    return hour;
  }

  return null;
};
