import React, { useEffect, useState } from "react";
import { Column } from "primereact/column";
import { DataTable } from "primereact/datatable";
import { Paginator } from "primereact/paginator";
import { useTranslation } from "react-i18next";
import { IssueTabLabel, TabType, TaskType } from "@/Enums/Workorder/workorder.enum";
import { SignumSlidingDialog } from "@/components/SignumComponents";
import useToast from "@/hooks/useToast";
//import useGetTasks, { HelpDeskTabType, LazyParams, TaskAssignStatus } from "../hooks/useGetTasks";
import { TaskSearch } from "./components/search/search-for-all-task-type/TaskSearch";
import { Button } from "primereact/button";
import { convertToLocalDateTimeFromUTC } from "@/utils/timezone.utils";
import { IFilterTask } from "./components/search/search-for-all-task-type/interfaces";
import Translator from "@/components/Translater/Translater";
import { Customers, SourceModule } from "@/Enums/Common/common.enum";
import env from "@env";
import { ProgressSpinner } from "primereact/progressspinner";
import { useFeatureFlag } from "@signumtte/feature-flag-react-sdk";
import useGetTasks, { HelpDeskTabType, LazyParams, TaskAssignStatus } from "./hooks/useGetTasks";
import WorkFlowStateGroups from "./components/WorkFlowStateGroups/WorkFlowStateGroups";
import TaskService from "@/services/tasks";

interface Params {
  setActiveIndex: React.Dispatch<React.SetStateAction<number>>;
  refetchTableData: boolean;
  setRefetchTableData: React.Dispatch<React.SetStateAction<boolean>>;
  handleRefreshTaskLists?: (createdIssue?: any, tabName?: HelpDeskTabType | TabType) => void;
  sourceModule?: SourceModule;
  newlyCreatedIssue: any;
  setNewlyCreatedIssue: React.Dispatch<React.SetStateAction<any>>;
}

export const TaskOperationPage = ({
  setActiveIndex,
  refetchTableData,
  setRefetchTableData,
  handleRefreshTaskLists,
  sourceModule,
  newlyCreatedIssue,
  setNewlyCreatedIssue,
}: Params) => {
  const { t } = useTranslation(["common"]);
  const { toast } = useToast();
  const language = localStorage.getItem("i18nextLng")?.toString();
const [selectedGroup, setSelectedGroup] = useState<string>("");
  const [selectedTaskData, setSelectedTaskData] = useState<any>();
  const [openTaskTab, setOpenTaskTab] = useState<boolean>(false);
  const [showFilter, setShowFilter] = useState<{ isMount: boolean; isOpen: boolean }>({
    isMount: false,
    isOpen: false,
  });

  const customerCode = env.VITE_API_CUSTOMER_CODE as string;
  const callCenterFlag = useFeatureFlag("call_center_enable");

  const [filter, setFilter] = useState<IFilterTask>({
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

  useEffect(() => {
    if (newlyCreatedIssue) {
      setSelectedTaskData(newlyCreatedIssue);
      setOpenTaskTab(true);
      setNewlyCreatedIssue(null); // Reset after opening
    }
  }, [newlyCreatedIssue]);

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

    finalMappedTasks,
    memoizedTasksTotalCount,
    refetchTasks,

  } = useGetTasks({
    taskTypes: [TaskType.Issue, TaskType.Fault, TaskType.Maintenance, TaskType.Support, TaskType.AdditionalSupport],
    lazyParams: ourWorksLazyParams,
    hasAssignedToUser: false,
    taskAssignStatus: TaskAssignStatus.OurTasks,
    filter: filter,
    setFilter: setFilter,
    helpDeskTabType: HelpDeskTabType.OurIssues,
    sourceModule: sourceModule,
  });


    const handleSave:any = () => {
      if (!selectedGroup) {
        alert("Lütfen bir grup seçin.");
        return;
      }
      saveGroup(selectedGroup);
    };
  
    const saveGroup = async (groupId: string) => {
      TaskService.changeUserGroupOfTask({ identifier: selectedTaskData?.id.toString(), label: ['Task'], identifier_target: groupId?.toString() })
        .then(async () => {
          toast?.current?.show({
            severity: "success",
            summary: t("Successful"),
            detail: t("Task updated successfully"),
            life: 3000,
          });
          setOpenTaskTab(false);
          refetchTasks();
        })
        .catch((err) => {
          toast?.current?.show({
            severity: "error",
            summary: t("Error"),
            detail: err.response ? err.response.data.message : err.message,
            life: 3000,
          });
        });
    };
  
  
  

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
    return customerCode === Customers.AlHakeem ? (
      <Translator text={rowData?.description ? rowData?.description : "-"}></Translator>
    ) : (
      <span>{rowData?.description ? rowData?.description : "-"}</span>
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
    return <span>{rowData?.currentState?.name ? rowData?.currentState?.name : "-"}</span>;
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
            {/* Talep Sahibi */}
            <Column
              field="requestedBy"
              body={ownerTemplate}
              header={t("Requested By")}
              style={{ width: "10%" }}
            ></Column>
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
            {/* Öncelik */}
            <Column field="priority" body={priorityTemplate} header={t("Priority")}></Column>
            {/* Summary */}
            {/* <Column field="name" body={woNameTemplate} header={t("Summary")} style={{ width: "10%" }}></Column> */}
            {/* Talep Türü */}
            {/* <Column field="taskType" body={woTaskTypeTemplate} header={t("Task Type")} style={{ width: "10%" }}></Column> */}

            <Column
              field="assignGroup"
              body={assignGroupTemplate}
              header={t("Assigned Group")}
              style={{ width: "10%" }}
            ></Column>

            <Column
              field="assignUser"
              body={assignUserTemplate}
              header={t("Assigned User")}
              style={{ width: "10%" }}
            ></Column>

            {/* Created By */}
            <Column
              field="createdBy"
              body={createdByTemplate}
              header={t("Created By")}
              style={{ width: "10%" }}
            ></Column>

            {/* Related Works */}
            <Column field="originatedByIn" body={relatedWorksTemplate} header={t("Related Works")}></Column>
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
          handleSubmit={handleSave}
          modal={false}
          dialogStyle={{ width: "35%", height: "35%" }}
          onHide={() => {
            setSelectedTaskData(null);
          }}
        >
          {/* <OpenWorkOrder
            task={selectedTaskData}
            setTabLabelActiveIndex={setActiveIndex}
            handleCloseTaskTab={handleCloseTaskTab}
            fromHelpDesk={true}
            handleRefreshTaskLists={handleRefreshTaskLists}
            sourceModule={sourceModule}
          /> */}

          <WorkFlowStateGroups
            taskId={selectedTaskData?.id}
            selectedGroup={selectedGroup}
            setSelectedGroup={setSelectedGroup}
            taskCode={selectedTaskData?.taskCode}
          />


        </SignumSlidingDialog>
      )}

      {showFilter.isMount && (
        <TaskSearch
          filter={filter}
          setFilter={setFilter}
          handleFormClose={handleSearchFormClose}
          show={showFilter.isOpen}
          tabLabel={IssueTabLabel.OurIssues}
          issueTab={false}
          sourceModule={sourceModule}
        />
      )}
    </div>
  );
};
export default TaskOperationPage;