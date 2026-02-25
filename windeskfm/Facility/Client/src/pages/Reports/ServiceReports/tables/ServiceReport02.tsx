import React, { useState, useMemo } from "react";
import { FilterMatchMode } from "primereact/api";
import type { DataTableFilterMeta } from "primereact/datatable";
import ReportTable from "../../ReportTable";
import { t } from "i18next";
import { useAppSelector } from "@/app/hook";

// TODO: Replace with actual GraphQL queries when available
// import { useIncidentTitleAnalysisQuery } from "@/graphql/queries/hasura/incidentTitleAnalysis.queries.general.hooks";

export const ServiceReport02 = () => {
  const workspaceId = useAppSelector((state) => state.defaultWorkSpace.items.id);

  // TODO: Implement actual data fetching when GraphQL queries are available
  // const { data, loading, error } = useIncidentTitleAnalysisQuery({
  //   variables: {
  //     where: {
  //       WorkSpace_Id: {
  //         _eq: workspaceId.toString(),
  //       },
  //     },
  //   },
  //   skip: false,
  // });

  const loading = false;
  const data = null;

  const [filters, setFilters] = useState<DataTableFilterMeta>({
    Incident_Title: { value: null, matchMode: FilterMatchMode.CONTAINS },
    Incident_Count: { value: null, matchMode: FilterMatchMode.CONTAINS },
    Service_Code: { value: null, matchMode: FilterMatchMode.CONTAINS },
    Service: { value: null, matchMode: FilterMatchMode.CONTAINS },
    Location: { value: null, matchMode: FilterMatchMode.CONTAINS },
    Category: { value: null, matchMode: FilterMatchMode.CONTAINS },
    First_Occurrence: { value: null, matchMode: FilterMatchMode.CONTAINS },
    Last_Occurrence: { value: null, matchMode: FilterMatchMode.CONTAINS },
  });

  const tableData = useMemo(() => {
    // TODO: Replace with actual data mapping when GraphQL queries are available
    if (!data) return [];
    // Example structure:
    // return data.incidentTitleAnalysis?.map((item: any) => ({
    //   Incident_Title: item.Incident_Title ?? "-",
    //   Incident_Count: item.Incident_Count ?? "-",
    //   Service_Code: item.Service_Code ?? "-",
    //   Service: item.Service ?? "-",
    //   Location: item.Location ?? "-",
    //   Category: item.Category ?? "-",
    //   First_Occurrence: item.First_Occurrence ?? "-",
    //   Last_Occurrence: item.Last_Occurrence ?? "-",
    // }));
    return [];
  }, [data]);

  const columns = [
    { field: "Incident_Title", header: t("Incident Title"), filterPlaceholder: t("Search") },
    { field: "Incident_Count", header: t("Incident Count"), filterPlaceholder: t("Search") },
    { field: "Service_Code", header: t("Service Code"), filterPlaceholder: t("Search") },
    { field: "Service", header: t("Service"), filterPlaceholder: t("Search") },
    { field: "Location", header: t("Location"), filterPlaceholder: t("Search") },
    { field: "Category", header: t("Category"), filterPlaceholder: t("Search") },
    { field: "First_Occurrence", header: t("First Occurrence"), filterPlaceholder: t("Search") },
    { field: "Last_Occurrence", header: t("Last Occurrence"), filterPlaceholder: t("Search") },
  ];

  return (
    <ReportTable
      title={t("Incident Title Analysis")}
      data={tableData}
      columns={columns}
      filters={filters}
      rows={10}
      loading={loading}
      storageKey="ServiceReport02_visibleColumns"
    />
  );
};

export default ServiceReport02;

