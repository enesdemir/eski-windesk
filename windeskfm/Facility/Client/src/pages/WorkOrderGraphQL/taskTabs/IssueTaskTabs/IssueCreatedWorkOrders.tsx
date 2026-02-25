import useToast from "@/hooks/useToast";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { DataTable } from "primereact/datatable";
import { Column } from "primereact/column";
import { Paginator } from "primereact/paginator";
import { OpenWorkOrder } from "../../components";
import { SignumSlidingDialog } from "@/components/SignumComponents";
import { useGetIssuesWorkOrders } from "./useGetIssuesWorkOrders";
import { convertToLocalDateTimeFromUTC } from "@/utils/timezone.utils";
import { useFeatureFlag } from "@signumtte/feature-flag-react-sdk";

interface Params {
  issueId: any;
}
export const IssueCreatedWorkOrders = ({ issueId }: Params) => {
  const language = localStorage.getItem("i18nextLng")?.toString();
  const { t } = useTranslation(["common"]);
  const { toast } = useToast();
  const [openTaskTab, setOpenTaskTab] = useState<boolean>(false);
  const [selectedTaskData, setSelectedTaskData] = useState<any>();
  const [tabLabelActiveIndex, setTabLabelActiveIndex] = useState<number>(0);
  const callCenterFlag = useFeatureFlag("call_center_enable");

  const {
    memoizedIssuesWorkOrders,
    memoizedIssuesWorkOrdersTotalCount,
    refetchIssuesWorkorders,
    issuesWorkOrdersLoading,
    issuesWorkOrdersError,
    issueWorkOrdersLazyParams,
    setIssueWorkOrdersLazyParams,
    issuesWorkOrderTaskIDsAndStateIDsData,
  } = useGetIssuesWorkOrders({ issueId });

  const handleCloseTaskTab = () => {
    setOpenTaskTab(false);
  };

  const onSort = (event: any) => {
    setIssueWorkOrdersLazyParams((prev: any) => {
      return { ...prev, ...event };
    });
  };

  const onPage = (event: any) => {
    setIssueWorkOrdersLazyParams((prev: any) => {
      return { ...prev, ...event };
    });
  };

  const onPageChange = (event: any) => {
    setIssueWorkOrdersLazyParams((prev: any) => {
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
    const truncatedDescription = description !== "-" && description.length > 50 
      ? `${description.substring(0, 50)}...` 
      : description;
    return <span>{truncatedDescription}</span>;
  };

  const statusTemplate = (rowData: any) => {
    if (rowData?.currentStateEdge?.hasApproved === false && rowData?.currentStateEdge?.hasDone === true) {
      return (
        <>
          <p>{t("Waiting for Approval")}</p>
          {rowData?.approveState && <p>{`[${rowData?.approveState}]`}</p>}
        </>
      );
    } else {
      return <span>{rowData?.currentState?.name ? rowData?.currentState?.name : "-"}</span>;
    }
  };

  const assignGroupTemplate = (rowData: any) => {
    const group = rowData?.assignGroup?.[0];

    if (group) {
      return <span>{group?.name || "-"}</span>;
    }

    return <span>-</span>;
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

  const woTable = (value: any, loading: boolean, lazyParams: any, totalCount: any) => {
    return (
      <div className="col-12 pl-0">
        <DataTable
          value={value || []}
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
          loading={loading}
          sortField={lazyParams?.sortField}
          //   sortOrder={ourWorksLazyParams?.sortOrder || undefined} //note HERE aç
          onSort={onSort}
          rows={lazyParams.rows}
          totalRecords={totalCount}
          first={lazyParams.first}
          onPage={onPage}
        >
          {/* Talep No */}
          <Column field="id" body={woIdTemplate} header={t("Task No")}></Column>
          {/* Oluşturulma Tarihi */}
          <Column field="createdAt" body={createdOnTemplate} header={t("Created At")}></Column>
          {/* Status */}
          <Column field="currentState" body={statusTemplate} header={t("Status")}></Column>
          {/* Talep Sahibi */}
          <Column field="requestedBy" body={ownerTemplate} header={t("Requested By")}></Column>

          {/* Summary */}
          <Column field="name" body={woNameTemplate} header={t("Summary")}></Column>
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
            style={{ width: "20%" }}
          ></Column>
          {/* Öncelik */}
          <Column field="priority" body={priorityTemplate} header={t("Priority")} style={{ width: "10%" }}></Column>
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
          <Column field="createdBy" body={createdByTemplate} header={t("Created By")} style={{ width: "10%" }}></Column>
        </DataTable>
        <div>
          <Paginator
            first={lazyParams?.first}
            rows={lazyParams?.rows}
            totalRecords={memoizedIssuesWorkOrdersTotalCount}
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
    );
  };

  return (
    <div>
      {woTable(
        memoizedIssuesWorkOrders,
        issuesWorkOrdersLoading,
        issueWorkOrdersLazyParams,
        memoizedIssuesWorkOrdersTotalCount,
      )}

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
            setTabLabelActiveIndex={setTabLabelActiveIndex}
            handleCloseTaskTab={handleCloseTaskTab}
            fromHelpDesk={true}
            isClosedTask={true}
          />
        </SignumSlidingDialog>
      )}
    </div>
  );
};
