import Fuse from "fuse.js";
import React, { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { useParams } from "react-router-dom";

import { SignumDataTable, SignumDeleteDialog } from "../../../../../components/SignumComponents";
import { SignumColumn } from "../../../../../components/SignumComponents/SignumDataTable";
import useToast from "../../../../../hooks/useToast";
import WorkflowService from "../../../../../services/workflow";
import { WorkflowCreateAndEditBar } from "./WorkflowCreateAndEditBar";
import { WorkflowEditDialog } from "./WorkflowEditDialog";

interface Params {
  selectedWorkspaceKey: string;
}
export function WorkflowTable({ selectedWorkspaceKey }: Params) {
  const { t } = useTranslation(["common"]);
  const dtRef = useRef<any>(null);

  const [lazyParams, setLazyParams] = useState({
    first: 0,
    rows: 10,
    page: 0,
    sortField: null || undefined,
    sortOrder: 1,
    filters: {},
  });

  let emptyWorkflow = {
    id: "",
    name: "",
    createdBy: "",
    createdOn: "",
    tag: [],

    documents: "",
    images: "",
  };

  const [addDia, setAddDia] = useState(false);
  const [selectedNode, setSelectedNode] = useState({});
  const [workflow, setWorkflow] = useState(emptyWorkflow);
  const [delDia, setDelDia] = useState<boolean>(false);
  const [workflowsData, setWorkflowsData] = useState<any>([]);
  const [workflowCounts, setWorkflowCounts] = useState(0);
  // const [searchKey, setSearchKey] = useState("");
  const [selectedWorkflows, setselectedWorkflows] = useState<any>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [showWorkflowEditTab, setShowWorkflowEditTab] = useState<boolean>(false);

  const { toast } = useToast();
  const params = useParams();

  const workspaceId = params.id || "";

  useEffect(() => {
    getWorkflows();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    getWorkflows();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lazyParams]);

  useEffect(() => {
    if (!addDia) {
      getWorkflows();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [addDia]);

  const handleEdit = (rowData: any) => {
    // setIsUpdate(true);
    // setEditDia(true);
    setSelectedNode(rowData);
    setShowWorkflowEditTab(true);
  };

  const handleDelete = (rowData: any) => {
    setWorkflow(rowData);
    setDelDia(true);
  };

  const handleFindInPageSearch = async (event: any) => {
    const options = {
      keys: [
        "name",
        "createdAt",
        // ...selectedColumns.map((col: any) => col.field),
      ],
      threshold: 0.1,
      location: 0,
      distance: 100,
    };
    // const fuse = new Fuse(workflowsData, options);
    const fuse = new Fuse(workflowsData, options);

    if (event.key === "Enter") {
      event.preventDefault();
      let _searchKey = await event.target.value;
      if (_searchKey !== "") {
        // setSearchKey(_searchKey);

        let results = fuse.search(_searchKey);
        // setWorkflowCounts(results.length);
        let _data = results.map((result: any) => result.item);
        // setData(_data);
        setWorkflowsData(_data);
        // setMockData(_data);
      }
    }
  };

  const handleReset = async () => {
    if (dtRef.current !== null) {
      dtRef.current.reset();
    }

    // setSearchKey("");
    getWorkflows();
  };

  const onPage = (event: any) => {
    setLazyParams(event);
  };

  const onSort = (event: any) => {
    setLazyParams((prev) => {
      return { ...prev, ...event };
    });
  };

  const deleteWorkflow = async () => {
    setLoading(true);
    await WorkflowService.deleteWorkflow(workspaceId, workflow.id)
      .then((response: any) => {
        toast?.current?.show({
          severity: "success",
          summary: t("Successful"),
          detail: t("Workflow deleted successfully"),
          life: 3000,
        });
        setDelDia(false);
        getWorkflows();
        setLoading(false);
      })
      .catch((error) => {
        toast?.current?.show({
          severity: "error",
          summary: t("Error"),
          detail: error.response ? error.response.data.message : error.message,
          life: 3000,
        });
        setLoading(false);
      });
  };

  const getWorkflows = async () => {
    setLoading(true);
    await WorkflowService.getAllWorkflows(workspaceId, {
      page: lazyParams.page + 1,
      limit: lazyParams.rows,
      orderBy: lazyParams.sortOrder === 1 ? "ASC" : "DESC",
      orderByColumn: lazyParams.sortField ? [lazyParams.sortField] : ["name"],
    })
      .then((response: any) => {
        setWorkflowsData(response?.data?.children);
        // console.log(response, "response34343424")
        setWorkflowCounts(response.data.totalCount);
        setLoading(false);
      })
      .catch((error) => {
        toast?.current?.show({
          severity: "error",
          summary: "Error",
          detail: error.response ? error.response.data.message : error.message,
          life: 3000,
        });
        setLoading(false);
      });
  };

  return (
    <div className="grid crud-demo">
      <div className="col-12">
        <WorkflowCreateAndEditBar
          getWorkflows={getWorkflows}
          loading={loading}
          setLoading={setLoading}
          selectedWorkspaceKey={selectedWorkspaceKey}
        />
      </div>

      <div className="col-12">
        {/* <SignumToolbar
          fieldString={t("Workflow")}
          handleAdd={() => {
            setAddDia(true)
          }}
          handleImport={() => setImportDia(true)}
          handleExport={() => {
            setExportDia(true);
            // allTypes();
          }}
          addTitle={t("Add Workflow")}

        /> */}

        <div>
          <SignumDataTable
            title={t("Workflow")}
            value={workflowsData || []}
            tableHeader={t("Workflows List")}
            emptyMessage={t("Workflows Not Found")}
            paginator={true}
            rows={lazyParams.rows}
            handleEdit={handleEdit}
            handleDelete={handleDelete}
            handleFindInPageSearch={handleFindInPageSearch}
            handleReset={handleReset}
            loading={loading}
            onPage={onPage}
            onSort={onSort}
            first={lazyParams.first}
            totalRecords={workflowCounts}
            sortField={lazyParams.sortField}
            sortOrder={lazyParams.sortOrder}
            selection={selectedWorkflows}
            filter={false}
            onSelectionChange={(e: any) => {
              setselectedWorkflows(e.value);
            }}
            currentPageReportTemplate={t("Showing {first} to {last} of {totalRecords} records")}
            ref={dtRef}
            sortable={true}
            rowsPerPageOptions={[10, 25, 50]}
          >
            {SignumColumn("name", t("Name"), "name", {
              //filterMatchModeOptions: () => console.log("filterMathcModeOptions"),
              //onFilterApplyClick: () => console.log("onFilterApplyClick"),
              //onFilterClear: () => console.log("onFilterClear"),
              sortable: true,
              isFilter: false,
              body: (rowData: { name?: string }) => (
                <span style={{ whiteSpace: "normal", wordBreak: "break-word" }}>{rowData?.name}</span>
              ),
            })}
            {SignumColumn("createdAt", t("Creation Time"), "createdAt", {
              //filterMatchModeOptions: () => console.log("filterMathcModeOptions"),
              //onFilterApplyClick: () => console.log("onFilterApplyClick"),
              //onFilterClear: () => console.log("onFilterClear"),
              sortable: true,
              isFilter: false,

              body: (rowData: { createdAt: any }) => {
                // Extract the createdAt value from rowData
                const createdAt = rowData.createdAt;

                // Create a new Date object
                const date = new Date(createdAt);

                // Format the date as "dd/mm/yyyy hh:mm"
                const options: Intl.DateTimeFormatOptions = {
                  day: "2-digit",
                  month: "2-digit",
                  year: "numeric",
                  hour: "2-digit",
                  minute: "2-digit",
                };
                const formattedDateTime = date.toLocaleDateString("tr-TR", options);

                // Return the formatted date
                return formattedDateTime;
              },
            })}

            {/* {children}

                        {columnComponents} */}
          </SignumDataTable>
        </div>

        <WorkflowEditDialog
          setVisible={setShowWorkflowEditTab}
          visible={showWorkflowEditTab}
          getWorkflows={getWorkflows}
          workflowData={selectedNode}
          workspaceId={workspaceId}
        />
      </div>

      <div>
        {workflowsData && (
          <SignumDeleteDialog
            delDia={delDia}
            setDelDia={setDelDia}
            handleDeleteItem={deleteWorkflow}
            itemName={workflow?.name}
            loading={loading}
          />
        )}
      </div>
    </div>
  );
}
