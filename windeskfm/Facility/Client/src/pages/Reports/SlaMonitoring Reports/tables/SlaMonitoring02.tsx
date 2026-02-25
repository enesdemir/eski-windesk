/**
 * SlaMonitoring02 - Production-Ready Refactored Version
 * 
 * This component displays SLA monitoring reports with filtering, auto-refresh, and export capabilities.
 * 
 * Improvements:
 * - Comprehensive error handling
 * - Performance optimizations
 * - Better code organization
 * - Type safety improvements
 * - Memory leak prevention
 */

import React, { useState, useEffect, useMemo, useCallback, useRef } from "react";
import { FilterMatchMode } from "primereact/api";
import type { DataTableFilterMeta } from "primereact/datatable";
import { MultiSelect } from "primereact/multiselect";
import type { MultiSelectChangeEvent } from "primereact/multiselect";
import { Button } from "primereact/button";
import { Dropdown } from "primereact/dropdown";
import { Calendar } from "primereact/calendar";
import axios from "axios";
import { t } from "i18next";
import { useLazyParams } from "@/hooks/useLazyParams";
import { useAppSelector } from "@/app/hook";
import useToast from "@/hooks/useToast";
import { COLORS } from "@/values/colors";

import { ReportTable } from "../../../../components/ReportTable/ReportTable";
import {
  useAnalytical_Sla_GozlemLazyQuery,
  useAnalytical_Sla_Gozlem_StatusCountsLazyQuery,
  useAnalytical_Sla_Gozlem_Distinct_DurumLazyQuery,
  useAnalytical_Sla_Gozlem_Distinct_ServisLazyQuery,
} from "@/graphql/queries/hasura/slaMonitoringReports.queries.general.hooks";
import type { Analytical_Sla_Gozlem, Analytical_Sla_Gozlem_Bool_Exp } from "@/graphql/types/hasura.types.d";
import type { ApiClient } from "@/components/ReportTable/hooks/useReportTableExport";
import { SLA_ALARM_STATUS } from "@/constants/slaAlarmStatus";
import { FilterMultiSelect } from "../components/FilterMultiSelect";
import { FilterGroup } from "../components/FilterGroup";
import { SlaStatusHeader } from "../components/SlaStatusHeader";
import { DURUM_OPTIONS, SERVIS_OPTIONS, FILTER_CONFIG } from "../constants/filterOptions";
import { createDateBodyTemplate } from "@/utils/dateFormat.utils";

// Import refactored helpers and types
import {
  EXPORT_MAX_LIMIT,
  DEFAULT_AUTO_REFRESH_INTERVAL_SECONDS,
  AUTO_REFRESH_OPTIONS,
  DATE_FORMAT,
  ERROR_MESSAGES,
  EMPTY_STRING_PLACEHOLDER,
} from "./constants";
import { formatDateTime } from "./helpers/dateHelpers";
import { getExportGraphqlQuery } from "./helpers/queryHelpers";
import { getErrorMessage, logError } from "./helpers/errorHandlers";
import { alarmBodyTemplate, kalanDuzeltmeSuresiBodyTemplate, durumBodyTemplate } from "./helpers/bodyTemplates";
import { useFilterSync } from "./hooks/useFilterSync";
import { useWhereClause } from "./hooks/useWhereClause";
import type { PageChangeEvent, SlaMonitoringRow } from "./types";

/**
 * Build status counts query variables
 */
const buildStatusCountsVariables = (): {
  zamaniVarWhere: Analytical_Sla_Gozlem_Bool_Exp;
  kritikWhere: Analytical_Sla_Gozlem_Bool_Exp;
  zamaniGecmisWhere: Analytical_Sla_Gozlem_Bool_Exp;
  beklemedeWhere: Analytical_Sla_Gozlem_Bool_Exp;
  yanitlamaSurecindeWhere: Analytical_Sla_Gozlem_Bool_Exp;
} => {
  const baseWhere: Partial<Analytical_Sla_Gozlem_Bool_Exp> = {
    Duzeltme_Alarmi: {
      _neq: SLA_ALARM_STATUS.KAPALI,
    },
  };

  return {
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
  };
};

/**
 * Initial filter state
 */
const getInitialFilters = (): DataTableFilterMeta => ({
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

export const SlaMonitoring02 = () => {
  // Redux state
  const { lazyParams, setLazyParams } = useLazyParams();
  const workspaceId = useAppSelector((state) => state.defaultWorkSpace.items.id);
  const { httpHeaders } = useAppSelector((state) => state.auth);
  const language = useAppSelector((state) => state.language.language);
  const { toast } = useToast();

  // GraphQL queries
  const [getSlaMonitoringData, { data: slaMonitoringData, loading: slaMonitoringLoading, error: slaMonitoringError }] =
    useAnalytical_Sla_GozlemLazyQuery();

  const [getStatusCounts, { data: statusCountsData, error: statusCountsError }] =
    useAnalytical_Sla_Gozlem_StatusCountsLazyQuery();

  const [getDistinctDurum, { data: distinctDurumData, error: distinctDurumError }] =
    useAnalytical_Sla_Gozlem_Distinct_DurumLazyQuery();

  const [getDistinctServis, { data: distinctServisData, error: distinctServisError }] =
    useAnalytical_Sla_Gozlem_Distinct_ServisLazyQuery();

  // Local state
  const [filters, setFilters] = useState<DataTableFilterMeta>(getInitialFilters());
  const [currentDateTime, setCurrentDateTime] = useState<string>("");
  const [selectedStatus, setSelectedStatus] = useState<string | null>(null);
  const [selectedDurum, setSelectedDurum] = useState<string[]>([]);
  const [selectedServis, setSelectedServis] = useState<string[]>([]);
  const [selectedDateRange, setSelectedDateRange] = useState<Date[] | null>(null);
  const [autoRefreshInterval, setAutoRefreshInterval] = useState<number | null>(
    DEFAULT_AUTO_REFRESH_INTERVAL_SECONDS
  );

  // Refs
  const refreshIntervalRef = useRef<NodeJS.Timeout | null>(null);

  // Build where clause using custom hook
  const whereClause = useWhereClause({
    filters,
    selectedStatus,
    selectedDurum,
    selectedServis,
    selectedDateRange,
  });

  // Memoized date formatter
  const formatDateTimeMemoized = useCallback(
    (date: Date): string => formatDateTime(date, language || "tr"),
    [language]
  );

  // Set current date and time
  useEffect(() => {
    setCurrentDateTime(formatDateTimeMemoized(new Date()));
  }, [formatDateTimeMemoized]);

  // Error handling: Show errors to user
  useEffect(() => {
    if (slaMonitoringError) {
      const errorMessage = getErrorMessage(slaMonitoringError);
      logError(slaMonitoringError, "SlaMonitoringData");
      toast?.current?.show({
        severity: "error",
        summary: t("Error"),
        detail: t(ERROR_MESSAGES.FETCH_DATA_FAILED),
        life: 5000,
      });
    }
  }, [slaMonitoringError, toast]);

  useEffect(() => {
    if (statusCountsError) {
      logError(statusCountsError, "StatusCounts");
      // Don't show toast for status counts error as it's not critical
    }
  }, [statusCountsError]);

  useEffect(() => {
    if (distinctDurumError) {
      logError(distinctDurumError, "DistinctDurum");
    }
  }, [distinctDurumError]);

  useEffect(() => {
    if (distinctServisError) {
      logError(distinctServisError, "DistinctServis");
    }
  }, [distinctServisError]);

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
    }).catch((error) => {
      logError(error, "getDistinctDurum");
    });

    getDistinctServis({
      variables: {
        where: baseWhere as Analytical_Sla_Gozlem_Bool_Exp,
      },
    }).catch((error) => {
      logError(error, "getDistinctServis");
    });
  }, [getDistinctDurum, getDistinctServis]);

  // Extract unique Durum values
  const durumOptions = useMemo(() => {
    if (!distinctDurumData?.analytical_SLA_Gozlem) return [];
    const uniqueValues = distinctDurumData.analytical_SLA_Gozlem
      .map((item) => item.Durum)
      .filter((value): value is string => value !== null && value !== undefined && value !== EMPTY_STRING_PLACEHOLDER)
      .filter((value, index, self) => self.indexOf(value) === index)
      .sort();
    return uniqueValues;
  }, [distinctDurumData]);

  // Extract unique Servis values
  const servisOptions = useMemo(() => {
    if (!distinctServisData?.analytical_SLA_Gozlem) return [];
    const uniqueValues = distinctServisData.analytical_SLA_Gozlem
      .map((item) => item.Servis)
      .filter((value): value is string => value !== null && value !== undefined && value !== EMPTY_STRING_PLACEHOLDER)
      .filter((value, index, self) => self.indexOf(value) === index)
      .sort();
    return uniqueValues;
  }, [distinctServisData]);

  // Stable refresh function - separated concerns
  const refreshMainData = useCallback(() => {
    getSlaMonitoringData({
      variables: {
        limit: lazyParams.rows,
        offset: lazyParams.first,
        where: whereClause,
      },
    }).catch((error) => {
      logError(error, "refreshMainData");
      toast?.current?.show({
        severity: "error",
        summary: t("Error"),
        detail: t(ERROR_MESSAGES.FETCH_DATA_FAILED),
        life: 5000,
      });
    });
  }, [lazyParams.rows, lazyParams.first, whereClause, getSlaMonitoringData, toast]);

  const refreshStatusCounts = useCallback(() => {
    getStatusCounts({
      variables: buildStatusCountsVariables(),
    }).catch((error) => {
      logError(error, "refreshStatusCounts");
    });
  }, [getStatusCounts]);

  // Combined refresh function
  const refreshData = useCallback(() => {
    refreshMainData();
    refreshStatusCounts();
    setCurrentDateTime(formatDateTimeMemoized(new Date()));
  }, [refreshMainData, refreshStatusCounts, formatDateTimeMemoized]);

  // Initial data load
  useEffect(() => {
    refreshMainData();
  }, [refreshMainData]);

  // Initial status counts load
  useEffect(() => {
    refreshStatusCounts();
  }, [refreshStatusCounts]);

  // Auto-refresh effect - FIXED: removed refreshData from dependencies to prevent memory leak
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
    const intervalId = setInterval(() => {
      refreshData();
    }, autoRefreshInterval * 1000);

    refreshIntervalRef.current = intervalId;

    // Cleanup function
    return () => {
      if (refreshIntervalRef.current) {
        clearInterval(refreshIntervalRef.current);
        refreshIntervalRef.current = null;
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [autoRefreshInterval]); // Only depend on autoRefreshInterval, not refreshData

  // Transform data
  const data = useMemo<SlaMonitoringRow[]>(() => {
    if (!slaMonitoringData?.analytical_SLA_Gozlem) return [];
    return slaMonitoringData.analytical_SLA_Gozlem.map((item: Analytical_Sla_Gozlem) => ({
      Talep_No: String(item.Talep_No ?? EMPTY_STRING_PLACEHOLDER),
      Durum: String(item.Durum ?? EMPTY_STRING_PLACEHOLDER),
      Mahal_Kodu: String(item.Mahal_Kodu ?? EMPTY_STRING_PLACEHOLDER),
      Mahal_Adi: String(item.Mahal_Adi ?? EMPTY_STRING_PLACEHOLDER),
      Servis: String(item.Servis ?? EMPTY_STRING_PLACEHOLDER),
      Olusturma_Zamani: String(item.Olusturma_Zamani ?? EMPTY_STRING_PLACEHOLDER),
      Hedef_Duzeltme_Suresi: String(item.Hedef_Duzeltme_Suresi ?? EMPTY_STRING_PLACEHOLDER),
      Kalan_Duzeltme_Suresi: String(item.Kalan_Duzeltme_Suresi ?? EMPTY_STRING_PLACEHOLDER),
      Duzeltme_Alarmi: String(item.Duzeltme_Alarmi ?? EMPTY_STRING_PLACEHOLDER),
    }));
  }, [slaMonitoringData]);

  // Calculate status counts
  const statusCounts = useMemo(() => {
    return {
      [SLA_ALARM_STATUS.YANITLAMA_SURECINDE]: statusCountsData?.yanitlamaSurecinde?.aggregate?.count || 0,
      [SLA_ALARM_STATUS.ZAMANI_VAR]: statusCountsData?.zamaniVar?.aggregate?.count || 0,
      [SLA_ALARM_STATUS.KRITIK]: statusCountsData?.kritik?.aggregate?.count || 0,
      [SLA_ALARM_STATUS.ZAMANI_GECMIS]: statusCountsData?.zamaniGecmis?.aggregate?.count || 0,
      [SLA_ALARM_STATUS.BEKLEMEDE]: statusCountsData?.beklemede?.aggregate?.count || 0,
    } as Record<string, number>;
  }, [statusCountsData]);

  // Calculate total count
  const totalStatusCount = useMemo(() => {
    return Object.values(statusCounts).reduce((sum, count) => sum + count, 0) || 1;
  }, [statusCounts]);

  // Export configuration
  const exportGraphqlQuery = useMemo(() => getExportGraphqlQuery(), []);

  const exportGraphqlVariables = useMemo(
    () => ({
      limit: EXPORT_MAX_LIMIT,
      offset: 0,
      where: whereClause,
    }),
    [whereClause]
  );

  // Export API client with error handling
  const exportApiClient = useMemo<ApiClient>(
    () => ({
      post: async (url: string, body: unknown) => {
        try {
          const response = await axios.post(url, body, {
            headers: {
              ...httpHeaders,
              ...(workspaceId && { workSpaceId: `${workspaceId}` }),
              "Content-Type": "application/json",
            },
          });
          return response.data;
        } catch (error) {
          logError(error, "exportApiClient");
          toast?.current?.show({
            severity: "error",
            summary: t("Error"),
            detail: t(ERROR_MESSAGES.EXPORT_FAILED),
            life: 5000,
          });
          throw error; // Re-throw to let ReportTable handle it
        }
      },
    }),
    [httpHeaders, workspaceId, toast]
  );

  // Event handlers
  const onPageChange = useCallback((event: PageChangeEvent) => {
    setLazyParams((prev) => ({ ...prev, ...event }));
  }, [setLazyParams]);

  const handleStatusClick = useCallback(
    (statusLabel: string) => {
      if (selectedStatus === statusLabel) {
        setSelectedStatus(null);
        setFilters((prev) => ({
          ...prev,
          Duzeltme_Alarmi: { value: null, matchMode: FilterMatchMode.CONTAINS },
        }));
      } else {
        setSelectedStatus(statusLabel);
        setFilters((prev) => ({
          ...prev,
          Duzeltme_Alarmi: { value: null, matchMode: FilterMatchMode.CONTAINS },
        }));
      }
      setLazyParams((prev) => ({ ...prev, first: 0 }));
    },
    [selectedStatus, setLazyParams]
  );

  // Clear selected status when manual filter is changed
  useEffect(() => {
    const duzeltmeAlarmiFilter = filters.Duzeltme_Alarmi;
    if (
      duzeltmeAlarmiFilter &&
      typeof duzeltmeAlarmiFilter === "object" &&
      "value" in duzeltmeAlarmiFilter &&
      duzeltmeAlarmiFilter.value !== null &&
      String(duzeltmeAlarmiFilter.value).trim() !== "" &&
      selectedStatus !== null
    ) {
      setSelectedStatus(null);
    }
  }, [filters.Duzeltme_Alarmi, selectedStatus]);

  // Use filter sync hooks
  useFilterSync(filters.Durum, selectedDurum, setSelectedDurum);
  useFilterSync(filters.Servis, selectedServis, setSelectedServis);

  const handleDurumChange = useCallback(
    (value: string[] | null) => {
      setSelectedDurum(value || []);
      setFilters((prev) => ({
        ...prev,
        Durum: { value: null, matchMode: FilterMatchMode.CONTAINS },
      }));
      setLazyParams((prev) => ({ ...prev, first: 0 }));
    },
    [setLazyParams]
  );

  const handleServisChange = useCallback(
    (value: string[] | null) => {
      setSelectedServis(value || []);
      setFilters((prev) => ({
        ...prev,
        Servis: { value: null, matchMode: FilterMatchMode.CONTAINS },
      }));
      setLazyParams((prev) => ({ ...prev, first: 0 }));
    },
    [setLazyParams]
  );

  // Clear selected date range when manual filter is changed
  useEffect(() => {
    const olusturmaZamaniFilter = filters.Olusturma_Zamani;
    if (
      olusturmaZamaniFilter &&
      typeof olusturmaZamaniFilter === "object" &&
      "value" in olusturmaZamaniFilter &&
      olusturmaZamaniFilter.value !== null &&
      String(olusturmaZamaniFilter.value).trim() !== "" &&
      selectedDateRange !== null
    ) {
      setSelectedDateRange(null);
    }
  }, [filters.Olusturma_Zamani, selectedDateRange]);

  // Filter elements
  const olusturmaZamaniFilterElement = useCallback(
    ({
      field,
      currentValue,
      applyFilter,
    }: {
      field: string;
      currentValue: unknown;
      applyFilter: (field: string, value: unknown) => void;
    }) => {
      return (
        <Calendar
          value={selectedDateRange}
          onChange={(e) => {
            const dateRange = e.value as Date[] | null;
            setSelectedDateRange(dateRange);
            setFilters((prev) => ({
              ...prev,
              Olusturma_Zamani: { value: null, matchMode: FilterMatchMode.CONTAINS },
            }));
            setLazyParams((prev) => ({ ...prev, first: 0 }));
          }}
          selectionMode="range"
          dateFormat={DATE_FORMAT}
          showIcon
          placeholder={t("Select date range")}
          locale={language}
          style={{ width: "100%" }}
          showButtonBar
          readOnlyInput
        />
      );
    },
    [selectedDateRange, language, setLazyParams]
  );

  const durumFilterElement = useCallback(
    ({
      field,
      currentValue,
      applyFilter,
    }: {
      field: string;
      currentValue: unknown;
      applyFilter: (field: string, value: unknown) => void;
    }) => {
      const selectedValues = Array.isArray(currentValue) ? currentValue : currentValue ? [currentValue] : [];
      return (
        <MultiSelect
          value={selectedValues}
          options={durumOptions}
          onChange={(e: MultiSelectChangeEvent) =>
            applyFilter(field, e.value && e.value.length > 0 ? e.value : null)
          }
          placeholder={t("Select Status")}
          display="chip"
          style={{ width: "100%" }}
          filter
          showClear
          disabled={true}
        />
      );
    },
    [durumOptions]
  );

  const servisFilterElement = useCallback(
    ({
      field,
      currentValue,
      applyFilter,
    }: {
      field: string;
      currentValue: unknown;
      applyFilter: (field: string, value: unknown) => void;
    }) => {
      const selectedValues = Array.isArray(currentValue) ? currentValue : currentValue ? [currentValue] : [];
      return (
        <MultiSelect
          value={selectedValues}
          options={servisOptions}
          onChange={(e: MultiSelectChangeEvent) =>
            applyFilter(field, e.value && e.value.length > 0 ? e.value : null)
          }
          placeholder={t("Select Service")}
          display="chip"
          style={{ width: "100%" }}
          filter
          showClear
        />
      );
    },
    [servisOptions]
  );

  // Columns configuration - memoized
  const columns = useMemo(
    () => [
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
      {
        field: "Talep_No",
        header: t("REQUEST NO"),
        filterPlaceholder: t("Search"),
        filter: true,
        sortable: true,
      },
      {
        field: "Durum",
        header: t("STATUS"),
        filterPlaceholder: t("Search"),
        filter: true,
        sortable: true,
        body: durumBodyTemplate,
      },
      {
        field: "Mahal_Kodu",
        header: t("AREA CODE"),
        filterPlaceholder: t("Search"),
        filter: true,
        sortable: true,
      },
      {
        field: "Mahal_Adi",
        header: t("AREA NAME"),
        filterPlaceholder: t("Search"),
        filter: true,
        sortable: true,
      },
      {
        field: "Servis",
        header: t("SERVICE"),
        filterPlaceholder: t("Search"),
        filter: true,
        sortable: true,
      },
      {
        field: "Olusturma_Zamani",
        header: t("CREATION TIME"),
        filterPlaceholder: t("Select date range"),
        filter: true,
        sortable: true,
        body: createDateBodyTemplate<SlaMonitoringRow>("Olusturma_Zamani"),
        filterElement: olusturmaZamaniFilterElement,
      },
    ],
    [olusturmaZamaniFilterElement]
  );

  // Auto-refresh options - memoized with translation
  const autoRefreshOptions = useMemo(
    () =>
      AUTO_REFRESH_OPTIONS.map((option) => ({
        label: t(option.label),
        value: option.value,
      })),
    []
  );

  const handleAutoRefreshChange = useCallback((value: number | null) => {
    setAutoRefreshInterval(value);
  }, []);

  const handleToggleAutoRefresh = useCallback(() => {
    if (autoRefreshInterval === null) {
      setAutoRefreshInterval(DEFAULT_AUTO_REFRESH_INTERVAL_SECONDS);
    } else {
      setAutoRefreshInterval(null);
    }
  }, [autoRefreshInterval]);

  const handleManualRefresh = useCallback(() => {
    refreshData();
  }, [refreshData]);

  const getRowClassName = useCallback(() => "", []);

  // Inline styles - could be moved to CSS modules or styled-components
  const controlsContainerStyle: React.CSSProperties = {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: "16px",
    padding: "12px 16px",
    backgroundColor: "#ffffff",
    borderRadius: "8px",
    boxShadow: "0 2px 8px rgba(0, 0, 0, 0.08)",
    border: "1px solid #e9ecef",
  };

  const autoRefreshToggleStyle: React.CSSProperties = {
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
  };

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
      <div style={controlsContainerStyle}>
        <div
          style={autoRefreshToggleStyle}
          onClick={handleToggleAutoRefresh}
          onMouseEnter={(e) => {
            e.currentTarget.style.backgroundColor =
              autoRefreshInterval !== null ? `${COLORS.successLigth}25` : "#e9ecef";
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.backgroundColor =
              autoRefreshInterval !== null ? `${COLORS.successLigth}15` : "#f8f9fa";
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
              backgroundColor:
                autoRefreshInterval !== null ? `${COLORS.successLigth}20` : `${COLORS.dangerLight}20`,
            }}
          >
            <i
              className={autoRefreshInterval !== null ? "pi pi-check-circle" : "pi pi-times-circle"}
              style={{
                fontSize: "14px",
                color: autoRefreshInterval !== null ? COLORS.successDark : COLORS.dangerDark,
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
                pointerEvents: "none",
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

