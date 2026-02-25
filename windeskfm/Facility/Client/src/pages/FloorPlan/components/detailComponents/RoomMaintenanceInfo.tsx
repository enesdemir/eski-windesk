import { DataView } from "primereact/dataview";
import { CSSProperties, useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { Notes } from "@/pages/WorkOrderGraphQL/taskTabs/TaskDetails/Notes";
import { Documents } from "@/pages/WorkOrderGraphQL/taskTabs/TaskDetails/Documents";

import { SplitButton } from "primereact/splitbutton";
import { Tag } from "primereact/tag";
import { Tooltip } from "primereact/tooltip";
import { GradientDiv } from "./RoomGeneralInfo";
import useGetTasks, { LazyParams } from "../../../HelpDesk/hooks/useGetTasks";
import { TabType, TaskType } from "@/Enums/Workorder/workorder.enum";
import { IFilter } from "@/pages/WorkOrderGraphQL/interfaces";
import { useDeleteNodeFromTaskMutation } from "@/graphql/mutations/workorder/workOrder.mutations.hooks";
import useToast from "@/hooks/useToast";
import { Paginator } from "primereact/paginator";
import { MenuItem } from "primereact/menuitem";
import { AddFileActions, AddNoteActions } from "@/pages/WorkOrderGraphQL/tabs/MyWorks/CommonActions";
import { IFilterIssue } from "@/pages/HelpDesk/interfaces";

interface Params {
  selectedRoom: any;
}

export const RoomMaintenanceInfo = ({ selectedRoom }: Params) => {
  const { t } = useTranslation(["common"]);
  const { toast } = useToast();

  const [task, setTask] = useState<any>(null);
  const [addFileShow, setAddFileShow] = useState<boolean>(false);
  const [addNoteShow, setAddNoteShow] = useState<boolean>(false);
  const [expandedTaskId, setExpandedTaskId] = useState<number | null>(null);
  const [isExpanded, setIsExpanded] = useState(false);
  const [noteDelDia, setNoteDelDia] = useState<boolean>(false);
  const [documentDelDia, setDocumentDelDia] = useState<boolean>(false);
  const [filter, setFilter] = useState<IFilterIssue>({
    taskCode: "",
    summary: "",
    requestedSpaces: selectedRoom?.id.toString(),
    requestedBy: null,
    priority: null,
    workspace: null,
    assignedUser: null,
    taskType: null,
    tabType: "",
    issueRequestType: null,
    issueRequestTypeKeys: null,
    createdAt: null,
    closedAt: null,
    status: null,
  });

  const [ourWorksLazyParams, setOurWorksLazyParams] = useState<LazyParams>({
    first: 0,
    rows: 8,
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
    setFilter({ ...filter, requestedSpaces: selectedRoom?.id.toString() });
    console.log("refetch");
  }, [selectedRoom]);

  const {
    tasksError,
    tasksLoading,
    memoizedTaskIDsAndStateIDs,
    memoizedTasks,
    memoizedTasksTotalCount,
    refetchTasks,
    taskIDsAndStateIDsError,
  } = useGetTasks({
    taskTypes: [TaskType.Fault, TaskType.Maintenance],
    lazyParams: ourWorksLazyParams,
    hasAssignedToUser: undefined,
    // taskAssignStatus: TaskAssignStatus.MyTasks,
    filter: filter,
    setFilter: setFilter,
    // requestedBy: { referenceId: sessionUser },
  });

  const handleRefresh = () => {
    refetchTasks();
  };

  console.log("memoizedTasks************", memoizedTasks);

  const onPageChange = (event: any) => {
    setOurWorksLazyParams((prev: any) => {
      return { ...prev, ...event };
    });
  };

  const handleExpandTaskCard = (taskId: number) => {
    setExpandedTaskId(expandedTaskId === taskId ? null : taskId); // Toggle expand/collapse
  };

  const handleExpandMode = () => {
    setIsExpanded(!isExpanded);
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
        refetchTasks();
      });
  };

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

  const taskCardTemplate = (task: any) => {
    const lineClampStyle: CSSProperties = {
      display: "-webkit-box",
      WebkitLineClamp: 2, // Correctly typed for TypeScript
      WebkitBoxOrient: "vertical", // Correctly typed for TypeScript
      overflow: "hidden",
      textOverflow: "ellipsis",
      whiteSpace: "normal",
    };

    // blue50: #f4fafe
    // blue100: #cae6fc
    // blue200: #a0d2fa

    // red50: #fef6f5
    // red100: #fcd2cf
    // red200: #faaea9
    return (
      <div
        className="p-2 border-round-lg my-1 grid w-full h-full bg-bluegray-50"
        // className="card no-gutter widget-overview-box widget-overview-box-1 grid w-full h-fulls ml-2 mb-4"
        key={task?.id}
        onClick={() => {
          handleExpandTaskCard(task?.id);
        }}
        style={{
          cursor: "pointer",
          marginLeft: "0.1vh",
          borderLeft:
            task?.taskType === "Fault Task Type"
              ? "5px solid #faaea9"
              : task?.taskType === "Maintenance Task Type"
                ? "5px solid #a0d2fa"
                : "", // Adjust width and color of the border here
          padding: "16px", // Optional padding inside the div
          backgroundColor: "#fff", // Optional background color
        }}
      >
        <div className="col-12">
          <div style={{ display: "flex", flexDirection: "row" }}>
            <div className="col-6">
              <div className="text-l font-bold">{task?.taskCode}</div>
              <div className="text-l font-bold">{task?.name}</div>
              {/* <div className={`${styles.lineClamp}`}>{task?.description}</div>
               */}
              {/* <div style={!isExpanded ? lineClampStyle : {}}>
              {task?.description}
            </div> */}
            </div>
            {/* <div className=" col-2 flex justify-content-end" style={{backgroundColor:"red"}}> */}
            <div className="col-6" style={{ flexDirection: "row", display: "flex" }}>
              <Tooltip target=".attachment-tool-tip" className="bg-blue-300 border-round-xl" />
              <SplitButton
                buttonClassName="attachment-tool-tip bg-blue-100 border-none border-round-left-3xl	bg-yellow-300"
                menuButtonClassName="bg-blue-100 border-none	border-round-right-3xl  bg-yellow-300 cursor-pointer mr-1"
                icon="pi pi-paperclip"
                data-pr-tooltip="Upload Attachment"
                model={items(task)}
                rounded
                style={{ maxWidth: "8vh" }}
              />

              <Tooltip target=".status-tooltip" className="bg-blue-300 border-round-xl" />
              <Tag
                // className="surface-ground text-black-alpha-60 border-200	border-1	 "
                value={task?.currentState?.name || "-"}
                style={{ minWidth: "8vh" }}
                rounded
                data-pr-tooltip={t("Status")}
                className="status-tooltip bg-teal-200"
              ></Tag>

              {/* <Button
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
            /> */}
            </div>
            {/* </div> */}
          </div>
          {expandedTaskId === task.id && (
            <div
              onClick={(e) => {
                e.stopPropagation();
              }}
              style={{ cursor: "auto" }}
            >
              <div className="my-1">{task?.description}</div>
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
            </div>
          )}
        </div>
      </div>
    );
  };

  return (
    <div>
      <div className="text-800 font-bold text-2xl my-1 	">{t("Maintenance List of", { name: selectedRoom?.name })} </div>
      <GradientDiv />

      <DataView
        value={memoizedTasks}
        // value={mockedValue}
        itemTemplate={taskCardTemplate}
        loading={tasksLoading}
        // loading={false}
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
          rowsPerPageOptions={[10, 25, 50]}
        />
      </div>
      <AddFileActions show={addFileShow} setShow={setAddFileShow} task={task} handleRefresh={handleRefresh} />
      <AddNoteActions show={addNoteShow} setShow={setAddNoteShow} task={task} handleRefresh={handleRefresh} />
    </div>
  );
};
