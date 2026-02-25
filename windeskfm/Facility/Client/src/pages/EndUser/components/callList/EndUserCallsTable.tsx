import React, { Suspense, useMemo, useState, useRef, forwardRef, useImperativeHandle, lazy } from "react";
import { Column } from "primereact/column";
import { DataTable } from "primereact/datatable";
import { Paginator } from "primereact/paginator";
import { ProgressSpinner } from "primereact/progressspinner";
import { Menu } from "primereact/menu";
import { Tag } from "primereact/tag";
import { useTranslation } from "react-i18next";

import { IssueTabLabel } from "@/Enums/Workorder/workorder.enum";
import { SignumConfirmDialog, SignumGeneralDialog, SignumSlidingDialog } from "@/components/SignumComponents";
import useToast from "@/hooks/useToast";
import { LazyParams } from "@/pages/HelpDesk/hooks/useGetCalls";
import { HelpDeskIssueSearch } from "@/pages/HelpDesk/components/search/HelpDeskIssueSearch";
import { convertToLocalDateTimeFromUTC } from "@/utils/timezone.utils";
import { IFilterIssue } from "@/pages/HelpDesk/interfaces";
import Translator from "@/components/Translater/Translater";
import { Customers } from "@/Enums/Common/common.enum";
import env from "@env";
import useGetCalls from "@/pages/HelpDesk/hooks/useGetCalls";
import { CallChannel } from "@/graphql/types/workorder.types.d";
import CallCenterPage from "@/pages/CallCenter/CallCenterPage";
import { useUpdateCallMutation } from "@/graphql/mutations/workorder/call.mutations.hooks";
import { useAppSelector } from "@/app/hook";
import { CallListSource } from "@/Enums/Call/call.enum";
import { AddFileActions } from "@/pages/WorkOrderGraphQL/tabs/MyWorks/CommonActions/AddFileActions";
import { AddNoteActions } from "@/pages/WorkOrderGraphQL/tabs/MyWorks/CommonActions/AddNoteActions";
import moment from "moment-timezone";
import ServerTime from "@/services/serverTime";
import { OpenWorkOrder } from "@/pages/WorkOrderGraphQL/components/OpenWorkOrder";
import { useForm } from "react-hook-form";
import * as yup from "yup";
import { yupResolver } from "@hookform/resolvers/yup";
import { InputTextarea } from "primereact/inputtextarea";
import TaskService from "@/services/tasks";
import { useServerTime } from "@/hooks/useServerTime";
import { makeDurationFormatters, renderRemainingSla } from "@/pages/HelpDesk/components/columnRenderers/helpDeskIssueColumnRenderers";
import "./EndUserCallsTable.css";

const CreateDisputeCallForm = lazy(() => import("@/pages/EndUser/components/dispute/CreateDisputeCallForm"));

const EndUserCallsTable = forwardRef((props, ref) => {
  const { t } = useTranslation(["common"]);
  const { toast } = useToast();
  const language = localStorage.getItem("i18nextLng")?.toString();
  const timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone;
  const [selectedCallData, setSelectedCallData] = useState<any>();
  const [data, setData] = useState<any>();
  const [openTaskTab, setOpenTaskTab] = useState<boolean>(false);
  const [showFilter, setShowFilter] = useState<{ isMount: boolean; isOpen: boolean }>({
    isMount: false,
    isOpen: false,
  });
  const auth = useAppSelector((state) => state.auth);
  const sessionUser = auth.auth.id;
  const [expandedRows, setExpandedRows] = useState<undefined | any>(undefined);
  const customerCode = env.VITE_API_CUSTOMER_CODE as string;
  const [addNoteShow, setAddNoteShow] = useState(false);
  const [addFileShow, setAddFileShow] = useState(false);
  const [selectedTaskData, setSelectedTaskData] = useState<any>();
  const [showCreateDisputeDia, setShowCreateDisputeDia] = useState<boolean>(false);
  const [showCancelRequestConfirm, setShowCancelRequestConfirm] = useState(false);
  const [loadingCancelRequest, setLoadingCancelRequest] = useState(false);
  const { getServerTime } = useServerTime();
  const serverNowISO = useMemo(() => getServerTime().toISOString(), [getServerTime]);
  const durationFormatters = useMemo(() => makeDurationFormatters(t), [t]);

  const schema = yup.object({
    description: yup
      .string()
      .required(t("This field is required"))
      .min(20, t("This field accepts min {{count}} characters", { count: 20 }))
      .max(256, t("This field accepts max 256 characters")),
  });

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
    control,
    reset,
  } = useForm({
    defaultValues: {
      ...data,
    },
    resolver: yupResolver(schema),
  });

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

  const [lazyParams, setLazyParams] = useState<LazyParams>({
    first: 0,
    rows: 10,
    page: 0,
    orderBy: "DESC",
    orderByColumn: ["no"],
    sortField: "no",
    sortOrder: -1,
    filters: {},
  });

  const { callError, callLoading, finalMappedCalls, memoizedCallsTotalCount, callRefetch } = useGetCalls({
    lazyParams: lazyParams,
    filter: filter,
    setFilter: setFilter,
    callListSource: CallListSource.END_USER,
  });

  useImperativeHandle(ref, () => ({
    callRefetch,
  }));

  const [updateCallMutation, { data: updateCallData, loading: updateCallLoading, error: updateCallError }] =
    useUpdateCallMutation();

  const isDisputePeriodExpired = async (closedAt: string, timeZone: string) => {
    const formattedDateWithTimeZone = moment.utc(closedAt).tz(timeZone);

    try {
      const serverTimeResponse = await ServerTime.getServerTime();
      const now = moment.utc(serverTimeResponse.data.iso).tz(timeZone);

      const hoursDifference = now.diff(formattedDateWithTimeZone, "hours");

      return hoursDifference > 72;
    } catch (error) {
      console.error("Error getting server time:", error);

      const now = moment().tz(timeZone);
      const hoursDifference = now.diff(formattedDateWithTimeZone, "hours");
      return hoursDifference > 72;
    }
  };

  const handleDisputeClick = async (rowData: any) => {
    if (rowData?.closedAt) {
      const isExpired = await isDisputePeriodExpired(rowData.closedAt, rowData.timeZone);
      if (isExpired) {
        toast.current?.show({
          severity: "warn",
          summary: t("Warning"),
          detail: t("72 hour dispute period has passed"),
          life: 3000,
        });
        return;
      }
    }
    setShowCreateDisputeDia(true);
  };

  const issueActionTemplate = (rowData: any) => {
    const menuRef = useRef<Menu>(null);

    const menuItems = [
      {
        label: t("Add Note"),
        command: () => {
          setAddNoteShow(true);
        },
      },
      {
        label: t("Add Document"),
        command: () => {
          setAddFileShow(true);
        },
      },
      {
        label: t("Cancelled by requestor"),
        command: () => {
          setShowCancelRequestConfirm(true);
        },
      },
      ...(rowData?.closedAt !== null && !(rowData?.disputeCallConnection?.edges?.length > 0)
        ? [
            {
              label: t("DisputeButton"),
              command: () => {
                handleDisputeClick(rowData);
              },
            },
          ]
        : []),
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
            setSelectedTaskData(rowData);
          }}
          style={{ color: "white" }}
        >
          <i className="pi pi-ellipsis-h" />
        </span>
      </div>
    );
  };

  const onSort = (event: any) => {
    setLazyParams((prev: any) => {
      return { ...prev, ...event };
    });
  };

  const onPage = (event: any) => {
    setLazyParams((prev: any) => {
      return { ...prev, ...event };
    });
  };

  const onPageChange = (event: any) => {
    setLazyParams((prev: any) => {
      return { ...prev, ...event };
    });
  };

  const callNoTemplate = (rowData: any) => {
    return <span>{rowData?.code ? rowData?.code : "-"}</span>;
  };

  const createdOnTemplate = (rowData: any) => {
    return <span>{rowData?.createdAt ? convertToLocalDateTimeFromUTC(rowData?.createdAt, timeZone) : "-"}</span>;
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

  const subjectTemplate = (rowData: any) => {
    const issueRequestType = rowData?.issueRequestTypeMultiple?.[0];

    if (issueRequestType) {
      return <span>{issueRequestType?.name || "-"}</span>;
    }

    return <span>-</span>;
  };

  const statusTemplate = (rowData: any) => {
    return <span>{rowData?.currentState?.name ? rowData?.currentState?.name : "-"}</span>;
  };

  const targetResponseDurationTemplate = (rowData: any) => durationFormatters.targetResponseDuration(rowData);
  const targetFixDurationTemplate = (rowData: any) => durationFormatters.targetFixDuration(rowData);
  const remainingResponseDurationTemplate = (rowData: any) =>
    renderRemainingSla(rowData, "rspp", (language as "tr" | "en") ?? "tr", serverNowISO);
  const remainingFixDurationTemplate = (rowData: any) =>
    renderRemainingSla(rowData, "fxpp", (language as "tr" | "en") ?? "tr", serverNowISO);

  const closedOnTemplate = (rowData: any) => {
    return <span>{rowData?.closedAt ? convertToLocalDateTimeFromUTC(rowData?.closedAt, rowData?.timeZone) : "-"}</span>;
  };

  const disputeNoTemplate = (rowData: any) => {
    const disputeCode = rowData?.disputeCallConnection?.edges?.[0]?.node?.code;

    if (disputeCode) {
      return <Tag value={disputeCode} severity="danger" className="text-base py-2 px-2 font-semibold" />;
    }

    return <span>-</span>;
  };

  const handleSearchFormClose = () => {
    setShowFilter((prev) => {
      return {
        ...prev,
        isOpen: false,
      };
    });
  };

  const issueTemplate = (data: any) => {
    return (
      <div className="p-3">
        <DataTable
          value={data?.task}
          selectionMode="single"
          onSelectionChange={(e: any) => {
            setOpenTaskTab(true);
            setSelectedTaskData(e?.value);
          }}
        >
          <Column field="taskCode" header={t("Task No")}></Column>
          <Column field="createdAt" body={createdOnTemplate} header={t("Created At")}></Column>
          <Column
            field="issueRequestedBy"
            body={subjectTemplate}
            header={t("Subject")}
            style={{ width: "10%" }}
          ></Column>
          <Column field="currentState" body={statusTemplate} header={t("Status")}></Column>
          <Column field="rsppTarget" body={targetResponseDurationTemplate} header={t("Target Response Duration")}></Column>
          <Column field="fxppTarget" body={targetFixDurationTemplate} header={t("Target Fix Duration")}></Column>
          <Column field="rsppRemaining" body={remainingResponseDurationTemplate} header={t("Remaining Response Duration")}></Column>
          <Column field="fxppRemaining" body={remainingFixDurationTemplate} header={t("Remaining Fix Duration")}></Column>
          <Column field="closedAt" body={closedOnTemplate} header={t("Closed On")}></Column>
          <Column field="description" body={descriptionTemplate} header={t("Description")}></Column>
          <Column field="disputeNo" body={disputeNoTemplate} header={t("Dispute No")}></Column>
          <Column header={t("")} body={issueActionTemplate} style={{ width: "10%", textAlign: "center" }} />
        </DataTable>
      </div>
    );
  };

  const allowExpansion = (rowData: any) => {
    return rowData?.task?.length > 0;
  };

  const onSubmitRequestCancel = async (data: any) => {
    setLoadingCancelRequest(true);

    try {
      const rootCauseDescriptionUpdateNode: any = [
        {
          label: ["Task"],
          identifier: selectedTaskData?.id.toString(),
          variableName: "rootCauseDescription",
          value: data?.description,
          updateType: "rootCause",
        },
      ];

      await TaskService.updateTask(rootCauseDescriptionUpdateNode);
      await TaskService.cancelIssue({ taskId: selectedTaskData?.id });

      callRefetch();
      setShowCancelRequestConfirm(false);
      setLoadingCancelRequest(false);
      reset({ description: "" });

      toast?.current?.show({
        severity: "success",
        summary: t("Successful"),
        detail: t("Issue cancelled successfully"),
        life: 3000,
      });
    } catch (err: any) {
      setLoadingCancelRequest(false);
      toast?.current?.show({
        severity: "error",
        summary: t("Error"),
        detail: err.response ? err.response.data.message : err.message,
        life: 3000,
      });
    }
  };

  return (
    <div>
      <div className="col-12 pl-0">
        {/* <div style={{ display: "flex", justifyContent: "end" }}>
          <Button
            icon="pi pi-search"
            title={t("Search")}
            className="p-button-rounded mr-2 flex flex-row-reverse p-button-help mb-3"
            onClick={() => {
              setShowFilter({
                isMount: true,
                isOpen: true,
              });
            }}
          />
        </div> */}
        {callLoading ? (
          <div className="flex align-items-center justify-content-center w-full h-full">
            <ProgressSpinner strokeWidth="1" style={{ width: "20%", height: "20%" }} />
          </div>
        ) : (
          <DataTable
            value={finalMappedCalls || []}
            tableStyle={{
              minWidth: "50rem",
              color: "#1F8CE3",
            }}
            size="normal"
            showGridlines
            expandedRows={expandedRows}
            onRowToggle={(e) => setExpandedRows(e.data)}
            rowExpansionTemplate={issueTemplate}
            emptyMessage={t("No Data Found")}
            loading={callLoading}
            sortField={lazyParams?.sortField}
            onSort={onSort}
            rows={lazyParams.rows}
            totalRecords={memoizedCallsTotalCount}
            first={lazyParams.first}
            onPage={onPage}
            rowClassName={() => "bold-row"}
          >
            <Column expander={allowExpansion} style={{ width: "5rem" }} className="no-right-border" />
            {/* Call No */}
            <Column
              field="callNo"
              body={callNoTemplate}
              header={t("Task No")}
              style={{ width: "5%" }}
              className="no-left-border"
            ></Column>
            {/* Oluşturulma Tarihi */}
            {/* <Column field="createdAt" body={createdOnTemplate} header={t("Created At")}></Column> */}
            {/* Durum */}
            <Column field="callChannel" body={callChannelTemplate} header={t("Call Channel")}></Column>
            {/* Durum */}
            {/* <Column field="currentState" body={callStatusTemplate} header={t("Status")}></Column> */}

            {/* Description */}
            <Column field="description" body={descriptionTemplate} header={t("Description")}></Column>
            {/* Location */}
          </DataTable>
        )}
        <div>
          <Paginator
            first={lazyParams?.first}
            rows={lazyParams?.rows}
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

      {/* {selectedCallData && (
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
      )} */}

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
            setTabLabelActiveIndex={() => {}}
            handleCloseTaskTab={() => {}}
            fromHelpDesk={true}
            isClosedTask={true}
          />
        </SignumSlidingDialog>
      )}

      {showFilter.isMount && (
        <HelpDeskIssueSearch
          filter={filter}
          setFilter={setFilter}
          handleFormClose={handleSearchFormClose}
          show={showFilter.isOpen}
          tabLabel={IssueTabLabel.NewIssues}
          issueTab={false}
        />
      )}

      <AddNoteActions show={addNoteShow} setShow={setAddNoteShow} task={selectedTaskData} />

      <AddFileActions show={addFileShow} setShow={setAddFileShow} task={selectedTaskData} />

      <Suspense fallback={null}>
        <CreateDisputeCallForm
          showCreateCallDia={showCreateDisputeDia}
          setShowCreateCallDia={setShowCreateDisputeDia}
          isMyWork={true}
          callRefetch={callRefetch}
          selectedTaskData={selectedTaskData}
        />
      </Suspense>

      <SignumGeneralDialog
        title={t("Cancelled by requestor")}
        show={showCancelRequestConfirm}
        handleFormClose={() => {
          setShowCancelRequestConfirm(false);
          reset({ description: "" });
        }}
        dialogStyle={{ width: "40vw" }}
        handleSubmit={handleSubmit(onSubmitRequestCancel)}
        submitButtonLoading={loadingCancelRequest}
      >
        <div className="field col-12 md:col-12" id="ClientComponentFormDescriptionBox">
          <h5
            className="text-sm font-medium line-height-1"
            style={{ marginBottom: "0.5em" }}
            id="ClientComponentFormDescriptionTitle"
          >
            {t("Description")}
          </h5>
          <InputTextarea
            id="ClientComponentFormDescriptionInputText"
            className="required"
            autoComplete="off"
            {...register("description")}
            style={{ width: "100%" }}
            defaultValue={data?.description || ""}
            rows={7}
          />
          <p style={{ color: "red" }} id="ClientComponentFormDescriptionErrorMsg">
            {errors.description?.message}
          </p>
        </div>
      </SignumGeneralDialog>
    </div>
  );
});

export default EndUserCallsTable;
