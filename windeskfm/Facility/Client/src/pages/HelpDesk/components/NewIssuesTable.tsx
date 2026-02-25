import React, { useEffect, useState, useMemo } from "react";
import { Column } from "primereact/column";
import { DataTable } from "primereact/datatable";
import { Paginator } from "primereact/paginator";
import { useTranslation } from "react-i18next";
import { useRefreshTable, useClearAllFilters } from "../hooks/useRefreshTable";
import { ClearAllFiltersButton } from "./ClearAllFiltersButton";
import { IssueTabLabel, TabType, TaskType } from "@/Enums/Workorder/workorder.enum";
import { OpenWorkOrder } from "@/pages/WorkOrderGraphQL/components/OpenWorkOrder";
import { SignumSlidingDialog } from "@/components/SignumComponents";
import useToast from "@/hooks/useToast";
import useGetTasks, { HelpDeskTabType, LazyParams, TaskAssignStatus } from "../hooks/useGetTasks";
import { convertToLocalDateTimeFromUTC } from "@/utils/timezone.utils";
import { IFilterIssue } from "../interfaces";
import Translator from "@/components/Translater/Translater";
import { Customers, SourceModule } from "@/Enums/Common/common.enum";
import env from "@env";
import { ProgressSpinner } from "primereact/progressspinner";
import { FilterMatchMode } from "primereact/api";
import { renderPriority } from "./columnRenderers/helpDeskIssueColumnRenderers";
import { HelpDeskIssueSearchPanel } from "./search/HelpDeskIssueSearchPanel";
import { HelpDeskColumnSelector } from "./HelpDeskColumnSelector";
import { useHelpDeskTableColumns } from "../hooks/useHelpDeskTableColumns";
import { useFeatureFlag } from "@signumtte/feature-flag-react-sdk";

interface Params {
  setActiveIndex: React.Dispatch<React.SetStateAction<number>>;
  refetchTableData: boolean;
  setRefetchTableData: React.Dispatch<React.SetStateAction<boolean>>;
  newlyCreatedIssue: any;
  setNewlyCreatedIssue: React.Dispatch<React.SetStateAction<any>>;
  handleRefreshTaskLists?: (createdIssue?: any, tabName?: HelpDeskTabType | TabType) => void;
  sourceModule?: SourceModule;
}

export const NewIssuesTable = ({
  setActiveIndex,
  refetchTableData,
  setRefetchTableData,
  newlyCreatedIssue,
  setNewlyCreatedIssue,
  handleRefreshTaskLists,
  sourceModule,
}: Params) => {
  const { t } = useTranslation(["common"]);
  const { toast } = useToast();
  const language = localStorage.getItem("i18nextLng")?.toString();

  const [selectedTaskData, setSelectedTaskData] = useState<any>();
  const [tableResetKey, setTableResetKey] = useState<number>(0);
  const [openTaskTab, setOpenTaskTab] = useState<boolean>(false);

  const customerCode = env.VITE_API_CUSTOMER_CODE as string;
  const priorityFlag = useFeatureFlag("priority_flag");
  useEffect(() => {
    if (newlyCreatedIssue) {
      setSelectedTaskData(newlyCreatedIssue);
      setOpenTaskTab(true);
      setNewlyCreatedIssue(null); // Reset after opening
    }
  }, [newlyCreatedIssue]);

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
    taskAssignStatus: TaskAssignStatus.OurTasks,
    filter: filter,
    setFilter: setFilter,
    helpDeskTabType: HelpDeskTabType.NewIssues,
    sourceModule: sourceModule,
  });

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

  const priorityTemplate = (rowData: any) => renderPriority(rowData, false, customerCode);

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
    return <span>{rowData?.issueRequestType?.name ? rowData?.issueRequestType?.name : "-"}</span>;
  };

  // Dynamic columns configuration
  const columns = useMemo(() => {
    const cols = [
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
    ];
    return cols;
  }, [t, customerCode, priorityFlag, priorityTemplate]);

  const baseColumnKeys = useMemo(() => columns.map((c) => c.field), [columns]);
  const columnKeyToHeader = useMemo(
    () => Object.fromEntries(columns.map((c) => [c.field, c.header])),
    [columns],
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
    `helpdesk-newIssues-visibleColumns-${customerCode ?? "default"}${priorityFlag ? "-priority-flag-v1" : ""}`,
    priorityFlag ? ["priority"] : [],
  );

  const handleClearAllFilters = useClearAllFilters({
    setFilter,
    setLazyParams: setOurWorksLazyParams,
    setTableResetKey,
    refetchTasks,
    onResetColumns,
  });

  const columnsByField = useMemo(() => {
    const map: Record<string, (typeof columns)[number]> = {};
    columns.forEach((c) => {
      map[c.field] = c;
    });
    return map;
  }, [columns]);

  const dynamicColumns = useMemo(
    () =>
      visibleColumnKeys
        .map((field) => columnsByField[field])
        .filter(Boolean)
        .map((col) => (
          <Column
            key={col.field}
            columnKey={col.field}
            field={col.field}
            header={col.header}
            body={col.body}
            sortable={col.sortable}
            style={col.style}
          />
        )),
    [visibleColumnKeys, columnsByField],
  );

  return (
    <div>
      <HelpDeskIssueSearchPanel
        filter={filter}
        setFilter={setFilter}
        tabLabel={IssueTabLabel.NewIssues}
        sourceModule={sourceModule}
        headerActions={
          <>
            <HelpDeskColumnSelector
              columns={allColumnOptions}
              value={visibleColumns}
              onChange={onColumnToggle}
            />
            <ClearAllFiltersButton onClick={handleClearAllFilters} />
          </>
        }
      />
      <div className="col-12 pl-0">
        {tasksLoading ? (
          <div className="flex align-items-center justify-content-center w-full h-full">
            <ProgressSpinner strokeWidth="1" style={{ width: "20%", height: "20%" }} />
          </div>
        ) : (
          <DataTable
            key={tableResetKey}
            value={finalMappedTasks || []}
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
            sourceModule={sourceModule}
          />
        </SignumSlidingDialog>
      )}
    </div>
  );
};
