import React, { useState, useEffect, useMemo, useCallback, useRef } from "react";
import { FilterMatchMode } from "primereact/api";
import type { DataTableFilterMeta } from "primereact/datatable";
import { MultiSelect } from "primereact/multiselect";
import type { MultiSelectChangeEvent } from "primereact/multiselect";
import { Button } from "primereact/button";
import { Dropdown } from "primereact/dropdown";
import { Tag } from "primereact/tag";
import { Calendar } from "primereact/calendar";
import axios from "axios";
import { t } from "i18next";
import { useLazyParams } from "@/hooks/useLazyParams";
import { useAppSelector } from "@/app/hook";
import { COLORS } from "@/values/colors";

import { ReportTable } from "../../../../components/ReportTable/ReportTable";
import { SLA_MONITORING_REPORTS } from "@/graphql/queries/hasura/slaMonitoringReports.queries.general";
import {
  useAnalytical_Sla_GozlemLazyQuery,
  useAnalytical_Sla_Gozlem_StatusCountsLazyQuery,
  useAnalytical_Sla_Gozlem_Distinct_DurumLazyQuery,
  useAnalytical_Sla_Gozlem_Distinct_ServisLazyQuery,
} from "@/graphql/queries/hasura/slaMonitoringReports.queries.general.hooks";
import type { Analytical_Sla_Gozlem, Analytical_Sla_Gozlem_Bool_Exp } from "@/graphql/types/hasura.types.d";
import type { ApiClient } from "@/components/ReportTable/hooks/useReportTableExport";
import { SLA_ALARM_STATUS, CRITICAL_SLA_ALARM_STATUSES } from "@/constants/slaAlarmStatus";
import { FilterMultiSelect } from "../components/FilterMultiSelect";
import { FilterGroup } from "../components/FilterGroup";
import { SlaStatusHeader } from "../components/SlaStatusHeader";
import { DURUM_OPTIONS, SERVIS_OPTIONS, FILTER_CONFIG } from "../constants/filterOptions";
import { createDateBodyTemplate } from "@/utils/dateFormat.utils";

// Type for building where clause dynamically
// Use Record<string, any> as intermediate layer for type-safe dynamic assignment
type WhereClauseBuilder = Record<string, any> & {
  Duzeltme_Alarmi?: { _neq?: string; _eq?: string; i_like?: string };
  Durum?: { _in?: string[]; i_like?: string };
  Servis?: { _in?: string[]; i_like?: string };
};

interface PageChangeEvent {
  first: number;
  rows: number;
  page?: number;
  pageCount?: number;
}

interface SlaMonitoringRow {
  Talep_No: string;
  Durum: string;
  Mahal_Kodu: string;
  Mahal_Adi: string;
  Servis: string;
  Olusturma_Zamani: string;
  Hedef_Duzeltme_Suresi: string;
  Kalan_Duzeltme_Suresi: string;
  Duzeltme_Alarmi: string;
}

type FilterMetaEntry = DataTableFilterMeta[keyof DataTableFilterMeta];

const hasFilterValue = (filter: FilterMetaEntry | null | undefined): filter is FilterMetaEntry & { value: unknown } => {
  return typeof filter === "object" && filter !== null && "value" in filter;
};

// Helper function to normalize slashes in filter values
const normalizeSlashes = (value: string): string => value.replace(/\s*\/\s*/g, "/");

// Helper function to build array filter for Durum/Servis fields
const buildArrayFilter = (
  selectedValues: string[],
  manualFilter: FilterMetaEntry | null | undefined,
): { _in: string[] } | { i_like: string } | undefined => {
  if (selectedValues && selectedValues.length > 0) {
    return {
      _in: selectedValues.map(normalizeSlashes),
    };
  }

  if (hasFilterValue(manualFilter) && manualFilter.value !== null) {
    if (Array.isArray(manualFilter.value) && manualFilter.value.length > 0) {
      return {
        _in: (manualFilter.value as string[]).map(normalizeSlashes),
      };
    } else if (typeof manualFilter.value === "string" && manualFilter.value.trim() !== "") {
      return {
        i_like: `%${normalizeSlashes(manualFilter.value.trim())}%`,
      };
    }
  }
  return undefined;
};

// Helper function to format date range for Hasura (only _gt - greater than)
// Returns dates in YYYY-MM-DD format (year-month-day)
const formatDateRange = (dateRange: Date[] | null): { _gt?: string } | undefined => {
  if (!dateRange || !Array.isArray(dateRange) || dateRange.length === 0) {
    return undefined;
  }

  const [startDate, endDate] = dateRange;
  // Use startDate for _gt filter
  const dateToUse = startDate;
  if (!dateToUse) {
    return undefined;
  }

  // Format date: YYYY-MM-DD
  const date = new Date(dateToUse);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  const formattedDate = `${year}-${month}-${day}`;

  return {
    _gt: formattedDate,
  };
};

// Custom hook to sync filter state when manual filter is changed
const useFilterSync = (
  filterValue: FilterMetaEntry | null | undefined,
  selectedValues: string[],
  setSelectedValues: (values: string[]) => void,
) => {
  useEffect(() => {
    if (hasFilterValue(filterValue) && filterValue.value !== null && selectedValues.length > 0) {
      setSelectedValues([]);
    }
  }, [filterValue, selectedValues, setSelectedValues]);
};

export const SlaMonitoring02 = () => {
  const { lazyParams, setLazyParams } = useLazyParams();
  const workspaceId = useAppSelector((state) => state.defaultWorkSpace.items.id);
  const { httpHeaders } = useAppSelector((state) => state.auth);
  const language = useAppSelector((state) => state.language.language);

  const [getSlaMonitoringData, { data: slaMonitoringData, loading: slaMonitoringLoading, error: slaMonitoringError }] =
    useAnalytical_Sla_GozlemLazyQuery();

  // Single query to get all status counts in one request
  const [getStatusCounts, { data: statusCountsData }] = useAnalytical_Sla_Gozlem_StatusCountsLazyQuery();

  // Queries to get distinct Durum and Servis values
  const [getDistinctDurum, { data: distinctDurumData }] = useAnalytical_Sla_Gozlem_Distinct_DurumLazyQuery();
  const [getDistinctServis, { data: distinctServisData }] = useAnalytical_Sla_Gozlem_Distinct_ServisLazyQuery();

  const [filters, setFilters] = useState<DataTableFilterMeta>({
    Talep_No: { value: null, matchMode: FilterMatchMode.CONTAINS },
    Durum: { value: null, matchMode: FilterMatchMode.CONTAINS },
    Mahal_Kodu: { value: null, matchMode: FilterMatchMode.CONTAINS },
    Mahal_Adi: { value: null, matchMode: FilterMatchMode.CONTAINS },
    Servis: { value: null, matchMode: FilterMatchMode.CONTAINS },
    Olusturma_Zamani: { value: null, matchMode: FilterMatchMode.CONTAINS },
    Hedef_Duzeltme_Suresi: { value: null, matchMode: FilterMatchMode.CONTAINS },
    Kalan_Duzeltme_Suresi: { value: null, matchMode: FilterMatchMode.CONTAINS },
    Duzeltme_Alarmi: { value: null, matchMode: FilterMatchMode.CONTAINS },
  });

  // Current date and time state
  const [currentDateTime, setCurrentDateTime] = useState<string>("");

  // Selected status for filtering (null means no filter)
  const [selectedStatus, setSelectedStatus] = useState<string | null>(null);

  // Selected Durum for filtering (array means multiple selections)
  const [selectedDurum, setSelectedDurum] = useState<string[]>([]);

  // Selected Servis for filtering (array means multiple selections)
  const [selectedServis, setSelectedServis] = useState<string[]>([]);

  // Selected date range for Olusturma_Zamani filtering
  const [selectedDateRange, setSelectedDateRange] = useState<Date[] | null>(null);

  // Auto-refresh interval state (null means disabled, otherwise seconds)
  const [autoRefreshInterval, setAutoRefreshInterval] = useState<number | null>(5); // Default 5 seconds
  const refreshIntervalRef = useRef<NodeJS.Timeout | null>(null);

  // Format date and time based on current language
  const formatDateTime = useCallback((date: Date): string => {
    const monthNames = {
      tr: ["Ocak", "Şubat", "Mart", "Nisan", "Mayıs", "Haziran", "Temmuz", "Ağustos", "Eylül", "Ekim", "Kasım", "Aralık"],
      en: ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"],
      ar: ["يناير", "فبراير", "مارس", "أبريل", "مايو", "يونيو", "يوليو", "أغسطس", "سبتمبر", "أكتوبر", "نوفمبر", "ديسمبر"],
    };

    const currentLang = language || "tr";
    const months = monthNames[currentLang as keyof typeof monthNames] || monthNames.tr;

    const day = date.getDate();
    const month = months[date.getMonth()];
    const year = date.getFullYear();
    const hours = String(date.getHours()).padStart(2, "0");
    const minutes = String(date.getMinutes()).padStart(2, "0");
    const seconds = String(date.getSeconds()).padStart(2, "0");

    return `${day} ${month} ${year}, ${hours}:${minutes}:${seconds}`;
  }, [language]);

  // Set current date and time when component mounts or language changes
  useEffect(() => {
    setCurrentDateTime(formatDateTime(new Date()));
  }, [formatDateTime]);

  // Fetch distinct Durum and Servis values on mount
  useEffect(() => {
    const baseWhere: Partial<Analytical_Sla_Gozlem_Bool_Exp> = {
      Duzeltme_Alarmi: {
        _neq: SLA_ALARM_STATUS.KAPALI,
      },
    };

    getDistinctDurum({
      variables: {
        where: baseWhere as Analytical_Sla_Gozlem_Bool_Exp,
      },
    });

    getDistinctServis({
      variables: {
        where: baseWhere as Analytical_Sla_Gozlem_Bool_Exp,
      },
    });
  }, [getDistinctDurum, getDistinctServis]);

  // Extract unique Durum values
  const durumOptions = useMemo(() => {
    if (!distinctDurumData?.analytical_SLA_Gozlem) return [];
    const uniqueValues = distinctDurumData.analytical_SLA_Gozlem
      .map((item) => item.Durum)
      .filter((value): value is string => value !== null && value !== undefined && value !== "-")
      .filter((value, index, self) => self.indexOf(value) === index)
      .sort();
    return uniqueValues;
  }, [distinctDurumData]);

  // Extract unique Servis values
  const servisOptions = useMemo(() => {
    if (!distinctServisData?.analytical_SLA_Gozlem) return [];
    const uniqueValues = distinctServisData.analytical_SLA_Gozlem
      .map((item) => item.Servis)
      .filter((value): value is string => value !== null && value !== undefined && value !== "-")
      .filter((value, index, self) => self.indexOf(value) === index)
      .sort();
    return uniqueValues;
  }, [distinctServisData]);

  // Build where clause based on filters
  const whereClause = useMemo((): Analytical_Sla_Gozlem_Bool_Exp => {
    // Use Record<string, any> as intermediate layer for type-safe dynamic assignment
    const where: WhereClauseBuilder = {
      // Always filter out "KAPALI" alarm status
      Duzeltme_Alarmi: {
        _neq: SLA_ALARM_STATUS.KAPALI,
      },
    };

    // Helper function to add filter for a field
    const addFilter = (fieldName: keyof SlaMonitoringRow, filter: FilterMetaEntry | null | undefined) => {
      if (hasFilterValue(filter) && filter.value !== null && String(filter.value).trim() !== "") {
        const filterValue = String(filter.value).trim();
        where[fieldName] = {
          i_like: `%${filterValue}%`,
        };
      }
    };

    // Add filters for all columns
    addFilter("Talep_No", filters.Talep_No);
    addFilter("Mahal_Kodu", filters.Mahal_Kodu);
    addFilter("Mahal_Adi", filters.Mahal_Adi);
    // Olusturma_Zamani is handled separately with date range filter
    addFilter("Hedef_Duzeltme_Suresi", filters.Hedef_Duzeltme_Suresi);
    addFilter("Kalan_Duzeltme_Suresi", filters.Kalan_Duzeltme_Suresi);

    // Handle Olusturma_Zamani filter with date range (Calendar)
    const dateRangeFilter = formatDateRange(selectedDateRange);
    if (dateRangeFilter) {
      where.Olusturma_Zamani = dateRangeFilter;
    }

    // Handle Durum filter: priority to selectedDurum (array with _in), then manual filter (i_like or _in)
    const durumFilter = buildArrayFilter(selectedDurum, filters.Durum);
    if (durumFilter) {
      where.Durum = durumFilter;
    }

    // Handle Servis filter: priority to selectedServis (array with _in), then manual filter (i_like or _in)
    const servisFilter = buildArrayFilter(selectedServis, filters.Servis);
    if (servisFilter) {
      where.Servis = servisFilter;
    }

    // Handle Duzeltme_Alarmi filter: priority to selectedStatus (exact match), then manual filter (i_like)
    if (selectedStatus) {
      // If a status is selected from the status cards, use exact match
      where.Duzeltme_Alarmi = {
        _eq: selectedStatus,
      };
    } else {
      // Otherwise, check manual filter input
      const duzeltmeAlarmiFilter = filters.Duzeltme_Alarmi;
      if (
        hasFilterValue(duzeltmeAlarmiFilter) &&
        duzeltmeAlarmiFilter.value !== null &&
        String(duzeltmeAlarmiFilter.value).trim() !== ""
      ) {
        const filterValue = String(duzeltmeAlarmiFilter.value).trim();
        if (where.Duzeltme_Alarmi) {
          where.Duzeltme_Alarmi.i_like = `%${filterValue}%`;
        }
      }
    }

    return where as Analytical_Sla_Gozlem_Bool_Exp;
  }, [
    // Use filters object directly - setFilters updates immutably by default
    // React's reference equality check will properly detect changes
    filters,
    selectedStatus,
    selectedDurum,
    selectedServis,
    selectedDateRange,
  ]);

  // Function to refresh data (used for manual refresh and auto-refresh)
  const refreshData = useCallback(() => {
    getSlaMonitoringData({
      variables: {
        limit: lazyParams.rows,
        offset: lazyParams.first,
        where: whereClause,
      },
    });
    // Also refresh status counts
    const baseWhere: Partial<Analytical_Sla_Gozlem_Bool_Exp> = {
      Duzeltme_Alarmi: {
        _neq: SLA_ALARM_STATUS.KAPALI,
      },
    };
    getStatusCounts({
      variables: {
        zamaniVarWhere: {
          ...baseWhere,
          Duzeltme_Alarmi: {
            _eq: SLA_ALARM_STATUS.ZAMANI_VAR,
          },
        } as Analytical_Sla_Gozlem_Bool_Exp,
        kritikWhere: {
          ...baseWhere,
          Duzeltme_Alarmi: {
            _eq: SLA_ALARM_STATUS.KRITIK,
          },
        } as Analytical_Sla_Gozlem_Bool_Exp,
        zamaniGecmisWhere: {
          ...baseWhere,
          Duzeltme_Alarmi: {
            _eq: SLA_ALARM_STATUS.ZAMANI_GECMIS,
          },
        } as Analytical_Sla_Gozlem_Bool_Exp,
        beklemedeWhere: {
          ...baseWhere,
          Duzeltme_Alarmi: {
            _eq: SLA_ALARM_STATUS.BEKLEMEDE,
          },
        } as Analytical_Sla_Gozlem_Bool_Exp,
        yanitlamaSurecindeWhere: {
          ...baseWhere,
          Duzeltme_Alarmi: {
            _eq: SLA_ALARM_STATUS.YANITLAMA_SURECINDE,
          },
        } as Analytical_Sla_Gozlem_Bool_Exp,
      },
    });
    // Update current date and time
    setCurrentDateTime(formatDateTime(new Date()));
  }, [lazyParams.rows, lazyParams.first, whereClause, getSlaMonitoringData, getStatusCounts, formatDateTime]);

  // Initial data load
  useEffect(() => {
    getSlaMonitoringData({
      variables: {
        limit: lazyParams.rows,
        offset: lazyParams.first,
        where: whereClause,
      },
    });
  }, [lazyParams.rows, lazyParams.first, whereClause, getSlaMonitoringData]);

  // Auto-refresh effect
  useEffect(() => {
    // Clear existing interval
    if (refreshIntervalRef.current) {
      clearInterval(refreshIntervalRef.current);
      refreshIntervalRef.current = null;
    }

    // If auto-refresh is disabled, return early
    if (autoRefreshInterval === null || autoRefreshInterval <= 0) {
      return;
    }

    // Set up interval to refresh data at specified interval
    refreshIntervalRef.current = setInterval(() => {
      refreshData();
    }, autoRefreshInterval * 1000); // Convert seconds to milliseconds

    // Cleanup function - clear interval on unmount or when interval changes
    return () => {
      if (refreshIntervalRef.current) {
        clearInterval(refreshIntervalRef.current);
        refreshIntervalRef.current = null;
      }
    };
  }, [autoRefreshInterval, refreshData]);

  // Fetch counts for all statuses in a single request (all data, not filtered by pagination)
  useEffect(() => {
    const baseWhere: Partial<Analytical_Sla_Gozlem_Bool_Exp> = {
      Duzeltme_Alarmi: {
        _neq: SLA_ALARM_STATUS.KAPALI,
      },
    };

    // Single query to get all status counts
    getStatusCounts({
      variables: {
        zamaniVarWhere: {
          ...baseWhere,
          Duzeltme_Alarmi: {
            _eq: SLA_ALARM_STATUS.ZAMANI_VAR,
          },
        } as Analytical_Sla_Gozlem_Bool_Exp,
        kritikWhere: {
          ...baseWhere,
          Duzeltme_Alarmi: {
            _eq: SLA_ALARM_STATUS.KRITIK,
          },
        } as Analytical_Sla_Gozlem_Bool_Exp,
        zamaniGecmisWhere: {
          ...baseWhere,
          Duzeltme_Alarmi: {
            _eq: SLA_ALARM_STATUS.ZAMANI_GECMIS,
          },
        } as Analytical_Sla_Gozlem_Bool_Exp,
        beklemedeWhere: {
          ...baseWhere,
          Duzeltme_Alarmi: {
            _eq: SLA_ALARM_STATUS.BEKLEMEDE,
          },
        } as Analytical_Sla_Gozlem_Bool_Exp,
        yanitlamaSurecindeWhere: {
          ...baseWhere,
          Duzeltme_Alarmi: {
            _eq: SLA_ALARM_STATUS.YANITLAMA_SURECINDE,
          },
        } as Analytical_Sla_Gozlem_Bool_Exp,
      },
    });
  }, [getStatusCounts]);

  const data = useMemo<SlaMonitoringRow[]>(() => {
    if (!slaMonitoringData?.analytical_SLA_Gozlem) return [];
    return slaMonitoringData.analytical_SLA_Gozlem.map((item: Analytical_Sla_Gozlem) => ({
      Talep_No: String(item.Talep_No ?? "-"),
      Durum: String(item.Durum ?? "-"),
      Mahal_Kodu: String(item.Mahal_Kodu ?? "-"),
      Mahal_Adi: String(item.Mahal_Adi ?? "-"),
      Servis: String(item.Servis ?? "-"),
      Olusturma_Zamani: String(item.Olusturma_Zamani ?? "-"),
      Hedef_Duzeltme_Suresi: String(item.Hedef_Duzeltme_Suresi ?? "-"),
      Kalan_Duzeltme_Suresi: String(item.Kalan_Duzeltme_Suresi ?? "-"),
      Duzeltme_Alarmi: String(item.Duzeltme_Alarmi ?? "-"),
    }));
  }, [slaMonitoringData]);

  // Calculate counts for each status from single aggregate query (all data)
  const statusCounts = useMemo(() => {
    return {
      [SLA_ALARM_STATUS.YANITLAMA_SURECINDE]: statusCountsData?.yanitlamaSurecinde?.aggregate?.count || 0,
      [SLA_ALARM_STATUS.ZAMANI_VAR]: statusCountsData?.zamaniVar?.aggregate?.count || 0,
      [SLA_ALARM_STATUS.KRITIK]: statusCountsData?.kritik?.aggregate?.count || 0,
      [SLA_ALARM_STATUS.ZAMANI_GECMIS]: statusCountsData?.zamaniGecmis?.aggregate?.count || 0,
      [SLA_ALARM_STATUS.BEKLEMEDE]: statusCountsData?.beklemede?.aggregate?.count || 0,
    } as Record<string, number>;
  }, [statusCountsData]);

  // Calculate total count for percentage calculation
  const totalStatusCount = useMemo(() => {
    return Object.values(statusCounts).reduce((sum, count) => sum + count, 0) || 1;
  }, [statusCounts]);

  // Export configuration for async server-side export
  // Get GraphQL query as string
  const exportGraphqlQuery = useMemo(() => {
    let queryString = "";
    if (SLA_MONITORING_REPORTS.loc?.source?.body) {
      queryString = SLA_MONITORING_REPORTS.loc.source.body;
    } else {
      // Fallback: construct query manually
      queryString = `
query Analytical_SLA_Gozlem($where: analytical_SLA_Gozlem_bool_exp, $limit: Int, $offset: Int) {
  analytical_SLA_Gozlem(where: $where, limit: $limit, offset: $offset) {
    Durum
    Duzeltme_Alarmi
    Hedef_Duzeltme_Suresi
    Kalan_Duzeltme_Suresi
    Kok_Neden_Aciklamasi
    Konu
    Mahal_Adi
    Mahal_Kodu
    Olay
    Olusturan_Kisi
    Olusturma_Zamani
    Servis
    Talep_No
  }
  analytical_SLA_Gozlem_aggregate(where: $where) {
    aggregate {
      count
    }
  }
}
    `.trim();
    }

    // Remove @api directive if present (backend doesn't need it)
    // Remove @api(name: generalHasura) or any @api directive completely
    queryString = queryString
      .replace(/@api\s*\([^)]*\)/g, "") // Remove @api(...) including @api(name: generalHasura)
      .replace(/\s+/g, " ") // Normalize whitespace
      .trim();

    return queryString;
  }, []);

  const exportGraphqlVariables = useMemo(
    () => ({
      limit: 1000000,
      offset: 0,
      where: whereClause,
    }),
    [whereClause],
  );

  // Create API client for export requests (JSON response for export-queue)
  const exportApiClient = useMemo<ApiClient>(
    () => ({
      post: async (url: string, body: any) => {
        const response = await axios.post(url, body, {
          headers: {
            ...httpHeaders,
            ...(workspaceId && { workSpaceId: `${workspaceId}` }),
            "Content-Type": "application/json",
          },
        });
        return response.data;
      },
    }),
    [httpHeaders, workspaceId],
  );

  const onPageChange = (event: PageChangeEvent) => {
    setLazyParams((prev) => {
      return { ...prev, ...event };
    });
  };

  // Handle status card click - filter by selected status
  const handleStatusClick = (statusLabel: string) => {
    // Toggle: if same status is clicked, clear filter; otherwise set new filter
    if (selectedStatus === statusLabel) {
      setSelectedStatus(null);
      // Clear Duzeltme_Alarmi filter when deselecting
      setFilters((prev) => ({
        ...prev,
        Duzeltme_Alarmi: { value: null, matchMode: FilterMatchMode.CONTAINS },
      }));
    } else {
      setSelectedStatus(statusLabel);
      // Clear manual filter input when selecting from card
      setFilters((prev) => ({
        ...prev,
        Duzeltme_Alarmi: { value: null, matchMode: FilterMatchMode.CONTAINS },
      }));
    }
    // Reset to first page when filtering
    setLazyParams((prev) => ({
      ...prev,
      first: 0,
    }));
  };

  // Clear selected status when manual filter is changed
  useEffect(() => {
    const duzeltmeAlarmiFilter = filters.Duzeltme_Alarmi;
    if (
      hasFilterValue(duzeltmeAlarmiFilter) &&
      duzeltmeAlarmiFilter.value !== null &&
      String(duzeltmeAlarmiFilter.value).trim() !== "" &&
      selectedStatus !== null
    ) {
      // Manual filter was entered, clear status selection
      setSelectedStatus(null);
    }
  }, [filters.Duzeltme_Alarmi, selectedStatus]);

  // Clear selected Durum when manual filter is changed
  useFilterSync(filters.Durum, selectedDurum, setSelectedDurum);

  // Handle Durum MultiSelect change - memoized for performance
  const handleDurumChange = useCallback(
    (value: string[] | null) => {
      // Store original values (with spaces) for UI display
      setSelectedDurum(value || []);
      // Clear manual filter input when selecting from MultiSelect
      setFilters((prev) => ({
        ...prev,
        Durum: { value: null, matchMode: FilterMatchMode.CONTAINS },
      }));
      // Reset to first page when filtering
      setLazyParams((prev) => ({
        ...prev,
        first: 0,
      }));
    },
    [setFilters, setLazyParams],
  );

  // Clear selected Servis when manual filter is changed
  useFilterSync(filters.Servis, selectedServis, setSelectedServis);

  // Clear selected date range when manual filter is changed
  useEffect(() => {
    const olusturmaZamaniFilter = filters.Olusturma_Zamani;
    if (
      hasFilterValue(olusturmaZamaniFilter) &&
      olusturmaZamaniFilter.value !== null &&
      String(olusturmaZamaniFilter.value).trim() !== "" &&
      selectedDateRange !== null
    ) {
      // Manual filter was entered, clear date range selection
      setSelectedDateRange(null);
    }
  }, [filters.Olusturma_Zamani, selectedDateRange]);

  // Handle Servis MultiSelect change - memoized for performance
  const handleServisChange = useCallback(
    (value: string[] | null) => {
      // Store original values (with spaces) for UI display
      setSelectedServis(value || []);
      // Clear manual filter input when selecting from MultiSelect
      setFilters((prev) => ({
        ...prev,
        Servis: { value: null, matchMode: FilterMatchMode.CONTAINS },
      }));
      // Reset to first page when filtering
      setLazyParams((prev) => ({
        ...prev,
        first: 0,
      }));
    },
    [setFilters, setLazyParams],
  );

  const alarmBodyTemplate = (rowData: SlaMonitoringRow) => {
    const alarmValue = rowData.Duzeltme_Alarmi;
    if (!alarmValue || alarmValue === "-") {
      return <span>{alarmValue || "-"}</span>;
    }

    const getBadgeStyle = () => {
      switch (alarmValue) {
        case SLA_ALARM_STATUS.ZAMANI_VAR:
          return {
            backgroundColor: `${COLORS.successLigth}20`,
            color: COLORS.successDark,
            border: `1.5px solid ${COLORS.successLigth}`,
            hoverBackground: `${COLORS.successLigth}30`,
          };
        case SLA_ALARM_STATUS.KRITIK:
          return {
            backgroundColor: `${COLORS.warningLight}20`,
            color: COLORS.warningDark,
            border: `1.5px solid ${COLORS.warningLight}`,
            hoverBackground: `${COLORS.warningLight}35`,
          };
        case SLA_ALARM_STATUS.ZAMANI_GECMIS:
          return {
            backgroundColor: `${COLORS.dangerLight}20`,
            color: COLORS.dangerDark,
            border: `1.5px solid ${COLORS.dangerLight}`,
            hoverBackground: `${COLORS.dangerLight}35`,
          };
        case SLA_ALARM_STATUS.BEKLEMEDE:
          return {
            backgroundColor: `#9fa9b720`,
            color: COLORS.bluegray_800,
            border: `1.5px solid #9fa9b7`,
            hoverBackground: `#9fa9b730`,
          };
        case SLA_ALARM_STATUS.YANITLAMA_SURECINDE:
          return {
            backgroundColor: "#FFFFFF",
            color: "#000000",
            border: `1.5px solid #d1d5db`,
            hoverBackground: "#f9fafb",
          };
        default:
          return {
            backgroundColor: "transparent",
            color: "inherit",
            border: "none",
            hoverBackground: "transparent",
          };
      }
    };

    const badgeStyle = getBadgeStyle();
    const isCritical = alarmValue === SLA_ALARM_STATUS.KRITIK || alarmValue === SLA_ALARM_STATUS.ZAMANI_GECMIS;
    const badgeClassName = isCritical ? "sla-badge sla-badge-critical" : "sla-badge";

    return (
      <span
        className={badgeClassName}
        style={{
          backgroundColor: badgeStyle.backgroundColor,
          color: badgeStyle.color,
          border: badgeStyle.border,
        }}
        onMouseEnter={(e) => {
          e.currentTarget.style.backgroundColor = badgeStyle.hoverBackground;
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.backgroundColor = badgeStyle.backgroundColor;
        }}
      >
        {alarmValue}
      </span>
    );
  };

  const getRowClassName = () => {
    return "";
  };

  // Body template for Kalan Düzeltme Süresi - color based on value and alarm status
  const kalanDuzeltmeSuresiBodyTemplate = (rowData: SlaMonitoringRow) => {
    const value = rowData.Kalan_Duzeltme_Suresi;
    const alarmStatus = rowData.Duzeltme_Alarmi;

    if (!value || value === "-") {
      return <span>{value || "-"}</span>;
    }

    // Check if the value is negative (starts with "-" or contains negative number)
    const isNegative =
      value.trim().startsWith("-") || (value.match(/-?\d+/) && parseFloat(value.replace(/[^\d.-]/g, "")) < 0);

    // Priority 1: If negative, show in red
    if (isNegative) {
      return <span style={{ color: COLORS.dangerDark, fontWeight: 600 }}>{value}</span>;
    }

    // Priority 2: Color based on alarm status
    if (alarmStatus === SLA_ALARM_STATUS.ZAMANI_VAR) {
      return <span style={{ color: COLORS.successDark, fontWeight: 600 }}>{value}</span>;
    }

    if (alarmStatus === SLA_ALARM_STATUS.KRITIK) {
      return <span style={{ color: COLORS.warningDark, fontWeight: 600 }}>{value}</span>;
    }

    if (alarmStatus === SLA_ALARM_STATUS.BEKLEMEDE) {
      return <span style={{ color: COLORS.bluegray_800, fontWeight: 600 }}>{value}</span>;
    }

    return <span>{value}</span>;
  };

  // Body template for Durum - show colored dot based on status
  const durumBodyTemplate = (rowData: SlaMonitoringRow) => {
    const durum = rowData.Durum;

    if (!durum || durum === "-") {
      return <span>{durum || "-"}</span>;
    }

    // Determine color based on Durum value
    const getDurumColor = (status: string): string => {
      const normalizedStatus = status.trim().toUpperCase();
      
      // Yeşil (success)
      if (
        normalizedStatus === "YANITLANDI" ||
        normalizedStatus === "EK SÜRE TALEBİ ONAYLANDI"
      ) {
        return COLORS.successDark || "#22c55e";
      }
      
      // Turuncu (warning)
      if (
        normalizedStatus === "YEDEK PARÇA GEREKİYOR" ||
        normalizedStatus === "EK HİZMET GEREKTİRİR" ||
        normalizedStatus === "BİRİME YÖNLENDİRİLDİ"
      ) {
        return COLORS.warningDark || "#f59e0b";
      }
      
      // Kırmızı (danger)
      if (
        normalizedStatus === "EK22 ONAYLANMADI" ||
        normalizedStatus === "EK SÜRE ONAYLANMADI" ||
        normalizedStatus === "İPTAL TALEBİ ONAYLANMADI"
      ) {
        return COLORS.dangerDark || "#ef4444";
      }
      
      // Mavi (info)
      if (
        normalizedStatus === "EK22 TALEBİ" ||
        normalizedStatus === "İPTAL TALEBİ"
      ) {
        return "#3b82f6"; // Blue color
      }
      
      // Gri (secondary)
      if (normalizedStatus === "TALEP SAHİBİ İPTALİ") {
        return COLORS.bluegray_800 || "#6b7280";
      }
      
      // Default: no color
      return "transparent";
    };

    const dotColor = getDurumColor(durum);

    return (
      <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
        {dotColor !== "transparent" && (
          <span
            style={{
              display: "inline-block",
              width: "10px",
              height: "10px",
              borderRadius: "50%",
              backgroundColor: dotColor,
              flexShrink: 0,
            }}
          />
        )}
        <span>{durum}</span>
      </div>
    );
  };

  // Create Calendar filter element for Olusturma_Zamani column
  const olusturmaZamaniFilterElement = ({
    field,
    currentValue,
    applyFilter,
  }: {
    field: string;
    currentValue: any;
    applyFilter: (field: string, value: any) => void;
  }) => {
    return (
      <Calendar
        value={selectedDateRange}
        onChange={(e) => {
          const dateRange = e.value as Date[] | null;
          setSelectedDateRange(dateRange);
          // Clear manual filter when using calendar
          setFilters((prev) => ({
            ...prev,
            Olusturma_Zamani: { value: null, matchMode: FilterMatchMode.CONTAINS },
          }));
          // Reset to first page when filtering
          setLazyParams((prev) => ({
            ...prev,
            first: 0,
          }));
        }}
        selectionMode="range"
        dateFormat="dd/mm/yy"
        showIcon
        placeholder={t("Select date range")}
        locale={language}
        style={{ width: "100%" }}
        showButtonBar
        readOnlyInput
      />
    );
  };

  // Create MultiSelect filter element for Durum column (kept for backward compatibility, but will be disabled)
  const durumFilterElement = ({
    field,
    currentValue,
    applyFilter,
  }: {
    field: string;
    currentValue: any;
    applyFilter: (field: string, value: any) => void;
  }) => {
    const selectedValues = Array.isArray(currentValue) ? currentValue : currentValue ? [currentValue] : [];
    return (
      <MultiSelect
        value={selectedValues}
        options={durumOptions}
        onChange={(e: MultiSelectChangeEvent) => applyFilter(field, e.value && e.value.length > 0 ? e.value : null)}
        placeholder={t("Select Status")}
        display="chip"
        style={{ width: "100%" }}
        filter
        showClear
        disabled={true}
      />
    );
  };

  // Create MultiSelect filter element for Servis column
  const servisFilterElement = ({
    field,
    currentValue,
    applyFilter,
  }: {
    field: string;
    currentValue: any;
    applyFilter: (field: string, value: any) => void;
  }) => {
    const selectedValues = Array.isArray(currentValue) ? currentValue : currentValue ? [currentValue] : [];
    return (
      <MultiSelect
        value={selectedValues}
        options={servisOptions}
        onChange={(e: MultiSelectChangeEvent) => applyFilter(field, e.value && e.value.length > 0 ? e.value : null)}
        placeholder={t("Select Service")}
        display="chip"
        style={{ width: "100%" }}
        filter
        showClear
      />
    );
  };

  const columns = [
    {
      field: "Duzeltme_Alarmi",
      header: t("FIX ALARM"),
      filterPlaceholder: t("Search"),
      filter: true,
      sortable: true,
      body: alarmBodyTemplate,
    },
    {
      field: "Kalan_Duzeltme_Suresi",
      header: t("REMAINING FIX DURATION"),
      filterPlaceholder: t("Search"),
      filter: true,
      sortable: true,
      body: kalanDuzeltmeSuresiBodyTemplate,
    },
    { field: "Talep_No", header: t("REQUEST NO"), filterPlaceholder: t("Search"), filter: true, sortable: true },
    { field: "Durum", header: t("STATUS"), filterPlaceholder: t("Search"), filter: true, sortable: true, body: durumBodyTemplate },
    { field: "Mahal_Kodu", header: t("AREA CODE"), filterPlaceholder: t("Search"), filter: true, sortable: true },
    { field: "Mahal_Adi", header: t("AREA NAME"), filterPlaceholder: t("Search"), filter: true, sortable: true },
    { field: "Servis", header: t("SERVICE"), filterPlaceholder: t("Search"), filter: true, sortable: true },
    {
      field: "Olusturma_Zamani",
      header: t("CREATION TIME"),
      filterPlaceholder: t("Select date range"),
      filter: true,
      sortable: true,
      body: createDateBodyTemplate<SlaMonitoringRow>("Olusturma_Zamani"),
      filterElement: olusturmaZamaniFilterElement,
    },
  ];

  // Auto-refresh options (in seconds)
  const autoRefreshOptions = [
    { label: t("5 Seconds"), value: 5 },
    { label: t("10 Seconds"), value: 10 },
    { label: t("20 Seconds"), value: 20 },
    { label: t("30 Seconds"), value: 30 },
  ];

  // Handle auto-refresh interval change
  const handleAutoRefreshChange = (value: number | null) => {
    setAutoRefreshInterval(value);
  };

  // Toggle auto-refresh on/off
  const handleToggleAutoRefresh = useCallback(() => {
    if (autoRefreshInterval === null) {
      // If disabled, enable with default 5 seconds
      setAutoRefreshInterval(5);
    } else {
      // If enabled, disable
      setAutoRefreshInterval(null);
    }
  }, [autoRefreshInterval]);

  // Handle manual refresh
  const handleManualRefresh = useCallback(() => {
    refreshData();
  }, [refreshData]);

  return (
    <>
      <SlaStatusHeader
        currentDateTime={currentDateTime}
        statusCounts={statusCounts}
        totalStatusCount={totalStatusCount}
        selectedStatus={selectedStatus}
        onStatusClick={handleStatusClick}
      />

      {/* Controls section */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          marginBottom: "16px",
          padding: "12px 16px",
          backgroundColor: "#ffffff",
          borderRadius: "8px",
          boxShadow: "0 2px 8px rgba(0, 0, 0, 0.08)",
          border: "1px solid #e9ecef",
        }}
      >
        <div 
          style={{ 
            display: "flex", 
            alignItems: "center", 
            gap: "8px",
            cursor: "pointer",
            userSelect: "none",
            padding: "6px 12px",
            borderRadius: "6px",
            transition: "all 0.2s",
            backgroundColor: autoRefreshInterval !== null ? `${COLORS.successLigth}15` : "#f8f9fa",
            border: `1px solid ${autoRefreshInterval !== null ? COLORS.successLigth : "#dee2e6"}`,
          }}
          onClick={handleToggleAutoRefresh}
          onMouseEnter={(e) => {
            e.currentTarget.style.backgroundColor = autoRefreshInterval !== null ? `${COLORS.successLigth}25` : "#e9ecef";
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.backgroundColor = autoRefreshInterval !== null ? `${COLORS.successLigth}15` : "#f8f9fa";
          }}
        >
          <i className="pi pi-cog" style={{ fontSize: "16px", color: "#495057" }}></i>
          <h3 style={{ margin: 0, fontSize: "16px", fontWeight: 600, color: "#495057" }}>{t("Auto Update")}</h3>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "6px",
              padding: "2px 8px",
              borderRadius: "12px",
              backgroundColor: autoRefreshInterval !== null ? `${COLORS.successLigth}20` : `${COLORS.dangerLight}20`,
            }}
          >
            <i 
              className={autoRefreshInterval !== null ? "pi pi-check-circle" : "pi pi-times-circle"} 
              style={{ 
                fontSize: "14px", 
                color: autoRefreshInterval !== null ? COLORS.successDark : COLORS.dangerDark 
              }}
            ></i>
            <span
              style={{
                fontSize: "13px",
                fontWeight: 600,
                color: autoRefreshInterval !== null ? COLORS.successDark : COLORS.dangerDark,
              }}
            >
              {autoRefreshInterval !== null ? t("Active") : t("Inactive")}
            </span>
          </div>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
          <div style={{ position: "relative", display: "inline-block", minWidth: "150px" }}>
            <i 
              className="pi pi-clock" 
              style={{ 
                position: "absolute", 
                left: "12px", 
                top: "50%", 
                transform: "translateY(-50%)", 
                fontSize: "14px", 
                color: "#495057",
                zIndex: 1,
                pointerEvents: "none"
              }}
            ></i>
            <Dropdown
              value={autoRefreshInterval}
              options={autoRefreshOptions}
              onChange={(e) => handleAutoRefreshChange(e.value)}
              placeholder={t("5 Seconds")}
              style={{ minWidth: "150px", paddingLeft: "36px" }}
              optionLabel="label"
              optionValue="value"
              itemTemplate={(option) => {
                return (
                  <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                    <i className="pi pi-clock" style={{ fontSize: "14px", color: "#495057" }}></i>
                    <span>{option.label}</span>
                  </div>
                );
              }}
            />
          </div>
          <Button
            icon="pi pi-refresh"
            onClick={handleManualRefresh}
            label={t("Refresh Now")}
            className="p-button-primary"
            style={{ minWidth: "140px" }}
            loading={slaMonitoringLoading}
          />
        </div>
      </div>

      <ReportTable
        data={data}
        columns={columns}
        filters={filters}
        onFiltersChange={setFilters}
        rows={lazyParams.rows}
        totalRecords={slaMonitoringData?.analytical_SLA_Gozlem_aggregate?.aggregate?.count || 0}
        first={lazyParams.first}
        onPageChange={onPageChange}
        loading={slaMonitoringLoading}
        rowClassName={getRowClassName}
        storageKey="SlaMonitoring02_visibleColumns"
        exportGraphqlQuery={exportGraphqlQuery}
        exportGraphqlVariables={exportGraphqlVariables}
        exportApiClient={exportApiClient}
        filterElements={
          <FilterGroup>
            <FilterMultiSelect
              value={selectedDurum}
              options={DURUM_OPTIONS}
              onChange={handleDurumChange}
              placeholder={t("Select Status")}
              minWidth={FILTER_CONFIG.DURUM.MIN_WIDTH}
              maxWidth={FILTER_CONFIG.DURUM.MAX_WIDTH}
              panelMaxWidth={FILTER_CONFIG.DURUM.PANEL_MAX_WIDTH}
              flexGrow={FILTER_CONFIG.DURUM.FLEX_GROW}
              testId="durum-filter"
            />
            <FilterMultiSelect
              value={selectedServis}
              options={servisOptions.length > 0 ? servisOptions : SERVIS_OPTIONS}
              onChange={handleServisChange}
              placeholder={t("Select Service")}
              minWidth={FILTER_CONFIG.SERVIS.MIN_WIDTH}
              maxWidth={FILTER_CONFIG.SERVIS.MAX_WIDTH}
              panelMaxWidth={FILTER_CONFIG.SERVIS.PANEL_MAX_WIDTH}
              flexGrow={FILTER_CONFIG.SERVIS.FLEX_GROW}
              testId="servis-filter"
            />
          </FilterGroup>
        }
      />
    </>
  );
};
export default SlaMonitoring02;
