import React, { useState, useEffect, useMemo } from "react";
import { FilterMatchMode } from "primereact/api";
import type { DataTableFilterMeta } from "primereact/datatable";
import { useTranslation } from "react-i18next";
import axios from "axios";
import { useAppSelector } from "@/app/hook";

import { ReportTable } from "../../../../components/ReportTable/ReportTable";
import type { ReportColumn } from "../../../../components/ReportTable/types";
import { useAnalytical_Dashboard_User_Service_Authorisation_ReportLazyQuery } from "@/graphql/queries/hasura/requestTypeReports02.queries.general.hooks";
import { Analytical_Dashboard_User_Service_Authorisation_Report } from "@/graphql/queries/hasura/requestTypeReports02.queries.general";
import type { Analytical_Dashboard_User_Service_Authorisation_Report as Analytical_Dashboard_User_Service_Authorisation_ReportType } from "@/graphql/types/hasura.types.d";
import { useLazyParams } from "@/hooks/useLazyParams";

export const RequestTypeReport02 = () => {
  const { lazyParams, setLazyParams } = useLazyParams();
  const { t } = useTranslation(["common"]);
  const { httpHeaders } = useAppSelector((state) => state.auth);
  const workSpaceId = useAppSelector((state) => state.defaultWorkSpace.items.id);

  const [getRequestTypeData, { data: requestTypeData, loading: requestTypeLoading }] =
    useAnalytical_Dashboard_User_Service_Authorisation_ReportLazyQuery();

  const [filters, setFilters] = useState<DataTableFilterMeta>({
    First_Name: { value: null, matchMode: FilterMatchMode.CONTAINS },
    Last_Name: { value: null, matchMode: FilterMatchMode.CONTAINS },
    Request_Group_Code: { value: null, matchMode: FilterMatchMode.CONTAINS },
    Request_Group_Name: { value: null, matchMode: FilterMatchMode.CONTAINS },
    State: { value: null, matchMode: FilterMatchMode.CONTAINS },
    User_Name: { value: null, matchMode: FilterMatchMode.CONTAINS },
    WorkSpace_Id: { value: null, matchMode: FilterMatchMode.CONTAINS },
    WorkSpace_Name: { value: null, matchMode: FilterMatchMode.CONTAINS },
  });

  type RequestTypeRow = {
    First_Name: string;
    Last_Name: string;
    Request_Group_Code: string;
    Request_Group_Name: string;
    State: string;
    User_Name: string;
    WorkSpace_Id: string;
    WorkSpace_Name: string;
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

  const mapRow = (item: Analytical_Dashboard_User_Service_Authorisation_ReportType): RequestTypeRow => ({
    First_Name: item.First_Name || "-",
    Last_Name: item.Last_Name || "-",
    Request_Group_Code: item.Request_Group_Code || "-",
    Request_Group_Name: item.Request_Group_Name || "-",
    State: item.State || "-",
    User_Name: item.User_Name || "-",
    WorkSpace_Id: item.WorkSpace_Id || "-",
    WorkSpace_Name: item.WorkSpace_Name || "-",
  });

  useEffect(() => {
    getRequestTypeData({
      variables: {
        limit: lazyParams.rows,
        offset: lazyParams.first,
        where: whereClause,
      } as any,
    });
  }, [lazyParams.rows, lazyParams.first, whereClause, getRequestTypeData]);

  const data = useMemo(() => {
    if (!requestTypeData?.analytical_Dashboard_User_Service_Authorisation_Report) return [];
    return requestTypeData.analytical_Dashboard_User_Service_Authorisation_Report.map(mapRow);
  }, [requestTypeData]);

  const columns: ReportColumn<RequestTypeRow>[] = [
    { field: "User_Name", header: t("User Code"), filterPlaceholder: t("Search"), filter: true, sortable: true },
    { field: "First_Name", header: t("First Name"), filterPlaceholder: t("Search"), filter: true, sortable: true },
    { field: "Last_Name", header: t("Last Name"), filterPlaceholder: t("Search"), filter: true, sortable: true },
    { field: "State", header: t("Status"), filterPlaceholder: t("Search"), filter: true, sortable: true },
    { field: "Request_Group_Name", header: t("User Authorized Services"), filterPlaceholder: t("Search"), filter: true, sortable: true },
    { field: "Request_Group_Code", header: t("Request Group Code"), filterPlaceholder: t("Search"), filter: true, sortable: true },
    { field: "WorkSpace_Id", header: t("WorkSpace Id"), filterPlaceholder: t("Search"), filter: true, sortable: true },
    { field: "WorkSpace_Name", header: t("WorkSpace Name"), filterPlaceholder: t("Search"), filter: true, sortable: true },
  ];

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
    if (Analytical_Dashboard_User_Service_Authorisation_Report.loc?.source?.body) {
      queryString = Analytical_Dashboard_User_Service_Authorisation_Report.loc.source.body;
    } else {
      // Fallback: construct query manually
      queryString = `
query Analytical_Dashboard_User_Service_Authorisation_Report(
  $where: analytical_Dashboard_User_Service_Authorisation_Report_bool_exp
  $limit: Int
  $offset: Int
) {
  analytical_Dashboard_User_Service_Authorisation_Report(where: $where, limit: $limit, offset: $offset) {
    First_Name
    Last_Name
    Request_Group_Code
    Request_Group_Name
    State
    User_Name
    WorkSpace_Id
    WorkSpace_Name
  }
  analytical_Dashboard_User_Service_Authorisation_Report_aggregate(where: $where) {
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
      title={t("User's Authorized Services")}
      data={data}
      columns={columns}
      filters={filters}
      onFiltersChange={setFilters}
      rows={lazyParams.rows}
      totalRecords={requestTypeData?.analytical_Dashboard_User_Service_Authorisation_Report_aggregate?.aggregate?.count || 0}
      first={lazyParams.first}
      onPageChange={onPageChange}
      loading={requestTypeLoading}
      storageKey="RequestTypeReport02_visibleColumns"
      exportGraphqlQuery={exportGraphqlQuery}
      exportGraphqlVariables={exportGraphqlVariables}
      exportApiClient={exportApiClient}
    />
  );
};
export default RequestTypeReport02;

