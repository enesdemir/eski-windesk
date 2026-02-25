import React, { useState, useEffect, useMemo } from "react";
import { FilterMatchMode } from "primereact/api";
import type { DataTableFilterMeta } from "primereact/datatable";
import ReportTable from "../../ReportTable";
import { useAnalytical_Sla_Ek18_Hesaplama_DegerleriLazyQuery, useAnalytical_Sla_Ek18_Hesaplama_DegerleriQuery } from "@/graphql/queries/hasura/slaEk18HesaplamaDegerleri.queries.general.hooks";
import type { Analytical_Sla_Ek18_Hesaplama_Degerleri } from "@/graphql/types/hasura.types.d";
import { t } from "i18next";
import { useLazyParams } from "@/hooks/useLazyParams";

export const SlaEk18CalculationValues = () => {
  const { lazyParams, setLazyParams } = useLazyParams();

  const [getSlaEk18Data, { data: slaEk18Data, loading: slaEk18Loading, error: slaEk18Error }] =
    useAnalytical_Sla_Ek18_Hesaplama_DegerleriLazyQuery();

  const [filters, setFilters] = useState<DataTableFilterMeta>({
    Sla_Name: { value: null, matchMode: FilterMatchMode.CONTAINS },
    Sla_Type: { value: null, matchMode: FilterMatchMode.CONTAINS },
    Category_Protocol_Code: { value: null, matchMode: FilterMatchMode.CONTAINS },
    Performance_Parameter: { value: null, matchMode: FilterMatchMode.CONTAINS },
    Performance_Parameter_Title: { value: null, matchMode: FilterMatchMode.CONTAINS },
    Performance_Parameter_Description: { value: null, matchMode: FilterMatchMode.CONTAINS },
    Importance_Level: { value: null, matchMode: FilterMatchMode.CONTAINS },
    Importance_Level_Code: { value: null, matchMode: FilterMatchMode.CONTAINS },
    Importance_Error_Score: { value: null, matchMode: FilterMatchMode.CONTAINS },
    Importance_Penalty_Rate: { value: null, matchMode: FilterMatchMode.CONTAINS },
    HDS_Class: { value: null, matchMode: FilterMatchMode.CONTAINS },
    HDS_Class_Code: { value: null, matchMode: FilterMatchMode.CONTAINS },
    HDS_Error_Score: { value: null, matchMode: FilterMatchMode.CONTAINS },
    HDS_Penalty_Rate: { value: null, matchMode: FilterMatchMode.CONTAINS },
    HE_Class: { value: null, matchMode: FilterMatchMode.CONTAINS },
    HE_Class_Code: { value: null, matchMode: FilterMatchMode.CONTAINS },
    HE_Error_Score: { value: null, matchMode: FilterMatchMode.CONTAINS },
    HE_Penalty_Rate: { value: null, matchMode: FilterMatchMode.CONTAINS },
    HYS_Class: { value: null, matchMode: FilterMatchMode.CONTAINS },
    HYS_Class_Code: { value: null, matchMode: FilterMatchMode.CONTAINS },
    HYS_Error_Score: { value: null, matchMode: FilterMatchMode.CONTAINS },
    HYS_Penalty_Rate: { value: null, matchMode: FilterMatchMode.CONTAINS },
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
    addFilter("Sla_Name", filters.Sla_Name);
    addFilter("Sla_Type", filters.Sla_Type);
    addFilter("Category_Protocol_Code", filters.Category_Protocol_Code);
    addFilter("Performance_Parameter", filters.Performance_Parameter);
    addFilter("Performance_Parameter_Title", filters.Performance_Parameter_Title);
    addFilter("Performance_Parameter_Description", filters.Performance_Parameter_Description);
    addFilter("Importance_Level", filters.Importance_Level);
    addFilter("Importance_Level_Code", filters.Importance_Level_Code);
    addFilter("Importance_Error_Score", filters.Importance_Error_Score);
    addFilter("Importance_Penalty_Rate", filters.Importance_Penalty_Rate);
    addFilter("HDS_Class", filters.HDS_Class);
    addFilter("HDS_Class_Code", filters.HDS_Class_Code);
    addFilter("HDS_Error_Score", filters.HDS_Error_Score);
    addFilter("HDS_Penalty_Rate", filters.HDS_Penalty_Rate);
    addFilter("HE_Class", filters.HE_Class);
    addFilter("HE_Class_Code", filters.HE_Class_Code);
    addFilter("HE_Error_Score", filters.HE_Error_Score);
    addFilter("HE_Penalty_Rate", filters.HE_Penalty_Rate);
    addFilter("HYS_Class", filters.HYS_Class);
    addFilter("HYS_Class_Code", filters.HYS_Class_Code);
    addFilter("HYS_Error_Score", filters.HYS_Error_Score);
    addFilter("HYS_Penalty_Rate", filters.HYS_Penalty_Rate);

    return where;
  }, [
    filters.Sla_Name,
    filters.Sla_Type,
    filters.Category_Protocol_Code,
    filters.Performance_Parameter,
    filters.Performance_Parameter_Title,
    filters.Performance_Parameter_Description,
    filters.Importance_Level,
    filters.Importance_Level_Code,
    filters.Importance_Error_Score,
    filters.Importance_Penalty_Rate,
    filters.HDS_Class,
    filters.HDS_Class_Code,
    filters.HDS_Error_Score,
    filters.HDS_Penalty_Rate,
    filters.HE_Class,
    filters.HE_Class_Code,
    filters.HE_Error_Score,
    filters.HE_Penalty_Rate,
    filters.HYS_Class,
    filters.HYS_Class_Code,
    filters.HYS_Error_Score,
    filters.HYS_Penalty_Rate,
  ]);

  useEffect(() => {
    getSlaEk18Data({
      variables: {
        limit: lazyParams.rows,
        offset: lazyParams.first,
        where: whereClause,
      },
    });
  }, [lazyParams.rows, lazyParams.first, whereClause, getSlaEk18Data]);

  const { data: exportSlaEk18Data, loading: exportSlaEk18Loading, error: exportSlaEk18Error } =
    useAnalytical_Sla_Ek18_Hesaplama_DegerleriQuery({
      variables: {
        where: whereClause,
      },
      fetchPolicy: "network-only",
      errorPolicy: "all",
    });

  const data = useMemo(() => {
    if (!slaEk18Data?.analytical_Sla_Ek18_Hesaplama_Degerleri) return [];
    return slaEk18Data.analytical_Sla_Ek18_Hesaplama_Degerleri.map((item: Analytical_Sla_Ek18_Hesaplama_Degerleri) => ({
      Sla_Id: item.Sla_Id || "-",
      Sla_Name: item.Sla_Name || "-",
      Sla_Type: item.Sla_Type || "-",
      Category_Protocol_Code: item.Category_Protocol_Code || "-",
      Performance_Parameter: item.Performance_Parameter || "-",
      Performance_Parameter_Title: item.Performance_Parameter_Title || "-",
      Performance_Parameter_Description: item.Performance_Parameter_Description || "-",
      Importance_Level: item.Importance_Level || "-",
      Importance_Level_Code: item.Importance_Level_Code || "-",
      Importance_Error_Score: item.Importance_Error_Score || "-",
      Importance_Penalty_Rate: item.Importance_Penalty_Rate || "-",
      HDS_Class: item.HDS_Class || "-",
      HDS_Class_Code: item.HDS_Class_Code || "-",
      HDS_Error_Score: item.HDS_Error_Score || "-",
      HDS_Penalty_Rate: item.HDS_Penalty_Rate || "-",
      HE_Class: item.HE_Class || "-",
      HE_Class_Code: item.HE_Class_Code || "-",
      HE_Error_Score: item.HE_Error_Score || "-",
      HE_Penalty_Rate: item.HE_Penalty_Rate || "-",
      HYS_Class: item.HYS_Class || "-",
      HYS_Class_Code: item.HYS_Class_Code || "-",
      HYS_Error_Score: item.HYS_Error_Score || "-",
      HYS_Penalty_Rate: item.HYS_Penalty_Rate || "-",
    }));
  }, [slaEk18Data]);

  const ExportTableData = useMemo(() => {
    if (!exportSlaEk18Data?.analytical_Sla_Ek18_Hesaplama_Degerleri) return [];
    return exportSlaEk18Data.analytical_Sla_Ek18_Hesaplama_Degerleri.map((item: Analytical_Sla_Ek18_Hesaplama_Degerleri) => ({
      Sla_Id: item.Sla_Id || "-",
      Sla_Name: item.Sla_Name || "-",
      Sla_Type: item.Sla_Type || "-",
      Category_Protocol_Code: item.Category_Protocol_Code || "-",
      Performance_Parameter: item.Performance_Parameter || "-",
      Performance_Parameter_Title: item.Performance_Parameter_Title || "-",
      Performance_Parameter_Description: item.Performance_Parameter_Description || "-",
      Importance_Level: item.Importance_Level || "-",
      Importance_Level_Code: item.Importance_Level_Code || "-",
      Importance_Error_Score: item.Importance_Error_Score || "-",
      Importance_Penalty_Rate: item.Importance_Penalty_Rate || "-",
      HDS_Class: item.HDS_Class || "-",
      HDS_Class_Code: item.HDS_Class_Code || "-",
      HDS_Error_Score: item.HDS_Error_Score || "-",
      HDS_Penalty_Rate: item.HDS_Penalty_Rate || "-",
      HE_Class: item.HE_Class || "-",
      HE_Class_Code: item.HE_Class_Code || "-",
      HE_Error_Score: item.HE_Error_Score || "-",
      HE_Penalty_Rate: item.HE_Penalty_Rate || "-",
      HYS_Class: item.HYS_Class || "-",
      HYS_Class_Code: item.HYS_Class_Code || "-",
      HYS_Error_Score: item.HYS_Error_Score || "-",
      HYS_Penalty_Rate: item.HYS_Penalty_Rate || "-",
    }));
  }, [exportSlaEk18Data]);

  const columns = [
    { field: "Sla_Id", header: t("SLA ID"), filterPlaceholder: t("Search"), filter: true },
    { field: "Sla_Name", header: t("SLA Name"), filterPlaceholder: t("Search"), filter: true },
    { field: "Sla_Type", header: t("SLA Type"), filterPlaceholder: t("Search"), filter: true },
    { field: "Category_Protocol_Code", header: t("Category Protocol Code"), filterPlaceholder: t("Search"), filter: true },
    { field: "Performance_Parameter", header: t("Performance Parameter"), filterPlaceholder: t("Search"), filter: true },
    { field: "Performance_Parameter_Title", header: t("Performance Parameter Title"), filterPlaceholder: t("Search"), filter: true },
    { field: "Performance_Parameter_Description", header: t("Performance Parameter Description"), filterPlaceholder: t("Search"), filter: true },
    { field: "Importance_Level", header: t("Importance Level"), filterPlaceholder: t("Search"), filter: true },
    { field: "Importance_Level_Code", header: t("Importance Level Code"), filterPlaceholder: t("Search"), filter: true },
    { field: "Importance_Error_Score", header: t("Importance Error Score"), filterPlaceholder: t("Search"), filter: true },
    { field: "Importance_Penalty_Rate", header: t("Importance Penalty Rate"), filterPlaceholder: t("Search"), filter: true },
    { field: "HDS_Class", header: t("HDS Class"), filterPlaceholder: t("Search"), filter: true },
    { field: "HDS_Class_Code", header: t("HDS Class Code"), filterPlaceholder: t("Search"), filter: true },
    { field: "HDS_Error_Score", header: t("HDS Error Score"), filterPlaceholder: t("Search"), filter: true },
    { field: "HDS_Penalty_Rate", header: t("HDS Penalty Rate"), filterPlaceholder: t("Search"), filter: true },
    { field: "HE_Class", header: t("HE Class"), filterPlaceholder: t("Search"), filter: true },
    { field: "HE_Class_Code", header: t("HE Class Code"), filterPlaceholder: t("Search"), filter: true },
    { field: "HE_Error_Score", header: t("HE Error Score"), filterPlaceholder: t("Search"), filter: true },
    { field: "HE_Penalty_Rate", header: t("HE Penalty Rate"), filterPlaceholder: t("Search"), filter: true },
    { field: "HYS_Class", header: t("HYS Class"), filterPlaceholder: t("Search"), filter: true },
    { field: "HYS_Class_Code", header: t("HYS Class Code"), filterPlaceholder: t("Search"), filter: true },
    { field: "HYS_Error_Score", header: t("HYS Error Score"), filterPlaceholder: t("Search"), filter: true },
    { field: "HYS_Penalty_Rate", header: t("HYS Penalty Rate"), filterPlaceholder: t("Search"), filter: true },
  ];

  // Default visible columns: exclude Performance_Parameter_Title and Performance_Parameter_Description
  const initialVisibleColumns = useMemo(() => {
    const excludedFields = [
      "Performance_Parameter_Title",
      "Performance_Parameter_Description",
    ];
    return columns.filter((col) => !excludedFields.includes(col.field));
  }, [columns]);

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
      title={t("SLA EK18 Calculation Values")}
      data={data}
      columns={columns}
      filters={filters}
      onFiltersChange={setFilters}
      rows={lazyParams.rows}
      totalRecords={slaEk18Data?.analytical_Sla_Ek18_Hesaplama_Degerleri_aggregate?.aggregate?.count || 0}
      first={lazyParams.first}
      onPage={onPageChange}
      onPageChange={onPageChange}
      loading={slaEk18Loading}
      exportData={ExportTableData}
      initialVisibleColumns={initialVisibleColumns}
      storageKey="SlaEk18CalculationValues_visibleColumns"
    />
  );
};
export default SlaEk18CalculationValues;

