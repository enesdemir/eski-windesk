import React, { useState, useMemo } from "react";
import { FilterMatchMode } from "primereact/api";
import type { DataTableFilterMeta } from "primereact/datatable";
import ReportTable from "../../ReportTable";
import { t } from "i18next";
import { useAnalytical_Talep_Veri_SetiQuery } from "@/graphql/queries/hasura/requestDataReports.queries.general.hooks";

export const ServiceReport01 = () => {
  const { data, loading, error } = useAnalytical_Talep_Veri_SetiQuery({
    variables: {
      where: {},
    },
  });

  const [filters, setFilters] = useState<DataTableFilterMeta>({
    Hizmet_Kodu: { value: null, matchMode: FilterMatchMode.CONTAINS },
    Hizmet: { value: null, matchMode: FilterMatchMode.CONTAINS },
    Kok_Neden: { value: null, matchMode: FilterMatchMode.CONTAINS },
  });

  const tableData = useMemo(() => {
    if (!data?.analytical_Talep_Veri_Seti) return [];
    return data.analytical_Talep_Veri_Seti.map((item: any) => ({
      Hizmet_Kodu: item.Hizmet_Kodu ?? "-",
      Hizmet: item.Hizmet ?? "-",
      Kok_Neden: item.Kok_Neden ?? "-",
    }));
  }, [data]);

  const columns = [
    { field: "Hizmet_Kodu", header: t("Service Code"), filterPlaceholder: t("Search") },
    { field: "Hizmet", header: t("Service"), filterPlaceholder: t("Search") },
    { field: "Kok_Neden", header: t("Root Cause"), filterPlaceholder: t("Search") },
  ];

  return (
    <ReportTable
      title={t("Root Cause Analysis")}
      data={tableData}
      columns={columns}
      filters={filters}
      rows={10}
      loading={loading}
      storageKey="ServiceReport01_visibleColumns"
    />
  );
};

export default ServiceReport01;

