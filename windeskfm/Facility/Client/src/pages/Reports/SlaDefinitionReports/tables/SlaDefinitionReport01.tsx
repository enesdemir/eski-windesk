import React, { useState, useEffect, useMemo } from "react";
import { FilterMatchMode } from "primereact/api";
import type { DataTableFilterMeta } from "primereact/datatable";
import ReportTable from "../../ReportTable";
import { useAnalytical_Sla_TanimiLazyQuery, useAnalytical_Sla_TanimiQuery } from "@/graphql/queries/hasura/slaDefinitionReports.queries.general.hooks";
import type { Analytical_Sla_Tanimi } from "@/graphql/types/hasura.types.d";
import { t } from "i18next";
import { useLazyParams } from "@/hooks/useLazyParams";

export const SlaDefinitionReport01 = () => {
  const { lazyParams, setLazyParams } = useLazyParams();

  const [getSlaDefinitionData, { data: slaDefinitionData, loading: slaDefinitionLoading, error: slaDefinitionError }] =
    useAnalytical_Sla_TanimiLazyQuery();

  const [filters, setFilters] = useState<DataTableFilterMeta>({
    Sla_Name: { value: null, matchMode: FilterMatchMode.CONTAINS },
    SubSla_Name: { value: null, matchMode: FilterMatchMode.CONTAINS },
    Category_Protocol_Code: { value: null, matchMode: FilterMatchMode.CONTAINS },
    Performance_Parameter: { value: null, matchMode: FilterMatchMode.CONTAINS },
    Performance_Parameter_Title: { value: null, matchMode: FilterMatchMode.CONTAINS },
    Performance_Parameter_Description: { value: null, matchMode: FilterMatchMode.CONTAINS },
    WorkFlow_Name: { value: null, matchMode: FilterMatchMode.CONTAINS },
    Work_Space: { value: null, matchMode: FilterMatchMode.CONTAINS },
    SubSla_Type: { value: null, matchMode: FilterMatchMode.CONTAINS },
    SubSla_Start_State: { value: null, matchMode: FilterMatchMode.CONTAINS },
    SubSla_End_State: { value: null, matchMode: FilterMatchMode.CONTAINS },
    SubSla_Time: { value: null, matchMode: FilterMatchMode.CONTAINS },
    Escalation_Time: { value: null, matchMode: FilterMatchMode.CONTAINS },
    Extend_Time: { value: null, matchMode: FilterMatchMode.CONTAINS },
    Is_Escalation: { value: null, matchMode: FilterMatchMode.CONTAINS },
    Active: { value: null, matchMode: FilterMatchMode.CONTAINS },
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
    addFilter("SubSla_Name", filters.SubSla_Name);
    addFilter("Category_Protocol_Code", filters.Category_Protocol_Code);
    addFilter("Performance_Parameter", filters.Performance_Parameter);
    addFilter("Performance_Parameter_Title", filters.Performance_Parameter_Title);
    addFilter("Performance_Parameter_Description", filters.Performance_Parameter_Description);
    addFilter("WorkFlow_Name", filters.WorkFlow_Name);
    addFilter("Work_Space", filters.Work_Space);
    addFilter("SubSla_Type", filters.SubSla_Type);
    addFilter("SubSla_Start_State", filters.SubSla_Start_State);
    addFilter("SubSla_End_State", filters.SubSla_End_State);
    addFilter("SubSla_Time", filters.SubSla_Time);
    addFilter("Escalation_Time", filters.Escalation_Time);
    addFilter("Extend_Time", filters.Extend_Time);
    addFilter("Is_Escalation", filters.Is_Escalation);
    addFilter("Active", filters.Active);

    return where;
  }, [
    filters.Sla_Name,
    filters.SubSla_Name,
    filters.Category_Protocol_Code,
    filters.Performance_Parameter,
    filters.Performance_Parameter_Title,
    filters.Performance_Parameter_Description,
    filters.WorkFlow_Name,
    filters.Work_Space,
    filters.SubSla_Type,
    filters.SubSla_Start_State,
    filters.SubSla_End_State,
    filters.SubSla_Time,
    filters.Escalation_Time,
    filters.Extend_Time,
    filters.Is_Escalation,
    filters.Active,
  ]);

  useEffect(() => {
    getSlaDefinitionData({
      variables: {
        limit: lazyParams.rows,
        offset: lazyParams.first,
        where: whereClause,
      },
    });
  }, [lazyParams.rows, lazyParams.first, whereClause, getSlaDefinitionData]);

  const { data: exportSlaDefinitionData, loading: exportSlaDefinitionLoading, error: exportSlaDefinitionError } =
    useAnalytical_Sla_TanimiQuery({
      variables: {
        where: whereClause,
      },
      fetchPolicy: "network-only",
      errorPolicy: "all",
    });

  const data = useMemo(() => {
    if (!slaDefinitionData?.analytical_Sla_Tanimi) return [];
    return slaDefinitionData.analytical_Sla_Tanimi.map((item: Analytical_Sla_Tanimi) => ({
      Sla_Id: item.Sla_Id || "-",
      Sla_Name: item.Sla_Name || "-",
      SubSla_Id: item.SubSla_Id || "-",
      SubSla_Name: item.SubSla_Name || "-",
      Category_Protocol_Code: item.Category_Protocol_Code || "-",
      Performance_Parameter: item.Performance_Parameter || "-",
      Performance_Parameter_Title: item.Performance_Parameter_Title || "-",
      Performance_Parameter_Description: item.Performance_Parameter_Description || "-",
      WorkFlow_Id: item.WorkFlow_Id || "-",
      WorkFlow_Name: item.WorkFlow_Name || "-",
      Work_Space_Id: item.Work_Space_Id || "-",
      Work_Space: item.Work_Space || "-",
      SubSla_Type: item.SubSla_Type || "-",
      SubSla_Start_State: item.SubSla_Start_State || "-",
      SubSla_End_State: item.SubSla_End_State || "-",
      SubSla_Time: item.SubSla_Time || "-",
      SubSla_Time_Minute: item.SubSla_Time_Minute || "-",
      SubSla_Time_Second: item.SubSla_Time_Second || "-",
      SubSla_Time_Second_Total: item.SubSla_Time_Second_Total || "-",
      Escalation_Time: item.Escalation_Time || "-",
      Extend_Time: item.Extend_Time || "-",
      Is_Escalation: item.Is_Escalation || "-",
      Active: item.Active === "Active" || item.Active === "active" || item.Active === "ACTIVE" ? t("Active") : (item.Active || "-"),
    }));
  }, [slaDefinitionData]);

  const ExportTableData = useMemo(() => {
    if (!exportSlaDefinitionData?.analytical_Sla_Tanimi) return [];
    return exportSlaDefinitionData.analytical_Sla_Tanimi.map((item: Analytical_Sla_Tanimi) => ({
      Sla_Id: item.Sla_Id || "-",
      Sla_Name: item.Sla_Name || "-",
      SubSla_Id: item.SubSla_Id || "-",
      SubSla_Name: item.SubSla_Name || "-",
      Category_Protocol_Code: item.Category_Protocol_Code || "-",
      Performance_Parameter: item.Performance_Parameter || "-",
      Performance_Parameter_Title: item.Performance_Parameter_Title || "-",
      Performance_Parameter_Description: item.Performance_Parameter_Description || "-",
      WorkFlow_Id: item.WorkFlow_Id || "-",
      WorkFlow_Name: item.WorkFlow_Name || "-",
      Work_Space_Id: item.Work_Space_Id || "-",
      Work_Space: item.Work_Space || "-",
      SubSla_Type: item.SubSla_Type || "-",
      SubSla_Start_State: item.SubSla_Start_State || "-",
      SubSla_End_State: item.SubSla_End_State || "-",
      SubSla_Time: item.SubSla_Time || "-",
      SubSla_Time_Minute: item.SubSla_Time_Minute || "-",
      SubSla_Time_Second: item.SubSla_Time_Second || "-",
      SubSla_Time_Second_Total: item.SubSla_Time_Second_Total || "-",
      Escalation_Time: item.Escalation_Time || "-",
      Extend_Time: item.Extend_Time === 1 || item.Extend_Time === "1" || item.Extend_Time === true ? t("VAR") : (item.Extend_Time === 0 || item.Extend_Time === "0" || item.Extend_Time === false ? t("YOK") : (item.Extend_Time || "-")),
      Is_Escalation: item.Is_Escalation === 1 || item.Is_Escalation === "1" || item.Is_Escalation === true ? t("VAR") : (item.Is_Escalation === 0 || item.Is_Escalation === "0" || item.Is_Escalation === false ? t("YOK") : (item.Is_Escalation || "-")),
      Active: item.Active === "Active" || item.Active === "active" || item.Active === "ACTIVE" ? t("Active") : (item.Active || "-"),
    }));
  }, [exportSlaDefinitionData]);

  const columns = [
    { field: "Sla_Id", header: t("SLA ID"), filterPlaceholder: t("Search"), filter: true },
    { field: "Sla_Name", header: t("SLA Name"), filterPlaceholder: t("Search"), filter: true },
    { field: "SubSla_Id", header: t("Sub SLA ID"), filterPlaceholder: t("Search"), filter: true },
    { field: "SubSla_Name", header: t("Sub SLA Name"), filterPlaceholder: t("Search"), filter: true },
    { field: "Category_Protocol_Code", header: t("Category Protocol Code"), filterPlaceholder: t("Search"), filter: true },
    { field: "Performance_Parameter", header: t("Performance Parameter"), filterPlaceholder: t("Search"), filter: true },
    { field: "Performance_Parameter_Title", header: t("Performance Parameter Title"), filterPlaceholder: t("Search"), filter: true },
    { field: "Performance_Parameter_Description", header: t("Performance Parameter Description"), filterPlaceholder: t("Search"), filter: true },
    { field: "WorkFlow_Id", header: t("Workflow ID"), filterPlaceholder: t("Search"), filter: true },
    { field: "WorkFlow_Name", header: t("Workflow Name"), filterPlaceholder: t("Search"), filter: true },
    { field: "Work_Space_Id", header: t("Workspace ID"), filterPlaceholder: t("Search"), filter: true },
    { field: "Work_Space", header: t("Workspace"), filterPlaceholder: t("Search"), filter: true },
    { field: "SubSla_Type", header: t("Sub SLA Type"), filterPlaceholder: t("Search"), filter: true },
    { field: "SubSla_Start_State", header: t("Sub SLA Start State"), filterPlaceholder: t("Search"), filter: true },
    { field: "SubSla_End_State", header: t("Sub SLA End State"), filterPlaceholder: t("Search"), filter: true },
    { field: "SubSla_Time", header: t("Sub SLA Time"), filterPlaceholder: t("Search"), filter: true },
    { field: "SubSla_Time_Minute", header: t("Sub SLA Time (Minutes)"), filterPlaceholder: t("Search"), filter: true },
    { field: "SubSla_Time_Second", header: t("Sub SLA Time (Seconds)"), filterPlaceholder: t("Search"), filter: true },
    { field: "SubSla_Time_Second_Total", header: t("Sub SLA Time Total (Seconds)"), filterPlaceholder: t("Search"), filter: true },
    { field: "Escalation_Time", header: t("Escalation Time"), filterPlaceholder: t("Search"), filter: true },
    { 
      field: "Extend_Time", 
      header: t("Extend Time"), 
      filterPlaceholder: t("Search"), 
      filter: true,
      body: (rowData: any) => {
        const value = rowData.Extend_Time;
        if (value === 1 || value === "1" || value === true) {
          return t("VAR");
        }
        if (value === 0 || value === "0" || value === false) {
          return t("YOK");
        }
        return value || "-";
      }
    },
    { 
      field: "Is_Escalation", 
      header: t("Is Escalation"), 
      filterPlaceholder: t("Search"), 
      filter: true,
      body: (rowData: any) => {
        const value = rowData.Is_Escalation;
        if (value === 1 || value === "1" || value === true) {
          return t("VAR");
        }
        if (value === 0 || value === "0" || value === false) {
          return t("YOK");
        }
        return value || "-";
      }
    },
    { 
      field: "Active", 
      header: t("Active"), 
      filterPlaceholder: t("Search"), 
      filter: true,
      body: (rowData: any) => {
        const value = rowData.Active;
        if (value === "Active" || value === "active" || value === "ACTIVE") {
          return t("Active");
        }
        return value || "-";
      }
    },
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
      title={t("SLA Definition Report")}
      data={data}
      columns={columns}
      filters={filters}
      onFiltersChange={setFilters}
      rows={lazyParams.rows}
      totalRecords={slaDefinitionData?.analytical_Sla_Tanimi_aggregate?.aggregate?.count || 0}
      first={lazyParams.first}
      onPage={onPageChange}
      onPageChange={onPageChange}
      loading={slaDefinitionLoading}
      exportData={ExportTableData}
      initialVisibleColumns={initialVisibleColumns}
      storageKey="SlaDefinitionReport01_visibleColumns"
    />
  );
};
export default SlaDefinitionReport01;


