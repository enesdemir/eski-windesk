import React, { useEffect, useMemo, useCallback, useRef, useState } from "react";
import { Column } from "primereact/column";
import { DataTable } from "primereact/datatable";
import { Paginator } from "primereact/paginator";
import { useTranslation } from "react-i18next";
import { FilterMatchMode } from "primereact/api";
import { Calendar } from "primereact/calendar";
import { InputText } from "primereact/inputtext";
import { Dropdown } from "primereact/dropdown";
import { IssueTabLabel, TaskType } from "@/Enums/Workorder/workorder.enum";
import { OpenWorkOrder } from "@/pages/WorkOrderGraphQL/components/OpenWorkOrder";
import { SignumSlidingDialog } from "@/components/SignumComponents";
import useToast from "@/hooks/useToast";
import useGetTasks, { HelpDeskTabType, LazyParams } from "../hooks/useGetTasks";
import { useClearAllFilters, useRefreshTable } from "../hooks/useRefreshTable";
import { ClearAllFiltersButton } from "./ClearAllFiltersButton";
import { ExportButton } from "./ExportButton";
import { Button } from "primereact/button";
import { IFilterIssue } from "../interfaces";
import { normalizeCreatedAtRangeForFilter } from "../utils/helpDeskFilter.utils";
import { Customers, SourceModule } from "@/Enums/Common/common.enum";
import env from "@env";
import { ProgressSpinner } from "primereact/progressspinner";
import { useFeatureFlag } from "@signumtte/feature-flag-react-sdk";
import { useServerTime } from "@/hooks/useServerTime";
import { useAppSelector } from "@/app/hook";
import { useDefaultWorkspaceWorkflowStatesQuery } from "@/graphql/queries/workorder/workflow.queries.general.hooks";
import {
  HelpDeskAssignedGroupColumnFilter,
  HelpDeskAssignedUserColumnFilter,
  HelpDeskLocationColumnFilter,
  HelpDeskPriorityColumnFilter,
} from "./columnFilters/HelpDeskIssueColumnFilters";
import { Menu } from "primereact/menu";
import { OverlayPanel } from "primereact/overlaypanel";
import type { Toast } from "primereact/toast";
import type { ColumnFilterApplyClickEvent, ColumnProps } from "primereact/column";
import type { DataTablePageEvent, DataTableStateEvent } from "primereact/datatable";
import type { PaginatorPageChangeEvent } from "primereact/paginator";
import { convertToLocalDateTimeFromUTC } from "@/utils/timezone.utils";
import {
  type HelpDeskIssueRow,
  getFirstDisplayName,
  getLocationName,
  makeDurationFormatters,
  renderAssignedGroup,
  renderCreatedAt,
  renderDescription,
  renderPriority,
  renderRelatedWorks,
  renderRemainingSla,
  renderSlaActualDate,
  renderSlaTargetDate,
  renderStatus,
  renderSubject,
  renderTaskNo,
  renderUpdatedAt,
} from "./columnRenderers/helpDeskIssueColumnRenderers";
import { stripHtmlToText } from "../utils/text.utils";
import { useHelpDeskIssuesTableState } from "../hooks/useHelpDeskIssuesTableState";
import { HelpDeskIssueSearchPanel } from "./search/HelpDeskIssueSearchPanel";
import { HelpDeskColumnSelector } from "./HelpDeskColumnSelector";
import { useHelpDeskTableColumns } from "../hooks/useHelpDeskTableColumns";
import {
  type ExportFormat,
  exportToCsv,
  exportToPdf,
  exportToXlsx,
  getExportHeaders,
  HELPDESK_TABLE_KEY_TO_EXPORT_KEY,
  helpDeskRowToExportRow,
} from "../utils/helpDeskExport.utils";
import { useExportTasksResolver } from "../hooks/useExportTasksResolver";

interface Params {
  setActiveIndex: React.Dispatch<React.SetStateAction<number>>;
  refetchTableData: boolean;
  setRefetchTableData: React.Dispatch<React.SetStateAction<boolean>>;
  sourceModule?: SourceModule;
  /** Page-level refresh (optional). When provided, a refresh button is shown beside search filters and export. */
  onRefresh?: () => void;
  /** Default space filter to apply on mount. Array of space referenceIds. */
  defaultSpaceFilter?: string[];
}

export const AllOpenIssuesTable = ({
  setActiveIndex,
  refetchTableData,
  setRefetchTableData,
  sourceModule,
  onRefresh,
  defaultSpaceFilter,
}: Params) => {
  const { t } = useTranslation(["common"]);
  const { toast } = useToast();
  const language = useAppSelector((state) => state.language.language) as "tr" | "en";
  const sessionUser = useAppSelector((state) => state.auth.auth.id);
  const defaultWorkSpace = useAppSelector((state) => state.defaultWorkSpace.items);

  const [selectedTaskData, setSelectedTaskData] = useState<HelpDeskIssueRow | null>(null);
  const [openTaskTab, setOpenTaskTab] = useState<boolean>(false);
  const [isExporting, setIsExporting] = useState(false);
  const [exportFormat, setExportFormat] = useState<ExportFormat | null>(null);
  const exportMenuRef = useRef<Menu>(null);

  const customerCode = env.VITE_API_CUSTOMER_CODE as string;
  const priorityFlag = useFeatureFlag("priority_flag");
  const callCenterFlag = useFeatureFlag("call_center_enable");
  const showSlaInfoInTaskList = useFeatureFlag("showSlaInfoInTaskList");

  const { getServerTime } = useServerTime();

  const {
    filter,
    setFilter,
    lazyParams: ourWorksLazyParams,
    setLazyParams: setOurWorksLazyParams,
    tableResetKey,
    setTableResetKey,
  } = useHelpDeskIssuesTableState(defaultSpaceFilter);

  // updatedAt filtresi frontend'de yapıldığı için ayrı state'te tutulur (filter değişince useGetTasks refetch tetiklemesin)
  const [updatedAtRange, setUpdatedAtRange] = useState<string[] | null>(null);
  const [updatedAtCalendarValue, setUpdatedAtCalendarValue] = useState<Date[] | null>(null);
  const [createdAtCalendarValue, setCreatedAtCalendarValue] = useState<Date[] | null>(null);

  const { data: defaultWsStatesData } = useDefaultWorkspaceWorkflowStatesQuery({
    notifyOnNetworkStatusChange: true,
    fetchPolicy: "cache-first",
    nextFetchPolicy: "cache-first",
    variables: {
      where: {
        isDeleted: false,
        isDefaultOfUsersConnection_SOME: {
          node: { isDeleted: false, referenceId: sessionUser },
          edge: { isDeleted: false },
        },
      },
      workflowsConnectionWhere2: { edge: { isDeleted: false }, node: { isDeleted: false } },
      parentOfWorkFlowsConnectionWhere2: {
        edge: { isDeleted: false },
        node: {
          isDeleted: false,
          taskTypeConnection_SOME: { node: { code: TaskType.Issue } },
        },
      },
      parentOfWorkingStatesConnectionWhere2: { edge: { isDeleted: false }, node: { isDeleted: false } },
      parentOfStatesConnectionWhere2: { edge: { isDeleted: false }, node: { isDeleted: false } },
      parentOfDoneStatesConnectionWhere2: { edge: { isDeleted: false }, node: { isDeleted: false } },
      parentOfStatesConnectionWhere3: { edge: { isDeleted: false }, node: { isDeleted: false } },
      parentOfDeferredStatesConnectionWhere2: { edge: { isDeleted: false }, node: { isDeleted: false } },
      parentOfStatesConnectionWhere4: { edge: { isDeleted: false }, node: { isDeleted: false } },
      parentOfCancelledStatesConnectionWhere2: { edge: { isDeleted: false }, node: { isDeleted: false } },
      parentOfStatesConnectionWhere5: { edge: { isDeleted: false }, node: { isDeleted: false } },
    },
  });

  const stateOptions = useMemo((): Array<{ id: string; name: string; referenceId: number }> => {
    const data = defaultWsStatesData as unknown as {
      workSpaces?: Array<{
        workflowsConnection?: {
          edges?: Array<{
            node?: {
              parentOfWorkFlowsConnection?: { edges?: Array<{ node?: Record<string, unknown> } | null> } | null;
            } | null;
          } | null>;
        } | null;
      }>;
    };

    const states: Array<{ id: string; name: string; referenceId: number }> = [];
    const workSpaces = data?.workSpaces ?? [];

    for (const ws of workSpaces) {
      const wfEdges = ws?.workflowsConnection?.edges ?? [];
      for (const wfEdge of wfEdges) {
        const issueEdges = wfEdge?.node?.parentOfWorkFlowsConnection?.edges ?? [];
        for (const issueEdge of issueEdges) {
          const issue = (issueEdge?.node ?? {}) as Record<string, unknown>;
          const connections = [
            "parentOfWorkingStatesConnection",
            "parentOfDoneStatesConnection",
            "parentOfDeferredStatesConnection",
            "parentOfCancelledStatesConnection",
          ] as const;

          for (const conn of connections) {
            const connObj = issue?.[conn] as
              | { edges?: Array<{ node?: { parentOfStatesConnection?: { edges?: Array<{ node?: unknown }> } } }> }
              | undefined;
            const stateEdges = connObj?.edges ?? [];
            for (const stateEdge of stateEdges) {
              const parentEdges = stateEdge?.node?.parentOfStatesConnection?.edges ?? [];
              for (const s of parentEdges) {
                const node = s?.node as { id?: string; name?: string; referenceId?: number } | undefined;
                if (node?.id && node?.name && typeof node.referenceId === "number") {
                  states.push({ id: node.id, name: node.name, referenceId: node.referenceId });
                }
              }
            }
          }
        }
      }
    }

    return Array.from(new Map(states.map((item) => [item.referenceId, item])).values());
  }, [defaultWsStatesData]);

  const matchModes = useMemo(
    () => [
      { label: t("Starts With"), value: FilterMatchMode.STARTS_WITH },
      { label: t("Ends With"), value: FilterMatchMode.ENDS_WITH },
      { label: t("Contains"), value: FilterMatchMode.CONTAINS },
      { label: t("Equals"), value: FilterMatchMode.EQUALS },
      { label: t("Not Equals"), value: FilterMatchMode.NOT_EQUALS },
    ],
    [t],
  );

  const savedTableLazyParamsRef = useRef<LazyParams | null>(null);

  const effectiveLazyParams = useMemo<LazyParams>(() => {
    if (isExporting) {
      return { ...ourWorksLazyParams, rows: 999999, first: 0, page: 0 };
    }
    return ourWorksLazyParams;
  }, [isExporting, ourWorksLazyParams]);

  // updatedAt aktifken tüm veriyi çek (frontend'de filtrelenecek)
  const effectiveLazyParamsWithUpdatedAt = useMemo<LazyParams>(() => {
    if (updatedAtRange && updatedAtRange.length >= 2) {
      return { ...effectiveLazyParams, rows: 999999, first: 0, page: 0 };
    }
    return effectiveLazyParams;
  }, [effectiveLazyParams, updatedAtRange]);

  const {
    tasksError,
    tasksLoading,
    finalMappedTasks: finalMappedTasksUnknown,
    memoizedTasks: memoizedTasksUnknown,
    memoizedTasksTotalCount,
    refetchTasks,
    workSpaceStatesData,
    workSpaceStatesLoading,
  } = useGetTasks({
    taskTypes: [TaskType.Issue],
    lazyParams: effectiveLazyParamsWithUpdatedAt,
    taskFinishedStatus: false,
    filter: filter,
    setFilter: setFilter,
    helpDeskTabType: HelpDeskTabType.AllOpenIssues,
    sourceModule: sourceModule,
  });

  // Export için özel çözümleme hook'u - tüm sorgular bitene kadar bekler
  const {
    resolvedTasks: exportResolvedTasks,
    isLoading: exportResolutionLoading,
    allDataLoaded: exportDataReady,
  } = useExportTasksResolver({
    memoizedTasks:
      isExporting && !tasksLoading && !workSpaceStatesLoading
        ? (memoizedTasksUnknown as Parameters<typeof useExportTasksResolver>[0]["memoizedTasks"])
        : [],
    workSpaceStatesData: isExporting && !tasksLoading && !workSpaceStatesLoading ? workSpaceStatesData : null,
    skip: !isExporting || tasksLoading || workSpaceStatesLoading,
  });

  const handleRefreshTable = useRefreshTable({
    setFilter,
    setLazyParams: setOurWorksLazyParams,
    setTableResetKey,
    refetchTasks,
  });

  const finalMappedTasks = useMemo(
    () => (Array.isArray(finalMappedTasksUnknown) ? (finalMappedTasksUnknown as HelpDeskIssueRow[]) : []),
    [finalMappedTasksUnknown],
  );

  // Frontend updatedAt filter (useGetTasks'a dokunmadan)
  const filteredByUpdatedAt = useMemo(() => {
    if (!updatedAtRange || updatedAtRange.length < 2) return finalMappedTasks;
    const from = new Date(updatedAtRange[0]).getTime();
    const to = new Date(updatedAtRange[1]).getTime();
    return (finalMappedTasks ?? []).filter((task: any) => {
      if (!task?.updatedAt) return false;
      const taskTime = new Date(task.updatedAt).getTime();
      return taskTime >= from && taskTime <= to;
    });
  }, [finalMappedTasks, updatedAtRange]);

  const toastRef = toast as unknown as React.RefObject<Toast>;
  const lastErrorMessageRef = useRef<string | null>(null);

  useEffect(() => {
    if (!tasksError) return;
    const msg =
      (tasksError as { message?: string } | null)?.message ?? t("Failed to load tasks") ?? "Failed to load tasks";
    if (lastErrorMessageRef.current === msg) return;
    lastErrorMessageRef.current = msg;
    toastRef?.current?.show?.({ severity: "error", summary: t("Error"), detail: msg, life: 5000 });
  }, [tasksError, t, toastRef]);

  useEffect(() => {
    if (refetchTableData) {
      handleRefreshTable();
      setRefetchTableData(false);
    }
  }, [refetchTableData]);

  const runExport = useCallback(
    async (format: ExportFormat, data: HelpDeskIssueRow[], visibleExportKeys?: string[] | null) => {
      setIsExporting(false);
      setExportFormat(null);
      const headers = getExportHeaders(Boolean(showSlaInfoInTaskList), visibleExportKeys ?? undefined);
      const exportOptions = {
        showSlaInfo: showSlaInfoInTaskList,
        timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone,
        callCenterFlag: Boolean(callCenterFlag),
        t,
      };
      const rows = data.map((r) => helpDeskRowToExportRow(r, exportOptions));
      const filenameBase = "all_open_issues";
      const headerLabels: Record<string, string> = {
        taskNo: t("Task No"),
        createdAt: t("Created At"),
        updatedAt: t("Updated At"),
        status: t("Status"),
        subject: t("Subject"),
        description: t("Description"),
        location: t("Location"),
        assignedUser: t("Assigned User"),
        assignedGroup: t("Assigned Group"),
        requestedBy: t("Requested By"),
        createdBy: t("Created By"),
        notes: t("Notes"),
        relatedWorks: t("Related Works"),
        priority: t("Priority"),
        remainingResponseDuration: t("Remaining Response Duration"),
        targetResponseDuration: t("Target Response Duration"),
        remainingFixDuration: t("Remaining Fix Duration"),
        targetFixDuration: t("Target Fix Duration"),
        targetResponseDate: t("Target Response Date"),
        actualResponseDate: t("Actual Response"),
        targetFixDate: t("Target Fix Date"),
        actualFixDate: t("Actual Fix"),
      };
      try {
        if (format === "csv") {
          exportToCsv(rows, headers, filenameBase, headerLabels);
        } else if (format === "xlsx") {
          await exportToXlsx(rows, headers, filenameBase, headerLabels);
        } else {
          await exportToPdf(rows, headers, filenameBase, headerLabels);
        }
        toastRef?.current?.show?.({
          severity: "success",
          summary: t("Export"),
          detail: t("Export completed successfully"),
          life: 3000,
        });
      } catch (err) {
        console.error("Export failed", err);
        toastRef?.current?.show?.({
          severity: "error",
          summary: t("Error"),
          detail: t("Export failed"),
          life: 5000,
        });
      }
    },
    [showSlaInfoInTaskList, callCenterFlag, t, toastRef],
  );

  const exportTriggeredRef = useRef(false);

  const handleCloseTaskTab = () => {
    setOpenTaskTab(false);
    refetchTasks();
  };

  const getFilterValueAndMatchMode = useCallback((event: ColumnFilterApplyClickEvent) => {
    // PrimeReact types differ by version; normalize safely.
    const raw = (event as unknown as { constraints?: unknown })?.constraints;
    const first = Array.isArray(raw) ? raw[0] : raw;
    const meta = (first ?? {}) as {
      value?: unknown;
      matchMode?: unknown;
      constraints?: Array<{ value?: unknown; matchMode?: unknown }>;
    };
    const nested = Array.isArray(meta.constraints) ? meta.constraints[0] : undefined;
    const value = nested?.value ?? meta.value ?? null;
    const matchMode = (nested?.matchMode ?? meta.matchMode ?? FilterMatchMode.CONTAINS) as FilterMatchMode;
    return { value, matchMode };
  }, []);

  const createdAtFilterValueRef = useRef<Date[] | null>(null);

  const onFilterApplyClick = useCallback(
    (e: ColumnFilterApplyClickEvent) => {
      const field = (e as unknown as { field?: string })?.field;
      if (!field) return;

      const { value: eventValue, matchMode } = getFilterValueAndMatchMode(e);
      // createdAt için event bazen güncel değeri taşımıyor; ref'teki son seçimi kullan
      const value =
        field === "createdAt" && createdAtFilterValueRef.current != null
          ? createdAtFilterValueRef.current
          : eventValue;

      if (
        field === "status" ||
        field === "priority" ||
        field === "assignedUser" ||
        field === "assignedGroup" ||
        field === "requestedSpacesMultiple" ||
        field === "createdAt" ||
        field === "updatedAt"
      ) {
        let nextVal: unknown;
        let filterCreatedAt: string[] | null = null;
        let displayCreatedAt: Date[] | null = null;
        let filterUpdatedAt: string[] | null = null;
        let displayUpdatedAt: Date[] | null = null;

        if (field === "createdAt") {
          const normalized = normalizeCreatedAtRangeForFilter(value as Date | Date[] | null);
          filterCreatedAt = normalized.filterValue;
          displayCreatedAt = normalized.displayValue;
          nextVal = displayCreatedAt;
          setCreatedAtCalendarValue(displayCreatedAt);
        } else if (field === "updatedAt") {
          const normalized = normalizeCreatedAtRangeForFilter((updatedAtCalendarValue ?? value) as Date | Date[] | null);
          filterUpdatedAt = normalized.filterValue;
          displayUpdatedAt = normalized.displayValue;
          nextVal = displayUpdatedAt;
        } else if (field === "requestedSpacesMultiple") {
          nextVal = Array.isArray(value) && value.length > 0 ? value : null;
        } else {
          nextVal = value === "" ? null : (value ?? null);
        }

        // updatedAt frontend'de filtreleniyor; filter state'ine yazmıyoruz (useGetTasks tetiklenmesin)
        if (field === "updatedAt") {
          setUpdatedAtRange(filterUpdatedAt);
        } else {
          setFilter((prev) => ({
            ...prev,
            ...(field === "createdAt"
              ? { createdAt: filterCreatedAt }
              : field === "requestedSpacesMultiple"
                ? { requestedSpacesMultiple: nextVal as string[] | null }
                : { [field]: nextVal }),
          } as IFilterIssue));
        }

        const displayVal =
          field === "createdAt"
            ? displayCreatedAt
            : field === "updatedAt"
              ? displayUpdatedAt
              : nextVal;
        setOurWorksLazyParams((prev) => ({
          ...prev,
          first: 0,
          page: 0,
          filters: {
            ...(prev.filters || {}),
            [field]: {
              value: displayVal,
              matchMode,
            },
          },
        }));
        return;
      }

      setOurWorksLazyParams((prev) => ({
        ...prev,
        first: 0,
        page: 0,
        filters: {
          ...(prev.filters || {}),
          [field]: { value, matchMode },
        },
      }));
    },
    [getFilterValueAndMatchMode, setFilter, setOurWorksLazyParams],
  );

  type PrimeFilterTemplateOptions = { filterApplyCallback?: () => void };
  const filterApplyTemplate = (options: PrimeFilterTemplateOptions) => {
    return (
      <div style={{ display: "flex", justifyContent: "flex-end" }}>
        <Button
          type="button"
          icon="pi pi-check"
          label={t("Apply")}
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            options.filterApplyCallback?.();
          }}
          className="p-button-sm"
          style={{ width: "auto", display: "inline-flex" }}
        />
      </div>
    );
  };

  type PrimeFilterElementOptions = {
    value?: unknown;
    filterCallback?: (value: unknown) => void;
    filterApplyCallback?: () => void;
    constraints?: { constraints?: Array<{ value?: unknown }> };
  };
  const textFilterElement = (options: PrimeFilterElementOptions) => {
    return (
      <InputText
        value={typeof options?.value === "string" ? options.value : ""}
        onChange={(e) => options.filterCallback?.(e.target.value)}
        placeholder={t("Search")}
        style={{ width: "100%" }}
      />
    );
  };

  const createdAtCalendarRef = useRef<{ hide: () => void } | null>(null);
  const createdAtFilterElement = (options: PrimeFilterElementOptions) => {
    const raw =
      options?.value ??
      (options?.constraints?.constraints?.[0] != null ? options.constraints.constraints[0].value : undefined);
    if (raw != null) createdAtFilterValueRef.current = raw as Date[] | null;
    const toDateArray = (v: unknown): Date[] | null => {
      if (v == null) return null;
      if (Array.isArray(v)) {
        const arr = v.map((d: unknown) => (d instanceof Date ? d : new Date(d as string)));
        return arr.some((d) => Number.isNaN((d as Date).getTime())) ? null : arr as Date[];
      }
      if (v instanceof Date) return [v];
      const d = new Date(v as string);
      return Number.isNaN(d.getTime()) ? null : [d];
    };
    const rawRange: Date[] | null =
      raw == null
        ? null
        : Array.isArray(raw)
          ? (raw as Date[]).every((x: unknown) => x instanceof Date)
            ? (raw as Date[])
            : toDateArray(raw)
          : raw instanceof Date
            ? [raw]
            : toDateArray(raw);
    const fromStateOrRaw: Date[] | null =
      createdAtCalendarValue != null && createdAtCalendarValue.length > 0
        ? createdAtCalendarValue
        : (createdAtFilterValueRef.current != null && createdAtFilterValueRef.current.length > 0
            ? createdAtFilterValueRef.current
            : rawRange);
    const rangeValue: Date[] | null =
      fromStateOrRaw == null || fromStateOrRaw.length === 0
        ? null
        : (() => {
            const input: Date | Date[] =
              fromStateOrRaw.length === 1 ? (fromStateOrRaw[0] as Date) : fromStateOrRaw;
            return normalizeCreatedAtRangeForFilter(input).displayValue;
          })();
    const hasSelection = rangeValue != null && rangeValue.length > 0;
    return (
      <Calendar
        ref={createdAtCalendarRef as React.Ref<Calendar>}
        value={rangeValue}
        onChange={(e) => {
          const v = (e.value ?? null) as Date[] | Date | null;
          const toStore =
            v == null
              ? null
              : (() => {
                  const input = Array.isArray(v)
                    ? (v.length === 1 ? v[0] : v)
                    : v;
                  const normalized = normalizeCreatedAtRangeForFilter(
                    input as Date | Date[] | null
                  );
                  return normalized.displayValue;
                })();
          createdAtFilterValueRef.current = toStore;
          options.filterCallback?.(toStore);
        }}
        dateFormat="dd/mm/yy"
        showIcon
        showButtonBar
        locale={language}
        placeholder={t("Select Date Range")}
        readOnlyInput
        selectionMode="range"
        style={{ width: "100%" }}
        footerTemplate={() => (
          <div className="flex pt-2 w-full">
            <Button
              label={t("Apply")}
              onClick={(e) => {
                e.stopPropagation();
                e.preventDefault();
                const valueToApply =
                  createdAtFilterValueRef.current ?? options?.value;
                options.filterCallback?.(valueToApply ?? null);
                options.filterApplyCallback?.();
                createdAtCalendarRef.current?.hide();
              }}
              className="p-button-sm flex-1 w-full justify-content-center"
              disabled={!hasSelection}
            />
          </div>
        )}
      />
    );
  };

  const updatedAtCalendarRef = useRef<{ hide: () => void } | null>(null);
  const updatedAtFilterElement = () => {
    const hasSelection = updatedAtCalendarValue != null && updatedAtCalendarValue.length > 0;
    return (
      <Calendar
        ref={updatedAtCalendarRef as React.Ref<Calendar>}
        value={updatedAtCalendarValue}
        onChange={(e) => {
          setUpdatedAtCalendarValue((e.value as Date[] | null) ?? null);
        }}
        onClearButtonClick={() => {
          setUpdatedAtCalendarValue(null);
          setUpdatedAtRange(null);
        }}
        dateFormat="dd/mm/yy"
        showIcon
        showButtonBar
        locale={language}
        placeholder={t("Select Date Range")}
        readOnlyInput
        selectionMode="range"
        style={{ width: "100%" }}
        footerTemplate={() => (
          <div className="flex pt-2 w-full">
            <Button
              label={t("Apply")}
              onClick={(e) => {
                e.stopPropagation();
                e.preventDefault();
                if (updatedAtCalendarValue && updatedAtCalendarValue.length >= 1) {
                  const normalized = normalizeCreatedAtRangeForFilter(updatedAtCalendarValue);
                  setUpdatedAtRange(normalized.filterValue);
                }
                updatedAtCalendarRef.current?.hide();
              }}
              className="p-button-sm flex-1 w-full justify-content-center"
              disabled={!hasSelection}
            />
          </div>
        )}
      />
    );
  };

  const statusFilterElement = (options: PrimeFilterElementOptions) => {
    return (
      <Dropdown
        value={(options?.value as unknown as string | null) ?? null}
        options={stateOptions}
        optionLabel="name"
        optionValue="id"
        onChange={(e) => options.filterCallback?.(e.value)}
        filter
        showClear
        placeholder={t("")}
        style={{ width: "100%" }}
        emptyMessage={t("No Data Found")}
        onClick={(e) => e.stopPropagation()}
        onKeyDown={(e) => e.stopPropagation()}
        autoFocus
        disabled={!stateOptions.length}
      />
    );
  };

  const assignedUserFilterElement = useCallback(
    (options: PrimeFilterElementOptions) => <HelpDeskAssignedUserColumnFilter options={options} />,
    [],
  );

  const assignedGroupFilterElement = useCallback(
    (options: PrimeFilterElementOptions) => (
      <HelpDeskAssignedGroupColumnFilter options={options} workSpaceId={defaultWorkSpace?.id} />
    ),
    [defaultWorkSpace?.id],
  );

  const priorityFilterElement = useCallback(
    (options: PrimeFilterElementOptions) => <HelpDeskPriorityColumnFilter options={options} />,
    [],
  );

  const locationFilterElement = useCallback(
    (options: PrimeFilterElementOptions) => <HelpDeskLocationColumnFilter options={options} />,
    [],
  );

  const onSort = useCallback(
    (event: DataTableStateEvent) => {
      setOurWorksLazyParams((prev) => ({
        ...prev,
        sortField: event.sortField ?? prev.sortField,
        sortOrder: event.sortOrder ?? prev.sortOrder,
        orderBy: event.sortOrder === 1 ? "ASC" : event.sortOrder === -1 ? "DESC" : prev.orderBy,
        first: 0,
        page: 0,
      }));
    },
    [setOurWorksLazyParams],
  );

  const onPage = useCallback(
    (event: DataTablePageEvent) => {
      setOurWorksLazyParams((prev) => ({
        ...prev,
        first: event.first,
        rows: event.rows,
        page: event.page ?? prev.page,
      }));
    },
    [setOurWorksLazyParams],
  );

  const onPageChange = useCallback(
    (event: PaginatorPageChangeEvent) => {
      setOurWorksLazyParams((prev) => ({
        ...prev,
        first: event.first,
        rows: event.rows,
        page: event.page ?? prev.page,
      }));
    },
    [setOurWorksLazyParams],
  );

  const serverNowISO = useMemo(() => getServerTime().toISOString(), [getServerTime]);
  const durationFormatters = useMemo(() => makeDurationFormatters((k) => t(k)), [t]);

  const woIdTemplate = useCallback((rowData: HelpDeskIssueRow) => renderTaskNo(rowData), []);

  const createdOnTemplate = useCallback((rowData: HelpDeskIssueRow) => renderCreatedAt(rowData), []);

  const updatedAtTemplate = useCallback((rowData: HelpDeskIssueRow) => renderUpdatedAt(rowData), []);

  const ownerTemplate = useCallback(
    (rowData: HelpDeskIssueRow) => <span>{getFirstDisplayName(rowData?.requestedBy)}</span>,
    [],
  );
  const assignUserTemplate = useCallback(
    (rowData: HelpDeskIssueRow) => <span>{getFirstDisplayName(rowData?.assignUser)}</span>,
    [],
  );
  const createdByTemplate = useCallback(
    (rowData: HelpDeskIssueRow) => <span>{getFirstDisplayName(rowData?.createdBy)}</span>,
    [],
  );

  const locationTemplate = useCallback((rowData: HelpDeskIssueRow) => <span>{getLocationName(rowData)}</span>, []);

  const priorityTemplate = useCallback(
    (rowData: HelpDeskIssueRow) => renderPriority(rowData, Boolean(callCenterFlag), customerCode),
    [callCenterFlag, customerCode],
  );

  const descriptionTemplate = useCallback(
    (rowData: HelpDeskIssueRow) => renderDescription(rowData, customerCode),
    [customerCode],
  );

  const assignGroupTemplate = useCallback((rowData: HelpDeskIssueRow) => renderAssignedGroup(rowData), []);

  const statusTemplate = useCallback((rowData: HelpDeskIssueRow) => renderStatus(rowData, (k) => t(k)), [t]);

  const notesOverlayRef = useRef<OverlayPanel>(null);
  const [activeNotesRow, setActiveNotesRow] = useState<{
    id: string | null;
    notes: NonNullable<HelpDeskIssueRow["notes"]>;
    timeZone: string | null;
  }>({
    id: null,
    notes: [],
    timeZone: null,
  });

  const openNotesOverlay = useCallback((event: React.SyntheticEvent, rowData: HelpDeskIssueRow) => {
    setActiveNotesRow({
      id: rowData?.id ?? null,
      notes: Array.isArray(rowData?.notes) ? rowData.notes : [],
      timeZone: rowData?.timeZone ?? null,
    });
    notesOverlayRef.current?.toggle(event);
  }, []);

  const notesTemplate = useCallback(
    (rowData: HelpDeskIssueRow) => {
      const notes = rowData?.notes ?? [];
      const count = notes.length;
      if (count === 0) return <span>-</span>;
      return (
        <button
          type="button"
          className="p-link"
          style={{ cursor: "pointer", display: "inline-flex", alignItems: "center", gap: "4px" }}
          onClick={(e) => openNotesOverlay(e, rowData)}
        >
          <i className="pi pi-book" style={{ fontSize: "1.1rem" }} />
          <span>({count})</span>
        </button>
      );
    },
    [openNotesOverlay],
  );

  const subjectTemplate = useCallback((rowData: HelpDeskIssueRow) => renderSubject(rowData), []);

  const relatedWorksTemplate = useCallback((rowData: HelpDeskIssueRow) => renderRelatedWorks(rowData), []);

  const remainingResponseDurationTemplate = useCallback(
    (rowData: HelpDeskIssueRow) => renderRemainingSla(rowData, "rspp", language, serverNowISO),
    [language, serverNowISO],
  );
  const remainingFixDurationTemplate = useCallback(
    (rowData: HelpDeskIssueRow) => renderRemainingSla(rowData, "fxpp", language, serverNowISO),
    [language, serverNowISO],
  );
  const targetResponseDurationTemplate = useCallback(
    (rowData: HelpDeskIssueRow) => durationFormatters.targetResponseDuration(rowData),
    [durationFormatters],
  );
  const targetFixDurationTemplate = useCallback(
    (rowData: HelpDeskIssueRow) => durationFormatters.targetFixDuration(rowData),
    [durationFormatters],
  );
  const targetResponseDateTemplate = useCallback(
    (rowData: HelpDeskIssueRow) => renderSlaTargetDate(rowData, "rspp"),
    [],
  );
  const actualResponseDateTemplate = useCallback(
    (rowData: HelpDeskIssueRow) => renderSlaActualDate(rowData, "rspp"),
    [],
  );
  const targetFixDateTemplate = useCallback((rowData: HelpDeskIssueRow) => renderSlaTargetDate(rowData, "fxpp"), []);
  const actualFixDateTemplate = useCallback((rowData: HelpDeskIssueRow) => renderSlaActualDate(rowData, "fxpp"), []);

  type TableColumnDef = { key: string } & Pick<
    ColumnProps,
    | "field"
    | "header"
    | "body"
    | "style"
    | "sortable"
    | "filter"
    | "filterElement"
    | "filterMatchModeOptions"
    | "filterMatchMode"
    | "showFilterMatchModes"
    | "showFilterOperator"
    | "showAddButton"
    | "filterApply"
    | "filterClear"
    | "onFilterApplyClick"
  >;

  const baseColumns: TableColumnDef[] = useMemo(() => {
    const cols: TableColumnDef[] = [
      {
        key: "taskNo",
        field: "taskNo",
        body: woIdTemplate,
        header: t("Task No"),
        sortable: true,
        filter: true,
        filterElement: textFilterElement,
        filterMatchModeOptions: matchModes,
        filterApply: filterApplyTemplate,
        filterClear: () => null,
        onFilterApplyClick,
        showFilterOperator: false,
        showAddButton: false,
      },
      {
        key: "createdAt",
        field: "createdAt",
        body: createdOnTemplate,
        header: t("Created At"),
        sortable: true,
        filter: true,
        filterElement: createdAtFilterElement,
        filterMatchMode: FilterMatchMode.EQUALS,
        showFilterMatchModes: false,
        filterApply: filterApplyTemplate,
        filterClear: () => null,
        onFilterApplyClick,
        showFilterOperator: false,
        showAddButton: false,
      },
      {
        key: "updatedAt",
        field: "updatedAt",
        body: updatedAtTemplate,
        header: t("Updated At"),
        sortable: true,
        filter: true,
        filterElement: updatedAtFilterElement,
        filterMatchMode: FilterMatchMode.EQUALS,
        showFilterMatchModes: false,
        filterApply: filterApplyTemplate,
        filterClear: () => null,
        onFilterApplyClick,
        showFilterOperator: false,
        showAddButton: false,
      },
      {
        key: "currentState",
        field: "status",
        body: statusTemplate,
        header: t("Status"),
        filter: true,
        filterElement: statusFilterElement,
        filterMatchMode: FilterMatchMode.EQUALS,
        showFilterMatchModes: false,
        filterApply: filterApplyTemplate,
        filterClear: () => null,
        onFilterApplyClick,
        showFilterOperator: false,
        showAddButton: false,
      },
      ...(priorityFlag
        ? [
            {
              key: "priority",
              field: "priority",
              body: priorityTemplate,
              header: t("Priority"),
            },
          ]
        : []),
    ];

    if (showSlaInfoInTaskList) {
      cols.push(
        {
          key: "rsppRemaining",
          field: "rsppRemaining",
          body: remainingResponseDurationTemplate,
          header: t("Remaining Response Duration"),
        },
        {
          key: "rsppTarget",
          field: "rsppTarget",
          body: targetResponseDurationTemplate,
          header: t("Target Response Duration"),
        },
        {
          key: "fxppRemaining",
          field: "fxppRemaining",
          body: remainingFixDurationTemplate,
          header: t("Remaining Fix Duration"),
        },
        { key: "fxppTarget", field: "fxppTarget", body: targetFixDurationTemplate, header: t("Target Fix Duration") },
      );
    }

    cols.push(
      {
        key: "issueRequestedBy",
        field: "issueRequestedBy",
        body: subjectTemplate,
        header: t("Subject"),
        style: { width: "10%" },
      },
      {
        key: "description",
        field: "description",
        body: descriptionTemplate,
        header: t("Description"),
        style: { width: "20%" },
        sortable: true,
        filter: true,
        filterElement: textFilterElement,
        filterMatchModeOptions: matchModes,
        filterApply: filterApplyTemplate,
        filterClear: () => null,
        onFilterApplyClick,
        showFilterOperator: false,
        showAddButton: false,
      },
      {
        key: "requestedSpaces",
        field: "requestedSpacesMultiple",
        body: locationTemplate,
        header: t("Location"),
        style: { width: "10%" },
        filter: true,
        filterElement: locationFilterElement,
        filterMatchMode: FilterMatchMode.EQUALS,
        showFilterMatchModes: false,
        filterApply: filterApplyTemplate,
        filterClear: () => null,
        onFilterApplyClick,
        showFilterOperator: false,
        showAddButton: false,
      },
      {
        key: "assignUser",
        field: "assignedUser",
        body: assignUserTemplate,
        header: t("Assigned User"),
        style: { width: "10%" },
        filter: true,
        filterElement: assignedUserFilterElement,
        filterMatchMode: FilterMatchMode.EQUALS,
        showFilterMatchModes: false,
        filterApply: filterApplyTemplate,
        filterClear: () => null,
        onFilterApplyClick,
        showFilterOperator: false,
        showAddButton: false,
      },
      {
        key: "assignGroup",
        field: "assignedGroup",
        body: assignGroupTemplate,
        header: t("Assigned Group"),
        style: { width: "10%" },
        filter: true,
        filterElement: assignedGroupFilterElement,
        filterMatchMode: FilterMatchMode.EQUALS,
        showFilterMatchModes: false,
        filterApply: filterApplyTemplate,
        filterClear: () => null,
        onFilterApplyClick,
        showFilterOperator: false,
        showAddButton: false,
      },
      {
        key: "requestedBy",
        field: "requestedBy",
        body: ownerTemplate,
        header: t("Requested By"),
        style: { width: "10%" },
      },
      {
        key: "createdBy",
        field: "createdBy",
        body: createdByTemplate,
        header: t("Created By"),
        style: { width: "10%" },
      },
      { key: "notes", field: "notes", body: notesTemplate, header: t("Notes") },
    );

    if (showSlaInfoInTaskList) {
      cols.push(
        { key: "rsppDate", field: "rsppDate", body: targetResponseDateTemplate, header: t("Target Response Date") },
        {
          key: "rsppActualDate",
          field: "rsppActualDate",
          body: actualResponseDateTemplate,
          header: t("Actual Response"),
        },
        { key: "fxppDate", field: "fxppDate", body: targetFixDateTemplate, header: t("Target Fix Date") },
        { key: "fxppActualDate", field: "fxppActualDate", body: actualFixDateTemplate, header: t("Actual Fix") },
      );
    }

    cols.push(
      { key: "originatedByIn", field: "originatedByIn", body: relatedWorksTemplate, header: t("Related Works") },
    );

    return cols;
  }, [
    actualFixDateTemplate,
    actualResponseDateTemplate,
    assignGroupTemplate,
    assignUserTemplate,
    createdAtFilterElement,
    updatedAtFilterElement,
    createdByTemplate,
    createdOnTemplate,
    updatedAtTemplate,
    descriptionTemplate,
    filterApplyTemplate,
    locationTemplate,
    locationFilterElement,
    matchModes,
    notesTemplate,
    onFilterApplyClick,
    ownerTemplate,
    priorityFlag,
    priorityFilterElement,
    priorityTemplate,
    relatedWorksTemplate,
    remainingFixDurationTemplate,
    remainingResponseDurationTemplate,
    showSlaInfoInTaskList,
    assignedGroupFilterElement,
    assignedUserFilterElement,
    stateOptions,
    statusTemplate,
    subjectTemplate,
    t,
    targetFixDateTemplate,
    targetFixDurationTemplate,
    targetResponseDateTemplate,
    targetResponseDurationTemplate,
    textFilterElement,
    woIdTemplate,
  ]);

  const baseColumnKeys = useMemo(() => baseColumns.map((c) => c.key), [baseColumns]);
  const columnKeyToHeader = useMemo(
    () =>
      Object.fromEntries(
        baseColumns.map((c) => [c.key, typeof c.header === "string" ? c.header : String(c.header ?? "")]),
      ),
    [baseColumns],
  );

  const {
    visibleColumnKeys,
    visibleColumns,
    allColumns: allColumnOptions,
    onColumnToggle,
    onColumnReorder,
    onResetColumns,
  } = useHelpDeskTableColumns(
    baseColumnKeys,
    columnKeyToHeader,
    priorityFlag ? "helpdesk-allOpenIssues-visibleColumns-priority-flag-v1" : "helpdesk-allOpenIssues-visibleColumns",
    priorityFlag ? ["priority"] : [],
  );

  const handleClearAllFilters = useClearAllFilters({
    setFilter,
    setLazyParams: setOurWorksLazyParams,
    setTableResetKey,
    refetchTasks,
    setUpdatedAtRange,
    setUpdatedAtCalendarValue,
    setCreatedAtCalendarValue,
    onResetColumns,
  });

  const columnsByKey = useMemo(() => {
    const map: Record<string, TableColumnDef> = {};
    baseColumns.forEach((c) => {
      map[c.key] = c;
    });
    return map;
  }, [baseColumns]);

  const dynamicColumns = useMemo(() => {
    return visibleColumnKeys
      .map((key) => columnsByKey[key])
      .filter(Boolean)
      .map((col) => (
        <Column
          key={col.key}
          columnKey={col.key}
          field={col.field}
          header={col.header}
          body={col.body}
          style={col.style}
          sortable={col.sortable}
          filter={col.filter}
          filterElement={col.filterElement}
          filterMatchModeOptions={col.filterMatchModeOptions}
          filterMatchMode={col.filterMatchMode}
          showFilterMatchModes={col.showFilterMatchModes}
          filterApply={col.filterApply}
          filterClear={col.filterClear}
          onFilterApplyClick={col.onFilterApplyClick}
          showFilterOperator={col.showFilterOperator}
          showAddButton={col.showAddButton}
        />
      ));
  }, [visibleColumnKeys, columnsByKey]);

  const visibleExportKeys = useMemo(() => {
    const allExportKeys = getExportHeaders(Boolean(showSlaInfoInTaskList));
    const set = new Set(allExportKeys);
    return visibleColumnKeys
      .map((k) => HELPDESK_TABLE_KEY_TO_EXPORT_KEY[k])
      .filter((ek): ek is string => Boolean(ek) && set.has(ek));
  }, [visibleColumnKeys, showSlaInfoInTaskList]);

  // Export: tüm çözümleme sorguları bitince (exportDataReady) export'u çalıştır; kolon seçimine göre filtrele
  useEffect(() => {
    if (!isExporting || !exportFormat) {
      exportTriggeredRef.current = false;
      return;
    }
    if (tasksLoading || exportResolutionLoading) return;
    if (exportTriggeredRef.current) return;

    if (!exportDataReady) return;

    if (!exportResolvedTasks || exportResolvedTasks.length === 0) {
      setIsExporting(false);
      setExportFormat(null);
      if (savedTableLazyParamsRef.current != null) {
        setOurWorksLazyParams(savedTableLazyParamsRef.current);
        savedTableLazyParamsRef.current = null;
      }
      toastRef?.current?.show?.({
        severity: "info",
        summary: t("Export"),
        detail: t("No data to export"),
        life: 3000,
      });
      return;
    }

    let dataToExport = exportResolvedTasks as HelpDeskIssueRow[];
    if (updatedAtRange && updatedAtRange.length >= 2) {
      const from = new Date(updatedAtRange[0]).getTime();
      const to = new Date(updatedAtRange[1]).getTime();
      dataToExport = dataToExport.filter((task) => {
        if (!task?.updatedAt) return false;
        const taskTime = new Date(task.updatedAt).getTime();
        return taskTime >= from && taskTime <= to;
      });
    }
    if (dataToExport.length === 0) {
      setIsExporting(false);
      setExportFormat(null);
      if (savedTableLazyParamsRef.current != null) {
        setOurWorksLazyParams(savedTableLazyParamsRef.current);
        savedTableLazyParamsRef.current = null;
      }
      toastRef?.current?.show?.({
        severity: "info",
        summary: t("Export"),
        detail: t("No data to export"),
        life: 3000,
      });
      return;
    }

    exportTriggeredRef.current = true;
    runExport(exportFormat, dataToExport, visibleExportKeys);
    if (savedTableLazyParamsRef.current != null) {
      setOurWorksLazyParams(savedTableLazyParamsRef.current);
      savedTableLazyParamsRef.current = null;
    }
  }, [
    isExporting,
    exportFormat,
    tasksLoading,
    exportResolutionLoading,
    exportDataReady,
    exportResolvedTasks,
    updatedAtRange,
    visibleExportKeys,
    runExport,
    setOurWorksLazyParams,
    t,
    toastRef,
  ]);

  const exportMenuItems = [
    {
      label: t("Export as CSV"),
      icon: "pi pi-file",
      command: () => {
        savedTableLazyParamsRef.current = ourWorksLazyParams;
        setExportFormat("csv");
        setIsExporting(true);
      },
      className: "export-menu-item-csv",
    },
    {
      label: t("Export as XLSX"),
      icon: "pi pi-file-excel",
      command: () => {
        savedTableLazyParamsRef.current = ourWorksLazyParams;
        setExportFormat("xlsx");
        setIsExporting(true);
      },
      className: "export-menu-item-excel",
    },
    {
      label: t("Export as PDF"),
      icon: "pi pi-file-pdf",
      command: () => {
        savedTableLazyParamsRef.current = ourWorksLazyParams;
        setExportFormat("pdf");
        setIsExporting(true);
      },
      className: "export-menu-item-pdf",
    },
  ];

  return (
    <div>
      <div className="col-12 pl-0 mb-1">
        <HelpDeskIssueSearchPanel
          filter={filter}
          setFilter={setFilter}
          tabLabel={IssueTabLabel.AllOpenIssues}
          sourceModule={sourceModule}
          headerActions={
            <>
              <HelpDeskColumnSelector
                columns={allColumnOptions}
                value={visibleColumns}
                onChange={onColumnToggle}
              />
              <ClearAllFiltersButton onClick={handleClearAllFilters} />
              {onRefresh && (
                <Button
                  icon="pi pi-refresh"
                  title={t("Refresh")}
                  className="p-button-rounded p-button-secondary"
                  onClick={onRefresh}
                />
              )}
              <ExportButton
                menuRef={exportMenuRef}
                menuItems={exportMenuItems}
                isExporting={isExporting}
                isLoading={isExporting && (tasksLoading || exportResolutionLoading)}
                disabled={tasksLoading}
              />
            </>
          }
        />
      </div>
      <div className="col-12 pl-0">
        {tasksLoading ? (
          <div className="flex align-items-center justify-content-center w-full h-full">
            <ProgressSpinner strokeWidth="1" style={{ width: "20%", height: "20%" }} />
          </div>
        ) : tasksError ? (
          <div className="p-3" style={{ border: "1px solid #f0f0f0", borderRadius: 8 }}>
            <p style={{ margin: 0, fontWeight: 600 }}>{t("Failed to load tasks")}</p>
            <p style={{ marginTop: 8, color: "#666" }}>
              {(tasksError as { message?: string } | null)?.message ?? t("Please try again.")}
            </p>
            <Button icon="pi pi-refresh" label={t("Retry")} onClick={() => refetchTasks()} className="p-button-sm" />
          </div>
        ) : (
          <DataTable
            key={tableResetKey}
            value={filteredByUpdatedAt}
            tableStyle={{
              minWidth: "50rem",
              color: "#1F8CE3",
            }}
            size="normal"
            showGridlines
            selectionMode="single"
            onSelectionChange={(e: any) => {
              setTimeout(() => window.scrollTo({ top: 0, left: 0, behavior: "smooth" }), 60);
              //note OPEN HERE
              setOpenTaskTab(true);
              setSelectedTaskData(e?.value ?? null);
            }}
            emptyMessage={t("No Data Found")}
            loading={tasksLoading}
            sortField={ourWorksLazyParams?.sortField}
            sortOrder={ourWorksLazyParams?.sortOrder as 0 | 1 | -1 | null | undefined}
            removableSort
            onSort={onSort}
            rows={ourWorksLazyParams.rows}
            totalRecords={memoizedTasksTotalCount}
            first={ourWorksLazyParams.first}
            onPage={onPage}
            reorderableColumns
            onColReorder={(e) => {
              const from = e?.dragIndex;
              const to = e?.dropIndex;
              if (typeof from === "number" && typeof to === "number") onColumnReorder(from, to);
            }}
          >
            {dynamicColumns}
          </DataTable>
        )}
        <div>
          <Paginator
            first={ourWorksLazyParams?.first}
            rows={ourWorksLazyParams?.rows}
            totalRecords={memoizedTasksTotalCount}
            onPageChange={onPageChange}
            currentPageReportTemplate={t("Showing {first} to {last} of {totalRecords} records")}
            template={{
              layout:
                "CurrentPageReport FirstPageLink PrevPageLink PageLinks NextPageLink LastPageLink RowsPerPageDropdown",
            }}
            rowsPerPageOptions={[10, 25, 50]}
          />
        </div>
      </div>

      {selectedTaskData && (
        <SignumSlidingDialog
          show={openTaskTab}
          setShow={setOpenTaskTab}
          modal={false}
          dialogStyle={{ width: "70%", height: "80%" }}
          onHide={() => {
            setSelectedTaskData(null);
          }}
        >
          <OpenWorkOrder
            task={selectedTaskData}
            setTabLabelActiveIndex={setActiveIndex}
            handleCloseTaskTab={handleCloseTaskTab}
            fromHelpDesk={true}
            isClosedTask={true}
            sourceModule={sourceModule}
          />
        </SignumSlidingDialog>
      )}

      <OverlayPanel ref={notesOverlayRef} dismissable style={{ width: "450px", maxWidth: "90vw" }}>
        <div style={{ maxHeight: "500px", overflowY: "auto" }}>
          {Array.isArray(activeNotesRow.notes) && activeNotesRow.notes.length > 0 ? (
            [...activeNotesRow.notes]
              .sort((a, b) => {
                const dateA = new Date(a?.noteDate ?? 0).getTime();
                const dateB = new Date(b?.noteDate ?? 0).getTime();
                return dateB - dateA;
              })
              .map((note, index) => {
                const userName = getFirstDisplayName(note?.user ? [note.user] : null);
                const tz = activeNotesRow.timeZone ?? Intl.DateTimeFormat().resolvedOptions().timeZone;
                const noteDate = note?.noteDate ? convertToLocalDateTimeFromUTC(note.noteDate, tz) : "-";
                const noteText = note?.note ? stripHtmlToText(note.note) : "-";
                return (
                  <div
                    key={String(note?.id ?? `${activeNotesRow.id ?? "row"}-${index}`)}
                    style={{
                      marginBottom: index < activeNotesRow.notes.length - 1 ? "12px" : "0",
                      paddingBottom: index < activeNotesRow.notes.length - 1 ? "12px" : "0",
                      borderBottom: index < activeNotesRow.notes.length - 1 ? "1px solid #e0e0e0" : "none",
                      backgroundColor: "#f8f9fa",
                      padding: "12px",
                      borderRadius: "6px",
                    }}
                  >
                    <div
                      style={{
                        marginBottom: "8px",
                        wordBreak: "break-word",
                        fontSize: "0.95em",
                        lineHeight: "1.5",
                        whiteSpace: "pre-wrap",
                        color: "#333",
                      }}
                    >
                      {noteText || "-"}
                    </div>
                    <div style={{ fontSize: "0.8em", color: "#888", marginTop: "6px" }}>
                      <strong>{userName}</strong> - {noteDate}
                    </div>
                  </div>
                );
              })
          ) : (
            <span>-</span>
          )}
        </div>
      </OverlayPanel>
    </div>
  );
};
