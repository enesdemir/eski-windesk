import React, { useState, useEffect, useMemo } from "react";
import { FilterMatchMode } from "primereact/api";
import type { DataTableFilterMeta } from "primereact/datatable";
import ReportTable from "../../ReportTable";
import { useAnalytical_Sla_Tetikleme_KosullariLazyQuery, useAnalytical_Sla_Tetikleme_KosullariQuery } from "@/graphql/queries/hasura/slaTriggeringConditions.queries.general.hooks";
import type { Analytical_Sla_Tetikleme_Kosullari } from "@/graphql/types/hasura.types.d";
import { t } from "i18next";
import { useLazyParams } from "@/hooks/useLazyParams";

export const SlaTriggeringConditions = () => {
  const { lazyParams, setLazyParams } = useLazyParams();

  const [getSlaTriggeringConditionsData, { data: slaTriggeringConditionsData, loading: slaTriggeringConditionsLoading, error: slaTriggeringConditionsError }] =
    useAnalytical_Sla_Tetikleme_KosullariLazyQuery();

  const [filters, setFilters] = useState<DataTableFilterMeta>({
    Hizmet: { value: null, matchMode: FilterMatchMode.CONTAINS },
    Olay: { value: null, matchMode: FilterMatchMode.CONTAINS },
    Olay_Kodu: { value: null, matchMode: FilterMatchMode.CONTAINS },
    SLA: { value: null, matchMode: FilterMatchMode.CONTAINS },
    Servis: { value: null, matchMode: FilterMatchMode.CONTAINS },
  });

  // Build where clause based on filters
  const whereClause = useMemo(() => {
    const where: any = {};
    
    // Helper function to add filter for a field
    const addFilter = (fieldName: string, filter: any) => {
      if (
        filter &&
        "value" in filter &&
        filter.value !== null &&
        String(filter.value).trim() !== ""
      ) {
        const filterValue = String(filter.value).trim();
        where[fieldName] = {
          i_like: `%${filterValue}%`,
        };
      }
    };

    // Add filters for all columns
    addFilter("Hizmet", filters.Hizmet);
    addFilter("Olay", filters.Olay);
    addFilter("Olay_Kodu", filters.Olay_Kodu);
    addFilter("SLA", filters.SLA);
    addFilter("Servis", filters.Servis);

    return where;
  }, [
    filters.Hizmet,
    filters.Olay,
    filters.Olay_Kodu,
    filters.SLA,
    filters.Servis,
  ]);

  useEffect(() => {
    getSlaTriggeringConditionsData({
      variables: {
        limit: lazyParams.rows,
        offset: lazyParams.first,
        where: whereClause,
      },
    });
  }, [lazyParams.rows, lazyParams.first, whereClause, getSlaTriggeringConditionsData]);

  const { data: exportSlaTriggeringConditionsData, loading: exportSlaTriggeringConditionsLoading, error: exportSlaTriggeringConditionsError } =
    useAnalytical_Sla_Tetikleme_KosullariQuery({
      variables: {
        where: whereClause,
      },
      fetchPolicy: "network-only",
      errorPolicy: "all",
    });

  const data = useMemo(() => {
    if (!slaTriggeringConditionsData?.analytical_Sla_Tetikleme_Kosullari) return [];
    return slaTriggeringConditionsData.analytical_Sla_Tetikleme_Kosullari.map((item: Analytical_Sla_Tetikleme_Kosullari) => ({
      Hizmet: item.Hizmet || "-",
      Olay: item.Olay || "-",
      Olay_Kodu: item.Olay_Kodu || "-",
      SLA: item.SLA || "-",
      Servis: item.Servis || "-",
    }));
  }, [slaTriggeringConditionsData]);

  const ExportTableData = useMemo(() => {
    if (!exportSlaTriggeringConditionsData?.analytical_Sla_Tetikleme_Kosullari) return [];
    return exportSlaTriggeringConditionsData.analytical_Sla_Tetikleme_Kosullari.map((item: Analytical_Sla_Tetikleme_Kosullari) => ({
      Hizmet: item.Hizmet || "-",
      Olay: item.Olay || "-",
      Olay_Kodu: item.Olay_Kodu || "-",
      SLA: item.SLA || "-",
      Servis: item.Servis || "-",
    }));
  }, [exportSlaTriggeringConditionsData]);

  const columns = [
    { field: "Hizmet", header: t("Service"), filterPlaceholder: t("Search"), filter: true },
    { field: "Olay", header: t("Case"), filterPlaceholder: t("Search"), filter: true },
    { field: "Olay_Kodu", header: t("Case Code"), filterPlaceholder: t("Search"), filter: true },
    { field: "SLA", header: t("SLA"), filterPlaceholder: t("Search"), filter: true },
    { field: "Servis", header: t("Service"), filterPlaceholder: t("Search"), filter: true },
  ];

  const onPageChange = (event: any) => {
    setLazyParams((prev: any) => ({
      ...prev,
      first: event.first,
      rows: event.rows,
      page: event.page,
    }));
  };

  return (
    <ReportTable
      title={t("SLA Triggering Conditions")}
      data={data}
      columns={columns}
      filters={filters}
      onFiltersChange={setFilters}
      rows={lazyParams.rows}
      totalRecords={slaTriggeringConditionsData?.analytical_Sla_Tetikleme_Kosullari_aggregate?.aggregate?.count || 0}
      first={lazyParams.first}
      onPage={onPageChange}
      onPageChange={onPageChange}
      loading={slaTriggeringConditionsLoading}
      exportData={ExportTableData}
        storageKey="SlaTriggeringConditions_visibleColumns"
    />
  );
};
export default SlaTriggeringConditions;

