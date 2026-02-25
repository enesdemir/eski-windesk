import React, { useEffect, useMemo, useState } from "react";
import { Column } from "primereact/column";
import { DataTable } from "primereact/datatable";
import { Paginator } from "primereact/paginator";
import { useTranslation } from "react-i18next";
import { IssueTabLabel, TabType, TaskType } from "@/Enums/Workorder/workorder.enum";
import { OpenWorkOrder } from "@/pages/WorkOrderGraphQL/components/OpenWorkOrder";
import { SignumSlidingDialog } from "@/components/SignumComponents";
import useToast from "@/hooks/useToast";
import useGetTasks, { HelpDeskTabType, LazyParams } from "../hooks/useGetTasks";
import { convertToLocalDateTimeFromUTC } from "@/utils/timezone.utils";
import { IFilterIssue } from "../interfaces";
import Translator from "@/components/Translater/Translater";
import { SourceModule, Customers } from "@/Enums/Common/common.enum";
import env from "@env";
import { ProgressSpinner } from "primereact/progressspinner";
import { renderPriority } from "./columnRenderers/helpDeskIssueColumnRenderers";
import { useRefreshTable, useClearAllFilters } from "../hooks/useRefreshTable";
import { ClearAllFiltersButton } from "./ClearAllFiltersButton";
import { HelpDeskIssueSearchPanel } from "./search/HelpDeskIssueSearchPanel";
import { HelpDeskColumnSelector } from "./HelpDeskColumnSelector";
import { useHelpDeskTableColumns } from "../hooks/useHelpDeskTableColumns";
import { useFeatureFlag } from "@signumtte/feature-flag-react-sdk";

interface Params {
  setActiveIndex: React.Dispatch<React.SetStateAction<number>>;
  setRefetchTableData: React.Dispatch<React.SetStateAction<boolean>>;
  refetchTableData: boolean;
  sourceModule?: SourceModule;
  handleRefreshTaskLists?: (createdIssue?: any, tabName?: HelpDeskTabType | TabType) => void;
}

export const IssuesWithCompletedWorkOrdersTable = ({
  setActiveIndex,
  setRefetchTableData,
  refetchTableData,
  sourceModule,
  handleRefreshTaskLists,
}: Params) => {
  const { t } = useTranslation(["common"]);
  const { toast } = useToast();
  const language = localStorage.getItem("i18nextLng")?.toString();

  const [selectedTaskData, setSelectedTaskData] = useState<any>();
  const [tableResetKey, setTableResetKey] = useState<number>(0);
  const [openTaskTab, setOpenTaskTab] = useState<boolean>(false);
  const [showFilter, setShowFilter] = useState<{ isMount: boolean; isOpen: boolean }>({
    isMount: false,
    isOpen: false,
  });

  const customerCode = env.VITE_API_CUSTOMER_CODE as string;
  const priorityFlag = useFeatureFlag("priority_flag");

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
    // hasAssignedToUser: true,
    // taskAssignStatus: TaskAssignStatus.MyTasks,
    taskFinishedStatus: false,
    filter: filter,
    setFilter: setFilter,
    helpDeskTabType: HelpDeskTabType.IssuesWithCompletedWorkOrders,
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
    const issueRequestType = rowData?.issueRequestTypeMultiple?.[0];

    if (issueRequestType) {
      return <span>{issueRequestType?.name || "-"}</span>;
    }

    return <span>-</span>;
  };

  const relatedWorksTemplate = (rowData: any) => {
    const originatedByIn = rowData?.originatedByIn;
    if (originatedByIn.length > 0) {
      return (
        <span>
          {originatedByIn.map((item: any, index: number) => (
            <span key={index}>
              {item?.taskCode || "-"}
              {index < originatedByIn.length - 1 ? ", " : ""}
            </span>
          ))}
        </span>
      );
    }
    return <span>-</span>;
  };

  const baseColumns = useMemo(
    () => {
      const cols = [
      { key: "taskNo", field: "taskNo", header: t("Task No"), body: woIdTemplate },
      { key: "createdAt", field: "createdAt", header: t("Created At"), body: createdOnTemplate },
      { key: "currentState", field: "currentState", header: t("Status"), body: statusTemplate },
      ...(priorityFlag ? [{ key: "priority", field: "priority", header: t("Priority"), body: priorityTemplate }] : []),
      { key: "issueRequestedBy", field: "issueRequestedBy", header: t("Subject"), body: subjectTemplate, style: { width: "10%" } },
      { key: "description", field: "description", header: t("Description"), body: descriptionTemplate, style: { width: "20%" } },
      { key: "requestedSpaces", field: "requestedSpaces", header: t("Location"), body: locationTemplate, style: { width: "10%" } },
      { key: "assignUser", field: "assignUser", header: t("Assigned User"), body: assignUserTemplate, style: { width: "10%" } },
      { key: "assignGroup", field: "assignGroup", header: t("Assigned Group"), body: assignGroupTemplate, style: { width: "10%" } },
      { key: "requestedBy", field: "requestedBy", header: t("Requested By"), body: ownerTemplate, style: { width: "10%" } },
      { key: "createdBy", field: "createdBy", header: t("Created By"), body: createdByTemplate, style: { width: "10%" } },
      { key: "originatedByIn", field: "originatedByIn", header: t("Related Works"), body: relatedWorksTemplate },
      ];
      return cols;
    },
    [
      woIdTemplate,
      createdOnTemplate,
      statusTemplate,
      priorityFlag,
      subjectTemplate,
      descriptionTemplate,
      locationTemplate,
      assignUserTemplate,
      assignGroupTemplate,
      ownerTemplate,
      createdByTemplate,
      relatedWorksTemplate,
      priorityTemplate,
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
    priorityFlag
      ? "helpdesk-issuesWithCompletedWorkOrders-visibleColumns-priority-flag-v1"
      : "helpdesk-issuesWithCompletedWorkOrders-visibleColumns",
    priorityFlag ? ["priority"] : [],
  );

  const handleClearAllFilters = useClearAllFilters({
    setFilter,
    setLazyParams: setOurWorksLazyParams,
    setTableResetKey,
    refetchTasks,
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
      <HelpDeskIssueSearchPanel
        filter={filter}
        setFilter={setFilter}
        tabLabel={IssueTabLabel.IssuesWithCompletedWorkOrders}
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
            isClosedTask={false}
            handleRefreshTaskLists={handleRefreshTaskLists}
            helpDeskTabType={HelpDeskTabType.IssuesWithCompletedWorkOrders}
          />
        </SignumSlidingDialog>
      )}
    </div>
  );
};
