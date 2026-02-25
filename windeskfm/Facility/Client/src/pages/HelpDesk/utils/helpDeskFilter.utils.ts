/**
 * Normalize Created At column filter value (single date or range) to filter.createdAt format.
 * Used so column filter works like Search Filters (date range) without changing useGetTasks.
 * Returns { filterValue: string[] | null } for filter.state and displayValue: Date[] | null for lazyParams.filters.
 */
export function normalizeCreatedAtRangeForFilter(
  value: Date | Date[] | null | undefined
): { filterValue: string[] | null; displayValue: Date[] | null } {
  if (value === null || value === undefined) {
    return { filterValue: null, displayValue: null };
  }

  const endOfDay = (d: Date) => {
    const end = new Date(d);
    end.setHours(23, 59, 59, 999);
    return end;
  };

  let start: Date;
  let end: Date;

  if (Array.isArray(value)) {
    if (value.length === 0) return { filterValue: null, displayValue: null };
    const d0 = value[0] instanceof Date ? value[0] : new Date(value[0] as string);
    if (Number.isNaN(d0.getTime())) return { filterValue: null, displayValue: null };
    start = new Date(d0);
    start.setHours(0, 0, 0, 0);
    if (value.length >= 2 && value[1] != null) {
      const d1 = value[1] instanceof Date ? value[1] : new Date(value[1] as string);
      end = Number.isNaN(d1.getTime()) ? endOfDay(start) : endOfDay(d1);
    } else {
      end = endOfDay(start);
    }
  } else if (value instanceof Date) {
    if (Number.isNaN(value.getTime())) return { filterValue: null, displayValue: null };
    start = new Date(value);
    start.setHours(0, 0, 0, 0);
    end = endOfDay(start);
  } else {
    return { filterValue: null, displayValue: null };
  }

  return {
    filterValue: [start.toISOString(), end.toISOString()],
    displayValue: [start, end],
  };
}
