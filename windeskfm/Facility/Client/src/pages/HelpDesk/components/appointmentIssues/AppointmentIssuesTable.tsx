import React, { useRef, useState, useMemo, useCallback, useEffect } from "react";
import { Column } from "primereact/column";
import { DataTable } from "primereact/datatable";
import { Paginator } from "primereact/paginator";
import { useTranslation } from "react-i18next";
import { Button } from "primereact/button";
import { Menu } from "primereact/menu";
import { IssueTabLabel } from "@/Enums/Workorder/workorder.enum";
import { SignumConfirmDialog } from "@/components/SignumComponents";
import useToast from "@/hooks/useToast";
import { LazyParams } from "../../hooks/useGetTasks";
import { convertToLocalDateTimeFromUTC, convertToUTCDateTime } from "@/utils/timezone.utils";
import { IFilterIssue } from "../../interfaces";
import { ProgressSpinner } from "primereact/progressspinner";
import useGetAppointmentTasks from "../../hooks/useGetAppointmentTasks";
import useUserTopLevelRequestTypes from "../../hooks/useUserTopLevelRequestTypes";
import AppointmentReschedulerForm from "./AppointmentReschedulerForm";
import TaskService from "@/services/tasks";
import CallService from "@/services/call";
import {
  ChangeJobInput,
  ProcessTypeEnum,
  CallChannel,
  CallDirection,
  CallResultCode,
  CallStatus,
} from "@/graphql/types/workorder.types.d";
import { SortDirection } from "@/Enums/Common/common.enum";
import moment from "moment-timezone";
import ServerTime from "@/services/serverTime";
import { useCreateCallMutation } from "@/graphql/mutations/workorder/call.mutations.hooks";
import { ProcessSource } from "@/Enums/Call/call.enum";
import { useAppSelector } from "@/app/hook";
import { MenuRole } from "@/Enums/User/user.enum";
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
  getAppointmentExportHeaders,
  appointmentRowToExportRow,
} from "../../utils/helpDeskExport.utils";
interface CurrentCall {
  uid: string;
  code: string;
  status: string;
  channel: string;
  resultCode: string;
}
interface Params {
  requestedBy?: string;
  setIssuePreData?: React.Dispatch<React.SetStateAction<any>>;
  processSource?: string;
  phoneCallData?: any;
  currentCall?: CurrentCall;
  setCurrentCall?: React.Dispatch<React.SetStateAction<CurrentCall>>;
  issueRequestTypeCodes?: string[];
  refetchTableData?: boolean;
  setRefetchTableData?: React.Dispatch<React.SetStateAction<boolean>>;
  /** Page-level refresh. When provided, a refresh button is shown in the search filters gray row. */
  onRefresh?: () => void;
}

const AppointmentIssuesTableContent = ({
  requestedBy,
  setIssuePreData,
  processSource,
  phoneCallData,
  currentCall,
  setCurrentCall,
  issueRequestTypeCodes = [],
  refetchTableData,
  setRefetchTableData,
  onRefresh,
}: Params) => {
  const { t } = useTranslation(["common"]);
  const { toast } = useToast();
  const language = localStorage.getItem("i18nextLng")?.toString();
  const sessionUser = useAppSelector((state) => state?.auth?.auth?.id);
  const [showCancelAppointmentConfirm, setShowCancelAppointmentConfirm] = useState(false);
  const [showStartNowAppointmentConfirm, setShowStartNowAppointmentConfirm] = useState(false);
  const [formDia, setFormDia] = useState<boolean>(false);
  const [selectedTaskData, setSelectedTaskData] = useState<any>();
  const [loading, setLoading] = useState(false);
  const currentOpenMenuRef = useRef<Menu | null>(null);
  const auth = useAppSelector((state) => state.auth);
  const sessionUserRoles = auth.auth.roles || [];
  const hasOperationUserRole = sessionUserRoles.some((role: string) => role === MenuRole.OperationUser);
  const hasOperationManagerRole = sessionUserRoles.some((role: string) => role === MenuRole.OperationManager);
  const hasHelpDeskUserRole = sessionUserRoles.some((role: string) => role === MenuRole.HelpDeskUser);
  const hasHelpDeskManagerRole = sessionUserRoles.some((role: string) => role === MenuRole.HelpDeskManager);

  const [filter, setFilter] = useState<IFilterIssue>({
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
    closedAt: null,
    status: null,
    assignedGroup: null,
  });

  const [tableResetKey, setTableResetKey] = useState<number>(0);

  const [ourWorksLazyParams, setOurWorksLazyParams] = useState<LazyParams>({
    first: 0,
    rows: 10,
    page: 0,
    orderBy: "DESC",
    orderByColumn: ["createdAt"],
    sortField: "createdAt",
    sortOrder: -1,
    filters: {},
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

  const {
    appointmentTaskError,
    appointmentTaskLoading,
    memoizedAppointmentTasksTotalCount,
    appointmentTaskRefetch,
    finalMappedAppointmentTasks,
  } = useGetAppointmentTasks({
    lazyParams: effectiveLazyParams,
    filter: filter,
    setFilter: setFilter,
    requestedBy,
    issueRequestTypeCodes: issueRequestTypeCodes,
  });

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

  const runAppointmentExport = useCallback(
    async (format: ExportFormat, data: typeof finalMappedAppointmentTasks) => {
      setIsExporting(false);
      setExportFormat(null);
      const headers = getAppointmentExportHeaders();
      const timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone;
      const rows = (data || []).map((r) => appointmentRowToExportRow(r, { timeZone, t }));
      const filenameBase = "appointment_issues";
      const headerLabels: Record<string, string> = {
        taskNo: t("Task No"),
        appointmentDate: t("Appointment Date"),
        requestedBy: t("Requested By"),
        subject: t("Subject"),
        description: t("Description"),
        location: t("Location"),
        relatedCall: t("Related Call"),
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
        console.error("Appointment export failed", err);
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

  useEffect(() => {
    if (!isExporting || !exportFormat) {
      exportTriggeredRef.current = false;
      return;
    }
    if (appointmentTaskLoading) return;
    if (exportTriggeredRef.current) return;

    const data = finalMappedAppointmentTasks || [];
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
    runAppointmentExport(exportFormat, data);
  }, [
    isExporting,
    exportFormat,
    appointmentTaskLoading,
    finalMappedAppointmentTasks,
    runAppointmentExport,
    t,
    toast,
  ]);

  const handleRefreshTable = useRefreshTable({
    setFilter,
    setLazyParams: setOurWorksLazyParams,
    setTableResetKey,
    refetchTasks: appointmentTaskRefetch,
  });

  React.useEffect(() => {
    if (refetchTableData) {
      handleRefreshTable();
      setRefetchTableData && setRefetchTableData(false);
    }
  }, [refetchTableData, handleRefreshTable, setRefetchTableData]);

  const [createCallMutation, { data, loading: createCallLoading, error }] = useCreateCallMutation();

  const createCallAndConnectToAppointmentTask = async (taskData: any) => {
    // Only create a call if processSource is CALL_CENTER and currentCall does not exist
    if (processSource !== ProcessSource.CALL_CENTER || currentCall?.uid) {
      return;
    }

    try {
      const callParams = {
        requestedBy:
          requestedBy !== undefined
            ? [
                {
                  id: requestedBy,
                  label: ["User"],
                },
              ]
            : [],
        ANI: phoneCallData?.ani,
        DNIS: phoneCallData?.dnis,
        IVRDigits: phoneCallData?.ivrdigits,
        callCode: phoneCallData?.callercode,
        channel: CallChannel.Phone,
        direction: CallDirection.Inbound,
        resultCode: CallResultCode.Solved,
        status: CallStatus.Open,
        voiceRecordId: phoneCallData?.callid,
        createdBy: sessionUser !== undefined ? [{ id: sessionUser, label: ["User"] }] : [],
      };

      const createCallResponse = await createCallMutation({
        variables: {
          createCallInput: callParams,
        },
      });

      const newCallData = createCallResponse?.data?.createCall?.[0];

      setCurrentCall &&
        setCurrentCall((prev) => ({
          ...prev,
          uid: newCallData?.uid || "",
          code: newCallData?.code || "",
          status: newCallData?.status || "",
          channel: newCallData?.channel || "",
          resultCode: newCallData?.resultCode || "",
        }));

      if (newCallData?.uid && taskData?.taskCode) {
        // Connect the new call to the appointment task using HAS_APPOINTMENT_ACTION relationship via REST API
        await CallService.connectCallToExistingAppointmentTask(newCallData.uid, taskData.taskCode);

        toast.current?.show({
          severity: "success",
          summary: t("Successful"),
          detail: `${newCallData?.code} ` + t("created successfully"),
          life: 3000,
        });

        return newCallData;
      }
    } catch (err: any) {
      toast.current?.show({
        severity: "error",
        summary: t("Error"),
        detail: err.response ? err.response.message : err.message,
        life: 3000,
      });
    }
  };

  const handleFormClose = () => {
    setSelectedTaskData(null);
    setFormDia(false);
  };

  const handleFormSubmit = () => {
    setSelectedTaskData(null);
    setFormDia(false);
    appointmentTaskRefetch && appointmentTaskRefetch();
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

  const woIdTemplate = (rowData: any) => {
    return <span>{rowData?.id ? rowData?.taskCode : "-"}</span>;
  };

  const appointmentDateTemplate = (rowData: any) => {
    return (
      <span>
        {rowData?.appointmentDate ? convertToLocalDateTimeFromUTC(rowData?.appointmentDate, rowData?.timeZone) : "-"}
      </span>
    );
  };

  const ownerTemplate = (rowData: any) => {
    const userData = rowData?.requestedBy;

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
    const location = rowData?.requestedSpaceFrom;

    if (location) {
      const { space, floor, block, building } = location;
      const locationName = [building?.name, block?.name, floor?.name, space?.name].filter(Boolean).join(" / ");

      return <span>{locationName || "-"}</span>;
    }

    return <span>-</span>;
  };

  const descriptionTemplate = (rowData: any) => {
    return <span>{rowData?.description ? rowData?.description : "-"}</span>;
  };

  const subjectTemplate = (rowData: any) => {
    const issueRequestType = rowData?.issueRequestTypeMultiple;

    if (issueRequestType) {
      return <span>{issueRequestType?.name || "-"}</span>;
    }

    return <span>-</span>;
  };

  const relatedCallTemplate = (rowData: any) => {
    const callCode = rowData?.callConnections?.[0]?.code;
    if (callCode) {
      return <span>{callCode}</span>;
    }
    return <span>-</span>;
  };

  const checkAppointmentTimeWarning = async (appointmentDate: string, timeZone: string) => {
    if (!appointmentDate) return false;

    try {
      const serverTimeResponse = await ServerTime.getServerTime();
      const now = moment.utc(serverTimeResponse.data.iso).tz(timeZone);

      const formattedDateWithTimeZone = moment.utc(appointmentDate).tz(timeZone);

      const minutesDifference = formattedDateWithTimeZone.diff(now, "minutes");

      return minutesDifference <= 5;
    } catch (error) {
      const now = moment().tz(timeZone);
      const formattedDateWithTimeZone = moment.utc(appointmentDate).tz(timeZone);
      const minutesDifference = formattedDateWithTimeZone.diff(now, "minutes");

      return minutesDifference <= 5;
    }
  };

  const actionsTemplate = (rowData: any) => {
    const menuRef = useRef<Menu>(null);

    const handleMenuClick = (e: any) => {
      e.stopPropagation();

      const eventTarget = e.target || e.currentTarget;

      checkAppointmentTimeWarning(rowData.appointmentDate, rowData.timeZone).then((shouldWarn) => {
        if (shouldWarn) {
          setSelectedTaskData(rowData);
          toast.current?.show({
            severity: "warn",
            summary: t("Warning"),
            detail: t("Elapsed time to the appointment is less than 5 minutes so the operation cannot be performed"),
            life: 3000,
          });
        } else {
          // Eğer başka bir menü açıksa, önce onu kapat
          if (currentOpenMenuRef.current && currentOpenMenuRef.current !== menuRef.current) {
            currentOpenMenuRef.current.hide(e);
          }

          // Yeni menüyü aç ve referansı kaydet
          currentOpenMenuRef.current = menuRef.current;
          const newEvent = { target: eventTarget, currentTarget: eventTarget };
          menuRef.current?.show(newEvent as any);
        }
      });
    };

    const menuItems = [];

    // HelpDesk users/managers see all options
    if (hasHelpDeskUserRole || hasHelpDeskManagerRole) {
      menuItems.push(
        // {
        //   label: t("Cancel Appointment"),
        //   command: () => {
        //     setSelectedTaskData(rowData);
        //     setShowCancelAppointmentConfirm(true);
        //   },
        // },
        {
          label: t("Reschedule Appointment"),
          command: () => {
            setSelectedTaskData(rowData);
            setFormDia(true);
          },
        },
        {
          label: t("Start Now"),
          command: () => {
            setSelectedTaskData(rowData);
            setShowStartNowAppointmentConfirm(true);
          },
        },
      );
    }
    // Operation users/managers only see Start Now
    else if (hasOperationUserRole || hasOperationManagerRole) {
      menuItems.push({
        label: t("Start Now"),
        command: () => {
          setSelectedTaskData(rowData);
          setShowStartNowAppointmentConfirm(true);
        },
      });
    }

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
        <Menu
          ref={menuRef}
          model={menuItems}
          popup
          onHide={() => {
            if (currentOpenMenuRef.current === menuRef.current) {
              currentOpenMenuRef.current = null;
            }
          }}
        />

        <span className="cursor-pointer three-dots text-0" onClick={handleMenuClick} style={{ color: "white" }}>
          <i className="pi pi-ellipsis-h" />
        </span>
      </div>
    );
  };

  const cancelAppointment = async () => {
    setLoading(true);

    try {
      let callId = selectedTaskData?.callConnections?.[0]?.uid;

      // Create call before updateAppointmentTask if conditions are met
      if (processSource === ProcessSource.CALL_CENTER && !currentCall?.uid) {
        const newCallData = await createCallAndConnectToAppointmentTask(selectedTaskData);

        if (newCallData?.uid) {
          callId = newCallData.uid;
        }
      } else if (currentCall?.uid) {
        callId = currentCall.uid;
      }

      const appointmentTaskParams: ChangeJobInput = {
        callId: callId,
        processType: ProcessTypeEnum.Delete,
        jobId: selectedTaskData?.jobId,
        taskCode: selectedTaskData?.taskCode,
        processSource: processSource,
      };

      await TaskService.updateAppointmentTask(appointmentTaskParams).then(() => {
        toast?.current?.show({
          severity: "success",
          summary: t("Success"),
          detail: t("Appointment cancelled successfully"),
          life: 3000,
        });
        appointmentTaskRefetch && appointmentTaskRefetch();
        setShowCancelAppointmentConfirm(false);

        setIssuePreData &&
          setIssuePreData((prevData: any) => {
            if (Array.isArray(prevData)) {
              return prevData.filter((item: any) => item.taskCode !== selectedTaskData?.taskCode);
            }
            return prevData;
          });
      });
    } catch (err: any) {
      toast?.current?.show({
        severity: "error",
        summary: t("Error"),
        detail: err.response ? err.response.data.message : err.message,
        life: 3000,
      });
    } finally {
      setLoading(false);
    }
  };

  const startNowAppointment = async () => {
    setLoading(true);

    try {
      let callId = selectedTaskData?.callConnections?.[0]?.uid;

      // Create call before updateAppointmentTask if conditions are met
      if (processSource === ProcessSource.CALL_CENTER && !currentCall?.uid) {
        const newCallData = await createCallAndConnectToAppointmentTask(selectedTaskData);
        if (newCallData?.uid) {
          callId = newCallData.uid;
        }
      } else if (currentCall?.uid) {
        callId = currentCall.uid;
      }

      const appointmentTaskParams: ChangeJobInput = {
        callId: callId,
        date: new Date(),
        processType: ProcessTypeEnum.Immediately,
        jobId: selectedTaskData?.jobId,
        taskCode: selectedTaskData?.taskCode,
        processSource: processSource,
      };

      await TaskService.updateAppointmentTask(appointmentTaskParams).then(() => {
        toast?.current?.show({
          severity: "success",
          summary: t("Success"),
          detail: t("Appointment started successfully"),
          life: 3000,
        });

        // Update the appointment date in issuePreData
        setIssuePreData &&
          setIssuePreData((prevData: any) => {
            if (Array.isArray(prevData)) {
              return prevData.map((item: any) => {
                if (item.taskCode === selectedTaskData?.taskCode) {
                  return {
                    ...item,
                    appointmentDate: undefined,
                  };
                }
                return item;
              });
            }
            return prevData;
          });

        const timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone;
        const refetchDate = new Date(Date.now() + 1000).toISOString();

        appointmentTaskRefetch &&
          appointmentTaskRefetch({
            options: {
              limit: ourWorksLazyParams?.rows,
              offset: ourWorksLazyParams?.first,
              sort: [
                {
                  [`${ourWorksLazyParams.sortField}`]:
                    ourWorksLazyParams.sortOrder === 1 ? SortDirection.Asc : SortDirection.Desc,
                },
              ],
            },
            where: {
              appointmentDate_GT: convertToUTCDateTime(refetchDate, timeZone),
              isCanceled: false,
              ...(issueRequestTypeCodes &&
                issueRequestTypeCodes.length > 0 && {
                  topRequestTypeConnection_SOME: {
                    node: {
                      code_IN: issueRequestTypeCodes,
                    },
                  },
                }),
            },
            appointmentTasksConnectionWhere2: {
              appointmentDate_GT: convertToUTCDateTime(refetchDate, timeZone),
              isCanceled: false,
              ...(issueRequestTypeCodes &&
                issueRequestTypeCodes.length > 0 && {
                  topRequestTypeConnection_SOME: {
                    node: {
                      code_IN: issueRequestTypeCodes,
                    },
                  },
                }),
            },
          });
        setShowStartNowAppointmentConfirm(false);
      });
    } catch (err: any) {
      toast?.current?.show({
        severity: "error",
        summary: t("Error"),
        detail: err.response ? err.response.data.message : err.message,
        life: 3000,
      });
    } finally {
      setLoading(false);
    }
  };

  const baseColumns = useMemo(
    () => [
      { key: "taskNo", field: "taskNo", header: t("Task No"), body: woIdTemplate, sortable: true },
      { key: "appointmentDate", field: "appointmentDate", header: t("Appointment Date"), body: appointmentDateTemplate },
      { key: "requestedBy", field: "requestedBy", header: t("Requested By"), body: ownerTemplate, style: { width: "10%" } },
      { key: "issueRequestedBy", field: "issueRequestedBy", header: t("Subject"), body: subjectTemplate, style: { width: "30%" } },
      { key: "description", field: "description", header: t("Description"), body: descriptionTemplate, style: { width: "20%" }, sortable: true },
      { key: "requestedSpaces", field: "requestedSpaces", header: t("Location"), body: locationTemplate, style: { width: "20%" } },
      { key: "call", field: "call", header: t("Related Call"), body: relatedCallTemplate, style: { width: "10%" } },
      { key: "actions", field: "actions", header: t(""), body: actionsTemplate, style: { width: "10%", textAlign: "center" as const } },
    ],
    [
      woIdTemplate,
      appointmentDateTemplate,
      ownerTemplate,
      subjectTemplate,
      descriptionTemplate,
      locationTemplate,
      relatedCallTemplate,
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
    "helpdesk-appointmentIssues-visibleColumns",
  );

  const handleClearAllFilters = useClearAllFilters({
    setFilter,
    setLazyParams: setOurWorksLazyParams,
    setTableResetKey,
    refetchTasks: appointmentTaskRefetch,
    onResetColumns,
  });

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
          tabLabel={IssueTabLabel.AppointmentIssues}
          allowedFields={["taskCode"]}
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
                isLoading={isExporting && appointmentTaskLoading}
                disabled={appointmentTaskLoading}
              />
            </>
          }
        />
      </div>
      <div className="col-12 pl-0">
        {appointmentTaskLoading ? (
          <div className="flex align-items-center justify-content-center w-full h-full">
            <ProgressSpinner strokeWidth="1" style={{ width: "20%", height: "20%" }} />
          </div>
        ) : (
          <DataTable
            value={finalMappedAppointmentTasks || []}
            tableStyle={{
              minWidth: "50rem",
              color: "#1F8CE3",
            }}
            size="normal"
            showGridlines
            reorderableColumns
            onColReorder={(e: any) => {
              const from = e?.dragIndex;
              const to = e?.dropIndex;
              if (typeof from === "number" && typeof to === "number") onColumnReorder(from, to);
            }}
            emptyMessage={t("No Data Found")}
            loading={appointmentTaskLoading}
            sortField={ourWorksLazyParams?.sortField}
            sortOrder={ourWorksLazyParams?.sortOrder as 0 | 1 | -1 | null | undefined}
            removableSort
            onSort={onSort}
            rows={ourWorksLazyParams.rows}
            totalRecords={memoizedAppointmentTasksTotalCount}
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
            totalRecords={memoizedAppointmentTasksTotalCount}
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

      <SignumConfirmDialog
        message={
          <>
            <p className="text-lg font-semibold">{t("This action will cancel this appointment immediately")}</p>
          </>
        }
        iconColor="red"
        header={t("Confirm")}
        showConfirm={showCancelAppointmentConfirm}
        setShowConfirm={setShowCancelAppointmentConfirm}
        confirmAccept={() => {
          cancelAppointment();
        }}
        loading={loading}
      />

      <SignumConfirmDialog
        message={
          <>
            <p className="text-lg font-semibold">{t("This action will start this appointment immediately")}</p>
          </>
        }
        iconColor="red"
        header={t("Confirm")}
        showConfirm={showStartNowAppointmentConfirm}
        setShowConfirm={setShowStartNowAppointmentConfirm}
        confirmAccept={() => {
          startNowAppointment();
        }}
        loading={loading}
      />

      {formDia === true && (
        <AppointmentReschedulerForm
          selectedTaskData={selectedTaskData}
          handleFormClose={handleFormClose}
          handleFormSubmit={handleFormSubmit}
          setIssuePreData={setIssuePreData}
          processSource={processSource}
          phoneCallData={phoneCallData}
          requestedBy={requestedBy}
          createCallAndConnectToAppointmentTask={createCallAndConnectToAppointmentTask}
          currentCall={currentCall}
        />
      )}
    </div>
  );
};

export const AppointmentIssuesTable = (props: Params) => {
  const {
    requestedBy,
    setIssuePreData,
    processSource,
    phoneCallData,
    currentCall,
    setCurrentCall,
    refetchTableData,
    setRefetchTableData,
  } = props;
  const { data: topLevelRequestTypes, loading: topLevelRequestTypesLoading } = useUserTopLevelRequestTypes();

  const issueRequestTypeCodes = useMemo(() => {
    if (!topLevelRequestTypes || topLevelRequestTypes.length === 0) {
      return [];
    }
    return Array.from(new Set(topLevelRequestTypes.map((item) => item.requestTypeReferenceCode)));
  }, [topLevelRequestTypes]);

  if (topLevelRequestTypesLoading) {
    return (
      <div className="flex align-items-center justify-content-center w-full h-full">
        <ProgressSpinner strokeWidth="1" style={{ width: "20%", height: "20%" }} />
      </div>
    );
  }

  return <AppointmentIssuesTableContent {...props} issueRequestTypeCodes={issueRequestTypeCodes} />;
};
