import React, { useState, useEffect, useMemo } from "react";
import { FilterMatchMode } from "primereact/api";
import type { DataTableFilterMeta } from "primereact/datatable";
import ReportTable from "../../ReportTable";
import { useAnalytical_Sla_GozlemLazyQuery, useAnalytical_Sla_GozlemQuery } from "@/graphql/queries/hasura/slaMonitoringReports.queries.general.hooks";
import type { Analytical_Sla_Gozlem } from "@/graphql/types/hasura.types.d";
import { t } from "i18next";
import { useLazyParams } from "@/hooks/useLazyParams";
import moment from "moment-timezone";

export const SlaMonitoring01 = () => {
  const { lazyParams, setLazyParams } = useLazyParams();

  const [getSlaMonitoringData, { data: slaMonitoringData, loading: slaMonitoringLoading, error: slaMonitoringError }] =
    useAnalytical_Sla_GozlemLazyQuery();

  useEffect(() => {
    getSlaMonitoringData({
      variables: {
        limit: lazyParams.rows,
        offset: lazyParams.first,
        where: {},
      },
    });
  }, [lazyParams.rows, lazyParams.first, getSlaMonitoringData]);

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
    Durum: { value: null, matchMode: FilterMatchMode.CONTAINS },
    Mahal_Kodu: { value: null, matchMode: FilterMatchMode.CONTAINS },
    Mahal_Adi: { value: null, matchMode: FilterMatchMode.CONTAINS },
    Servis: { value: null, matchMode: FilterMatchMode.CONTAINS },
    Olusturan_Kisi: { value: null, matchMode: FilterMatchMode.CONTAINS },
    Olusturma_Zamani: { value: null, matchMode: FilterMatchMode.CONTAINS },
    Hedef_Duzeltme_Suresi: { value: null, matchMode: FilterMatchMode.CONTAINS },
    Kalan_Duzeltme_Suresi: { value: null, matchMode: FilterMatchMode.CONTAINS },
    Duzeltme_Alarmi: { value: null, matchMode: FilterMatchMode.CONTAINS },
    Kok_Neden_Aciklamasi: { value: null, matchMode: FilterMatchMode.CONTAINS },
  });

  const data = useMemo(() => {
    if (!slaMonitoringData?.analytical_SLA_Gozlem) return [];
    return slaMonitoringData.analytical_SLA_Gozlem.map((item: Analytical_Sla_Gozlem) => ({
      Talep_No: item.Talep_No || "-",
      Olay: item.Olay || "-",
      Konu: item.Konu || "-",
      Durum: item.Durum || "-",
      Mahal_Kodu: item.Mahal_Kodu || "-",
      Mahal_Adi: item.Mahal_Adi || "-",
      Servis: item.Servis || "-",
      Olusturan_Kisi: item.Olusturan_Kisi || "-",
      Olusturma_Zamani: item.Olusturma_Zamani || "-",
      Hedef_Duzeltme_Suresi: item.Hedef_Duzeltme_Suresi || "-",
      Kalan_Duzeltme_Suresi: item.Kalan_Duzeltme_Suresi || "-",
      Duzeltme_Alarmi: item.Duzeltme_Alarmi || "-",
      Kok_Neden_Aciklamasi: item.Kok_Neden_Aciklamasi || "-",
    }));
  }, [slaMonitoringData]);

  const ExportTableData = useMemo(() => {
    if (!exportSlaMonitoringData?.analytical_SLA_Gozlem) return [];
    return exportSlaMonitoringData.analytical_SLA_Gozlem.map((item: Analytical_Sla_Gozlem) => ({
      Talep_No: item.Talep_No || "-",
      Olay: item.Olay || "-",
      Konu: item.Konu || "-",
      Durum: item.Durum || "-",
      Mahal_Kodu: item.Mahal_Kodu || "-",
      Mahal_Adi: item.Mahal_Adi || "-",
      Servis: item.Servis || "-",
      Olusturan_Kisi: item.Olusturan_Kisi || "-",
      Olusturma_Zamani: item.Olusturma_Zamani || "-",
      Hedef_Duzeltme_Suresi: item.Hedef_Duzeltme_Suresi || "-",
      Kalan_Duzeltme_Suresi: item.Kalan_Duzeltme_Suresi || "-",
      Duzeltme_Alarmi: item.Duzeltme_Alarmi || "-",
      Kok_Neden_Aciklamasi: item.Kok_Neden_Aciklamasi || "-",
    }));
  }, [exportSlaMonitoringData]);

  const columns = [
    { field: "Talep_No", header: t("Request Number"), filterPlaceholder: t("Search"), filter: false },
    { field: "Olay", header: t("Case"), filterPlaceholder: t("Search"), filter: false },
    { field: "Konu", header: t("Subject"), filterPlaceholder: t("Search"), filter: false },
    { field: "Durum", header: t("Status"), filterPlaceholder: t("Search"), filter: false },
    { field: "Mahal_Kodu", header: t("Space Code"), filterPlaceholder: t("Search"), filter: false },
    { field: "Mahal_Adi", header: t("Space Name"), filterPlaceholder: t("Search"), filter: false },
    { field: "Servis", header: t("Service"), filterPlaceholder: t("Search"), filter: false },
    { field: "Olusturan_Kisi", header: t("Created By"), filterPlaceholder: t("Search"), filter: false },
    { field: "Olusturma_Zamani", header: t("Creation Time"), filterPlaceholder: t("Search"), filter: false },
    { field: "Hedef_Duzeltme_Suresi", header: t("Target Correction Time"), filterPlaceholder: t("Search"), filter: false },
    { field: "Kalan_Duzeltme_Suresi", header: t("Remaining Correction Time"), filterPlaceholder: t("Search"), filter: false },
    { field: "Duzeltme_Alarmi", header: t("Correction Alarm"), filterPlaceholder: t("Search"), filter: false },
    { field: "Kok_Neden_Aciklamasi", header: t("Root Cause Description"), filterPlaceholder: t("Search"), filter: false },
  ];

  return (
    <ReportTable
      title={t("SLA gözlem raporu")}
      data={data}
      columns={columns}
      filters={filters}
      rows={lazyParams.rows}
      totalRecords={slaMonitoringData?.analytical_SLA_Gozlem_aggregate?.aggregate?.count || 0}
      first={lazyParams.first}
      onPage={setLazyParams}
      onPageChange={setLazyParams}
      loading={slaMonitoringLoading}
      exportData={ExportTableData}
      storageKey="SlaMonitoring01_visibleColumns"
    />
  );
};
export default SlaMonitoring01;
