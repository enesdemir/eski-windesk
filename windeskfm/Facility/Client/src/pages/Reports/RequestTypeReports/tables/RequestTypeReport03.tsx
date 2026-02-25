import React, { useState, useEffect, useMemo } from "react";
import { FilterMatchMode } from "primereact/api";
import type { DataTableFilterMeta } from "primereact/datatable";
import { useTranslation } from "react-i18next";
import axios from "axios";
import { useAppSelector } from "@/app/hook";

import { ReportTable } from "../../../../components/ReportTable/ReportTable";
import type { ReportColumn } from "../../../../components/ReportTable/types";
import { useAnalytical_User_AuthorisationLazyQuery } from "@/graphql/queries/hasura/UnifiedUserAuthorizationReport.queries.general.hooks";
import { ANALYTICAL_USER_AUTHORISATION } from "@/graphql/queries/hasura/UnifiedUserAuthorizationReport.queries.general";
import type { Analytical_User_Authorisation as Analytical_User_AuthorisationType } from "@/graphql/types/hasura.types.d";
import { useLazyParams } from "@/hooks/useLazyParams";

export const RequestTypeReport03 = () => {
  const { lazyParams, setLazyParams } = useLazyParams();
  const { t } = useTranslation(["common"]);
  const { httpHeaders } = useAppSelector((state) => state.auth);
  const workSpaceId = useAppSelector((state) => state.defaultWorkSpace.items.id);

  const [getUserAuthData, { data: userAuthData, loading: userAuthLoading }] =
    useAnalytical_User_AuthorisationLazyQuery();

  const [filters, setFilters] = useState<DataTableFilterMeta>({
    Username: { value: null, matchMode: FilterMatchMode.CONTAINS },
    Name_Surname: { value: null, matchMode: FilterMatchMode.CONTAINS },
    Employee_Pid: { value: null, matchMode: FilterMatchMode.CONTAINS },
    Email: { value: null, matchMode: FilterMatchMode.CONTAINS },
    Company: { value: null, matchMode: FilterMatchMode.CONTAINS },
    Employee_Status: { value: null, matchMode: FilterMatchMode.CONTAINS },
    Services: { value: null, matchMode: FilterMatchMode.CONTAINS },
    Roles: { value: null, matchMode: FilterMatchMode.CONTAINS },
    Groups: { value: null, matchMode: FilterMatchMode.CONTAINS },
  });

  type UserAuthRow = {
    Username: string;
    Name_Surname: string;
    Employee_Pid: string;
    Email: string;
    Company: string;
    Employee_Status: string;
    Services: string;
    Roles: string;
    Groups: string;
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

  const mapRow = (item: Analytical_User_AuthorisationType): UserAuthRow => ({
    Username: item.Username || "-",
    Name_Surname: item.Name_Surname || "-",
    Employee_Pid: item.Employee_Pid || "-",
    Email: item.Email || "-",
    Company: item.Company || "-",
    Employee_Status: item.Employee_Status || "-",
    Services: item.Services ? String(item.Services) : "-",
    Roles: item.Roles ? String(item.Roles) : "-",
    Groups: item.Groups ? String(item.Groups) : "-",
  });

  useEffect(() => {
    getUserAuthData({
      variables: {
        limit: lazyParams.rows,
        offset: lazyParams.first,
        where: whereClause,
      } as any,
    });
  }, [lazyParams.rows, lazyParams.first, whereClause, getUserAuthData]);

  const data = useMemo(() => {
    if (!userAuthData?.analytical_User_Authorisation) return [];
    return userAuthData.analytical_User_Authorisation.map(mapRow);
  }, [userAuthData]);

  const columns: ReportColumn<UserAuthRow>[] = [
    { field: "Username", header: t("Username"), filterPlaceholder: t("Search"), filter: true, sortable: true },
    { field: "Name_Surname", header: t("Name Surname"), filterPlaceholder: t("Search"), filter: true, sortable: true },
    { field: "Employee_Pid", header: t("Employee PID"), filterPlaceholder: t("Search"), filter: true, sortable: true },
    { field: "Email", header: t("Email"), filterPlaceholder: t("Search"), filter: true, sortable: true },
    { field: "Company", header: t("Company"), filterPlaceholder: t("Search"), filter: true, sortable: true },
    { field: "Employee_Status", header: t("Employee Status"), filterPlaceholder: t("Search"), filter: true, sortable: true },
    { field: "Services", header: t("Services"), filterPlaceholder: t("Search"), filter: true, sortable: true },
    { field: "Roles", header: t("Roles"), filterPlaceholder: t("Search"), filter: true, sortable: true },
    { field: "Groups", header: t("Groups"), filterPlaceholder: t("Search"), filter: true, sortable: true },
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
    if (ANALYTICAL_USER_AUTHORISATION.loc?.source?.body) {
      queryString = ANALYTICAL_USER_AUTHORISATION.loc.source.body;
    } else {
      // Fallback: construct query manually
      queryString = `
query Analytical_User_Authorisation(
  $where: analytical_User_Authorisation_bool_exp
  $limit: Int
  $offset: Int
) {
  analytical_User_Authorisation(where: $where, limit: $limit, offset: $offset) {
    Company
    Email
    Employee_Pid
    Employee_Status
    Groups
    Name_Surname
    Roles
    Services
    Username
  }
  analytical_User_Authorisation_aggregate(where: $where) {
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
      title={t("User Authorization Report")}
      data={data}
      columns={columns}
      filters={filters}
      onFiltersChange={setFilters}
      rows={lazyParams.rows}
      totalRecords={(userAuthData as any)?.analytical_User_Authorisation_aggregate?.aggregate?.count || 0}
      first={lazyParams.first}
      onPageChange={onPageChange}
      loading={userAuthLoading}
      storageKey="RequestTypeReport03_visibleColumns"
      exportGraphqlQuery={exportGraphqlQuery}
      exportGraphqlVariables={exportGraphqlVariables}
      exportApiClient={exportApiClient}
    />
  );
};
export default RequestTypeReport03;

