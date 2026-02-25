import React, { useEffect, useMemo, useState } from "react";
import { FilterMatchMode } from "primereact/api";
import type { DataTableFilterMeta } from "primereact/datatable";
import { useTranslation } from "react-i18next";
import axios from "axios";
import { useAppSelector } from "@/app/hook";

import { ReportTable } from "../../../../components/ReportTable/ReportTable";
import type { ReportColumn } from "../../../../components/ReportTable/types";
import { useAnalytical_Mym_Call_Center_ReportLazyQuery } from "@/graphql/queries/hasura/mymCallCenterReports.queries.general.hooks";
import type { Analytical_Mym_Call_Center_Report } from "@/graphql/types/hasura.types.d";
import { MYM_CALL_CENTER_REPORTS } from "@/graphql/queries/hasura/mymCallCenterReports.queries.general";
import { useLazyParams } from "@/hooks/useLazyParams";

type CallCenterRow = {
  Call_Channel: string;
  Call_Code: string;
  Call_Description: string;
  Call_Direction: string;
  Call_Id: string;
  Call_ResultCode: string;
  Call_Status: string;
  Call_VoiceRecordId: string;
  Caller_No: string;
  Created_Date: string;
  Is_Sla: string;
  Space: string;
  Task_Code: string;
  Task_CreatedName: string;
  Task_CreatedReference: string;
  Task_CreatedUserName: string;
  Task_RequestedName: string;
  Task_RequestedReference: string;
  Task_RequestedUserName: string;
  Task_Type: string;
};

export const MymCallCenterReport01 = () => {
  const { lazyParams, setLazyParams } = useLazyParams();
  const { t } = useTranslation(["common"]);
  const { httpHeaders } = useAppSelector((state) => state.auth);
  const workSpaceId = useAppSelector((state) => state.defaultWorkSpace.items.id);

  const [getCallCenterData, { data: callCenterData, loading: callCenterLoading }] =
    useAnalytical_Mym_Call_Center_ReportLazyQuery();

  const [filters, setFilters] = useState<DataTableFilterMeta>({
    Call_Channel: { value: null, matchMode: FilterMatchMode.CONTAINS },
    Call_Code: { value: null, matchMode: FilterMatchMode.CONTAINS },
    Call_Description: { value: null, matchMode: FilterMatchMode.CONTAINS },
    Call_Direction: { value: null, matchMode: FilterMatchMode.CONTAINS },
    Call_Id: { value: null, matchMode: FilterMatchMode.CONTAINS },
    Call_ResultCode: { value: null, matchMode: FilterMatchMode.CONTAINS },
    Call_Status: { value: null, matchMode: FilterMatchMode.CONTAINS },
    Call_VoiceRecordId: { value: null, matchMode: FilterMatchMode.CONTAINS },
    Caller_No: { value: null, matchMode: FilterMatchMode.CONTAINS },
    Created_Date: { value: null, matchMode: FilterMatchMode.CONTAINS },
    Space: { value: null, matchMode: FilterMatchMode.CONTAINS },
    Task_Code: { value: null, matchMode: FilterMatchMode.CONTAINS },
    Task_CreatedName: { value: null, matchMode: FilterMatchMode.CONTAINS },
    // Task_CreatedReference: { value: null, matchMode: FilterMatchMode.CONTAINS },
    Task_CreatedUserName: { value: null, matchMode: FilterMatchMode.CONTAINS },
    Task_RequestedName: { value: null, matchMode: FilterMatchMode.CONTAINS },
    // Task_RequestedReference: { value: null, matchMode: FilterMatchMode.CONTAINS },
    Task_RequestedUserName: { value: null, matchMode: FilterMatchMode.CONTAINS },
    Task_Type: { value: null, matchMode: FilterMatchMode.CONTAINS },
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

  const mapRow = (item: Analytical_Mym_Call_Center_Report): CallCenterRow => ({
    Call_Channel: item.Call_Channel ?? "-",
    Call_Code: item.Call_Code ?? "-",
    Call_Description: item.Call_Description ?? "-",
    Call_Direction: item.Call_Direction ?? "-",
    Call_Id: item.Call_Id ?? "-",
    Call_ResultCode: item.Call_ResultCode ?? "-",
    Call_Status: item.Call_Status ?? "-",
    Call_VoiceRecordId: item.Call_VoiceRecordId ?? "-",
    Caller_No: item.Caller_No ?? "-",
    Created_Date: item.Created_Date ?? "-",
    Is_Sla: item.Is_Sla != null ? String(item.Is_Sla) : "-",
    Space: item.Space ?? "-",
    Task_Code: item.Task_Code ?? "-",
    Task_CreatedName: item.Task_CreatedName ?? "-",
    Task_CreatedReference: item.Task_CreatedReference ?? "-",
    Task_CreatedUserName: item.Task_CreatedUserName ?? "-",
    Task_RequestedName: item.Task_RequestedName ?? "-",
    Task_RequestedReference: item.Task_RequestedReference ?? "-",
    Task_RequestedUserName: item.Task_RequestedUserName ?? "-",
    Task_Type: item.Task_Type ?? "-",
  });

  useEffect(() => {
    getCallCenterData({
      variables: {
        limit: lazyParams.rows,
        offset: lazyParams.first,
        where: whereClause,
        analyticalMymCallCenterReportAggregateWhere2: whereClause,
      },
    });
  }, [lazyParams.rows, lazyParams.first, whereClause, getCallCenterData]);

  const data = useMemo(() => {
    if (!callCenterData?.analytical_MYM_Call_Center_Report) return [];
    return callCenterData.analytical_MYM_Call_Center_Report.map(mapRow);
  }, [callCenterData]);

  const translateCallChannel = (value: string) => {
    if (value == null || value === "-") return value;
    const key = `callChannel.${String(value).toLowerCase()}`;
    return t(key) || value;
  };

  const translateCallDirection = (value: string) => {
    if (value == null || value === "-") return value;
    const key = `callDirection.${String(value).toLowerCase()}`;
    return t(key) || value;
  };

  const translateCallResultCode = (value: string) => {
    if (value == null || value === "-") return value;
    const key = `callResultCode.${String(value).toLowerCase()}`;
    return t(key) || value;
  };

  const translateCallStatus = (value: string) => {
    if (value == null || value === "-") return value;
    const key = `callStatus.${String(value).toLowerCase()}`;
    return t(key) || value;
  };

  const translateTaskType = (value: string) => {
    if (value == null || value === "-") return value;
    const key = `taskType.${String(value).toLowerCase()}`;
    return t(key) || value;
  };

  const columns: ReportColumn<CallCenterRow>[] = [
    {
      field: "Call_Channel",
      header: t("Call Channel"),
      filterPlaceholder: t("Search"),
      filter: true,
      sortable: true,
      body: (rowData) => translateCallChannel(rowData.Call_Channel),
    },
    { field: "Call_Code", header: t("Call Code"), filterPlaceholder: t("Search"), filter: true, sortable: true },
    {
      field: "Call_Description",
      header: t("Call Description"),
      filterPlaceholder: t("Search"),
      filter: true,
      sortable: true,
    },
    {
      field: "Call_Direction",
      header: t("Call Direction"),
      filterPlaceholder: t("Search"),
      filter: true,
      sortable: true,
      body: (rowData) => translateCallDirection(rowData.Call_Direction),
    },
    { field: "Call_Id", header: t("Call Id"), filterPlaceholder: t("Search"), filter: true, sortable: true },
    {
      field: "Call_ResultCode",
      header: t("Call Result Code"),
      filterPlaceholder: t("Search"),
      filter: true,
      sortable: true,
      body: (rowData) => translateCallResultCode(rowData.Call_ResultCode),
    },
    {
      field: "Call_Status",
      header: t("Call Status"),
      filterPlaceholder: t("Search"),
      filter: true,
      sortable: true,
      body: (rowData) => translateCallStatus(rowData.Call_Status),
    },
    {
      field: "Call_VoiceRecordId",
      header: t("Call Voice Record Id"),
      filterPlaceholder: t("Search"),
      filter: true,
      sortable: true,
    },
    { field: "Caller_No", header: t("Caller No"), filterPlaceholder: t("Search"), filter: true, sortable: true },
    { field: "Created_Date", header: t("Created Date"), filterPlaceholder: t("Search"), filter: true, sortable: true },
    { field: "Is_Sla", header: t("Is SLA"), filterPlaceholder: t("Search"), filter: true, sortable: true },
    { field: "Space", header: t("Space"), filterPlaceholder: t("Search"), filter: true, sortable: true },
    { field: "Task_Code", header: t("Task Code"), filterPlaceholder: t("Search"), filter: true, sortable: true },
    {
      field: "Task_CreatedName",
      header: t("Task Created Name"),
      filterPlaceholder: t("Search"),
      filter: true,
      sortable: true,
    },
    // {
    //   field: "Task_CreatedReference",
    //   header: t("Task Created Reference"),
    //   filterPlaceholder: t("Search"),
    //   filter: true,
    //   sortable: true,
    // },
    {
      field: "Task_CreatedUserName",
      header: t("Task Created User Name"),
      filterPlaceholder: t("Search"),
      filter: true,
      sortable: true,
    },
    {
      field: "Task_RequestedName",
      header: t("Task Requested Name"),
      filterPlaceholder: t("Search"),
      filter: true,
      sortable: true,
    },
    // {
    //   field: "Task_RequestedReference",
    //   header: t("Task Requested Reference"),
    //   filterPlaceholder: t("Search"),
    //   filter: true,
    //   sortable: true,
    // },
    {
      field: "Task_RequestedUserName",
      header: t("Task Requested User Name"),
      filterPlaceholder: t("Search"),
      filter: true,
      sortable: true,
    },
    {
      field: "Task_Type",
      header: t("Task Type"),
      filterPlaceholder: t("Search"),
      filter: true,
      sortable: true,
      body: (rowData) => translateTaskType(rowData.Task_Type),
    },
  ];

  const onPageChange = (event: any) => {
    setLazyParams((prev: any) => ({
      ...prev,
      first: event.first,
      rows: event.rows,
      page: event.page,
    }));
  };

  const exportGraphqlQuery = useMemo(() => {
    let queryString = "";
    if (MYM_CALL_CENTER_REPORTS.loc?.source?.body) {
      queryString = MYM_CALL_CENTER_REPORTS.loc.source.body;
    } else {
      queryString = `
query Analytical_MYM_Call_Center_Report(
  $limit: Int
  $offset: Int
  $where: analytical_MYM_Call_Center_Report_bool_exp
  $analyticalMymCallCenterReportAggregateWhere2: analytical_MYM_Call_Center_Report_bool_exp
) {
  analytical_MYM_Call_Center_Report(limit: $limit, offset: $offset, where: $where) {
    Call_Channel
    Call_Code
    Call_Description
    Call_Direction
    Call_Id
    Call_ResultCode
    Call_Status
    Call_VoiceRecordId
    Caller_No
    Created_Date
    Is_Sla
    Space
    Task_Code
    Task_CreatedName
    Task_CreatedReference
    Task_CreatedUserName
    Task_RequestedName
    Task_RequestedReference
    Task_RequestedUserName
    Task_Type
  }
  analytical_MYM_Call_Center_Report_aggregate(where: $analyticalMymCallCenterReportAggregateWhere2) {
    aggregate {
      count
    }
  }
}
      `.trim();
    }
    queryString = queryString
      .replace(/@api\s*\([^)]*\)/g, "")
      .replace(/\s+/g, " ")
      .trim();
    return queryString;
  }, []);

  const exportGraphqlVariables = useMemo(
    () => ({
      limit: 1000000,
      offset: 0,
      where: whereClause,
      analyticalMymCallCenterReportAggregateWhere2: whereClause,
    }),
    [whereClause],
  );

  const exportApiClient = useMemo(
    () => ({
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
    }),
    [httpHeaders, workSpaceId],
  );

  return (
    <ReportTable
      title={t("MYM Call Center Report")}
      data={data}
      columns={columns}
      filters={filters}
      onFiltersChange={setFilters}
      rows={lazyParams.rows}
      totalRecords={(callCenterData as any)?.analytical_MYM_Call_Center_Report_aggregate?.aggregate?.count ?? 0}
      first={lazyParams.first}
      onPageChange={onPageChange}
      loading={callCenterLoading}
      storageKey="MymCallCenterReport01_visibleColumns"
      initialVisibleColumns={columns}
      exportGraphqlQuery={exportGraphqlQuery}
      exportGraphqlVariables={exportGraphqlVariables}
      exportApiClient={exportApiClient}
    />
  );
};

export default MymCallCenterReport01;
