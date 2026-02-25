import { SignumGeneralDialog } from "@/components/SignumComponents/SignumGeneralDialog";
import { Column } from "primereact/column";
import { DataTable } from "primereact/datatable";
import useGetTasks, { HelpDeskTabType, LazyParams } from "@/pages/HelpDesk/hooks/useGetTasks";
import { TaskType } from "@/Enums/Workorder/workorder.enum";
import { useEffect, useRef, useState } from "react";
import { IFilterIssue } from "@/pages/HelpDesk/interfaces";
import { Tag } from "primereact/tag";
import { useTranslation } from "react-i18next";
import { Button } from "primereact/button";
import { convertToLocalDateTimeFromUTC } from "@/utils/timezone.utils";
import { SourceModule } from "@/Enums/Common/common.enum";
import { PreviousIssueSearch } from "../search/previousIssue/PreviousIssueSearch";
import { SignumConfirmDialog, SignumSlidingDialog } from "@/components/SignumComponents";
import { OpenWorkOrder } from "@/pages/WorkOrderGraphQL/components/OpenWorkOrder";
import { Menu } from "primereact/menu";
import useToast from "@/hooks/useToast";
import { useAppSelector } from "@/app/hook";
import { AddNoteActionsForCallIssue } from "./AddNoteActionsForCallIssue";
import { useCreateCallMutation, useUpdateCallMutation } from "@/graphql/mutations/workorder/call.mutations.hooks";
import { CallChannel, CallDirection, CallResultCode, CallStatus } from "@/graphql/types/workorder.types.d";
import TaskService from "@/services/tasks";
import { useForm } from "react-hook-form";
import * as yup from "yup";
import { yupResolver } from "@hookform/resolvers/yup";
import { InputTextarea } from "primereact/inputtextarea";

interface CurrentCall {
  uid: string;
  code: string;
  status: string;
  channel: string;
  resultCode: string;
}

interface Params {
  callUserReferenceId: string;
  open: boolean;
  onClose: () => void;
  currentCall: CurrentCall;
  setCurrentCall: React.Dispatch<React.SetStateAction<CurrentCall>>;
  phoneCallData?: any;
}

export const PreviousIssuesDialog = ({
  callUserReferenceId,
  open,
  onClose,
  currentCall,
  setCurrentCall,
  phoneCallData,
}: Params) => {
  const { t } = useTranslation(["common"]);
  const op = useRef<any>(null);
  const { toast } = useToast();
  const [data, setData] = useState<any>();
  const [selectedTaskData, setSelectedTaskData] = useState<any>();
  const [openTaskTab, setOpenTaskTab] = useState<boolean>(false);
  const [addNoteShow, setAddNoteShow] = useState(false);
  const authUser = useAppSelector((state) => state?.auth?.auth?.id);
  const [showCancelRequestConfirm, setShowCancelRequestConfirm] = useState(false);
  const [loadingCancelRequest, setLoadingCancelRequest] = useState(false);
  const [showFilter, setShowFilter] = useState<{ isMount: boolean; isOpen: boolean }>({
    isMount: false,
    isOpen: false,
  });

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

  const [createCallMutation, { data: createCallData, loading: createCallLoading, error: createCallError }] =
    useCreateCallMutation();

  const [updateCallMutation, { data: updateCallData, loading: updateCallLoading, error: updateCallError }] =
    useUpdateCallMutation();

  const {
    tasksError,
    tasksLoading,
    memoizedTaskIDsAndStateIDs,
    finalMappedTasks,
    memoizedTasksTotalCount,
    refetchTasks,
    taskIDsAndStateIDsError,
  } = useGetTasks({
    taskTypes: [TaskType.Issue],
    lazyParams: ourWorksLazyParams,
    hasAssignedToUser: undefined,
    // taskAssignStatus: TaskAssignStatus.MyTasks,
    filter: filter,
    setFilter: setFilter,
    requestedBy: { referenceId: callUserReferenceId },
    taskFinishedStatus: false,
    helpDeskTabType: HelpDeskTabType.PreviousIssues,
  });

  const handleCloseTaskTab = () => {
    setOpenTaskTab(false);
    refetchTasks();
  };

  useEffect(() => {
    if (open) {
      refetchTasks();
    }
  }, [open]);

  const mainStatusTemplate = (rowData: any) => {
    if (
      rowData?.taskFinishedStatus === null ||
      rowData?.taskFinishedStatus === undefined ||
      rowData?.taskFinishedStatus === false
    ) {
      return <Tag severity="success" value={t("Open")} />;
    } else if (rowData?.taskFinishedStatus === true) {
      return <Tag value={t("Closed")} style={{ backgroundColor: "#bdbdbd", color: "#333" }} />;
    }
  };

  const statusTemplate = (rowData: any) => {
    return <p>{rowData?.currentState?.name || "-"}</p>;
  };

  const spaceTemplate = (rowData: any) => {
    return <p>{rowData?.requestedSpaces?.[0]?.space?.name || "-"}</p>;
  };

  const requestTypeTemplate = (rowData: any) => {
    const issueRequestType = rowData?.issueRequestTypeMultiple?.[0];

    if (issueRequestType) {
      return <span>{issueRequestType?.name || "-"}</span>;
    }

    return <span>-</span>;
  };

  const createdOnTemplate = (rowData: any) => {
    return (
      <span>{rowData?.createdAt ? convertToLocalDateTimeFromUTC(rowData?.createdAt, rowData?.timeZone) : "-"}</span>
    );
  };

  const closedOnTemplate = (rowData: any) => {
    return <span>{rowData?.closedAt ? convertToLocalDateTimeFromUTC(rowData?.closedAt, rowData?.timeZone) : "-"}</span>;
  };

  const closedCodeTemplate = (rowData: any) => {
    return <p>{rowData?.rootCauses?.[0]?.rootCausesName || "-"}</p>;
  };

  const countTemplate = () => {
    const counts = t("Showing {first} to {last} of {totalRecords} records");
    return tasksLoading === true ? "Loading..." : counts;
  };

  const onPage = (event: any) => {
    setOurWorksLazyParams &&
      setOurWorksLazyParams((prev: any) => ({
        ...prev,
        first: event.first,
        rows: event.rows,
        page: event.page,
        sortField: event.sortField,
        sortOrder: event.sortOrder,
      }));
  };

  const onSort = (event: any) => {
    setOurWorksLazyParams &&
      setOurWorksLazyParams((prev: any) => ({
        ...prev,
        first: event.first,
        rows: event.rows,
        page: event.page,
        sortField: event.sortField,
        sortOrder: event.sortOrder,
      }));
  };

  const handleSearchFormClose = () => {
    setShowFilter((prev) => {
      return {
        ...prev,
        isOpen: false,
      };
    });
  };

  const actionsTemplate = (rowData: any) => {
    const menuRef = useRef<Menu>(null);

    const menuItems = [
      {
        label: t("Link / Request Information"),
        command: () => {
          setSelectedTaskData(rowData);
          setAddNoteShow(true);
        },
      },
      {
        label: t("Cancelled by requestor"),
        command: () => {
          setSelectedTaskData(rowData);
          setShowCancelRequestConfirm(true);
        },
      },
      {
        label: t("Request Feedback"),
        command: () => {
          console.log("Request Feedback clicked");
        },
      },
      {
        label: t("Create Complaint"),
        command: () => {
          console.log("Create Complaint clicked");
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

  const followUp = (rowData: any) => {
    // Eğer call yok ise yeni call oluştur
    if (!currentCall.uid || currentCall.resultCode === CallResultCode.GivenInfo) {
      createCallMutation({
        variables: {
          createCallInput: {
            taskId: rowData?.id.toString(),
            requestedBy: [
              {
                id: callUserReferenceId,
                label: ["User"],
              },
            ],
            createdBy: [{ id: authUser, label: ["User"] }],
            ANI: phoneCallData?.ani,
            DNIS: phoneCallData?.dnis,
            IVRDigits: phoneCallData?.ivrdigits,
            callCode: phoneCallData?.callercode,
            channel: CallChannel.Phone,
            direction: CallDirection.Inbound,
            resultCode: CallResultCode.Solved,
            status: CallStatus.Open,
            voiceRecordId: phoneCallData?.callid,
          },
        },
      }).then((res) => {
        const newCallData = res?.data?.createCall?.[0];
        setCurrentCall((prev) => ({
          ...prev,
          uid: newCallData?.uid || "",
          code: newCallData?.code || "",
          status: newCallData?.status || "",
          channel: newCallData?.channel || "",
          resultCode: newCallData?.resultCode || "",
        }));
        refetchTasks();

        toast.current?.show({
          severity: "success",
          summary: t("Successful"),
          detail: `${res?.data?.createCall?.[0]?.code} ` + t("created successfully"),
          life: 3000,
        });

        toast.current?.show({
          severity: "success",
          summary: t("Successful"),
          detail: t("Connection created successfully"),
          life: 3000,
        });
      });
    }

    // Eğer call var ise ilişki kur
    if (currentCall.uid && currentCall.resultCode !== CallResultCode.GivenInfo) {
      if (currentCall.resultCode === CallResultCode.LineCut || currentCall.resultCode === CallResultCode.WrongCall) {
        toast.current?.show({
          severity: "warn",
          summary: t("Warning"),
          detail: t("Can not link with Line Cut or Wrong Call calls"),
          life: 3000,
        });
        return;
      }
      if (rowData.call.some((call: any) => call.uid === currentCall.uid)) {
        toast.current?.show({
          severity: "info",
          summary: t("Info"),
          detail: t("It has a relationship with this call record"),
          life: 3000,
        });
        return;
      }
      updateCallMutation({
        variables: {
          updateCallInput: {
            uid: currentCall.uid,
            taskId: rowData?.id?.toString(),
            isRepeatCall: true,
          },
        },
      }).then((res) => {
        refetchTasks();
        toast.current?.show({
          severity: "success",
          summary: t("Successful"),
          detail: t("Connection created successfully"),
          life: 3000,
        });
      });
    }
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

      refetchTasks();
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
    <SignumGeneralDialog show={open} onHide={onClose} title={t("Previous Records")} dialogStyle={{ width: "60vw" }}>
      <div style={{ display: "flex", justifyContent: "end" }}>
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
      </div>
      <DataTable
        value={finalMappedTasks}
        loading={tasksLoading}
        paginator
        rows={ourWorksLazyParams?.rows}
        first={ourWorksLazyParams?.first}
        rowsPerPageOptions={[10, 25, 50]}
        currentPageReportTemplate={countTemplate()}
        totalRecords={memoizedTasksTotalCount || 0}
        paginatorTemplate="CurrentPageReport FirstPageLink PrevPageLink PageLinks NextPageLink LastPageLink RowsPerPageDropdown"
        lazy={true}
        onPage={onPage}
        onSort={onSort}
        sortOrder={ourWorksLazyParams?.sortOrder === 1 ? 1 : -1}
        sortField={ourWorksLazyParams?.sortField}
        showGridlines
        emptyMessage={t("items not found")}
        selectionMode="single"
        onSelectionChange={(e: any) => {
          setTimeout(() => window.scrollTo({ top: 0, left: 0, behavior: "smooth" }), 60);
          setOpenTaskTab(true);
          setSelectedTaskData(e?.value);
        }}
      >
        <Column field="taskCode" header={t("Task No")} sortable />
        <Column header={t("Main Status")} body={mainStatusTemplate} />
        <Column header={t("Status")} body={statusTemplate} />
        <Column field="requestedSpaces" header={t("Location")} body={spaceTemplate} />
        <Column field="requestType" header={t("Search Reason")} body={requestTypeTemplate} />
        <Column field="createdAt" body={createdOnTemplate} header={t("Created At")}></Column>
        <Column field="closedAt" body={closedOnTemplate} header={t("Closed On")}></Column>
        <Column field="closedCode" body={closedCodeTemplate} header={t("Closed Code")}></Column>
        <Column header={t("")} body={actionsTemplate} style={{ width: "10%", textAlign: "center" }} />
      </DataTable>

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
            handleCloseTaskTab={handleCloseTaskTab}
            fromHelpDesk={true}
            isClosedTask={true}
          />
        </SignumSlidingDialog>
      )}

      {showFilter.isMount && (
        <PreviousIssueSearch
          filter={filter}
          setFilter={setFilter}
          handleFormClose={handleSearchFormClose}
          show={showFilter.isOpen}
          tabLabel={""}
          issueTab={false}
          sourceModule={SourceModule.HelpDesk}
        />
      )}

      <AddNoteActionsForCallIssue
        show={addNoteShow}
        setShow={(val) => {
          setAddNoteShow(val);
          if (!val) setSelectedTaskData(null);
        }}
        task={selectedTaskData}
        followUp={followUp}
        title="Link / Request Information"
      />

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
    </SignumGeneralDialog>
  );
};
