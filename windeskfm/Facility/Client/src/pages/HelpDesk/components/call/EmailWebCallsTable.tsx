import React, { Suspense, useEffect, useMemo, useState, useRef, useCallback } from "react";
import { Column } from "primereact/column";
import { DataTable } from "primereact/datatable";
import { Paginator } from "primereact/paginator";
import { Button } from "primereact/button";
import { FilterMatchMode } from "primereact/api";
import { Calendar } from "primereact/calendar";
import { InputText } from "primereact/inputtext";
import { Dropdown } from "primereact/dropdown";
import { useTranslation } from "react-i18next";
import { IssueTabLabel } from "@/Enums/Workorder/workorder.enum";
import { SignumSlidingDialog } from "@/components/SignumComponents";
import useToast from "@/hooks/useToast";
import { LazyParams } from "../../hooks/useGetCalls";
import { convertToLocalDateTimeFromUTC, getCurrentUTCLocalDateTimeString } from "@/utils/timezone.utils";
import { IFilterIssue } from "../../interfaces";
import { normalizeCreatedAtRangeForFilter } from "../../utils/helpDeskFilter.utils";
import Translator from "@/components/Translater/Translater";
import { Customers } from "@/Enums/Common/common.enum";
import env from "@env";
import { ProgressSpinner } from "primereact/progressspinner";
import useGetCalls from "../../hooks/useGetCalls";
import { CallChannel, CallStatus } from "@/graphql/types/workorder.types.d";
import CallCenterPage from "@/pages/CallCenter/CallCenterPage";
import { useUpdateCallMutation } from "@/graphql/mutations/workorder/call.mutations.hooks";
import { useAppSelector } from "@/app/hook";
import { useCallListQuery } from "@/graphql/queries/workorder/callList.queries.general.hooks";
import { useSocketListener } from "@/socket/useSocketListener";
import { useSocket } from "@/socket/socket.provider";
import { Menu } from "primereact/menu";
import { MenuRole } from "@/Enums/User/user.enum";
import {
  HelpDeskAssignedUserColumnFilter,
  HelpDeskLocationColumnFilter,
} from "../columnFilters/HelpDeskIssueColumnFilters";
import { useAppSelector as useAppSelectorForDefaultWorkSpace } from "@/app/hook";
import { useRefreshTable, useClearAllFilters } from "../../hooks/useRefreshTable";
import { ClearAllFiltersButton } from "../ClearAllFiltersButton";
import { HelpDeskIssueSearchPanel } from "../search/HelpDeskIssueSearchPanel";
import { HelpDeskColumnSelector } from "../HelpDeskColumnSelector";
import { useHelpDeskTableColumns } from "../../hooks/useHelpDeskTableColumns";
import { ExportButton } from "../ExportButton";
import {
  ExportFormat,
  exportToCsv,
  exportToXlsx,
  exportToPdf,
  getComplaintCallExportHeaders,
  complaintCallRowToExportRow,
  COMPLAINT_CALL_TABLE_KEY_TO_EXPORT_KEY,
} from "../../utils/helpDeskExport.utils";
import "./EmailWebCallsTable.css";

interface Params {
  refetchTableData: boolean;
  setRefetchTableData: React.Dispatch<React.SetStateAction<boolean>>;
  /** Page-level refresh. When provided, a refresh button is shown in the search filters gray row. */
  onRefresh?: () => void;
}

export const EmailWebCallsTable = ({ refetchTableData, setRefetchTableData, onRefresh }: Params) => {
  const { t } = useTranslation(["common"]);
  const { toast } = useToast();
  const language = localStorage.getItem("i18nextLng")?.toString();
  const timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone;
  const [selectedCallData, setSelectedCallData] = useState<any>();
  const [tableResetKey, setTableResetKey] = useState<number>(0);
  const [openTaskTab, setOpenTaskTab] = useState<boolean>(false);
  const auth = useAppSelector((state) => state.auth);
  const sessionUser = auth.auth.id;
  const { socketController } = useSocket();
  const defaultWorkSpace = useAppSelectorForDefaultWorkSpace((state) => state.defaultWorkSpace.items);

  const customerCode = env.VITE_API_CUSTOMER_CODE as string;

  const sessionUserRoles = auth.auth.roles || [];
  const hasHelpDeskManagerRole = sessionUserRoles.some((role: string) => role === MenuRole.HelpDeskManager);

  const [filter, setFilter] = useState<IFilterIssue & { callChannel?: string | null }>({
    taskCode: "",
    summary: "",
    requestedSpaces: null,
    requestedSpacesMultiple: null,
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
    callChannel: null,
  });

  const [updatedAtRange, setUpdatedAtRange] = useState<string[] | null>(null);
  const [updatedAtCalendarValue, setUpdatedAtCalendarValue] = useState<Date[] | null>(null);
  const [createdAtCalendarValue, setCreatedAtCalendarValue] = useState<Date[] | null>(null);

  // call-center-page kanalına katılma
  useEffect(() => {
    if (socketController?.socket) {
      socketController.joinChannel("call-list");

      return () => {
        socketController.leaveChannel("call-list");
        console.log("Left call-center-page channel");
      };
    }
  }, [socketController?.socket]);

  useSocketListener("call-created", (data: any) => {
    callRefetch();
  });

  useSocketListener("call-assigned", (data: any) => {
    callRefetch();
  });

  useSocketListener("call-status-updated", (data: any) => {
    callRefetch();
  });

  const [ourWorksLazyParams, setOurWorksLazyParams] = useState<LazyParams>({
    first: 0,
    rows: 10,
    page: 0,
    orderBy: "DESC",
    orderByColumn: ["updatedAt"],
    sortField: "updatedAt",
    sortOrder: -1,
    filters: {
      code: { value: null, matchMode: FilterMatchMode.CONTAINS },
      createdAt: { value: null, matchMode: FilterMatchMode.EQUALS },
      description: { value: null, matchMode: FilterMatchMode.CONTAINS },
      status: { value: null, matchMode: FilterMatchMode.EQUALS },
      callChannel: { value: null, matchMode: FilterMatchMode.EQUALS },
      requestedSpacesMultiple: { value: null, matchMode: FilterMatchMode.EQUALS },
      updatedAt: { value: null, matchMode: FilterMatchMode.EQUALS },
    },
  });

  const [isExporting, setIsExporting] = useState(false);
  const [exportFormat, setExportFormat] = useState<ExportFormat | null>(null);
  const exportMenuRef = useRef<Menu>(null);
  const savedLazyParamsRef = useRef<LazyParams | null>(null);
  const exportTriggeredRef = useRef(false);

  const effectiveLazyParams = useMemo<LazyParams>(() => {
    if (isExporting) {
      return { ...ourWorksLazyParams, rows: 999999, first: 0, page: 0 };
    }
    return ourWorksLazyParams;
  }, [isExporting, ourWorksLazyParams]);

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

  // updatedAt aktifken tüm veriyi çek (frontend'de filtrelenecek)
  const effectiveLazyParamsWithUpdatedAt = useMemo<LazyParams>(() => {
    if (updatedAtRange && updatedAtRange.length >= 2) {
      return { ...effectiveLazyParams, rows: 999999, first: 0, page: 0 };
    }
    return effectiveLazyParams;
  }, [effectiveLazyParams, updatedAtRange]);

  const { callError, callLoading, finalMappedCalls, memoizedCallsTotalCount, callRefetch } = useGetCalls({
    lazyParams: effectiveLazyParamsWithUpdatedAt,
    filter: filter,
    setFilter: setFilter,
    channels: [CallChannel.Email, CallChannel.Web, CallChannel.Dispute],
  });

  const filteredByUpdatedAt = useMemo(() => {
    if (!updatedAtRange || updatedAtRange.length < 2) return finalMappedCalls;
    const from = new Date(updatedAtRange[0]).getTime();
    const to = new Date(updatedAtRange[1]).getTime();
    return (finalMappedCalls ?? []).filter((task: any) => {
      if (!task?.updatedAt) return false;
      const taskTime = new Date(task.updatedAt).getTime();
      return taskTime >= from && taskTime <= to;
    });
  }, [finalMappedCalls, updatedAtRange]);

  const callRefetchRef = useRef(callRefetch);
  callRefetchRef.current = callRefetch;

  const triggerExport = useCallback(
    (format: ExportFormat) => {
      savedLazyParamsRef.current = ourWorksLazyParams;
      exportTriggeredRef.current = false;
      setExportFormat(format);
      setIsExporting(true);
    },
    [ourWorksLazyParams],
  );

  const exportMenuItems = useMemo(
    () => [
      {
        label: t("Export as CSV"),
        icon: "pi pi-file",
        command: () => triggerExport("csv"),
        className: "export-menu-item-csv",
      },
      {
        label: t("Export as Excel"),
        icon: "pi pi-file-excel",
        command: () => triggerExport("xlsx"),
        className: "export-menu-item-excel",
      },
      {
        label: t("Export as PDF"),
        icon: "pi pi-file-pdf",
        command: () => triggerExport("pdf"),
        className: "export-menu-item-pdf",
      },
    ],
    [t, triggerExport],
  );

  const runEmailWebCallExport = useCallback(
    async (format: ExportFormat, data: typeof finalMappedCalls, visibleExportKeys?: string[] | null) => {
      setIsExporting(false);
      setExportFormat(null);
      const headers = getComplaintCallExportHeaders(visibleExportKeys ?? undefined);
      const timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone;
      const rows = (data || []).map((r) => complaintCallRowToExportRow(r as Parameters<typeof complaintCallRowToExportRow>[0], { timeZone, t }));
      const filenameBase = "email_web_calls";
      const headerLabels: Record<string, string> = {
        taskNo: t("Task No"),
        assignedUser: t("Assigned User"),
        createdAt: t("Created At"),
        updatedAt: t("Updated At"),
        callChannel: t("Call Channel"),
        status: t("Status"),
        requestedBy: t("Requested By"),
        description: t("Description"),
        location: t("Location"),
      };
      try {
        if (format === "csv") {
          exportToCsv(rows, headers, filenameBase, headerLabels);
        } else if (format === "xlsx") {
          await exportToXlsx(rows, headers, filenameBase, headerLabels);
        } else {
          await exportToPdf(rows, headers, filenameBase, headerLabels);
        }
        toast?.current?.show?.({
          severity: "success",
          summary: t("Export"),
          detail: t("Export completed successfully"),
          life: 3000,
        });
      } catch (err) {
        console.error("Email/Web calls export failed", err);
        toast?.current?.show?.({
          severity: "error",
          summary: t("Error"),
          detail: t("Export failed"),
          life: 5000,
        });
      }
      if (savedLazyParamsRef.current != null) {
        setOurWorksLazyParams(savedLazyParamsRef.current);
        savedLazyParamsRef.current = null;
      }
    },
    [t, toast],
  );

  const handleRefreshTable = useRefreshTable({
    setFilter,
    setLazyParams: setOurWorksLazyParams,
    setTableResetKey,
    refetchTasks: callRefetch,
  });

  useEffect(() => {
    if (refetchTableData) {
      handleRefreshTable();
      setRefetchTableData(false);
    }
  }, [refetchTableData, handleRefreshTable, setRefetchTableData]);

  const {
    data: currentCallData,
    loading: currentCallLoading,
    error: currentCallError,
    refetch: currentCallRefetch,
  } = useCallListQuery({
    variables: {
      where: { uid: selectedCallData?.uid },
    },
    skip: true,
  });

  const [updateCallMutation, { data: updateCallData, loading: updateCallLoading, error: updateCallError }] =
    useUpdateCallMutation();

  const getRowClassName = (rowData: any) => {
    if (!rowData?.createdAt) return "call-row-normal";

    // const hasAssignedToUser = rowData?.hasAssignedToUser;

    const nowUTC = getCurrentUTCLocalDateTimeString();
    const now = new Date(nowUTC);
    const createdAt = new Date(rowData.createdAt);

    const timeDifferenceInMinutes = (now.getTime() - createdAt.getTime()) / (1000 * 60);

    if (timeDifferenceInMinutes < 3) {
      return "call-row-normal";
    } else if (timeDifferenceInMinutes >= 3 && timeDifferenceInMinutes < 4) {
      return "call-row-yellow";
    } else if (timeDifferenceInMinutes >= 4 && timeDifferenceInMinutes < 5) {
      return "call-row-red";
    } else {
      return "call-row-danger";
    }
  };

  const handleCloseTaskTab = () => {
    setOpenTaskTab(false);
    callRefetch();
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

  const onFilterApplyClick = (e: any) => {
    const value = e?.constraints?.constraints?.[0]?.value ?? e?.constraints?.value ?? null;
    const matchMode =
      e?.constraints?.constraints?.[0]?.matchMode ?? e?.constraints?.matchMode ?? FilterMatchMode.CONTAINS;

    if (
      e?.field === "status" ||
      e?.field === "priority" ||
      e?.field === "assignedUser" ||
      e?.field === "assignedGroup" ||
      e?.field === "requestedSpacesMultiple" ||
      e?.field === "createdAt" ||
      e?.field === "callChannel" ||
      e?.field === "updatedAt"
    ) {
      let nextVal: any;
      let filterCreatedAt: string[] | null = null;
      let displayCreatedAt: Date[] | null = null;

      if (e?.field === "updatedAt") {
        const normalized = normalizeCreatedAtRangeForFilter(updatedAtCalendarValue ?? value);
        const filterUpdatedAt = normalized.filterValue;
        const displayUpdatedAt = normalized.displayValue;
        setUpdatedAtRange(filterUpdatedAt);
        setOurWorksLazyParams((prev: any) => ({
          ...prev,
          first: 0,
          page: 0,
          filters: {
            ...(prev.filters || {}),
            updatedAt: { value: displayUpdatedAt, matchMode },
          },
        }));
        return;
      } else if (e?.field === "createdAt") {
        const normalized = normalizeCreatedAtRangeForFilter(value);
        filterCreatedAt = normalized.filterValue;
        displayCreatedAt = normalized.displayValue;
        nextVal = displayCreatedAt;
        setCreatedAtCalendarValue(displayCreatedAt);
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
      if (e?.field === "requestedSpacesMultiple") {
        setTimeout(() => callRefetchRef.current?.(), 0);
      }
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

  const filterClearTemplate = () => null;

  const textFilterElement = (options: any) => {
    return (
      <InputText
        value={options?.value ?? ""}
        onChange={(e) => options.filterCallback?.(e.target.value, options.index)}
        onClick={(e) => e.stopPropagation()}
        onKeyDown={(e) => e.stopPropagation()}
        placeholder={t("Search")}
        style={{ width: "100%" }}
        autoFocus
      />
    );
  };

  const createdAtFilterValueRef = useRef<any>(null);
  const createdAtCalendarRef = useRef<{ hide: () => void } | null>(null);
  const createdAtFilterElement = (options: any) => {
    // PrimeReact bazen value'yu constraints içinde verir; hem value hem constraints'i kontrol et
    const raw =
      options?.value ??
      (options?.constraints?.constraints?.[0] != null ? options.constraints.constraints[0].value : undefined);
    if (raw != null) createdAtFilterValueRef.current = raw;
    // Saklanan değer string[] (ISO) olabilir; Calendar için Date[]'e çevir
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
    // Uygulanan filtreyi takvimde göstermek için önce state (createdAtCalendarValue), yoksa raw
    const fromStateOrRaw: Date[] | null =
      createdAtCalendarValue != null && createdAtCalendarValue.length > 0
        ? createdAtCalendarValue
        : rawRange;
    // Tek tarih = o gün 00:00–23:59; 1970 (epoch) görünmesin diye her zaman [start, end] ver
    const rangeValue: Date[] | null =
      fromStateOrRaw == null || fromStateOrRaw.length === 0
        ? null
        : (() => {
            const input: Date | Date[] =
              fromStateOrRaw.length === 1 ? (fromStateOrRaw[0] as Date) : (fromStateOrRaw as Date[]);
            return normalizeCreatedAtRangeForFilter(input).displayValue;
          })();
    const hasSelection = rangeValue != null && rangeValue.length > 0;
    return (
      <Calendar
        ref={createdAtCalendarRef as React.Ref<Calendar>}
        value={rangeValue}
        onChange={(e) => {
          const v = e.value ?? null;
          // Tek tarih seçildiyse o günün başı–sonu; iki tarihse aralık başı–sonu (1970 çıkmasın)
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
    // Tek tarih = o gün 00:00–23:59; 1970 görünmesin diye her zaman [start, end]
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

  const callStatusOptions = useMemo(
    () => [
      { label: t("Open"), value: CallStatus.Open },
      { label: t("Work In Progress"), value: CallStatus.WorkInProgress },
      { label: t("Closed"), value: CallStatus.Closed },
    ],
    [t],
  );

  const statusFilterElement = (options: any) => {
    return (
      <Dropdown
        value={options?.value ?? null}
        options={callStatusOptions}
        onChange={(e) => options.filterCallback?.(e.value, options.index)}
        placeholder={t("Select")}
        showClear
        style={{ width: "100%" }}
        onClick={(e) => e.stopPropagation()}
        onKeyDown={(e) => e.stopPropagation()}
        autoFocus
      />
    );
  };

  const callChannelOptions = useMemo(
    () => [
      { label: t("Email"), value: CallChannel.Email },
      { label: t("Web"), value: CallChannel.Web },
      { label: t("Dispute"), value: CallChannel.Dispute },
    ],
    [t],
  );

  const callChannelFilterElement = (options: any) => {
    return (
      <Dropdown
        value={options?.value ?? null}
        options={callChannelOptions}
        onChange={(e) => options.filterCallback?.(e.value, options.index)}
        placeholder={t("Select")}
        showClear
        style={{ width: "100%" }}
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

  const locationFilterElement = useCallback((options: any) => <HelpDeskLocationColumnFilter options={options} />, []);

  const onPageChange = (event: any) => {
    setOurWorksLazyParams((prev: any) => {
      return { ...prev, ...event };
    });
  };

  const callNoTemplate = (rowData: any) => {
    return <span>{rowData?.code ? rowData?.code : "-"}</span>;
  };

  const createdOnTemplate = (rowData: any) => {
    return <span>{rowData?.createdAt ? convertToLocalDateTimeFromUTC(rowData?.createdAt, timeZone) : "-"}</span>;
  };

  const updatedAtTemplate = (rowData: any) => {
    return <span>{rowData?.updatedAt ? convertToLocalDateTimeFromUTC(rowData?.updatedAt, timeZone) : "-"}</span>;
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
    const location = rowData?.requestedSpaceFrom?.[0];

    if (location) {
      const { space, floor, block, building } = location;
      const locationName = [building?.name, block?.name, floor?.name, space?.name].filter(Boolean).join(" / ");

      return <span>{locationName || "-"}</span>;
    }

    return <span>-</span>;
  };

  const descriptionTemplate = (rowData: any) => {
    return customerCode === Customers.AlHakeem ? (
      <Translator text={rowData?.description ? rowData?.description : "-"}></Translator>
    ) : (
      <span>{rowData?.description ? rowData?.description : "-"}</span>
    );
  };

  const assignUserTemplate = (rowData: any) => {
    const userData = rowData?.assignee?.[0];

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

  const statusTemplate = (rowData: any) => {
    if (!rowData?.status) {
      return <span>-</span>;
    }
    const getStatusTranslationKey = (status: CallStatus) => {
      switch (status) {
        case CallStatus.Open:
          return "Open";
        case CallStatus.WorkInProgress:
          return "Work In Progress";
        case CallStatus.Closed:
          return "Closed";
        default:
          return status;
      }
    };

    const translationKey = getStatusTranslationKey(rowData.status);
    return <span>{t(translationKey)}</span>;
  };

  const callChannelTemplate = (rowData: any) => {
    if (!rowData?.channel) {
      return <span>-</span>;
    }

    const getChannelTranslationKey = (channel: CallChannel) => {
      switch (channel) {
        case CallChannel.Phone:
          return "Phone";
        case CallChannel.Web:
          return "Web";
        case CallChannel.Email:
          return "Email";
        case CallChannel.Manual:
          return "Manual";
        case CallChannel.Dispute:
          return "Dispute";
        case CallChannel.Complaint:
          return "Complaint";
        default:
          return channel;
      }
    };

    const translationKey = getChannelTranslationKey(rowData.channel);
    return <span>{t(translationKey)}</span>;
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

  const subjectTemplate = (rowData: any) => {
    return <span>{rowData?.issueRequestType?.name ? rowData?.issueRequestType?.name : "-"}</span>;
  };

  const assignToCall = async (callData: any) => {
    await currentCallRefetch({
      where: { uid: callData?.uid },
      assigneeConnectionWhere2: {
        edge: {
          isDeleted: false,
          isCanceled: false,
        },
      },
    }).then((res) => {
      setSelectedCallData({
        ...res.data?.calls?.[0],
        issueRequestTypeAllPath: callData?.issueRequestTypeMultiple,
        requestedSpaceFromAllPath: callData?.requestedSpaceFrom,
        requestedComponentOriginal: callData?.requestedComponent,
      });
      if (
        res?.data?.calls?.[0]?.hasAssignedToUser &&
        res?.data?.calls?.[0]?.assigneeConnection?.edges?.[0]?.node?.referenceId !== sessionUser
      ) {
        callRefetch();
        toast.current?.show({
          severity: "warn",
          summary: t("Warning"),
          detail: t("This call is already assigned to another user"),
          life: 3000,
        });
        return;
      } else if (res?.data?.calls?.[0]?.hasAssignedToUser === false) {
        updateCallMutation({
          variables: {
            updateCallInput: {
              uid: callData?.uid,
              assignee: [{ id: sessionUser, label: ["User"] }],
            },
          },
        }).then((res) => {
          setOpenTaskTab(true);
          toast.current?.show({
            severity: "success",
            summary: t("Successful"),
            detail: t("Call Assigned Successfully"),
            life: 3000,
          });
        });
      } else {
        setOpenTaskTab(true);
      }
    });
  };

  const unAssignToCall = async (callData: any) => {
    await updateCallMutation({
      variables: {
        updateCallInput: {
          uid: callData?.uid,
          assignee: [],
        },
      },
    }).then((res) => {
      toast.current?.show({
        severity: "success",
        summary: t("Successful"),
        detail: t("Call Unassigned Successfully"),
        life: 3000,
      });
      callRefetch();
    });
  };

  const ActionMenu = ({ rowData }: { rowData: any }) => {
    const menuRef = useRef<Menu>(null);

    const menuItems = [
      {
        label: t("Unassign"),
        command: () => {
          setSelectedCallData(rowData);
          unAssignToCall(rowData);
        },
      },
    ];

    return (
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          textAlign: "center",
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <Menu ref={menuRef} model={menuItems} popup />

        <span
          className="cursor-pointer three-dots text-0"
          onClick={(e) => {
            e.stopPropagation();
            menuRef.current?.toggle(e);
          }}
          style={{ color: "white" }}
        >
          <i className="pi pi-ellipsis-h" />
        </span>
      </div>
    );
  };

  const actionsTemplate = (rowData: any) => {
    return <ActionMenu rowData={rowData} />;
  };

  const baseColumns = useMemo(
    () => [
      {
        key: "code",
        field: "code",
        header: t("Task No"),
        body: callNoTemplate,
        style: { width: "10%" },
        sortable: true,
        filter: true,
        filterElement: textFilterElement,
        filterMatchModeOptions: matchModes,
        filterApply: filterApplyTemplate,
        filterClear: filterClearTemplate,
        onFilterApplyClick,
        showFilterOperator: false,
        showAddButton: false,
      },
      {
        key: "assignUser",
        field: "assignUser",
        header: t("Assigned User"),
        body: assignUserTemplate,
        style: { width: "10%" },
        filter: true,
        filterElement: assignedUserFilterElement,
        filterMatchMode: FilterMatchMode.EQUALS,
        showFilterMatchModes: false,
        filterApply: filterApplyTemplate,
        filterClear: filterClearTemplate,
        onFilterApplyClick,
        showFilterOperator: false,
        showAddButton: false,
      },
      {
        key: "createdAt",
        field: "createdAt",
        header: t("Created At"),
        body: createdOnTemplate,
        sortable: true,
        filter: true,
        filterElement: createdAtFilterElement,
        filterMatchMode: FilterMatchMode.EQUALS,
        showFilterMatchModes: false,
        filterApply: filterApplyTemplate,
        filterClear: filterClearTemplate,
        onFilterApplyClick,
        showFilterOperator: false,
        showAddButton: false,
      },
      {
        key: "updatedAt",
        field: "updatedAt",
        header: t("Updated At"),
        body: updatedAtTemplate,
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
        key: "callChannel",
        field: "callChannel",
        header: t("Call Channel"),
        body: callChannelTemplate,
        filter: true,
        filterElement: callChannelFilterElement,
        filterMatchMode: FilterMatchMode.EQUALS,
        showFilterMatchModes: false,
        filterApply: filterApplyTemplate,
        filterClear: filterClearTemplate,
        onFilterApplyClick,
        showFilterOperator: false,
        showAddButton: false,
      },
      {
        key: "currentState",
        field: "currentState",
        header: t("Status"),
        body: statusTemplate,
      },
      {
        key: "requestedBy",
        field: "requestedBy",
        header: t("Requested By"),
        body: ownerTemplate,
        style: { width: "10%" },
      },
      {
        key: "description",
        field: "description",
        header: t("Description"),
        body: descriptionTemplate,
        sortable: true,
        filter: true,
        filterElement: textFilterElement,
        filterMatchModeOptions: matchModes,
        filterApply: filterApplyTemplate,
        filterClear: filterClearTemplate,
        onFilterApplyClick,
        showFilterOperator: false,
        showAddButton: false,
      },
      {
        key: "requestedSpaces",
        field: "requestedSpacesMultiple",
        header: t("Location"),
        body: locationTemplate,
        style: { width: "10%" },
        filter: true,
        filterElement: locationFilterElement,
        filterMatchMode: FilterMatchMode.EQUALS,
        showFilterMatchModes: false,
        filterApply: filterApplyTemplate,
        filterClear: filterClearTemplate,
        onFilterApplyClick,
        showFilterOperator: false,
        showAddButton: false,
      },
      ...(hasHelpDeskManagerRole
        ? [
            {
              key: "actions",
              field: "actions",
              header: t(""),
              body: actionsTemplate,
              style: { width: "10%", textAlign: "center" as const },
            },
          ]
        : []),
    ],
    [
      callNoTemplate,
      assignUserTemplate,
      createdOnTemplate,
      updatedAtTemplate,
      callChannelTemplate,
      callChannelFilterElement,
      statusTemplate,
      ownerTemplate,
      descriptionTemplate,
      locationTemplate,
      locationFilterElement,
      textFilterElement,
      createdAtFilterElement,
      updatedAtFilterElement,
      assignedUserFilterElement,
      filterApplyTemplate,
      filterClearTemplate,
      onFilterApplyClick,
      matchModes,
      hasHelpDeskManagerRole,
      actionsTemplate,
      t,
    ],
  );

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
    "helpdesk-emailWebCalls-visibleColumns",
  );

  const handleClearAllFilters = useClearAllFilters({
    setFilter,
    setLazyParams: setOurWorksLazyParams,
    setTableResetKey,
    refetchTasks: callRefetch,
    setUpdatedAtRange,
    setUpdatedAtCalendarValue,
    setCreatedAtCalendarValue,
    onResetColumns,
  });

  const visibleExportKeys = useMemo(
    () =>
      visibleColumnKeys
        .map((k) => COMPLAINT_CALL_TABLE_KEY_TO_EXPORT_KEY[k])
        .filter((key): key is string => Boolean(key)),
    [visibleColumnKeys],
  );

  useEffect(() => {
    if (!isExporting || !exportFormat) {
      exportTriggeredRef.current = false;
      return;
    }
    if (callLoading) return;
    if (exportTriggeredRef.current) return;

    const data = filteredByUpdatedAt ?? [];
    if (data.length === 0) {
      setIsExporting(false);
      setExportFormat(null);
      if (savedLazyParamsRef.current != null) {
        setOurWorksLazyParams(savedLazyParamsRef.current);
        savedLazyParamsRef.current = null;
      }
      toast?.current?.show?.({
        severity: "info",
        summary: t("Export"),
        detail: t("No data to export"),
        life: 3000,
      });
      return;
    }

    exportTriggeredRef.current = true;
    runEmailWebCallExport(exportFormat, data, visibleExportKeys);
  }, [
    isExporting,
    exportFormat,
    callLoading,
    filteredByUpdatedAt,
    runEmailWebCallExport,
    visibleExportKeys,
    t,
    toast,
  ]);

  const columnsByKey = useMemo(() => {
    const map: Record<string, (typeof baseColumns)[number]> = {};
    baseColumns.forEach((c) => {
      map[c.key] = c;
    });
    return map;
  }, [baseColumns]);

  const dynamicColumns = useMemo(
    () =>
      visibleColumnKeys
        .map((key) => columnsByKey[key])
        .filter(Boolean)
        .map((col) => <Column key={col.key} columnKey={col.key} {...(col as any)} />),
    [visibleColumnKeys, columnsByKey],
  );

  return (
    <div>
      <div className="col-12 pl-0 mb-1">
        <HelpDeskIssueSearchPanel
          filter={filter}
          setFilter={setFilter}
          tabLabel={IssueTabLabel.EmailWebCalls}
          allowedFields={["taskCode", "createdAt", "requestedBy", "requestedSpacesMultiple"]}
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
                isLoading={isExporting && callLoading}
                disabled={callLoading}
              />
            </>
          }
        />
      </div>
      <div className="col-12 pl-0">
        {callLoading ? (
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
            lazy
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
              assignToCall(e?.value);
            }}
            emptyMessage={t("No Data Found")}
            loading={callLoading}
            sortField={ourWorksLazyParams?.sortField}
            sortOrder={ourWorksLazyParams?.sortOrder as 0 | 1 | -1 | null | undefined}
            removableSort
            onSort={onSort}
            rows={ourWorksLazyParams.rows}
            totalRecords={memoizedCallsTotalCount}
            first={ourWorksLazyParams.first}
            onPage={onPage}
            rowClassName={getRowClassName}
          >
            {dynamicColumns}
          </DataTable>
        )}
        <div>
          <Paginator
            first={ourWorksLazyParams?.first}
            rows={ourWorksLazyParams?.rows}
            totalRecords={memoizedCallsTotalCount || 0}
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

      {selectedCallData && (
        <SignumSlidingDialog
          show={openTaskTab}
          setShow={setOpenTaskTab}
          modal={false}
          dialogStyle={{ width: "100%", height: "100%" }}
          onHide={() => {
            setSelectedCallData(null);
          }}
        >
          <Suspense fallback={null}>
            <CallCenterPage
              selectedCallData={selectedCallData}
              callSource={selectedCallData?.channel}
              setShowCreateCallDia={setOpenTaskTab}
            />
          </Suspense>
        </SignumSlidingDialog>
      )}
    </div>
  );
};
