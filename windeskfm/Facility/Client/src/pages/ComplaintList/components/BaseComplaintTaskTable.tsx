import React, { useEffect, useState } from "react";
import { Column } from "primereact/column";
import { DataTable } from "primereact/datatable";
import { Paginator } from "primereact/paginator";
import { useTranslation } from "react-i18next";
import { ComplaintTabLabel, IssueTabLabel, TabLabel, TabType, TaskType } from "@/Enums/Workorder/workorder.enum";
import { OpenWorkOrder } from "@/pages/WorkOrderGraphQL/components/OpenWorkOrder";
import { SignumSlidingDialog } from "@/components/SignumComponents";
import useToast from "@/hooks/useToast";
import useGetComplaintTasks, { LazyParams, TaskAssignStatus } from "../hooks/useGetComplaintTasks";
import { ComplaintSearchPanel } from "./search/ComplaintSearchPanel";
import { Button } from "primereact/button";
import { IFilterIssue } from "../interfaces";
import env from "@env";
import { ProgressSpinner } from "primereact/progressspinner";
import { useFeatureFlag } from "@signumtte/feature-flag-react-sdk";
import { createDurationFormatter } from "@/utils/duration.utils";
import { useServerTime } from "@/hooks/useServerTime";
import { useAppSelector } from "@/app/hook";
import {
  woIdTemplate,
  createdOnTemplate,
  closedOnTemplate,
  woTaskTypeTemplate,
  woNameTemplate,
  ownerTemplate,
  locationTemplate,
  createPriorityTemplate,
  createDescriptionTemplate,
  assignUserTemplate,
  assignGroupTemplate,
  statusTemplate,
  approveStatusTemplate,
  createdByTemplate,
  notesTemplate,
  subjectTemplate,
  relatedWorksTemplate,
} from "../utils/complaintTaskTableUtils";
import { HelpDeskTabType } from "@/pages/HelpDesk/hooks/useGetTasks";

interface BaseIdCardTableProps {
  setActiveIndex: React.Dispatch<React.SetStateAction<number>>;
  refetchTableData?: boolean;
  setRefetchTableData: React.Dispatch<React.SetStateAction<boolean>>;
  handleRefreshTaskLists?: (createdIssue?: any, tabName?: HelpDeskTabType | TabType) => void;
  newlyCreatedIssue?: any;
  setNewlyCreatedIssue?: React.Dispatch<React.SetStateAction<any>>;

  // Table specific props
  taskTypes: TaskType[];
  hasAssignedToUser?: boolean;
  taskAssignStatus?: TaskAssignStatus;
  taskFinishedStatus?: boolean;
  tabLabel: TabLabel | ComplaintTabLabel;
  showApproveStatus?: boolean;
  showClosedAtColumn?: boolean;
  isClosedTask?: boolean;
}

export const BaseComplaintTaskTable: React.FC<BaseIdCardTableProps> = ({
  setActiveIndex,
  refetchTableData,
  setRefetchTableData,
  handleRefreshTaskLists,
  newlyCreatedIssue,
  setNewlyCreatedIssue,
  taskTypes,
  hasAssignedToUser,
  taskAssignStatus,
  taskFinishedStatus,
  tabLabel,
  showApproveStatus = false,
  showClosedAtColumn = false,
  isClosedTask = false,
}) => {
  const { t } = useTranslation(["common"]);
  const { toast } = useToast();
  const language = useAppSelector((state) => state.language.language) as "tr" | "en";

  const [selectedTaskData, setSelectedTaskData] = useState<any>();
  const [openTaskTab, setOpenTaskTab] = useState<boolean>(false);
  const customerCode = env.VITE_API_CUSTOMER_CODE as string;
  const callCenterFlag = useFeatureFlag("call_center_enable");

  const [filter, setFilter] = useState<IFilterIssue>({
    taskCode: "",
    summary: "",
    requestedSpaces: null,
    requestedSpacesMultiple: null,
    selectedSpacesKeys: null,
    requestedBy: null,
    issueRequestType: null,
    issueRequestTypeKeys: null,
    additionalSupportRequestType: null,
    priority: null,
    workspace: null,
    assignedUser: null,
    taskType: null,
    createdAt: null,
    closedAt: null,
    status: null,
    assignedGroup: null,
    createdBy: null,
  });

  useEffect(() => {
    if (newlyCreatedIssue && setNewlyCreatedIssue) {
      setSelectedTaskData(newlyCreatedIssue);
      setOpenTaskTab(true);
      setNewlyCreatedIssue(null);
    }
  }, [newlyCreatedIssue, setNewlyCreatedIssue]);

  useEffect(() => {
    if (refetchTableData) {
      refetchTasks();
      setRefetchTableData(false);
    }
  }, [refetchTableData]);

  const [lazyParams, setLazyParams] = useState<LazyParams>({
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
  } = useGetComplaintTasks({
    taskTypes,
    lazyParams,
    hasAssignedToUser,
    taskAssignStatus,
    filter,
    setFilter,
    taskFinishedStatus,
    tabLabel,
  });

  const formatDurationWithTranslations = createDurationFormatter(t);

  const handleCloseTaskTab = () => {
    setOpenTaskTab(false);
    refetchTasks();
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

  const priorityTemplate = createPriorityTemplate(callCenterFlag);
  const descriptionTemplate = createDescriptionTemplate(customerCode);
  const currentStatusTemplate = showApproveStatus ? approveStatusTemplate : statusTemplate;

  return (
    <div>
      <div className="col-12 pl-0">
        {(tabLabel === ComplaintTabLabel.MyComplaints ||
          tabLabel === ComplaintTabLabel.OurComplaints ||
          tabLabel === TabLabel.ApproveTasks ||
          tabLabel === ComplaintTabLabel.CompletedComplaints) && (
          <div className="col-12 pl-0 mb-1">
            <ComplaintSearchPanel filter={filter} setFilter={setFilter} tabLabel={tabLabel} />
          </div>
        )}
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
              setOpenTaskTab(true);
              setSelectedTaskData(e?.value);
            }}
            emptyMessage={t("No Data Found")}
            loading={tasksLoading}
            sortField={lazyParams?.sortField}
            onSort={onSort}
            rows={lazyParams.rows}
            totalRecords={memoizedTasksTotalCount}
            first={lazyParams.first}
            onPage={onPage}
          >
            <Column field="taskNo" body={woIdTemplate} header={t("Task No")}></Column>
            <Column field="createdAt" body={createdOnTemplate} header={t("Created At")}></Column>
            {showClosedAtColumn && <Column field="closedAt" body={closedOnTemplate} header={t("Closed At")}></Column>}
            <Column field="currentState" body={currentStatusTemplate} header={t("Status")}></Column>
            <Column
              field="issueRequestedBy"
              body={subjectTemplate}
              header={t("Subject")}
              style={{ width: "10%" }}
            ></Column>
            <Column
              field="description"
              body={descriptionTemplate}
              header={t("Description")}
              style={{ width: "20%" }}
            ></Column>
            <Column
              field="assignUser"
              body={assignUserTemplate}
              header={t("Assigned User")}
              style={{ width: "10%" }}
            ></Column>
            <Column
              field="assignGroup"
              body={assignGroupTemplate}
              header={t("Assigned Group")}
              style={{ width: "10%" }}
            ></Column>
            <Column
              field="requestedBy"
              body={ownerTemplate}
              header={t("Requested By")}
              style={{ width: "10%" }}
            ></Column>
            <Column
              field="createdBy"
              body={createdByTemplate}
              header={t("Created By")}
              style={{ width: "10%" }}
            ></Column>
            <Column field="notes" body={notesTemplate} header={t("Notes")}></Column>
          </DataTable>
        )}

        <div>
          <Paginator
            first={lazyParams?.first}
            rows={lazyParams?.rows}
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
            handleRefreshTaskLists={handleRefreshTaskLists as any}
            isClosedTask={isClosedTask}
            tabLabel={tabLabel}
          />
        </SignumSlidingDialog>
      )}

    </div>
  );
};
