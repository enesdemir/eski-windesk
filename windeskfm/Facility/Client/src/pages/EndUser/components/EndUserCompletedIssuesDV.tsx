import React, { useEffect, useState } from "react";
import { Column } from "primereact/column";
import { DataTable } from "primereact/datatable";
import { Paginator } from "primereact/paginator";
import { useTranslation } from "react-i18next";
import { TabType, TaskType } from "@/Enums/Workorder/workorder.enum";
import { OpenWorkOrder } from "@/pages/WorkOrderGraphQL/components/OpenWorkOrder";
import { SignumSlidingDialog } from "@/components/SignumComponents";
import useToast from "@/hooks/useToast";
import useGetTasks, { HelpDeskTabType, LazyParams, TaskAssignStatus } from "../../HelpDesk/hooks/useGetTasks";
import { EndUserIssueSearch } from "./search/EndUserIssueSearch";
import { Button } from "primereact/button";
import { useSearchParams } from "react-router-dom";
import { DataView } from "primereact/dataview";
import { Tag } from "primereact/tag";
import { Notes } from "@/pages/WorkOrderGraphQL/taskTabs/TaskDetails/Notes";
import { Documents } from "@/pages/WorkOrderGraphQL/taskTabs/TaskDetails/Documents";
import { SplitButton } from "primereact/splitbutton";
import { MenuItem } from "primereact/menuitem";
import { Tooltip } from "primereact/tooltip";
import { OverlayPanel } from "primereact/overlaypanel";
import { AddFileActions, AddNoteActions } from "@/pages/WorkOrderGraphQL/tabs/MyWorks/CommonActions";
import { useDeleteNodeFromTaskMutation } from "@/graphql/mutations/workorder/workOrder.mutations.hooks";
import { convertToLocalDateTimeFromUTC } from "@/utils/timezone.utils";
import { IFilterIssue } from "@/pages/HelpDesk/interfaces";
import styles from "./TaskCard.module.css";
import { useFeatureFlag } from "@signumtte/feature-flag-react-sdk";

interface Params {
  setActiveIndex: React.Dispatch<React.SetStateAction<number>>;
  sessionUser: string;
}

export const EndUserCompletedIssuesDV = ({ setActiveIndex, sessionUser }: Params) => {
  const { t } = useTranslation(["common"]);
  const { toast } = useToast();
  const language = localStorage.getItem("i18nextLng")?.toString();
  const priorityFlag = useFeatureFlag("priority_flag");

  const [selectedTaskData, setSelectedTaskData] = useState<any>();
  const [openTaskTab, setOpenTaskTab] = useState<boolean>(false);
  const [showFilter, setShowFilter] = useState<{ isMount: boolean; isOpen: boolean }>({
    isMount: false,
    isOpen: false,
  });
  const [addFileShow, setAddFileShow] = useState<boolean>(false);
  const [addNoteShow, setAddNoteShow] = useState<boolean>(false);
  const [noteDelDia, setNoteDelDia] = useState<boolean>(false);
  const [documentDelDia, setDocumentDelDia] = useState<boolean>(false);
  const [searchParams, setSearchParams] = useSearchParams();
  const [isExpanded, setIsExpanded] = useState(false);
  const [expandedTaskId, setExpandedTaskId] = useState<number | null>(null);
  const [task, setTask] = useState<any>(null);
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
    updatedAt: null,
    closedAt: null,
    status: null,
    assignedGroup: null,
  });

  const [ourWorksLazyParams, setOurWorksLazyParams] = useState<LazyParams>({
    first: 0,
    rows: 5,
    page: 0,
    orderBy: "DESC",
    orderByColumn: ["createdAt"],
    sortField: "createdAt",
    sortOrder: -1,
    filters: {},
  });

  const [
    deleteNodeFromTaskMutation,
    {
      // data: deleteNoteData,
      loading: deleteNoteLoading,
      // error: deleteNoteError
    },
  ] = useDeleteNodeFromTaskMutation({
    variables: {
      deleteNodeFromTaskInput: [
        {
          childId: null,
          childLabel: null,
          rootId: null,
          rootLabel: null,
          variableName: null,
        },
      ],
    },
    notifyOnNetworkStatusChange: true,
  });

  useEffect(() => {
    const taskId = searchParams.get("taskId");
    if (taskId) {
      if (taskId) {
        setSelectedTaskData({
          id: +taskId,
        });
        setSearchParams("");
        setOpenTaskTab(true);
      }
    }
  }, [searchParams]);

  const items = (taskData: any): MenuItem[] => [
    {
      label: t("Add Note"),
      icon: "pi pi-comment",
      command: (task) => {
        setTask(taskData);
        setAddNoteShow(true);
      },
    },
    {
      label: t("Upload documents"),
      icon: "pi pi-image",
      command: () => {
        setTask(taskData);
        setAddFileShow(true);
      },
    },
  ];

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
    hasAssignedToUser: true,
    taskAssignStatus: TaskAssignStatus.MyTasks,
    taskFinishedStatus: true,
    filter: filter,
    setFilter: setFilter,
    helpDeskTabType: HelpDeskTabType.EndUserCompletedIssues,
    requestedBy: { referenceId: sessionUser },
  });

  const handleCloseTaskTab = () => {
    setOpenTaskTab(false);
    refetchTasks();
  };

  const handleSearchFormClose = () => {
    setShowFilter((prev) => {
      return {
        ...prev,
        isOpen: false,
      };
    });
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

  const handleExpandTaskCard = (taskId: number) => {
    setExpandedTaskId(expandedTaskId === taskId ? null : taskId); // Toggle expand/collapse
  };

  const handleDeleteNodeFromTask = async (nodeId: String, nodeLabel: String, nodeVariableName: String) => {
    let newNode: any = {};
    newNode = {
      deleteNodeFromTaskInput: [
        {
          childId: nodeId || null,
          childLabel: [nodeLabel],
          rootId: expandedTaskId?.toString(),
          rootLabel: ["Task"],
          variableName: nodeVariableName,
        },
      ],
    };

    await deleteNodeFromTaskMutation({ variables: newNode })
      .then((res: any) => {
        if (res?.errors) {
          throw res.errors;
        }
        toast?.current?.show({
          severity: "success",
          summary: t("Successful"),
          detail: t("Selected Item Deleted Successfully"),
          life: 3000,
        });

        setNoteDelDia(false);
        setIsExpanded(false);
        refetchTasks();
        setDocumentDelDia(false);
      })
      .catch((error: any) => {
        toast?.current?.show({
          severity: "error",
          summary: t("Error"),
          detail: error.response ? error.response.data.message : error.message,
        });
        setNoteDelDia(false);
        setDocumentDelDia(false);
      });
  };

  const handleRefresh = () => {
    refetchTasks();
  };

  const handleExpandMode = () => {
    setIsExpanded(!isExpanded);
  };

  const taskCardTemplate = (task: any) => {
    const priorityName = task?.priority?.name || "-";

    return (
      <div
        className="card no-gutter widget-overview-box widget-overview-box-1 grid w-full h-fulls ml-2 mb-4"
        key={task?.id}
        onClick={() => {
          handleExpandTaskCard(task?.id);
        }}
        style={{ cursor: "pointer" }}
      >
        <div className="col-10">
          <div>
            {task?.taskCode ? (
              <div className="text-xl	">
                <div className="font-semibold	overview-title ml-0">{task?.taskCode}</div>
                <div>{task?.name}</div>
              </div>
            ) : (
              <div className="overview-title ml-0">{task?.name}</div>
            )}
            {priorityFlag ? <div className={`${styles.lineClamp} mt-2`}>{`${t("Priority")}: ${priorityName}`}</div> : null}
            <div className={`${styles.lineClamp} mt-2`}>{task?.description}</div>
            <div
              className={`${styles.lineClamp} mt-2`}
            >{`${convertToLocalDateTimeFromUTC(task?.closedAt, task?.timeZone)} (${t("Closed On")})`}</div>
          </div>
          {expandedTaskId === task.id && (
            <div
              onClick={(e) => {
                e.stopPropagation();
              }}
              style={{ cursor: "auto" }}
            >
              <div className="bg-teal-50 mt-3 border-round-lg">
                <div className="pt-2 pl-2 pb-1">
                  <h6>{t("Notes")}</h6>
                  <Notes
                    taskData={task}
                    loading={tasksLoading}
                    handleDeleteNodeFromTask={handleDeleteNodeFromTask}
                    delDia={noteDelDia}
                    setDelDia={setNoteDelDia}
                    deleteNodeLoading={deleteNoteLoading}
                  />
                </div>
              </div>

              <div className="bg-teal-50 mt-3 border-round-lg">
                <div className="pt-2 pl-2 pb-1">
                  <h6>{t("Documents")}</h6>
                  <Documents
                    taskData={task}
                    loading={tasksLoading}
                    handleDeleteNodeFromTask={handleDeleteNodeFromTask}
                    delDia={documentDelDia}
                    setDelDia={setDocumentDelDia}
                    deleteNodeLoading={deleteNoteLoading}
                  />
                </div>
              </div>

              <div className="bg-teal-50 mt-3 border-round-lg">
                <div className="pt-2 pl-2 pb-1">
                  <h6>{t("Root Cause")}</h6>
                  <ul className="list-none pl-1">
                    {task.rootCauses?.map((item: any, index: number) => <li key={index}>{item.rootCausesName}</li>)}
                  </ul>
                </div>
              </div>
              <div className="bg-teal-50 mt-3 border-round-lg">
                <div className="pt-2 pl-2 pb-1">
                  <h6>{t("Root Cause Description")}</h6>
                  <div>{task?.rootCauseDescription}</div>
                </div>
              </div>
            </div>
          )}
        </div>
        <div className=" col-2 flex justify-content-end">
          <div style={{ flexDirection: "column", display: "flex" }}>
            <Tooltip target=".status-tooltip" className="bg-blue-300 border-round-xl" />
            <Tag
              className="status-tooltip bg-teal-200"
              value={task?.currentState?.name || "-"}
              style={{
                minHeight: "4vh", minWidth: "10vh",
                lineHeight: "normal", display: "inline-flex",
                alignItems: "center", padding: "0.5vh 1vh",
                whiteSpace: "normal"
              }}
              rounded
              data-pr-tooltip={t("Status")}
            ></Tag>

            <Tooltip target=".attachment-tool-tip" className="bg-blue-300 border-round-xl" />

            <SplitButton
              buttonClassName="attachment-tool-tip bg-blue-100 border-none border-round-left-3xl	mt-3 bg-yellow-300"
              menuButtonClassName="bg-blue-100 border-none	border-round-right-3xl mt-3 bg-yellow-300 cursor-pointer"
              icon="pi pi-paperclip"
              data-pr-tooltip="Upload Attachment"
              model={items(task)}
              rounded
              onClick={(e) => {
                console.log(e);
              }}
            />
            <Button
              icon={expandedTaskId === task.id ? "pi pi-chevron-up " : "pi pi-chevron-down"}
              rounded
              text
              aria-label="Filter"
              size="large"
              tooltip={expandedTaskId === task.id ? t("Collapse") : t("Expand")}
              className="mt-2"
              style={{ alignSelf: "center" }}
              onClick={() => {
                handleExpandTaskCard(task?.id);
              }}
            />
          </div>
        </div>
      </div>
    );
  };

  return (
    <div>
      <div className="col-12 pl-0">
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

        <DataView
          value={finalMappedTasks}
          itemTemplate={taskCardTemplate}
          loading={tasksLoading}
          onClick={handleExpandMode}
        />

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
            rowsPerPageOptions={[5, 10, 20]}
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
          />
        </SignumSlidingDialog>
      )}

      {showFilter.isMount && (
        <EndUserIssueSearch
          filter={filter}
          setFilter={setFilter}
          handleFormClose={handleSearchFormClose}
          show={showFilter.isOpen}
          tabName={TabType.MyWorks}
          issueTab={true}
        />
      )}

      <AddFileActions show={addFileShow} setShow={setAddFileShow} task={task} handleRefresh={handleRefresh} />
      <AddNoteActions show={addNoteShow} setShow={setAddNoteShow} task={task} handleRefresh={handleRefresh} />
    </div>
  );
};
