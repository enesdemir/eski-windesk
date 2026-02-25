import React, { useEffect, useState } from "react";
import { Column } from "primereact/column";
import { DataTable } from "primereact/datatable";
import { Paginator } from "primereact/paginator";
import { useTranslation } from "react-i18next";
import { TaskType } from "@/Enums/Workorder/workorder.enum";
import { OpenWorkOrder } from "@/pages/WorkOrderGraphQL/components/OpenWorkOrder";
import { SignumSlidingDialog } from "@/components/SignumComponents";
import useToast from "@/hooks/useToast";
import useGetTasks, { LazyParams, TaskAssignStatus } from "../../HelpDesk/hooks/useGetTasks";
import { WorkOrderSearch } from "../../WorkOrderGraphQL/components/search/WorkOrderSearch";
import { IFilter } from "@/pages/WorkOrderGraphQL/interfaces";
import { Button } from "primereact/button";
import { useSearchParams } from "react-router-dom";
interface Params {
    setActiveIndex: React.Dispatch<React.SetStateAction<number>>;
    sessionUser: string;
    refetchTableData: boolean;
    handleSetRefetchTableData: (status: boolean) => void;
}

export const EndUserOpenIssues = ({ setActiveIndex, sessionUser, refetchTableData, handleSetRefetchTableData }: Params) => {
    const { t } = useTranslation(["common"]);
    const { toast } = useToast();
    const language = localStorage.getItem("i18nextLng")?.toString();

    const [selectedTaskData, setSelectedTaskData] = useState<any>();
    const [openTaskTab, setOpenTaskTab] = useState<boolean>(false);
    const [showFilter, setShowFilter] = useState<{ isMount: boolean; isOpen: boolean }>({
        isMount: false,
        isOpen: false,
    });

    const [searchParams, setSearchParams] = useSearchParams();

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

    useEffect(() => {
        if (refetchTableData) {
            refetchTasks();
            handleSetRefetchTableData(false);
        }
    }, [refetchTableData]);




    const [filter, setFilter] = useState<IFilter>({
        taskCode: "",
        summary: "",
        requestedSpaces: null,
        requestedBy: null,
        woCategory: null,
        priority: null,
        workspace: null,
        assignedUser: null,
        taskType: null,
        tabType: "",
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
        memoizedTasks,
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

    const woIdTemplate = (rowData: any) => {
        return <span>{rowData?.taskCode ? rowData?.taskCode : "-"}</span>;
    };
    const woTaskTypeTemplate = (rowData: any) => {
        return <span>{rowData?.taskType ? rowData?.taskType : "-"}</span>;
    };
    const woNameTemplate = (rowData: any) => {
        return <span>{rowData?.name ? rowData?.name : "-"}</span>;
    };

    const ownerTemplate = (rowData: any) => {
        return <span>{rowData?.requestedBy ? rowData?.requestedBy?.name : "-"}</span>;
    };

    const locationTemplate = (rowData: any) => {
        return <span>{rowData?.requestedSpaces ? rowData?.requestedSpaces?.name : "-"}</span>;
    };

    const priorityTemplate = (rowData: any) => {
        return <span>{rowData?.priority ? rowData?.priority?.name : "-"}</span>;
    };

    const descriptionTemplate = (rowData: any) => {
        return <span>{rowData?.description ? rowData?.description : "-"}</span>;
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

                <DataTable
                    value={memoizedTasks || []}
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
                    <Column field="taskNo" body={woIdTemplate} header={t("Issue No")} style={{ width: "10%" }}></Column>
                    {/* Öncelik */}
                    <Column field="priority" body={priorityTemplate} header={t("Priority")} style={{ width: "10%" }}></Column>
                    {/* Summary */}
                    <Column field="name" body={woNameTemplate} header={t("Summary")} style={{ width: "10%" }}></Column>
                    {/* Talep Türü */}
                    <Column field="taskType" body={woTaskTypeTemplate} header={t("Task Type")} style={{ width: "10%" }}></Column>
                    {/* Talep Sahibi */}
                    <Column field="requestedBy" body={ownerTemplate} header={t("Requested By")} style={{ width: "10%" }}></Column>
                    {/* Location */}
                    <Column
                        field="requestedSpaces"
                        body={locationTemplate}
                        header={t("Location")}
                        style={{ width: "10%" }}
                    ></Column>
                    {/* Description */}
                    <Column field="description" body={descriptionTemplate} header={t("Description")}></Column>
                </DataTable>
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
                        taskIDsAndStateIDs={memoizedTaskIDsAndStateIDs}
                        handleCloseTaskTab={handleCloseTaskTab}
                        fromHelpDesk={true}
                    />
                </SignumSlidingDialog>
            )}

            {showFilter.isMount && (
                <WorkOrderSearch
                    filter={filter}
                    setFilter={setFilter}
                    handleFormClose={handleSearchFormClose}
                    show={showFilter.isOpen}
                    tabName={TabType.MyWorks}
                    issueTab={true}
                />
            )}
        </div>
    );
};
