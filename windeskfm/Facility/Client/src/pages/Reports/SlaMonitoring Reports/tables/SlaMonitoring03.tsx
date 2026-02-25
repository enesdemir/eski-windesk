import React, { useState, useEffect, useMemo } from "react";
import { FilterMatchMode } from "primereact/api";
import type { DataTableFilterMeta } from "primereact/datatable";
import ReportTable from "../../ReportTable";
import { useAnalytical_Sla_GozlemLazyQuery, useAnalytical_Sla_GozlemQuery } from "@/graphql/queries/hasura/slaMonitoringReports.queries.general.hooks";
import type { Analytical_Sla_Gozlem } from "@/graphql/types/hasura.types.d";
import { t } from "i18next";
import { useLazyParams } from "@/hooks/useLazyParams";

export const SlaMonitoring03 = () => {
  const { lazyParams, setLazyParams } = useLazyParams();

  const [getSlaMonitoringData, { data: slaMonitoringData, loading: slaMonitoringLoading, error: slaMonitoringError }] =
    useAnalytical_Sla_GozlemLazyQuery();

  useEffect(() => {
    if (slaMonitoringError) {
      console.error("SLA Monitoring Query Error:", slaMonitoringError);
    }
  }, [slaMonitoringError]);

  useEffect(() => {
    getSlaMonitoringData({
      variables: {
        limit: lazyParams.rows,
        offset: lazyParams.first,
        where: {
          Duzeltme_Alarmi: {
            _eq: "KAPALI"
          }
        },
      },
    });
  }, [lazyParams.rows, lazyParams.first]);

  const { data: exportSlaMonitoringData, loading: exportSlaMonitoringLoading, error: exportSlaMonitoringError } =
    useAnalytical_Sla_GozlemQuery({
      variables: {
        where: {},
      },
    });

  const [filters, setFilters] = useState<DataTableFilterMeta>({
    Talep_No: { value: null, matchMode: FilterMatchMode.CONTAINS },
    Olay: { value: null, matchMode: FilterMatchMode.CONTAINS },
    Konu: { value: null, matchMode: FilterMatchMode.CONTAINS },
    Mahal_Kodu: { value: null, matchMode: FilterMatchMode.CONTAINS },
    Mahal_Adi: { value: null, matchMode: FilterMatchMode.CONTAINS },
    Servis: { value: null, matchMode: FilterMatchMode.CONTAINS },
    Olusturan_Kisi: { value: null, matchMode: FilterMatchMode.CONTAINS },
    Kok_Neden_Aciklamasi: { value: null, matchMode: FilterMatchMode.CONTAINS },
  });

  const data = useMemo(() => {
    if (!slaMonitoringData?.analytical_SLA_Gozlem) return [];
    return slaMonitoringData.analytical_SLA_Gozlem.map((item: Analytical_Sla_Gozlem) => ({
      Talep_No: item.Talep_No || "-",
      Olay: item.Olay || "-",
      Konu: item.Konu || "-",
      Mahal_Kodu: item.Mahal_Kodu || "-",
      Mahal_Adi: item.Mahal_Adi || "-",
      Servis: item.Servis || "-",
      Olusturan_Kisi: item.Olusturan_Kisi || "-",
      Kok_Neden_Aciklamasi: item.Kok_Neden_Aciklamasi || "-",
    }));
  }, [slaMonitoringData]);

  const ExportTableData = useMemo(() => {
    if (!exportSlaMonitoringData?.analytical_SLA_Gozlem) return [];
    return exportSlaMonitoringData.analytical_SLA_Gozlem.map((item: Analytical_Sla_Gozlem) => ({
      Talep_No: item.Talep_No || "-",
      Olay: item.Olay || "-",
      Konu: item.Konu || "-",
      Mahal_Kodu: item.Mahal_Kodu || "-",
      Mahal_Adi: item.Mahal_Adi || "-",
      Servis: item.Servis || "-",
      Olusturan_Kisi: item.Olusturan_Kisi || "-",
      Kok_Neden_Aciklamasi: item.Kok_Neden_Aciklamasi || "-",
    }));
  }, [exportSlaMonitoringData]);

  const columns = [
    { field: "Talep_No", header: t("Request Number"), filterPlaceholder: t("Search"), filter: false },
    { field: "Olay", header: t("Case"), filterPlaceholder: t("Search"), filter: false },
    { field: "Konu", header: t("Subject"), filterPlaceholder: t("Search"), filter: false },
    { field: "Mahal_Kodu", header: t("Space Code"), filterPlaceholder: t("Search"), filter: false },
    { field: "Mahal_Adi", header: t("Space Name"), filterPlaceholder: t("Search"), filter: false },
    { field: "Servis", header: t("Service"), filterPlaceholder: t("Search"), filter: false },
    { field: "Olusturan_Kisi", header: t("Created By"), filterPlaceholder: t("Search"), filter: false },
    { field: "Kok_Neden_Aciklamasi", header: t("Root Cause Description"), filterPlaceholder: t("Search"), filter: false },
  ];

  return (
    <ReportTable
      title={t("Kapalı SLA Talepleri")}
      data={data}
    columns={columns}
    filters={filters}
    rows={5}
    exportData={data}
    storageKey="SlaMonitoring03_visibleColumns"
  />
  );
};
export default SlaMonitoring03;
