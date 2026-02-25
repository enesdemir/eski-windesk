import { useEffect, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import useToast from "@/hooks/useToast";
import { TasksTable } from "./TasksTable";
import { IFilter } from "../interfaces";
import { WorkOrderSearch } from "./search/WorkOrderSearch";
import { Card } from "primereact/card";
import { useAppSelector } from "@/app/hook";
import {
  useAnalytical_Search_OperationCenterLazyQuery,
  useAnalytical_Search_SupportHelpDeskLazyQuery,
  useAnalytical_Search_TechnicalHelpDeskLazyQuery,
} from "@/graphql/queries/hasura/helpDeskSearch.queries.general.hooks";
import { useBrdg_ClassificationLazyQuery } from "@/graphql/queries/hasura/allClassifications.queries.general.hooks";
import axios from "axios";
import { SplitButton } from "primereact/splitbutton";
import { MenuItem } from "primereact/menuitem";
import { ExportType, SourceModule } from "@/Enums/Common/common.enum";
import env from "@env";
import { TaskType } from "@/Enums/Workorder/workorder.enum";
import { getTechnicalHelpDeskExportConfig, getSupportHelpDeskExportConfig, getOperationCenterExportConfig, getFaultExportConfig, getMaintenanceExportConfig, getAdditionalSupportExportConfig, getMaterialRequestExportConfig, getSupportExportConfig } from "../configs/exportConfigs";
import { useAnalytical_Search_FaultLazyQuery } from "@/graphql/queries/hasura/faultTaskSearch.queries.general.hooks";
import { useAnalytical_Search_MaintenanceLazyQuery } from "@/graphql/queries/hasura/maintenanceTaskSearch.queries.general.hooks";
import { useAnalytical_Search_AdditionalSupportLazyQuery } from "@/graphql/queries/hasura/additionalSupportTaskSearch.queries.general.hooks";
import { useAnalytical_Search_SupportLazyQuery } from "@/graphql/queries/hasura/plannedSupportTaskSearch.queries.general.hooks";
import { Clickhouse_Order_By } from "@/graphql/types/hasura.types.d";
import { useAnalytical_Search_MaterialRequestLazyQuery } from "@/graphql/queries/hasura/materialRequestTaskSearch.queries.general.hooks";

interface Params {
  sourceModule?: SourceModule;
  taskType?: TaskType;
}

export const WorksListTabs = ({ sourceModule, taskType }: Params) => {
  const { t } = useTranslation(["common"]);
  const { toast } = useToast();
  const language = useAppSelector((state) => state.language.language);
  const [activeIndexWorkOrder, setActiveIndexWorkOrder] = useState(0);
  const [openTaskTab, setOpenTaskTab] = useState<boolean>(false);
  const escapeRegExp = (str: string): string => str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone;
  const defaultWorkSpace = useAppSelector((state) => state.defaultWorkSpace.items);
  const [filter, setFilter] = useState<IFilter>({
    taskCode: "",
    summary: "",
    requestedSpaces: null,
    requestedBy: null,
    woCategory: null,
    priority: null,
    workspace: null,
    assignedUser: null,
    taskType: null,
    issueRequestType: null,
    issueRequestTypeKeys: null,
    faultRequestType: null,
    faultRequestTypeKeys: null,
    additionalRequestType: null,
    additionalRequestTypeKeys: null,
    status: null,
    createdAt: null,
    requestedComponents: null,
    assignedGroup: null,
    completedAt: null,
  });

  // useEffect(() => {
  //   console.log("sourceModule-----", sourceModule);
  //   console.log("taskType-----", taskType);
  // }, [sourceModule]);

  const [searchResult, setSearchResult] = useState<any>(null);
  const [lazyParams, setLazyParams] = useState({
    first: 0,
    rows: 10,
    page: 0,
    orderBy: "DESC",
    orderByColumn: ["updatedAt"],
    sortField: "No",
    sortOrder: -1,
    filters: {},
  });

  // console.log("filter", filter);

  const [
    getTechnicalHelpDeskSearchResult,
    {
      data: technicalHelpDeskSearchResultData,
      loading: technicalHelpDeskSearchResultLoading,
      error: technicalHelpDeskSearchResultError,
    },
  ] = useAnalytical_Search_TechnicalHelpDeskLazyQuery();

  const [
    getFaultTaskSearchResult,
    { data: faultTaskSearchResultData, loading: faultTaskSearchResultLoading, error: faultTaskSearchResultError },
  ] = useAnalytical_Search_FaultLazyQuery();

  const [
    getMaintenanceTaskSearchResult,
    {
      data: maintenanceTaskSearchResultData,
      loading: maintenanceTaskSearchResultLoading,
      error: maintenanceTaskSearchResultError,
    },
  ] = useAnalytical_Search_MaintenanceLazyQuery();

  const [
    getSupportHelpDeskSearchResult,
    {
      data: supportHelpDeskSearchResultData,
      loading: supportHelpDeskSearchResultLoading,
      error: supportHelpDeskSearchResultError,
    },
  ] = useAnalytical_Search_SupportHelpDeskLazyQuery();

  const [
    getAdditionalSupportTaskSearchResult,
    {
      data: additionalSupportTaskSearchResultData,
      loading: additionalSupportTaskSearchResultLoading,
      error: additionalSupportTaskSearchResultError,
    },
  ] = useAnalytical_Search_AdditionalSupportLazyQuery();

  const [
    getPlannedSupportTaskSearchResult,
    {
      data: plannedSupportTaskSearchResultData,
      loading: plannedSupportTaskSearchResultLoading,
      error: plannedSupportTaskSearchResultError,
    },
  ] = useAnalytical_Search_SupportLazyQuery();

  const [
    getOperationCenterSearchResult,
    {
      data: operationCenterSearchResultData,
      loading: operationCenterSearchResultLoading,
      error: operationCenterSearchResultError,
    },
  ] = useAnalytical_Search_OperationCenterLazyQuery();

  const [
    getMaterialRequestTaskSearchResult,
    {
      data: materialRequestTaskSearchResultData,
      loading: materialRequestTaskSearchResultLoading,
      error: materialRequestTaskSearchResultError,
    },
  ] = useAnalytical_Search_MaterialRequestLazyQuery();

  const [
    getAllClassifications,
    { data: allClassificationsData, loading: allClassificationsLoading, error: allClassificationsError },
  ] = useBrdg_ClassificationLazyQuery({
    variables: {
      where: {
        language: { _eq: language },
        Classification_Code: { _in: ["2_7"] },
        Classification_Type: { _eq: "Request" },
      },
    },
  });

  const mappedClassifications = (classificationsData: any) => {
    return classificationsData?.brdg_Classification;
  };

  const memoizedMappedClassifications = useMemo(
    () => mappedClassifications(allClassificationsData),
    [allClassificationsData],
  );

  // console.log("memoizedMappedClassifications from WorksListTabs", memoizedMappedClassifications);

  const mappedTasks = (tasksData: any) => {
    switch (sourceModule) {
      case SourceModule.TechnicalHelpDesk:
        return tasksData?.analytical_Search_TechnicalHelpDesk?.map((task: any) => ({
          ...task,
          id: task.Task_Id,
        }));
      case SourceModule.SupportHelpDesk:
        return tasksData?.analytical_Search_SupportHelpDesk?.map((task: any) => ({
          ...task,
          id: task.Task_Id,
        }));
      case SourceModule.HelpDesk:
        return tasksData?.analytical_Search_OperationCenter?.map((task: any) => ({
          ...task,
          id: task.Task_Id,
        }));
      case SourceModule.Fault:
        return tasksData?.analytical_Search_Fault?.map((task: any) => ({
          ...task,
          id: task.Task_Id,
        }));
      case SourceModule.Maintenance:
        return tasksData?.analytical_Search_Maintenance?.map((task: any) => ({
          ...task,
          id: task.Task_Id,
        }));
      case SourceModule.AdditionalSupport:
        return tasksData?.analytical_Search_AdditionalSupport?.map((task: any) => ({
          ...task,
          id: task.Task_Id,
        }));
      case SourceModule.Support:
        return tasksData?.analytical_Search_Support?.map((task: any) => ({
          ...task,
          id: task.Task_Id,
        }));
      case SourceModule.MaterialRequest:
        return tasksData?.analytical_Search_MaterialRequest?.map((task: any) => ({
          ...task,
          id: task.Task_Id,
        }));
      default:
        return [];
    }
  };

  const getTaskData = (sourceModule: SourceModule) => {
    // console.log("sourceModule from getTaskData", sourceModule);
    switch (sourceModule) {
      case SourceModule.TechnicalHelpDesk:
        return technicalHelpDeskSearchResultData;
      case SourceModule.SupportHelpDesk:
        return supportHelpDeskSearchResultData;
      case SourceModule.HelpDesk:
        return operationCenterSearchResultData;
      case SourceModule.Fault:
        return faultTaskSearchResultData;
      case SourceModule.Maintenance:
        return maintenanceTaskSearchResultData;
      case SourceModule.AdditionalSupport:
        return additionalSupportTaskSearchResultData;
      case SourceModule.Support:
        return plannedSupportTaskSearchResultData;
      case SourceModule.MaterialRequest:
        return materialRequestTaskSearchResultData;
      default:
        return null;
    }
  };

  const mappedTasksTotalCount = (tasksData: any) => {
    switch (sourceModule) {
      case SourceModule.TechnicalHelpDesk:
        return tasksData?.analytical_Search_TechnicalHelpDesk_aggregate?.aggregate.count;
      case SourceModule.SupportHelpDesk:
        return tasksData?.analytical_Search_SupportHelpDesk_aggregate?.aggregate.count;
      case SourceModule.HelpDesk:
        return tasksData?.analytical_Search_OperationCenter_aggregate?.aggregate.count;
      case SourceModule.Fault:
        return tasksData?.analytical_Search_Fault_aggregate?.aggregate.count;
      case SourceModule.Maintenance:
        return tasksData?.analytical_Search_Maintenance_aggregate?.aggregate.count;
      case SourceModule.AdditionalSupport:
        return tasksData?.analytical_Search_AdditionalSupport_aggregate?.aggregate.count;
      case SourceModule.Support:
        return tasksData?.analytical_Search_Support_aggregate?.aggregate.count;
      case SourceModule.MaterialRequest:
        return tasksData?.analytical_Search_MaterialRequest_aggregate?.aggregate.count;
      default:
        return 0;
    }
  };

  const memoizedTasks = useMemo(
    () => mappedTasks(getTaskData(sourceModule || SourceModule.TechnicalHelpDesk)),
    [
      technicalHelpDeskSearchResultData,
      supportHelpDeskSearchResultData,
      operationCenterSearchResultData,
      faultTaskSearchResultData,
      maintenanceTaskSearchResultData,
      additionalSupportTaskSearchResultData,
      plannedSupportTaskSearchResultData,
      materialRequestTaskSearchResultData,
      sourceModule,
    ],
  );


  const memoizedTasksTotalCount = useMemo(
    () => mappedTasksTotalCount(getTaskData(sourceModule || SourceModule.TechnicalHelpDesk)),
    [
      technicalHelpDeskSearchResultData,
      supportHelpDeskSearchResultData,
      operationCenterSearchResultData,
      faultTaskSearchResultData,
      maintenanceTaskSearchResultData,
      additionalSupportTaskSearchResultData,
      plannedSupportTaskSearchResultData,
      materialRequestTaskSearchResultData,
      sourceModule,
    ],
  );

  const getAllWorkOrderClassificationsFromWorkOrderSearchResult = (workOrderSearchResultData: any) => {
    // First, map and flatten the array
    const flattenedArray = workOrderSearchResultData.flatMap((workOrder: any) => [
      {
        Type: "Request",
        Classification_Code: workOrder?.Topic_Code,
        Classification_Name: workOrder?.Topic,
      },
      {
        Type: "Priority",
        Classification_Code: workOrder?.Priority_Code,
        Classification_Name: workOrder?.Priority,
      },
    ]);

    // console.log("flattenedArray from getAllWorkOrderClassificationsFromWorkOrderSearchResult", flattenedArray);
    // Remove duplicates using Set and JSON.stringify
    const uniqueArray = Array.from(new Set(flattenedArray.map((item: any) => JSON.stringify(item)))).map((item: any) =>
      JSON.parse(item),
    );

    // Transform the array into the desired object format
    const result = {
      Classification_Codes: [...new Set(uniqueArray.map((item) => item?.Classification_Code))].filter(Boolean),
      Types: [...new Set(uniqueArray.map((item) => item.Type))],
    };

    return result;
  };

  const tasksWithClassifications = (tasksData: any) => {
    // console.log("tasksData from tasksWithClassifications---------------", tasksData);
    return tasksData?.map((task: any) => {
      return {
            ...task,
            //  requestType: memoizedMappedClassifications.find((classification: any) => classification.Type === "Request" && classification.Classification_Code === task.Topic_Code),
            //  priority: memoizedMappedClassifications.find((classification: any) => classification.Type === "Priority" && classification.Classification_Code === task.Priority_Code),
            requestType: memoizedMappedClassifications.find(
              (classification: any) =>
                classification.Classification_Type === "Request" &&
                classification.Classification_Code === task.Topic_Code,
            ),
            priority: memoizedMappedClassifications.find(
              (classification: any) =>
                classification.Classification_Type === "Priority" &&
                classification.Classification_Code === task.Priority_Code,
            ),
          };
    });
  };

  const memoizedTasksWithClassifications = useMemo(() => {
    return memoizedMappedClassifications && tasksWithClassifications(memoizedTasks) || memoizedTasks;
  }, [memoizedTasks, memoizedMappedClassifications]);

  // console.log("memoizedTasksWithClassifications", memoizedTasksWithClassifications);
  const handleCloseTaskTab = () => {
    setOpenTaskTab(false);
  };

  const formatDate = (dateStrings: string[] | null) => {
    if (!dateStrings || !Array.isArray(dateStrings) || dateStrings.length !== 2) return null;

    const formattedDates = dateStrings.map((dateString, index) => {
      const date = new Date(dateString);
      // Only add one day if the time is not 00:00:00
      if (date.getHours() === 0 && date.getMinutes() === 0 && date.getSeconds() === 0) {
        date.setDate(date.getDate() + 1);
      }
      const baseDate = date.toISOString().split("T")[0]; // YYYY-MM-DD
      // Add 00:00:01 to first date and 23:59:59 to second date
      return index === 0 ? `${baseDate} 00:00:01` : `${baseDate} 23:59:59`;
    });

    return formattedDates;
  };

  useEffect(() => {
    const fetchData = async () => {
      // console.log("filter from fetchData", filter);
      try {
        const whereConditions = {
          ...(filter?.taskCode && { No: { _eq: filter?.taskCode } }),
          ...(filter?.status && { Status1_Id: { _eq: filter?.status } }),
          ...(taskType === TaskType.Issue &&
            filter.issueRequestType &&
            filter.issueRequestType !== undefined &&
            filter.issueRequestType !== null &&
            filter.issueRequestType.length > 0 && { Topic_Code: { _in: filter?.issueRequestType } }),
          ...(taskType === TaskType.Fault &&
            filter.faultRequestType &&
            filter.faultRequestType !== undefined &&
            filter.faultRequestType !== null &&
            filter.faultRequestType.length > 0 && { Request_Type_Code: { _in: filter?.faultRequestType } }),
          ...(taskType === TaskType.AdditionalSupport &&
            filter.additionalRequestType &&
            filter.additionalRequestType !== undefined &&
            filter.additionalRequestType !== null &&
            filter.additionalRequestType.length > 0 && {
              Request_Type_Code: { _in: filter?.additionalRequestType },
            }),
          ...(filter?.priority && { Priority_Code: { _eq: filter?.priority } }),
          ...(filter?.requestedSpaces && { Location_Id: { _eq: Number(filter?.requestedSpaces) } }),
          ...(filter?.createdAt &&
            filter.createdAt.length > 0 && {
              CreatedAt: {
                _gte: formatDate(filter.createdAt)?.[0],
                _lte: formatDate(filter.createdAt)?.[1],
              },
            }),
          ...(taskType === TaskType.Maintenance &&
            filter?.completedAt &&
            filter.completedAt.length > 0 && {
              Completed_Date: {
                _gte: formatDate(filter.completedAt)?.[0],
                _lte: formatDate(filter.completedAt)?.[1],
              },
            }),
          ...(filter?.requestedBy && { RequestedBy_Reference: { _eq: filter?.requestedBy } }),
          ...(filter?.assignedUser && { Assigned_User_Reference: { _eq: filter?.assignedUser } }),
          ...(filter?.assignedGroup && { Assigned_Group_Id: { _eq: filter?.assignedGroup?.toString() } }),
          ...(filter?.requestedComponents && { Component_Id: { _eq: filter?.requestedComponents } }),
        };

        const getQueryVariables = (sourceModule: SourceModule) => {
          const baseVariables = {
            where: whereConditions,
            limit: lazyParams.rows,
            offset: lazyParams.first,
            orderBy: [
              {
                No: lazyParams.sortOrder === 1 ? Clickhouse_Order_By.Asc : Clickhouse_Order_By.Desc,
              },
              
            ],
          };

          // Add the appropriate aggregate where variable based on sourceModule
          switch (sourceModule) {
            case SourceModule.TechnicalHelpDesk:
              return {
                ...baseVariables,
                analyticalSearchTechnicalHelpDeskAggregateWhere2: whereConditions,
              };
            case SourceModule.SupportHelpDesk:
              return {
                ...baseVariables,
                analyticalSearchSupportHelpDeskAggregateWhere2: whereConditions,
              };
            case SourceModule.HelpDesk:
              return {
                ...baseVariables,
                analytical_Search_OperationCenterAggregateWhere2: whereConditions,
              };
            case SourceModule.Fault:
              return {
                ...baseVariables,
                analytical_Search_FaultAggregateWhere2: whereConditions,
              };
            case SourceModule.Maintenance:
              return {
                ...baseVariables,
                analytical_Search_MaintenanceAggregateWhere2: whereConditions,
              };
            case SourceModule.AdditionalSupport:
              return {
                ...baseVariables,
                analytical_Search_AdditionalSupportAggregateWhere2: whereConditions,
              };
            case SourceModule.Support:
              return {
                ...baseVariables,
                analytical_Search_SupportAggregateWhere2: whereConditions,
              };
            case SourceModule.MaterialRequest:
              return {
                ...baseVariables,
                analytical_Search_MaterialRequestAggregateWhere2: whereConditions,
              };
            default:
              return baseVariables;
          }
        };

        const queryVariables = {
          variables: getQueryVariables(sourceModule || SourceModule.TechnicalHelpDesk),
        };

        let workOrderResult;
        switch (sourceModule) {
          case SourceModule.TechnicalHelpDesk:
            workOrderResult = await getTechnicalHelpDeskSearchResult(queryVariables);
            break;
          case SourceModule.SupportHelpDesk:
            workOrderResult = await getSupportHelpDeskSearchResult(queryVariables);
            break;
          case SourceModule.HelpDesk:
            workOrderResult = await getOperationCenterSearchResult(queryVariables);
            break;
          case SourceModule.Fault:
            workOrderResult = await getFaultTaskSearchResult(queryVariables);
            break;
          case SourceModule.Maintenance:
            workOrderResult = await getMaintenanceTaskSearchResult(queryVariables);
            break;
          case SourceModule.AdditionalSupport:
            workOrderResult = await getAdditionalSupportTaskSearchResult(queryVariables);
            break;
          case SourceModule.Support:
            workOrderResult = await getPlannedSupportTaskSearchResult(queryVariables);
            break;
          case SourceModule.MaterialRequest:
            workOrderResult = await getMaterialRequestTaskSearchResult(queryVariables);
            break;
        }

        // console.log("workOrderResult", workOrderResult);

        const getWorkOrderDataFromResult = (workOrderResult: any, sourceModule?: SourceModule) => {
          switch (sourceModule) {
            case SourceModule.TechnicalHelpDesk:
              return (workOrderResult as { data: { analytical_Search_TechnicalHelpDesk: any[] } })?.data
                ?.analytical_Search_TechnicalHelpDesk;
            case SourceModule.SupportHelpDesk:
              return (workOrderResult as { data: { analytical_Search_SupportHelpDesk: any[] } })?.data
                ?.analytical_Search_SupportHelpDesk;
            case SourceModule.HelpDesk:
              return (workOrderResult as { data: { analytical_Search_OperationCenter: any[] } })?.data
                ?.analytical_Search_OperationCenter;
            case SourceModule.Fault:
              return (workOrderResult as { data: { analytical_Search_Fault: any[] } })?.data?.analytical_Search_Fault;
            case SourceModule.Maintenance:
              return (workOrderResult as { data: { analytical_Search_Maintenance: any[] } })?.data
                ?.analytical_Search_Maintenance;
            case SourceModule.AdditionalSupport:
              return (workOrderResult as { data: { analytical_Search_AdditionalSupport: any[] } })?.data
                ?.analytical_Search_AdditionalSupport;
            case SourceModule.Support:
              return (workOrderResult as { data: { analytical_Search_Support: any[] } })?.data
                ?.analytical_Search_Support;
            case SourceModule.MaterialRequest:
              return (workOrderResult as { data: { analytical_Search_MaterialRequest: any[] } })?.data
                ?.analytical_Search_MaterialRequest;
            default:
              return [];
          }
        };

        const workOrderData = getWorkOrderDataFromResult(workOrderResult, sourceModule);
        if (!workOrderData) return;

        // console.log("workOrderData", workOrderData);

        const uniqueClassifications = getAllWorkOrderClassificationsFromWorkOrderSearchResult(workOrderData);
        // console.log("uniqueClassifications", uniqueClassifications);

        if (uniqueClassifications?.Classification_Codes?.length > 0) {
          await getAllClassifications({
            variables: {
              where: {
                language: { _eq: language },
                Classification_Type: { _in: uniqueClassifications.Types },
                Classification_Code: {
                  _in: uniqueClassifications.Classification_Codes,
                },
              },
            },
          });
        } else {
          console.log("no classifications data to map");
        }
      } catch (err) {
        console.error(err);
        toast.error(t("common:error.fetchingData"));
      }
    };

    fetchData();
  }, [lazyParams, filter, language, sourceModule]);

  const getExportConfig = () => {
    switch (sourceModule) {
      case SourceModule.TechnicalHelpDesk:
        return getTechnicalHelpDeskExportConfig(filter, lazyParams, formatDate);
      case SourceModule.SupportHelpDesk:
        return getSupportHelpDeskExportConfig(filter, lazyParams, formatDate);
      case SourceModule.HelpDesk:
        return getOperationCenterExportConfig(filter, lazyParams, formatDate);
      case SourceModule.Fault:
        return getFaultExportConfig(filter, lazyParams, formatDate);
      case SourceModule.Maintenance:
        return getMaintenanceExportConfig(filter, lazyParams, formatDate);
      case SourceModule.AdditionalSupport:
        return getAdditionalSupportExportConfig(filter, lazyParams, formatDate);
      case SourceModule.Support:
        return getSupportExportConfig(filter, lazyParams, formatDate);
      case SourceModule.MaterialRequest:
        return getMaterialRequestExportConfig(filter, lazyParams, formatDate);
      default:
        return getTechnicalHelpDeskExportConfig(filter, lazyParams, formatDate);
    }
  };

  const exportData = async (exportType?: ExportType) => {
    try {
      const exportConfig = getExportConfig();
      const response = await axios.post(
        `${env.VITE_API_CLICK_HOUSE_URL}export-direct`,
        {
          format: exportType || ExportType.CSV,
          ...exportConfig,
        },
        {
          responseType: "blob",
        },
      );

      // Set the correct MIME type and file extension based on export type
      const fileConfig =
        exportType === ExportType.EXCEL
          ? { mimeType: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", extension: "xlsx" }
          : { mimeType: "text/csv", extension: "csv" };

      // Create blob with correct MIME type
      const blob = new Blob([response.data], { type: fileConfig.mimeType });

      // Create a temporary URL for the blob
      const url = window.URL.createObjectURL(blob);

      // Create a temporary link element
      const link = document.createElement("a");
      link.href = url;

      // Set the file name with correct extension
      const fileName = `work-orders-${new Date().toISOString().split("T")[0]}.${fileConfig.extension}`;
      link.setAttribute("download", fileName);

      // Append link to body, click it, and remove it
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      // Clean up the URL
      window.URL.revokeObjectURL(url);

      toast?.current?.show({
        severity: "success",
        summary: t("Success"),
        detail: t("Export successful"), //todo translate
        life: 2000,
      });
    } catch (error: any) {
      console.error("Export error:", error);
      toast?.current?.show({
        severity: "error",
        summary: t("Error"),
        detail: error.response ? error.response.data?.message : error.message,
        life: 2000,
      });
    }
  };
  const items: MenuItem[] = [
    {
      label: "CSV",
      icon: "pi pi-refresh",
      command: () => {
        exportData(ExportType.CSV);
      },
    },
    {
      label: "Excel",
      icon: "pi pi-file-excel",
      command: () => {
        exportData(ExportType.EXCEL);
      },
    },
  ];
  return (
    <div>
      <Card style={{ marginLeft: "1.43rem" }}>
        <WorkOrderSearch filter={filter} setFilter={setFilter} taskType={taskType} sourceModule={sourceModule} />
      </Card>
      <div className="grid mt-4" style={{ marginLeft: "1.43rem" }}>
        <div className="flex justify-content-end flex-wrap w-full">
          <SplitButton
            label={t("Export Table Data")}
            icon="pi pi-file-export"
            onClick={() => exportData}
            model={items}
            severity="secondary"
            className="mb-2"
          />
        </div>

        <div className="col-12 card">
          <TasksTable
            taskData={memoizedTasksWithClassifications}
            tasksTotalCount={memoizedTasksTotalCount}
            tasksLazyParams={lazyParams}
            setTasksLazyParams={setLazyParams}
            setTabLabelActiveIndex={setActiveIndexWorkOrder}
            tasksLoading={technicalHelpDeskSearchResultLoading}
            openTaskTab={openTaskTab}
            setOpenTaskTab={setOpenTaskTab}
            handleCloseTaskTab={handleCloseTaskTab}
            taskType={taskType}
          />
        </div>
      </div>
    </div>
  );
};
