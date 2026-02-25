import React, { useEffect, useState, useMemo, useCallback, useRef } from "react";
import { Column } from "primereact/column";
import { DataTable } from "primereact/datatable";
import { Paginator } from "primereact/paginator";
import { useTranslation } from "react-i18next";
import { FilterMatchMode } from "primereact/api";
import { Calendar } from "primereact/calendar";
import { InputText } from "primereact/inputtext";
import { Dropdown } from "primereact/dropdown";
import { IssueTabLabel, TabType, TaskType } from "@/Enums/Workorder/workorder.enum";
import { OpenWorkOrder } from "@/pages/WorkOrderGraphQL/components/OpenWorkOrder";
import { SignumSlidingDialog } from "@/components/SignumComponents";
import useToast from "@/hooks/useToast";
import useGetTasks, { HelpDeskTabType, LazyParams, TaskAssignStatus } from "../hooks/useGetTasks";
import { useRefreshTable, useClearAllFilters } from "../hooks/useRefreshTable";
import { ClearAllFiltersButton } from "./ClearAllFiltersButton";
import { Button } from "primereact/button";
import { Tooltip } from "primereact/tooltip";
import { convertToLocalDateTimeFromUTC } from "@/utils/timezone.utils";
import { IFilterIssue } from "../interfaces";
import { normalizeCreatedAtRangeForFilter } from "../utils/helpDeskFilter.utils";
import Translator from "@/components/Translater/Translater";
import { SourceModule, Customers } from "@/Enums/Common/common.enum";
import env from "@env";
import { ProgressSpinner } from "primereact/progressspinner";
import { useFeatureFlag } from "@signumtte/feature-flag-react-sdk";
import { createDurationFormatter, getTimeDifferenceDuration } from "@/utils/duration.utils";
import { useCountdown } from "@/hooks/useCountdown";
import { useServerTime } from "@/hooks/useServerTime";
import { useAppSelector } from "@/app/hook";
import { useDefaultWorkspaceWorkflowStatesQuery } from "@/graphql/queries/workorder/workflow.queries.general.hooks";
import {
  HelpDeskAssignedGroupColumnFilter,
  HelpDeskAssignedUserColumnFilter,
  HelpDeskLocationColumnFilter,
  HelpDeskPriorityColumnFilter,
} from "./columnFilters/HelpDeskIssueColumnFilters";
import { renderPriority } from "./columnRenderers/helpDeskIssueColumnRenderers";
import { HelpDeskIssueSearchPanel } from "./search/HelpDeskIssueSearchPanel";
import { HelpDeskColumnSelector } from "./HelpDeskColumnSelector";
import { useHelpDeskTableColumns } from "../hooks/useHelpDeskTableColumns";
import { useHelpDeskExport, useHelpDeskExportEffect } from "../hooks/useHelpDeskExport";
import { ExportButton } from "./ExportButton";
import { getExportHeaders, HELPDESK_TABLE_KEY_TO_EXPORT_KEY } from "../utils/helpDeskExport.utils";

interface Params {
  setActiveIndex: React.Dispatch<React.SetStateAction<number>>;
  refetchTableData: boolean;
  setRefetchTableData: React.Dispatch<React.SetStateAction<boolean>>;
  handleRefreshTaskLists?: (createdIssue?: any, tabName?: HelpDeskTabType | TabType) => void;
  sourceModule?: SourceModule;
  /** Page-level refresh. When provided, a refresh button is shown beside search filters and export. */
  onRefresh?: () => void;
  /** Default space filter to apply on mount. Array of space referenceIds. */
  defaultSpaceFilter?: string[];
}

export const ApproveIssuesTable = ({
  setActiveIndex,
  refetchTableData,
  setRefetchTableData,
  handleRefreshTaskLists,
  sourceModule,
  onRefresh,
  defaultSpaceFilter,
}: Params) => {
  const { t } = useTranslation(["common"]);
  const { toast } = useToast();
  const language = useAppSelector((state) => state.language.language) as "tr" | "en";
  const sessionUser = useAppSelector((state) => state.auth.auth.id);
  const defaultWorkSpace = useAppSelector((state) => state.defaultWorkSpace.items);

  const [selectedTaskData, setSelectedTaskData] = useState<any>();
  const [tableResetKey, setTableResetKey] = useState<number>(0);
  const [openTaskTab, setOpenTaskTab] = useState<boolean>(false);

  const callCenterFlag = useFeatureFlag("call_center_enable");
  const showSlaInfoInTaskList = useFeatureFlag("showSlaInfoInTaskList");
  const approveIssuesSentForApproval = useFeatureFlag("approve_issues_sent_for_approval");
  const { getServerTime } = useServerTime();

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

  const stateOptions = useMemo(() => {
    const data: any = defaultWsStatesData;
    if (!data?.workSpaces?.[0]?.workflowsConnection?.edges?.[0]?.node?.parentOfWorkFlowsConnection?.edges?.length)
      return [];

    const states: Array<{ id: string; name: string; referenceId: number }> = [];
    data?.workSpaces?.forEach((workSpace: any) => {
      workSpace.workflowsConnection.edges.forEach((workflowEdge: any) => {
        workflowEdge.node.parentOfWorkFlowsConnection.edges.forEach((issueEdge: any) => {
          const issue = issueEdge.node;
          const connections = [
            "parentOfWorkingStatesConnection",
            "parentOfDoneStatesConnection",
            "parentOfDeferredStatesConnection",
            "parentOfCancelledStatesConnection",
          ];

          connections.forEach((conn) => {
            issue?.[conn]?.edges?.forEach((stateEdge: any) => {
              stateEdge.node.parentOfStatesConnection?.edges?.forEach((state: any) => {
                if (state?.node?.id && state?.node?.name && typeof state?.node?.referenceId === "number") {
                  states.push(state.node);
                }
              });
            });
          });
        });
      });
    });

    return Array.from(new Map(states.map((item) => [item.referenceId, item])).values());
  }, [defaultWsStatesData]);

  const [filter, setFilter] = useState<IFilterIssue>({
    taskCode: "",
    summary: "",
    requestedSpaces: null,
    requestedSpacesMultiple: defaultSpaceFilter && defaultSpaceFilter.length > 0 ? defaultSpaceFilter : null,
    selectedSpacesKeys: null,
    requestedBy: null,
    issueRequestType: null,
    issueRequestTypeKeys: null,
    priority: null,
    workspace: null,
    assignedUser: null,
    taskType: null,
    createdAt: null,
    updatedAt: null,
    closedAt: null,
    status: null,
    assignedGroup: null,
  });

  // Apply default space filter when it changes
  useEffect(() => {
    if (defaultSpaceFilter && defaultSpaceFilter.length > 0) {
      setFilter((prev) => ({
        ...prev,
        requestedSpacesMultiple: defaultSpaceFilter,
      }));
    }
  }, [defaultSpaceFilter]);

  const [updatedAtRange, setUpdatedAtRange] = useState<string[] | null>(null);
  const [updatedAtCalendarValue, setUpdatedAtCalendarValue] = useState<Date[] | null>(null);

  const customerCode = env.VITE_API_CUSTOMER_CODE as string;
  const priorityFlag = useFeatureFlag("priority_flag");

  const [ourWorksLazyParams, setOurWorksLazyParams] = useState<LazyParams>({
    first: 0,
    rows: 10,
    page: 0,
    orderBy: "DESC",
    orderByColumn: ["updatedAt"],
    sortField: "updatedAt",
    sortOrder: -1,
    filters: {
      taskNo: { value: null, matchMode: FilterMatchMode.CONTAINS },
      createdAt: { value: null, matchMode: FilterMatchMode.EQUALS },
      updatedAt: { value: null, matchMode: FilterMatchMode.EQUALS },
      description: { value: null, matchMode: FilterMatchMode.CONTAINS },
    },
  });

  // Export Hook
  const exportHook = useHelpDeskExport({
    currentLazyParams: ourWorksLazyParams,
    t,
  });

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

  const helpDeskTabTypeForApprove = approveIssuesSentForApproval
    ? HelpDeskTabType.ApproveIssuesSentForApproval
    : HelpDeskTabType.ApproveIssues;

  // updatedAt aktifken tüm veriyi çek (frontend'de filtrelenecek)
  const effectiveLazyParamsWithUpdatedAt = useMemo<LazyParams>(() => {
    if (updatedAtRange && updatedAtRange.length >= 2) {
      return { ...exportHook.effectiveLazyParams, rows: 999999, first: 0, page: 0 };
    }
    return exportHook.effectiveLazyParams;
  }, [exportHook.effectiveLazyParams, updatedAtRange]);

  const {
    tasksError,
    tasksLoading,
    memoizedTaskIDsAndStateIDs,
    finalMappedTasks,
    memoizedTasksTotalCount,
    refetchTasks,
    taskIDsAndStateIDsError,
    memoizedTasks,
    workSpaceStatesData,
    workSpaceStatesLoading,
  } = useGetTasks({
    taskTypes: [TaskType.Issue],
    lazyParams: effectiveLazyParamsWithUpdatedAt,
    hasAssignedToUser: false,
    taskAssignStatus: TaskAssignStatus.ApproveTasks,
    filter: filter,
    setFilter: setFilter,
    helpDeskTabType: helpDeskTabTypeForApprove,
    sourceModule: sourceModule,
  });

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

  const handleRefreshTable = useRefreshTable({
    setFilter,
    setLazyParams: setOurWorksLazyParams,
    setTableResetKey,
    refetchTasks,
  });

  useEffect(() => {
    if (refetchTableData) {
      handleRefreshTable();
      setRefetchTableData(false);
    }
  }, [refetchTableData]);

  const formatDurationWithTranslations = createDurationFormatter(t);

  const handleCloseTaskTab = () => {
    setOpenTaskTab(false);
    refetchTasks();
  };

  const onSort = (event: any) => {
    setOurWorksLazyParams((prev: any) => {
      return { ...prev, ...event };
    });
  };

  const onPage = (event: any) => {
    setOurWorksLazyParams((prev: any) => {
      return { ...prev, ...event };
    });
  };

  const onPageChange = (event: any) => {
    setOurWorksLazyParams((prev: any) => {
      return { ...prev, ...event };
    });
  };

  const onFilterApplyClick = (e: any) => {
    const value = e?.constraints?.constraints?.[0]?.value ?? e?.constraints?.value ?? null;
    const matchMode =
      e?.constraints?.constraints?.[0]?.matchMode ?? e?.constraints?.matchMode ?? FilterMatchMode.CONTAINS;

    if (e?.field === "updatedAt") {
      const normalized = normalizeCreatedAtRangeForFilter(updatedAtCalendarValue ?? value);
      setUpdatedAtRange(normalized.filterValue);
      setOurWorksLazyParams((prev: any) => ({
        ...prev,
        filters: {
          ...(prev.filters || {}),
          updatedAt: { value: normalized.displayValue, matchMode },
        },
      }));
      return;
    }

    if (
      e?.field === "status" ||
      e?.field === "priority" ||
      e?.field === "assignedUser" ||
      e?.field === "assignedGroup" ||
      e?.field === "requestedSpacesMultiple" ||
      e?.field === "createdAt"
    ) {
      let nextVal: any;
      let filterCreatedAt: string[] | null = null;
      let displayCreatedAt: Date[] | null = null;

      if (e?.field === "createdAt") {
        const normalized = normalizeCreatedAtRangeForFilter(value);
        filterCreatedAt = normalized.filterValue;
        displayCreatedAt = normalized.displayValue;
        nextVal = displayCreatedAt;
      } else if (e?.field === "requestedSpacesMultiple") {
        nextVal = Array.isArray(value) && value.length > 0 ? value : null;
      } else {
        nextVal = value === "" ? null : (value ?? null);
      }

      setFilter((prev) => ({
        ...prev,
        ...(e?.field === "createdAt"
          ? { createdAt: filterCreatedAt }
          : e?.field === "requestedSpacesMultiple"
            ? { requestedSpacesMultiple: nextVal as string[] | null }
            : { [e.field]: nextVal }),
      } as IFilterIssue));
      setOurWorksLazyParams((prev: any) => ({
        ...prev,
        first: 0,
        page: 0,
        filters: {
          ...(prev.filters || {}),
          [e.field]: { value: e?.field === "createdAt" ? displayCreatedAt : nextVal, matchMode },
        },
      }));
      return;
    }

    setOurWorksLazyParams((prev: any) => ({
      ...prev,
      first: 0,
      page: 0,
      filters: {
        ...(prev.filters || {}),
        [e.field]: { value, matchMode },
      },
    }));
  };

  const filterApplyTemplate = (options: any) => {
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

  const textFilterElement = (options: any) => {
    return (
      <InputText
        value={options?.value ?? ""}
        onChange={(e) => options.filterCallback?.(e.target.value)}
        placeholder={t("Search")}
        style={{ width: "100%" }}
      />
    );
  };

  const createdAtFilterValueRef = useRef<any>(null);
  const createdAtCalendarRef = useRef<{ hide: () => void } | null>(null);
  const createdAtFilterElement = (options: any) => {
    const fromParams =
      options?.value ??
      (options?.constraints?.constraints?.[0] != null ? options.constraints.constraints[0].value : undefined);
    if (fromParams != null) createdAtFilterValueRef.current = fromParams;
    const raw = createdAtFilterValueRef.current ?? fromParams;
    const toDateArray = (v: any): Date[] | null => {
      if (v == null) return null;
      if (Array.isArray(v)) {
        const arr = v.map((d: any) => (d instanceof Date ? d : new Date(d)));
        return arr.some((d) => Number.isNaN(d.getTime())) ? null : arr;
      }
      if (v instanceof Date) return [v];
      const d = new Date(v);
      return Number.isNaN(d.getTime()) ? null : [d];
    };
    const rawRange: Date[] | null =
      raw == null
        ? null
        : Array.isArray(raw)
          ? raw.every((x: any) => x instanceof Date)
            ? raw
            : toDateArray(raw)
          : raw instanceof Date
            ? [raw]
            : toDateArray(raw);
    const rangeValue: Date[] | null =
      rawRange == null || rawRange.length === 0
        ? null
        : (() => {
            const input: Date | Date[] =
              rawRange.length === 1 ? (rawRange[0] as Date) : (rawRange as Date[]);
            return normalizeCreatedAtRangeForFilter(input).displayValue;
          })();
    const hasSelection =
      raw != null && (Array.isArray(raw) ? raw.length > 0 : raw instanceof Date || !!raw);
    return (
      <Calendar
        ref={createdAtCalendarRef as React.Ref<Calendar>}
        value={rangeValue}
        onChange={(e) => {
          const v = e.value ?? null;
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
          // Filtre sadece Apply'a basıldığında uygulanır; onChange'de filterCallback çağrılmaz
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
                options.filterApplyCallback?.(valueToApply);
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
    const displayValue: Date[] | null =
      updatedAtCalendarValue == null || updatedAtCalendarValue.length === 0
        ? null
        : normalizeCreatedAtRangeForFilter(
            updatedAtCalendarValue.length === 1
              ? updatedAtCalendarValue[0]
              : updatedAtCalendarValue
          ).displayValue;
    return (
      <Calendar
        ref={updatedAtCalendarRef as React.Ref<Calendar>}
        value={displayValue}
        onChange={(e) => {
          const v = (e.value as Date[] | Date | null) ?? null;
          const toStore =
            v == null
              ? null
              : normalizeCreatedAtRangeForFilter(
                  Array.isArray(v) ? (v.length === 1 ? v[0] : v) : v
                ).displayValue;
          setUpdatedAtCalendarValue(toStore);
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

  const statusFilterElement = (options: any) => {
    return (
      <Dropdown
        value={options?.value ?? null}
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
      />
    );
  };

  const assignedUserFilterElement = useCallback(
    (options: any) => <HelpDeskAssignedUserColumnFilter options={options} />,
    [],
  );

  const assignedGroupFilterElement = useCallback(
    (options: any) => <HelpDeskAssignedGroupColumnFilter options={options} workSpaceId={defaultWorkSpace?.id} />,
    [defaultWorkSpace?.id],
  );

  const priorityFilterElement = useCallback((options: any) => <HelpDeskPriorityColumnFilter options={options} />, []);

  const locationFilterElement = useCallback((options: any) => <HelpDeskLocationColumnFilter options={options} />, []);
  const woIdTemplate = (rowData: any) => {
    return <span>{rowData?.id ? rowData?.taskCode : "-"}</span>;
  };

  const createdOnTemplate = (rowData: any) => {
    return (
      <span>{rowData?.createdAt ? convertToLocalDateTimeFromUTC(rowData?.createdAt, rowData?.timeZone) : "-"}</span>
    );
  };

  const updatedAtTemplate = (rowData: any) => {
    return (
      <span>{rowData?.updatedAt ? convertToLocalDateTimeFromUTC(rowData?.updatedAt, rowData?.timeZone) : "-"}</span>
    );
  };

  const woTaskTypeTemplate = (rowData: any) => {
    return <span>{rowData?.taskType ? rowData?.taskType : "-"}</span>;
  };
  const woNameTemplate = (rowData: any) => {
    return <span>{rowData?.name ? rowData?.name : "-"}</span>;
  };

  const ownerTemplate = (rowData: any) => {
    const userData = rowData?.requestedBy?.[0];

    if (userData) {
      let user = "-";
      if (userData?.firstName && userData?.lastName) {
        user = `${userData.firstName} ${userData.lastName}`;
      } else if (userData?.username) {
        user = userData.username;
      } else if (userData?.name) {
        user = userData.name;
      }

      return <span>{user}</span>;
    }

    return <span>-</span>;
  };

  const locationTemplate = (rowData: any) => {
    const location = rowData?.requestedSpaces?.[0];

    if (location) {
      const { space, floor, block, building } = location;
      const locationName = [building?.name, block?.name, floor?.name, space?.name].filter(Boolean).join(" / ");

      return <span>{locationName || "-"}</span>;
    }

    return <span>-</span>;
  };

  const priorityTemplate = (rowData: any) => renderPriority(rowData, callCenterFlag, customerCode);

  const descriptionTemplate = (rowData: any) => {
    const description = rowData?.description || "-";
    const truncatedDescription =
      description !== "-" && description.length > 50 ? `${description.substring(0, 50)}...` : description;

    return customerCode === Customers.AlHakeem ? (
      <Translator text={truncatedDescription}></Translator>
    ) : (
      <span>{truncatedDescription}</span>
    );
  };

  const assignUserTemplate = (rowData: any) => {
    const userData = rowData?.assignUser?.[0];

    if (userData) {
      let user = "-";
      if (userData?.firstName && userData?.lastName) {
        user = `${userData.firstName} ${userData.lastName}`;
      } else if (userData?.username) {
        user = userData.username;
      } else if (userData?.name) {
        user = userData.name;
      }

      return <span>{user}</span>;
    }

    return <span>-</span>;
  };

  const assignGroupTemplate = (rowData: any) => {
    const group = rowData?.assignGroup?.[0];

    if (group) {
      return <span>{group?.name || "-"}</span>;
    }

    return <span>-</span>;
  };

  const statusTemplate = (rowData: any) => {
    const currentState = rowData?.approveState?.edges?.[0]?.node?.name;

    const selectedStateId = rowData?.approveState?.edges?.[0]?.selectedState;
    const nextStateEdge = rowData?.approveState?.edges?.[0]?.node?.nextStateStatesConnection?.edges.find(
      (edge: any) => edge?.node?.id === selectedStateId,
    );
    const nextState = nextStateEdge?.node?.name;

    if (rowData?.currentStateEdge?.hasApproved === false && rowData?.currentStateEdge?.hasDone === true) {
      return (
        <>
          <p>{t("Waiting for Approval")}</p>
          {currentState && nextState && <p>{`[${nextState}]`}</p>}
        </>
      );
    } else {
      const stateColor = rowData?.currentState?.stateColor;
      let backgroundColor = undefined;

      if (stateColor) {
        const color = stateColor.startsWith("#") ? stateColor : `#${stateColor}`;
        if (color.toLowerCase() !== "#ffffff") {
          backgroundColor = color;
        }
      }

      return (
        <span
          style={{
            ...(backgroundColor && {
              backgroundColor,
              display: "inline-block",
              padding: "0.25rem 0.5rem",
              borderRadius: "0.25rem",
            }),
          }}
        >
          {rowData?.currentState?.name ? rowData?.currentState?.name : "-"}
        </span>
      );
    }
  };

  const createdByTemplate = (rowData: any) => {
    const userData = rowData?.createdBy?.[0];

    if (userData) {
      let user = "-";
      if (userData?.firstName && userData?.lastName) {
        user = `${userData.firstName} ${userData.lastName}`;
      } else if (userData?.username) {
        user = userData.username;
      } else if (userData?.name) {
        user = userData.name;
      }

      return <span>{user}</span>;
    }

    return <span>-</span>;
  };

  const notesTemplate = (rowData: any) => {
    const notes = rowData?.notes || [];
    const notesCount = notes.length;

    if (notesCount === 0) {
      return <span>-</span>;
    }

    const tooltipId = `notes-tooltip-${rowData?.id}`;

    const sortedNotes = [...notes].sort((a, b) => {
      const dateA = new Date(a.noteDate || 0).getTime();
      const dateB = new Date(b.noteDate || 0).getTime();
      return dateB - dateA;
    });

    const notesContent = sortedNotes.map((note: any, index: number) => {
      const user = note?.user;
      let userName = "-";

      if (user?.firstName && user?.lastName) {
        userName = `${user.firstName} ${user.lastName}`;
      } else if (user?.username) {
        userName = user.username;
      }

      const noteDate = note?.noteDate ? convertToLocalDateTimeFromUTC(note.noteDate, rowData?.timeZone) : "-";

      // Remove HTML tags and decode HTML entities
      let noteText = "-";
      if (note?.note) {
        const tempDiv = document.createElement("div");
        tempDiv.innerHTML = note.note;
        noteText = tempDiv.textContent || tempDiv.innerText || note.note;
      }

      return (
        <div
          key={note.id || index}
          style={{
            marginBottom: index < sortedNotes.length - 1 ? "12px" : "0",
            paddingBottom: index < sortedNotes.length - 1 ? "12px" : "0",
            borderBottom: index < sortedNotes.length - 1 ? "1px solid #e0e0e0" : "none",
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
            {noteText}
          </div>
          <div style={{ fontSize: "0.8em", color: "#888", marginTop: "6px" }}>
            <strong>{userName}</strong> - {noteDate}
          </div>
        </div>
      );
    });

    return (
      <>
        <Tooltip target={`#${tooltipId}`} position="top">
          <div style={{ maxWidth: "400px", maxHeight: "500px", overflowY: "auto", padding: "8px" }}>{notesContent}</div>
        </Tooltip>
        <span id={tooltipId} style={{ cursor: "pointer", display: "inline-flex", alignItems: "center", gap: "4px" }}>
          <i className="pi pi-book" style={{ fontSize: "1.1rem" }}></i>
          <span>({notesCount})</span>
        </span>
      </>
    );
  };

  const subjectTemplate = (rowData: any) => {
    const issueRequestType = rowData?.issueRequestTypeMultiple?.[0];

    if (issueRequestType) {
      return <span>{issueRequestType?.name || "-"}</span>;
    }

    return <span>-</span>;
  };

  const relatedWorksTemplate = (rowData: any) => {
    const originatedByIn = rowData?.originatedByIn || [];
    const originatedByOut = rowData?.originatedByOut || [];

    const dataToDisplay =
      originatedByIn.length > 0 ? originatedByIn : originatedByOut.length > 0 ? originatedByOut : [];

    if (dataToDisplay.length > 0) {
      return (
        <span>
          {dataToDisplay.map((item: any, index: number) => (
            <span key={index}>
              {item?.taskCode || "-"}
              {index < dataToDisplay.length - 1 ? ", " : ""}
            </span>
          ))}
        </span>
      );
    }
    return <span>-</span>;
  };

  const targetResponseDurationTemplate = (rowData: any) => {
    return (
      <span>
        {rowData?.slaCountDown?.rspp?.totalTime
          ? formatDurationWithTranslations(rowData?.slaCountDown?.rspp?.totalTime)
          : "-"}
      </span>
    );
  };

  const SLACountdownCell = React.memo(
    ({ slaData, language }: { slaData: any; language: "tr" | "en" }) => {
      const countdown = useCountdown(
        slaData?.expectedEndTime,
        getServerTime().toISOString(),
        language,
        slaData?.isBlockState,
        slaData?.currentStateStartDate ?? null,
      );

      const colorStyle = useMemo(() => {
        if (slaData?.isBlockState) {
          if (countdown?.time?.startsWith("-")) {
            return { color: "#ff6b6b", backgroundColor: "gray" };
          }
          return { color: "gray" };
        }

        if (countdown?.color === "red" || countdown?.color === "green") {
          return { color: countdown.color };
        }

        return {};
      }, [slaData?.isBlockState, countdown?.color, countdown?.time]);

      return <span style={colorStyle}>{countdown?.time ? countdown?.time : "-"}</span>;
    },
    (prevProps, nextProps) => {
      return (
        prevProps.slaData?.expectedEndTime === nextProps.slaData?.expectedEndTime &&
        prevProps.slaData?.isBlockState === nextProps.slaData?.isBlockState &&
        prevProps.slaData?.currentStateStartDate === nextProps.slaData?.currentStateStartDate &&
        prevProps.language === nextProps.language
      );
    },
  );

  const remainingResponseDurationTemplate = useCallback(
    (rowData: any) => {
      const rspp = rowData?.slaCountDown?.rspp;

      if (rspp?.isDone === false) {
        return <SLACountdownCell slaData={rspp} language={language} />;
      }

      if (rspp?.expectedEndTime && rspp?.subSlaEndDate) {
        const formattedDuration = getTimeDifferenceDuration(rspp.expectedEndTime, rspp.subSlaEndDate);
        const colorStyle =
          rspp?.isSucces === true ? { color: "green" } : rspp?.isSucces === false ? { color: "red" } : {};
        return <span style={colorStyle}>{formattedDuration}</span>;
      }

      return <span>-</span>;
    },
    [language],
  );

  const targetResponseDateTemplate = (rowData: any) => {
    return (
      <span>
        {rowData?.createdAt
          ? convertToLocalDateTimeFromUTC(rowData?.slaCountDown?.rspp?.expectedEndTime, rowData?.timeZone)
          : "-"}
      </span>
    );
  };

  const actualResponseDateTemplate = (rowData: any) => {
    return (
      <span>
        {rowData?.slaCountDown?.rspp?.subSlaEndDate
          ? convertToLocalDateTimeFromUTC(rowData?.slaCountDown?.rspp?.subSlaEndDate, rowData?.timeZone)
          : "-"}
      </span>
    );
  };

  const targetFixDurationTemplate = (rowData: any) => {
    return (
      <span>
        {rowData?.slaCountDown?.fxpp?.totalTime
          ? formatDurationWithTranslations(rowData?.slaCountDown?.fxpp?.totalTime)
          : "-"}
      </span>
    );
  };

  const remainingFixDurationTemplate = useCallback(
    (rowData: any) => {
      const fxpp = rowData?.slaCountDown?.fxpp;

      if (fxpp?.isDone === false && fxpp?.expectedEndTime) {
        return <SLACountdownCell slaData={fxpp} language={language} />;
      }

      if (!fxpp?.expectedEndTime) {
        return <span>-</span>;
      }

      // İşlem bitmişse (Fark süresi gösterilecek)
      const expectedEndTime = fxpp?.expectedEndTime;
      const subSlaEndDate = fxpp?.subSlaEndDate;

      if (expectedEndTime && subSlaEndDate) {
        const formattedDuration = getTimeDifferenceDuration(expectedEndTime, subSlaEndDate);
        const colorStyle =
          fxpp?.isSucces === true ? { color: "green" } : fxpp?.isSucces === false ? { color: "red" } : {};
        return <span style={colorStyle}>{formattedDuration}</span>;
      }

      return <span>-</span>;
    },
    [language],
  );

  const targetFixDateTemplate = (rowData: any) => {
    if (rowData?.slaCountDown?.fxpp?.expectedEndTime) {
      return (
        <span>
          {rowData?.createdAt
            ? convertToLocalDateTimeFromUTC(rowData?.slaCountDown?.fxpp?.expectedEndTime, rowData?.timeZone)
            : "-"}
        </span>
      );
    } else if (rowData?.slaCountDown?.rspp?.expectedEndTime && rowData?.slaCountDown?.fxpp?.totalTime) {
      const rsppEndTimeStr = rowData.slaCountDown.rspp.expectedEndTime;
      const totalTimeStr = String(rowData.slaCountDown.fxpp.totalTime);

      // rsppEndTime zaten UTC formatında, bu yüzden 'Z' ekleyerek veya Date.parse ile UTC olarak parse ediyoruz
      const rsppEndTime = new Date(rsppEndTimeStr.endsWith("Z") ? rsppEndTimeStr : rsppEndTimeStr + "Z");

      // Parse DDD:HH:MM format (days:hours:minutes)
      const totalTimeMatch = totalTimeStr.match(/(\d+):(\d+):(\d+)/);

      if (totalTimeMatch) {
        const [, days, hours, minutes] = totalTimeMatch.map(Number);
        const totalMilliseconds = (days * 24 * 60 * 60 + hours * 60 * 60 + minutes * 60) * 1000;
        const calculatedEndTime = new Date(rsppEndTime.getTime() + totalMilliseconds);

        return <span>{convertToLocalDateTimeFromUTC(calculatedEndTime.toISOString(), rowData?.timeZone)}</span>;
      }
    }

    return <span>-</span>;
  };

  const actualFixDateTemplate = (rowData: any) => {
    return (
      <span>
        {rowData?.slaCountDown?.fxpp?.subSlaEndDate
          ? convertToLocalDateTimeFromUTC(rowData?.slaCountDown?.fxpp?.subSlaEndDate, rowData?.timeZone)
          : "-"}
      </span>
    );
  };

  // Dynamic columns configuration
  const columns = useMemo(() => {
    const baseColumns = [
      {
        field: "taskNo",
        header: t("Task No"),
        body: woIdTemplate,
        sortable: true,
      },
      {
        field: "createdAt",
        header: t("Created At"),
        body: createdOnTemplate,
        sortable: true,
      },
      {
        field: "updatedAt",
        header: t("Updated At"),
        body: updatedAtTemplate,
        sortable: true,
      },
      {
        field: "currentState",
        header: t("Status"),
        body: statusTemplate,
      },
      ...(priorityFlag
        ? [
            {
              field: "priority",
              header: t("Priority"),
              body: priorityTemplate,
            },
          ]
        : []),
    ];

    // Add SLA duration columns if feature flag is enabled
    const slaDurationColumns = showSlaInfoInTaskList
      ? [
          {
            field: "rsppRemaining",
            header: t("Remaining Response Duration"),
            body: remainingResponseDurationTemplate,
          },
          {
            field: "rsppTarget",
            header: t("Target Response Duration"),
            body: targetResponseDurationTemplate,
          },
          {
            field: "fxppRemaining",
            header: t("Remaining Fix Duration"),
            body: remainingFixDurationTemplate,
          },
          {
            field: "fxppTarget",
            header: t("Target Fix Duration"),
            body: targetFixDurationTemplate,
          },
        ]
      : [];

    const mainColumns = [
      {
        field: "issueRequestedBy",
        header: t("Subject"),
        body: subjectTemplate,
        style: { width: "10%" },
      },
      {
        field: "description",
        header: t("Description"),
        body: descriptionTemplate,
        style: { width: "20%" },
        sortable: true,
      },
      {
        field: "requestedSpaces",
        header: t("Location"),
        body: locationTemplate,
        style: { width: "10%" },
      },
      {
        field: "assignUser",
        header: t("Assigned User"),
        body: assignUserTemplate,
        style: { width: "10%" },
      },
      {
        field: "assignGroup",
        header: t("Assigned Group"),
        body: assignGroupTemplate,
        style: { width: "10%" },
      },
      {
        field: "requestedBy",
        header: t("Requested By"),
        body: ownerTemplate,
        style: { width: "10%" },
      },
      {
        field: "createdBy",
        header: t("Created By"),
        body: createdByTemplate,
        style: { width: "10%" },
      },
      {
        field: "notes",
        header: t("Notes"),
        body: notesTemplate,
      },
    ];

    // Add SLA date columns if feature flag is enabled
    const slaDateColumns = showSlaInfoInTaskList
      ? [
          {
            field: "rsppDate",
            header: t("Target Response Date"),
            body: targetResponseDateTemplate,
          },
          {
            field: "rsppActualDate",
            header: t("Actual Response"),
            body: actualResponseDateTemplate,
          },
          {
            field: "fxppDate",
            header: t("Target Fix Date"),
            body: targetFixDateTemplate,
          },
          {
            field: "fxppActualDate",
            header: t("Actual Fix"),
            body: actualFixDateTemplate,
          },
        ]
      : [];

    const endColumns = [
      {
        field: "originatedByIn",
        header: t("Related Works"),
        body: relatedWorksTemplate,
      },
    ];

    return [...baseColumns, ...slaDurationColumns, ...mainColumns, ...slaDateColumns, ...endColumns];
  }, [
    t,
    showSlaInfoInTaskList,
    priorityFlag,
    customerCode,
    callCenterFlag,
    remainingResponseDurationTemplate,
    targetResponseDurationTemplate,
    remainingFixDurationTemplate,
    targetFixDurationTemplate,
    targetResponseDateTemplate,
    actualResponseDateTemplate,
    targetFixDateTemplate,
    actualFixDateTemplate,
    language,
  ]);

  type TableColumnDef = {
    key: string;
    field?: string;
    header?: any;
    body?: any;
    style?: React.CSSProperties;
    sortable?: boolean;
    filter?: boolean;
    filterElement?: any;
    filterMatchModeOptions?: any;
    filterMatchMode?: any;
    showFilterMatchModes?: boolean;
    showFilterOperator?: boolean;
    showAddButton?: boolean;
    filterApply?: any;
    filterClear?: any;
    onFilterApplyClick?: any;
  };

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
    updatedAtFilterElement,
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
    priorityFlag ? "helpdesk-approveIssues-visibleColumns-priority-flag-v1" : "helpdesk-approveIssues-visibleColumns",
    priorityFlag ? ["priority"] : [],
  );

  const handleClearAllFilters = useClearAllFilters({
    setFilter,
    setLazyParams: setOurWorksLazyParams,
    setTableResetKey,
    refetchTasks,
    setUpdatedAtRange,
    setUpdatedAtCalendarValue,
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

  const { isLoading: exportLoading } = useHelpDeskExportEffect({
    exportState: exportHook.exportState,
    memoizedTasks: memoizedTasks ?? [],
    workSpaceStatesData,
    tasksLoading,
    workSpaceStatesLoading: workSpaceStatesLoading ?? false,
    setLazyParams: setOurWorksLazyParams,
    t,
    toastRef: toast,
    callCenterFlag: Boolean(callCenterFlag),
    showSlaInfoInTaskList: Boolean(showSlaInfoInTaskList),
    helpDeskTabType: helpDeskTabTypeForApprove,
    updatedAtRange,
    visibleExportKeys,
  });

  return (
    <div>
      <div className="col-12 pl-0 mb-1">
        <HelpDeskIssueSearchPanel
          filter={filter}
          setFilter={setFilter}
          tabLabel={IssueTabLabel.ApproveIssues}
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
                menuRef={exportHook.menuRef}
                menuItems={exportHook.menuItems}
                isExporting={exportHook.isExporting}
                isLoading={exportLoading}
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
        ) : (
          <DataTable
            key={tableResetKey}
            value={filteredByUpdatedAt || []}
            tableStyle={{
              minWidth: "50rem",
              color: "#1F8CE3",
            }}
            size="normal"
            showGridlines
            selectionMode="single"
            reorderableColumns
            onColReorder={(e: any) => {
              const from = e?.dragIndex;
              const to = e?.dropIndex;
              if (typeof from === "number" && typeof to === "number") onColumnReorder(from, to);
            }}
            onSelectionChange={(e: any) => {
              setTimeout(() => window.scrollTo({ top: 0, left: 0, behavior: "smooth" }), 60);
              //note OPEN HERE
              setOpenTaskTab(true);
              setSelectedTaskData(e?.value);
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
            handleRefreshTaskLists={handleRefreshTaskLists}
            helpDeskTabType={HelpDeskTabType.ApproveIssues}
            sourceModule={sourceModule}
            isClosedTask={approveIssuesSentForApproval ? true : false}
          />
        </SignumSlidingDialog>
      )}
    </div>
  );
};
