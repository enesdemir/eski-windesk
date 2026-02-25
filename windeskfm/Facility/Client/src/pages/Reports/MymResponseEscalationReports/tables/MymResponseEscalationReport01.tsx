import React, { useMemo, useState } from "react";
import { FilterMatchMode } from "primereact/api";
import type { DataTableFilterMeta } from "primereact/datatable";
import { useTranslation } from "react-i18next";
import { useQuery } from "@apollo/client";
import axios from "axios";
import { useAppSelector } from "@/app/hook";
import { print } from "graphql/language/printer";

import { ReportTable } from "@/components/ReportTable/ReportTable";
import type { ReportColumn } from "@/components/ReportTable/types";
import { ANALYTICAL_AUTOMATED_TASKS } from "@/graphql/queries/hasura/mymResponseEsclationReports.queries.general";
import { useLazyParams } from "@/hooks/useLazyParams";

type ResponseEscalationRow = {
  State_Name: string | null;
  Task_Code: string | null;
  Task_Type: string | null;
  // autoSentToNextState: boolean | null;
  escalationJobId: string | null;
  AssignedUserName: string | null;
  Created_Date: string | null;
  Space_ArchitecturalCode: string | null;
  UserGroup_Name: string | null;
};

type QueryResult = {
  analytical_MYM_Response_Escalation_Analysis: ResponseEscalationRow[];
  analytical_MYM_Response_Escalation_Analysis_aggregate: {
    aggregate: {
      count: number;
    };
  };
};

export const MymResponseEscalationReport01 = () => {
  const { t } = useTranslation(["common"]);
  const { lazyParams, setLazyParams } = useLazyParams();
  const { httpHeaders } = useAppSelector((state) => state.auth);
  const workSpaceId = useAppSelector((state) => state.defaultWorkSpace.items.id);

  const [filters, setFilters] = useState<DataTableFilterMeta>({
    State_Name: { value: null, matchMode: FilterMatchMode.CONTAINS },
    Task_Code: { value: null, matchMode: FilterMatchMode.CONTAINS },
    Task_Type: { value: null, matchMode: FilterMatchMode.CONTAINS },
    // autoSentToNextState: { value: null, matchMode: FilterMatchMode.CONTAINS },
    escalationJobId: { value: null, matchMode: FilterMatchMode.CONTAINS },
    AssignedUserName: { value: null, matchMode: FilterMatchMode.CONTAINS },
    Created_Date: { value: null, matchMode: FilterMatchMode.CONTAINS },
    Space_ArchitecturalCode: { value: null, matchMode: FilterMatchMode.CONTAINS },
    UserGroup_Name: { value: null, matchMode: FilterMatchMode.CONTAINS },
  });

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

  const queryVariables = useMemo(() => {
    const where = Object.keys(whereClause).length > 0 ? whereClause : {};
    return {
      limit: lazyParams.rows ?? 10,
      offset: lazyParams.first ?? 0,
      where: where,
      analyticalMymResponseEscalationAnalysisAggregateWhere2: where,
    };
  }, [lazyParams.rows, lazyParams.first, whereClause]);

  const { data, loading } = useQuery<QueryResult>(ANALYTICAL_AUTOMATED_TASKS, {
    variables: queryVariables,
    fetchPolicy: "network-only",
  });

  const reportData = data?.analytical_MYM_Response_Escalation_Analysis ?? [];
  const totalRecords = data?.analytical_MYM_Response_Escalation_Analysis_aggregate?.aggregate?.count ?? 0;

  const columns: ReportColumn<ResponseEscalationRow>[] = [
    { field: "Task_Code", header: t("Task Code"), filterPlaceholder: t("Search"), filter: true, sortable: true },
    { field: "State_Name", header: t("State Name"), filterPlaceholder: t("Search"), filter: true, sortable: true },
    {
      field: "Task_Type",
      header: t("Task Type"),
      filterPlaceholder: t("Search"),
      filter: true,
      sortable: true,
      body: (rowData) => {
        const value = rowData.Task_Type;
        if (value == null || value === "") return "-";
        const key = `taskType.${String(value).toLowerCase()}`;
        return t(key) || value;
      },
    },
    // {
    //   field: "autoSentToNextState",
    //   header: t("Auto Sent To Next State"),
    //   filterPlaceholder: t("Search"),
    //   filter: true,
    //   sortable: true,
    //   body: (rowData) => (rowData.autoSentToNextState != null ? String(rowData.autoSentToNextState) : "-"),
    // },
    { field: "escalationJobId", header: t("Escalation Job Id"), filterPlaceholder: t("Search"), filter: true, sortable: true },
    { field: "AssignedUserName", header: t("Assigned User Name"), filterPlaceholder: t("Search"), filter: true, sortable: true },
    { field: "Created_Date", header: t("Created Date"), filterPlaceholder: t("Search"), filter: true, sortable: true },
    { field: "Space_ArchitecturalCode", header: t("Space Architectural Code"), filterPlaceholder: t("Search"), filter: true, sortable: true },
    { field: "UserGroup_Name", header: t("User Group Name"), filterPlaceholder: t("Search"), filter: true, sortable: true },
  ];

  const onPageChange = (event: { first: number; rows: number }) => {
    setLazyParams((prev) => ({
      ...prev,
      first: event.first,
      rows: event.rows,
    }));
  };

  const exportGraphqlQuery = useMemo(() => {
    let queryString = print(ANALYTICAL_AUTOMATED_TASKS);
    queryString = queryString.replace(/@api\s*\([^)]*\)/g, "").replace(/\s+/g, " ").trim();
    return queryString;
  }, []);

  const exportGraphqlVariables = useMemo(
    () => ({
      limit: 1000000,
      offset: 0,
      where: whereClause,
      analyticalMymResponseEscalationAnalysisAggregateWhere2: whereClause,
    }),
    [whereClause],
  );

  const exportApiClient = useMemo(
    () => ({
      post: async (url: string, body: unknown) => {
        const response = await axios.post(url, body, {
          headers: {
            ...httpHeaders,
            ...(workSpaceId && { workSpaceId: `${workSpaceId}` }),
            "Content-Type": "application/json",
          },
        });
        return response.data;
      },
    }),
    [httpHeaders, workSpaceId],
  );

  return (
    <ReportTable
      title={t("Yanıtlama Eskelasyon Analizi")}
      data={reportData}
      columns={columns}
      filters={filters}
      onFiltersChange={setFilters}
      totalRecords={totalRecords}
      first={lazyParams.first ?? 0}
      rows={lazyParams.rows ?? 10}
      onPageChange={onPageChange}
      loading={loading}
      storageKey="MymResponseEscalationReport01_visibleColumns"
      initialVisibleColumns={columns}
      exportGraphqlQuery={exportGraphqlQuery}
      exportGraphqlVariables={exportGraphqlVariables}
      exportApiClient={exportApiClient}
    />
  );
};

export default MymResponseEscalationReport01;
