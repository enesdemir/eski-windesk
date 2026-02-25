import React, { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";

import { SignumDataTable, SignumDeleteDialog, SignumToolbar } from "../../../../../../components/SignumComponents";
import { SignumColumn } from "../../../../../../components/SignumComponents/SignumDataTable";
import useToast from "../../../../../../hooks/useToast";
import WorkspaceResourcesService from "../../../../../../services/workspaceResources";
import { StructureAddForm } from "../forms/StructureAddForm";
import { StructuresAdvanceSearch } from "./StructuresAdvanceSearch";

interface Params {
  children?: any;
  resourceOwnerId: string;
  resourcesOwner?: string;
}

export const StructureTable = ({ children, resourceOwnerId, resourcesOwner }: Params) => {
  const { t } = useTranslation(["common"]);
  const dtRef = useRef<any>(null);
  const { toast } = useToast();

  const [lazyParams, setLazyParams] = useState({
    first: 0,
    rows: 10,
    page: 0,
    sortField: null || undefined,
    sortOrder: 1,
    filters: {},
  });

  const [structuresData, setStructuresData] = useState([]);
  const [systemCounts, setSystemCounts] = useState<number>();
  const [loadingCount, setLoadingCount] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(false);
  const [showAddDia, setShowAddDia] = useState<boolean>(false);
  const [delDia, setDelDia] = useState<boolean>(false);
  const [selectedNode, setSelectedNode] = useState<any>(null);
  const [searchKey, setSearchKey] = useState<string>("");
  const [advancedSearchVisible, setAdvancedSearchVisible] = useState<boolean>(false);

  useEffect(() => {
    getStructures();
  }, []);

  const onPage = (event: any) => {
    setLazyParams(event);
  };

  const onSort = (event: any) => {
    setLazyParams((prev) => {
      return { ...prev, ...event };
    });
  };
  useEffect(() => {
    getStructures();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lazyParams]);
  const getStructures = () => {
    setLoading(true);
    WorkspaceResourcesService.getWorkspaceStructures(
      {
        page: lazyParams.page + 1,
        limit: lazyParams.rows,
        orderBy: lazyParams.sortOrder === 1 ? "ASC" : "DESC",
        orderByColumn: lazyParams.sortField ? [lazyParams.sortField] : ["name"],
      },
      resourceOwnerId,
      resourcesOwner || "WorkSpace",
    )
      .then((res) => {
        let structures = res?.data?.nodeResources?.map((node: any) => {
          return { ...node?.properties, id: node?.id, realNodeId: node?.realNodeId };
        });

        setStructuresData(structures);
        setSystemCounts(res?.data?.totalCount);
        setLoading(false);
      })
      .catch((err) => {
        toast?.current?.show({
          severity: "error",
          summary: t("Error"),
          detail: err.response ? err.response.data.message : err.message,
          life: 2000,
        });
        setLoading(false);
      });
  };

  const handleDelete = async () => {
    let structure = {
      resourceId: selectedNode?.id?.toString(),
      resourceLabel: selectedNode?.nodeType,
      realNodeId: selectedNode?.realNodeId,
    };
    setLoading(true);

    await WorkspaceResourcesService.removeWorkspaceStructures(resourceOwnerId.toString(), [structure])
      .then(async (response) => {
        toast?.current?.show({
          severity: "success",
          summary: t("Successful"),
          detail: t("Structure Node") + ' "' + selectedNode?.name + '" ' + t("has removed from workspace successfully"),
          life: 3000,
        });
        getStructures();
        setDelDia(false);
        setLoading(false);
      })
      .catch((error) => {
        toast?.current?.show({
          severity: "error",
          summary: t("Error"),
          detail: error.response ? error.response.data.message : error.message,
          life: 2000,
        });
        setDelDia(false);
        setLoading(false);
      });
  };

  const handleReset = async () => {
    if (dtRef.current !== null) {
      dtRef.current.reset();
    }

    getStructures();
  };
  const countTemplate = () => {
    const typesString = t("Showing {first} to {last} of {totalRecords} Types");
    return typesString;
  };
  return (
    <>
      <SignumToolbar addTitle={t("Add Facility Structure")} handleAdd={() => setShowAddDia(true)} />
      <div className="card">
        <StructuresAdvanceSearch
          setData={setStructuresData}
          setItemCounts={setSystemCounts}
          setLoadingCount={setLoadingCount}
          getItems={getStructures}
          handleGlobalReset={handleReset}
          lazyParams={lazyParams}
          setSearchKey={setSearchKey}
          resourceOwnerId={resourceOwnerId}
          setLoading={setLoading}
          visible={advancedSearchVisible}
          setVisible={setAdvancedSearchVisible}
        />
        <SignumDataTable
          title={t("Structure")}
          value={structuresData}
          tableHeader={t("Workspace's Structures")}
          emptyMessage={t("Structures Not Found")}
          rows={lazyParams.rows}
          handleDelete={(rowData: any) => {
            setSelectedNode(rowData);
            setDelDia(true);
          }}
          loading={loading}
          onPage={onPage}
          onSort={onSort}
          first={lazyParams.first}
          totalRecords={systemCounts}
          sortField={lazyParams.sortField}
          sortOrder={lazyParams.sortOrder}
          currentPageReportTemplate={t("Showing {first} to {last} of {totalRecords} records")}
          ref={dtRef}
          paginator={true}
          rowsPerPageOptions={[10, 25, 50]}
        >
          {SignumColumn("name", t("Name"), "name", {
            //filterMatchModeOptions: () => console.log("filterMatchModeOptions"),
            //onFilterApplyClick: () => console.log("onFilterApplyClick"),
            //onFilterClear: () => console.log("onFilterClear"),
            //sortable: true,
            isFilter: false,
          })}

          {SignumColumn("nodeType", t("Node Type"), "nodeType", {
            //filterMatchModeOptions: () => console.log("filterMatchModeOptions"),
            //onFilterApplyClick: () => console.log("onFilterApplyClick"),
            //onFilterClear: () => console.log("onFilterClear"),
            //sortable: true,
            isFilter: false,
          })}

          {SignumColumn("description", t("Description"), "description", {
            //filterMatchModeOptions: () => console.log("filterMatchModeOptions"),
            //onFilterApplyClick: () => console.log("onFilterApplyClick"),
            //onFilterClear: () => console.log("onFilterClear"),
            //sortable: true,
            isFilter: false,
          })}

          {children}
          {/* 
                    {SignumColumn(
                        "select",
                        "",
                        "select",
                        {
                            filterMatchModeOptions: () => console.log("filterMathcModeOptions"),
                            onFilterApplyClick: () => console.log("onFilterApplyClick"),
                            onFilterClear: () => console.log("onFilterClear"),
                            sortable: false,
                            isFilter: false,
                            body: actionSelectTemplate,
                            bodyStyle: { textAlign: "center", overflow: "visible" },
                            style: { width: '3rem' }
                        })}
                     */}
          {/* {columnComponents} */}
        </SignumDataTable>

        <StructureAddForm
          setShowStructureAddDialog={setShowAddDia}
          showAddStructureDialog={showAddDia}
          resourceOwnerId={resourceOwnerId}
          getStructures={getStructures}
          savedStructures={structuresData}
          resourcesOwner={resourcesOwner}
        />

        <SignumDeleteDialog
          delDia={delDia}
          handleDeleteItem={handleDelete}
          setDelDia={setDelDia}
          itemName={selectedNode?.name}
        />
      </div>
    </>
  );
};
