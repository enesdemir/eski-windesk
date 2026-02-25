import React, { useEffect, useState, useMemo, useCallback } from "react";
import { Column } from "primereact/column";
import { DataTable } from "primereact/datatable";
import { Paginator } from "primereact/paginator";
import { useTranslation } from "react-i18next";
import { IssueTabLabel, TabType, TaskType } from "@/Enums/Workorder/workorder.enum";
import { OpenWorkOrder } from "@/pages/WorkOrderGraphQL/components/OpenWorkOrder";
import { SignumSlidingDialog } from "@/components/SignumComponents";
import useToast from "@/hooks/useToast";
import useGetTasks, { HelpDeskTabType, LazyParams, TaskAssignStatus } from "@/pages/HelpDesk/hooks/useGetTasks";
import { HelpDeskIssueSearch } from "@/pages/HelpDesk/components/search/HelpDeskIssueSearch";
import { Button } from "primereact/button";
import { Tooltip } from "primereact/tooltip";
import { convertToLocalDateTimeFromUTC } from "@/utils/timezone.utils";
import { IFilterIssue } from "@/pages/HelpDesk/interfaces";
import Translator from "@/components/Translater/Translater";
import { SourceModule, Customers } from "@/Enums/Common/common.enum";
import env from "@env";
import { ProgressSpinner } from "primereact/progressspinner";
import { useFeatureFlag } from "@signumtte/feature-flag-react-sdk";
import { createDurationFormatter, getTimeDifferenceDuration } from "@/utils/duration.utils";
import { useCountdown } from "@/hooks/useCountdown";
import { useServerTime } from "@/hooks/useServerTime";
import { useAppSelector } from "@/app/hook";
interface Params {
  handleRefreshTaskLists?: (createdIssue?: any, tabName?: HelpDeskTabType | TabType) => void;
  sourceModule?: SourceModule;
}

export const MyApprovalTable = ({ handleRefreshTaskLists, sourceModule }: Params) => {
  const { t } = useTranslation(["common"]);
  const { toast } = useToast();
  const language = useAppSelector((state) => state.language.language) as "tr" | "en";
  const [activeIndex, setActiveIndex] = useState(0);
  const [refetchTableData, setRefetchTableData] = useState(false);
  const [selectedTaskData, setSelectedTaskData] = useState<any>();
  const [openTaskTab, setOpenTaskTab] = useState<boolean>(false);
  const [showFilter, setShowFilter] = useState<{ isMount: boolean; isOpen: boolean }>({
    isMount: false,
    isOpen: false,
  });
  const callCenterFlag = useFeatureFlag("call_center_enable");
  const showSlaInfoInTaskList = useFeatureFlag("showSlaInfoInTaskList");

  const { getServerTime } = useServerTime();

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

  const customerCode = env.VITE_API_CUSTOMER_CODE as string;

  useEffect(() => {
    if (refetchTableData) {
      refetchTasks();
      setRefetchTableData(false);
    }
  }, [refetchTableData]);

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
    hasAssignedToUser: false,
    taskAssignStatus: TaskAssignStatus.ApproveTasks,
    filter: filter,
    setFilter: setFilter,
    helpDeskTabType: HelpDeskTabType.ApproveIssues,
    sourceModule: sourceModule,
  });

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

  const woIdTemplate = (rowData: any) => {
    return <span>{rowData?.id ? rowData?.taskCode : "-"}</span>;
  };

  const createdOnTemplate = (rowData: any) => {
    return (
      <span>{rowData?.createdAt ? convertToLocalDateTimeFromUTC(rowData?.createdAt, rowData?.timeZone) : "-"}</span>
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

  const priorityTemplate = (rowData: any) => {
    return callCenterFlag ? (
      <span>
        {rowData?.sla?.importanceLevelConnection?.edges?.[0]?.node?.name
          ? rowData?.sla?.importanceLevelConnection?.edges?.[0]?.node?.name
          : "-"}
      </span>
    ) : (
      <span>{rowData?.priority ? rowData?.priority?.name : "-"}</span>
    );
  };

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
      return <span>{rowData?.currentState?.name ? rowData?.currentState?.name : "-"}</span>;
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

  const handleSearchFormClose = () => {
    setShowFilter((prev) => {
      return {
        ...prev,
        isOpen: false,
      };
    });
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
        {tasksLoading ? (
          <div className="flex align-items-center justify-content-center w-full h-full">
            <ProgressSpinner strokeWidth="1" style={{ width: "20%", height: "20%" }} />
          </div>
        ) : (
          <DataTable
            value={finalMappedTasks || []}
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
              setSelectedTaskData(e?.value);
            }}
            emptyMessage={t("No Data Found")}
            loading={tasksLoading}
            sortField={ourWorksLazyParams?.sortField}
            onSort={onSort}
            rows={ourWorksLazyParams.rows}
            totalRecords={memoizedTasksTotalCount}
            first={ourWorksLazyParams.first}
            onPage={onPage}
          >
            {/* Talep No */}
            <Column field="taskNo" body={woIdTemplate} header={t("Task No")}></Column>
            {/* Oluşturulma Tarihi */}
            <Column field="createdAt" body={createdOnTemplate} header={t("Created At")}></Column>
            {/* Durum */}
            <Column field="currentState" body={statusTemplate} header={t("Status")}></Column>
            {showSlaInfoInTaskList &&
              [
                {
                  field: "rsppRemaining",
                  body: remainingResponseDurationTemplate,
                  header: "Remaining Response Duration",
                },
                { field: "rsppTarget", body: targetResponseDurationTemplate, header: "Target Response Duration" },
                { field: "fxppRemaining", body: remainingFixDurationTemplate, header: "Remaining Fix Duration" },
                { field: "fxppTarget", body: targetFixDurationTemplate, header: "Target Fix Duration" },
              ].map((col) => <Column key={col.field} field={col.field} body={col.body} header={t(col.header)} />)}
            {/* Subject - Definition */}
            <Column
              field="issueRequestedBy"
              body={subjectTemplate}
              header={t("Subject")}
              style={{ width: "10%" }}
            ></Column>
            {/* Description */}
            <Column
              field="description"
              body={descriptionTemplate}
              header={t("Description")}
              style={{ width: "20%" }}
            ></Column>
            {/* Location */}
            <Column
              field="requestedSpaces"
              body={locationTemplate}
              header={t("Location")}
              style={{ width: "10%" }}
            ></Column>
            {/* Assigned User */}
            <Column
              field="assignUser"
              body={assignUserTemplate}
              header={t("Assigned User")}
              style={{ width: "10%" }}
            ></Column>
            {/* Assigned Group */}
            <Column
              field="assignGroup"
              body={assignGroupTemplate}
              header={t("Assigned Group")}
              style={{ width: "10%" }}
            ></Column>
            {/* Talep Sahibi */}
            <Column
              field="requestedBy"
              body={ownerTemplate}
              header={t("Requested By")}
              style={{ width: "10%" }}
            ></Column>
            {/* Created By */}
            <Column
              field="createdBy"
              body={createdByTemplate}
              header={t("Created By")}
              style={{ width: "10%" }}
            ></Column>
            {/* Notes */}
            <Column field="notes" body={notesTemplate} header={t("Notes")}></Column>
            {showSlaInfoInTaskList &&
              [
                { field: "rsppDate", body: targetResponseDateTemplate, header: "Target Response Date" },
                { field: "rsppActualDate", body: actualResponseDateTemplate, header: "Actual Response" },
                { field: "fxppDate", body: targetFixDateTemplate, header: "Target Fix Date" },
                { field: "fxppActualDate", body: actualFixDateTemplate, header: "Actual Fix" },
              ].map((col) => <Column key={col.field} field={col.field} body={col.body} header={t(col.header)} />)}
            {/* Related Works */}
            <Column field="originatedByIn" body={relatedWorksTemplate} header={t("Related Works")}></Column>
            {/* Öncelik */}
            <Column field="priority" body={priorityTemplate} header={t("Priority")}></Column>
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
          />
        </SignumSlidingDialog>
      )}

      {showFilter.isMount && (
        <HelpDeskIssueSearch
          filter={filter}
          setFilter={setFilter}
          handleFormClose={handleSearchFormClose}
          show={showFilter.isOpen}
          tabLabel={IssueTabLabel.ApproveIssues}
          issueTab={false}
          sourceModule={sourceModule}
        />
      )}
    </div>
  );
};
