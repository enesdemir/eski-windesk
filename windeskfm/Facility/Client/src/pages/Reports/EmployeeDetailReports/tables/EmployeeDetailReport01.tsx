import React, { useState, useEffect, useMemo } from "react";
import { FilterMatchMode } from "primereact/api";
import type { DataTableFilterMeta } from "primereact/datatable";
import { useTranslation } from "react-i18next";
import axios from "axios";
import { useAppSelector } from "@/app/hook";

import { ReportTable } from "../../../../components/ReportTable/ReportTable";
import type { ReportColumn } from "../../../../components/ReportTable/types";
import { useAnalytical_Employee_DetailLazyQuery } from "@/graphql/queries/hasura/analyticalEmployeeDetail.queries.general.hooks";
import { ANALYTICAL_EMPLOYEE_DETAIL } from "@/graphql/queries/hasura/analyticalEmployeeDetail.queries.general";
import type { Analytical_Employee_Detail as Analytical_Employee_DetailType } from "@/graphql/types/hasura.types.d";
import { useLazyParams } from "@/hooks/useLazyParams";

export const EmployeeDetailReport01 = () => {
  const { t } = useTranslation(['common']);
  const { lazyParams, setLazyParams } = useLazyParams();
  const { httpHeaders } = useAppSelector((state) => state.auth);
  const workSpaceId = useAppSelector((state) => state.defaultWorkSpace.items.id);

  const [getEmployeeDetailData, { data: employeeDetailData, loading: employeeDetailLoading }] =
    useAnalytical_Employee_DetailLazyQuery();


  const [filters, setFilters] = useState<DataTableFilterMeta>({
    Card_Number: { value: null, matchMode: FilterMatchMode.CONTAINS },
    Company: { value: null, matchMode: FilterMatchMode.CONTAINS },
    Created_Date: { value: null, matchMode: FilterMatchMode.CONTAINS },
    Departmant: { value: null, matchMode: FilterMatchMode.CONTAINS },
    Email: { value: null, matchMode: FilterMatchMode.CONTAINS },
    Employee_Category: { value: null, matchMode: FilterMatchMode.CONTAINS },
    Employee_Pid: { value: null, matchMode: FilterMatchMode.CONTAINS },
    Employee_Status: { value: null, matchMode: FilterMatchMode.CONTAINS },
    First_Name: { value: null, matchMode: FilterMatchMode.CONTAINS },
    Gender: { value: null, matchMode: FilterMatchMode.CONTAINS },
    Identity_Number: { value: null, matchMode: FilterMatchMode.CONTAINS },
    Job_Title: { value: null, matchMode: FilterMatchMode.CONTAINS },
    Last_Name: { value: null, matchMode: FilterMatchMode.CONTAINS },
    Phone: { value: null, matchMode: FilterMatchMode.CONTAINS },
    Update_Date: { value: null, matchMode: FilterMatchMode.CONTAINS },
    Update_Status_Date: { value: null, matchMode: FilterMatchMode.CONTAINS },
    User_Is_Active: { value: null, matchMode: FilterMatchMode.CONTAINS },
    Username: { value: null, matchMode: FilterMatchMode.CONTAINS },
  });

  type EmployeeDetailRow = {
    Card_Number: string;
    Company: string;
    Created_Date: string;
    Departmant: string;
    Email: string;
    Employee_Category: string;
    Employee_Pid: string;
    Employee_Status: string;
    First_Name: string;
    Gender: string;
    Identity_Number: string;
    Job_Title: string;
    Last_Name: string;
    Phone: string;
    Update_Date: string;
    Update_Status_Date: string;
    User_Is_Active: string;
    Username: string;
  };

  // Build where clause based on filters
  const whereClause = useMemo(() => {
    const where: Record<string, { i_like: string }> = {};

    Object.entries(filters).forEach(([fieldName, filter]) => {
      if (
        filter &&
        typeof filter === "object" &&
        "value" in filter &&
        filter.value !== null &&
        String(filter.value).trim() !== ""
      ) {
        const filterValue = String(filter.value).trim();
        where[fieldName] = { i_like: `%${filterValue}%` };
      }
    });

    return where;
  }, [filters]);

  const getGenderText = (gender: string | null | undefined) => {
    if (!gender) return "-";
    const genderLower = String(gender).toLowerCase().trim();
    if (genderLower === "male" || genderLower === "m") return t("Male");
    if (genderLower === "female" || genderLower === "f") return t("Female");
    return gender;
  };
  
  const getActiveStatusText = (active: any) => {
    if (active === null || active === undefined || active === "") return "-";
    if (active === true || active === 1 || String(active).trim() === "1" || String(active).toLowerCase().trim() === "true") return t("Active");
    if (active === false || active === 0 || String(active).trim() === "0" || String(active).toLowerCase().trim() === "false") return t("Inactive");
    return String(active);
  };

  const mapRow = (item: Analytical_Employee_DetailType): EmployeeDetailRow => ({
    Card_Number: item.Card_Number || "-",
    Company: item.Company || "-",
    Created_Date: item.Created_Date || "-",
    Departmant: item.Departmant || "-",
    Email: item.Email || "-",
    Employee_Category: item.Employee_Category || "-",
    Employee_Pid: item.Employee_Pid || "-",
    Employee_Status: item.Employee_Status || "-",
    First_Name: item.First_Name || "-",
    Gender: getGenderText(item.Gender),
    Identity_Number: item.Identity_Number || "-",
    Job_Title: item.Job_Title || "-",
    Last_Name: item.Last_Name || "-",
    Phone: item.Phone || "-",
    Update_Date: item.Update_Date || "-",
    Update_Status_Date: item.Update_Status_Date || "-",
    User_Is_Active: getActiveStatusText(item.User_Is_Active),
    Username: item.Username || "-",
  });

  useEffect(() => {
    getEmployeeDetailData({
      variables: {
        limit: lazyParams.rows,
        offset: lazyParams.first,
        where: whereClause,
      } as any,
    });
  }, [lazyParams.rows, lazyParams.first, whereClause, getEmployeeDetailData]);

  const data = useMemo(() => {
    if (!employeeDetailData?.analytical_Employee_Detail) return [];
    return employeeDetailData.analytical_Employee_Detail.map(mapRow);
  }, [employeeDetailData]);

  const columns: ReportColumn<EmployeeDetailRow>[] = [
    { field: "Employee_Pid", header: t("Employee PID"), filterPlaceholder: t("Search"), filter: true, sortable: true },
    { field: "First_Name", header: t("First Name"), filterPlaceholder: t("Search"), filter: true, sortable: true },
    { field: "Last_Name", header: t("Last Name"), filterPlaceholder: t("Search"), filter: true, sortable: true },
    { field: "Username", header: t("Username"), filterPlaceholder: t("Search"), filter: true, sortable: true },
    { field: "Gender", header: t("Gender"), filterPlaceholder: t("Search"), filter: true, sortable: true },
    { field: "Email", header: t("Email"), filterPlaceholder: t("Search"), filter: true, sortable: true },
    { field: "Identity_Number", header: t("Identity Number"), filterPlaceholder: t("Search"), filter: true, sortable: true },
    { field: "Card_Number", header: t("Card Number"), filterPlaceholder: t("Search"), filter: true, sortable: true },
    { field: "Company", header: t("Company"), filterPlaceholder: t("Search"), filter: true, sortable: true },
    { field: "Phone", header: t("Phone"), filterPlaceholder: t("Search"), filter: true, sortable: true },
    { field: "Departmant", header: t("Department"), filterPlaceholder: t("Search"), filter: true, sortable: true },
    { field: "Job_Title", header: t("Job Title"), filterPlaceholder: t("Search"), filter: true, sortable: true },
    { field: "Employee_Category", header: t("Employee Category"), filterPlaceholder: t("Search"), filter: true, sortable: true },
    { field: "Employee_Status", header: t("Employee Status"), filterPlaceholder: t("Search"), filter: true, sortable: true },
    { field: "User_Is_Active", header: t("User Is Active"), filterPlaceholder: t("Search"), filter: true, sortable: true },
    { field: "Created_Date", header: t("Created Date"), filterPlaceholder: t("Search"), filter: true, sortable: true },
    { field: "Update_Date", header: t("Update Date"), filterPlaceholder: t("Search"), filter: true, sortable: true },
    { field: "Update_Status_Date", header: t("Update Status Date"), filterPlaceholder: t("Search"), filter: true, sortable: true },
  ];

  // Default visible columns
  const initialVisibleColumns = useMemo(() => {
    return columns;
  }, [columns]);

  const onPageChange = (event: any) => {
    setLazyParams((prev: any) => ({
      ...prev,
      first: event.first,
      rows: event.rows,
      page: event.page,
    }));
  };

  // Export configuration for async server-side export
  
  // Get GraphQL query as string
  const exportGraphqlQuery = useMemo(() => {
    // Extract query string from gql tag and remove @api directive
    let queryString = "";
    if (ANALYTICAL_EMPLOYEE_DETAIL.loc?.source?.body) {
      queryString = ANALYTICAL_EMPLOYEE_DETAIL.loc.source.body;
    } else {
      // Fallback: construct query manually
      queryString = `
query Analytical_Employee_Detail(
  $where: analytical_Employee_Detail_bool_exp
  $limit: Int
  $offset: Int
) {
  analytical_Employee_Detail(where: $where, limit: $limit, offset: $offset) {
    Card_Number
    Company
    Created_Date
    Departmant
    Email
    Employee_Category
    Employee_Pid
    Employee_Status
    First_Name
    Gender
    Identity_Number
    Job_Title
    Last_Name
    Phone
    Update_Date
    Update_Status_Date
    User_Is_Active
    Username
  }
  analytical_Employee_Detail_aggregate(where: $where) {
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
  
  const exportGraphqlVariables = useMemo(() => {
    const vars: any = {
      limit: 1000000,
      offset: 0,
      where: whereClause,
    };
    
    return vars;
  }, [whereClause]);

  // Create API client for export requests (JSON response for export-queue)
  const exportApiClient = useMemo(() => ({
    post: async (url: string, body: any) => {
      const response = await axios.post(url, body, {
        headers: {
          ...httpHeaders,
          ...(workSpaceId && { workSpaceId: `${workSpaceId}` }),
          "Content-Type": "application/json",
        },
      });
      return response.data;
    },
  }), [httpHeaders, workSpaceId]);

  return (
    <ReportTable
      title={t("Employee Detail Report")}
      data={data}
      columns={columns}
      filters={filters}
      onFiltersChange={setFilters}
      rows={lazyParams.rows}
      totalRecords={(employeeDetailData as any)?.analytical_Employee_Detail_aggregate?.aggregate?.count || 0}
      first={lazyParams.first}
      onPageChange={onPageChange}
      loading={employeeDetailLoading}
      storageKey="EmployeeDetailReport01_visibleColumns"
      initialVisibleColumns={initialVisibleColumns}
      exportGraphqlQuery={exportGraphqlQuery}
      exportGraphqlVariables={exportGraphqlVariables}
      exportApiClient={exportApiClient}
    />
  );
};
export default EmployeeDetailReport01;

