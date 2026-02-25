import { FilterMatchMode } from "primereact/api";
import React, { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";

import { SignumColumn, SignumDataTable } from "../../../../../../components/SignumComponents/SignumDataTable";
import useToast from "../../../../../../hooks/useToast";
import SystemService from "../../../../../../services/systems";
import WorkspaceResourcesService from "../../../../../../services/workspaceResources";

interface Node {
  id: string;
  name: string;
  description: string;

  className: string;
  canDelete: boolean;
  isActive: boolean;
  isDeleted: boolean;
  key: string;
  realm: string;
  children: Node[];
}

interface Params {
  setSelectedSystems?: any;
  setShowAddTypeDialog?: any;
  setShowSystemAddDialog?: React.Dispatch<React.SetStateAction<boolean>>;
  getWSSystems: () => void;
  addedSystems: any;

  workspaceId: string;
  children?: any;
  resourcesOwner?: string;
  selectedRows: any;
  setSelectedRows: React.Dispatch<React.SetStateAction<any>>;
}

export const AllSystemsTable = React.forwardRef(
  (
    {
      children,
      setSelectedSystems,
      workspaceId,
      setShowAddTypeDialog,
      getWSSystems,
      addedSystems,
      resourcesOwner,
      selectedRows,
      setSelectedRows,
    }: Params,
    ref: React.Ref<any>,
  ) => {
    const [lazyParams, setLazyParams] = useState({
      first: 0,
      rows: 10,
      page: 0,
      sortField: null || undefined,
      sortOrder: 1,
      filters: {},
    });

    const { t } = useTranslation(["common"]);
    const { toast } = useToast();

    const [selectedNodeKey, setSelectedNodeKey] = useState<any>("");
    const [typeCounts, setTypeCounts] = useState(0);
    const [isSortable, setIsSortable] = useState<boolean>(true);
    const [loading, setLoading] = useState<boolean>(false);
    const dtRef = useRef<any>(null);
    const [selectedData, setSelectedData] = useState<any>();
    const [loadingCount, setLoadingCount] = useState<boolean>(false); //will be added
    const [columnShowDia, setColumnShowDia] = useState<boolean>(false);

    const [systemsData, setSystemsData] = useState([]);

    const matchModes = [
      { label: t("Starts With"), value: FilterMatchMode.STARTS_WITH },
      { label: t("Ends With"), value: FilterMatchMode.ENDS_WITH },
      { label: t("Contains"), value: FilterMatchMode.CONTAINS },
    ];

    useEffect(() => {
      getSystems();
      setSelectedData(null);
    }, [lazyParams]);

    const getSystems = async () => {
      await SystemService.findAll()
        .then((res) => {
          let systems = res?.data?.root?.children?.map((item: any) => {
            return { ...item, id: item?._id?.low };
          });
          setSystemsData(systems);

          console.log("res data for systems", res?.data);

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

    const onPage = (event: any) => {
      setLazyParams(event);
    };

    const onSort = (event: any) => {
      setLazyParams((prev) => {
        return { ...prev, ...event };
      });
    };

    const countTemplate = () => {
      const systemsString = t("Showing {first} to {last} of {totalRecords} Systems");
      return loadingCount === true ? t("Loading...") : systemsString;
    };

    const handleAddSystem = async (rowData: any) => {
      let systemIds = selectedData.map((system: any) => {
        return { id: system.id?.toString() };
      });
      setLoading(true);
      await WorkspaceResourcesService.addWorkspaceSystem(resourcesOwner || "WorkSpace", workspaceId, systemIds)
        .then((res) => {
          toast?.current?.show({
            severity: "success",
            summary: t("Successful"),
            detail: `${t("Systems added to workspace successfully")}`,
            life: 3000,
          });
          getWSSystems();
          setShowAddTypeDialog(false);
          setLoading(false);
        })
        .catch((error) => {
          toast?.current?.show({
            severity: "error",
            summary: t("Error"),
            detail: error.response ? error.response.data.message : error.message,
            life: 2000,
          });
          setLoading(false);
        });
    };

    const isSelectable = (data: any) => {
      //todo refactor this code snippet
      let check: boolean = false;
      addedSystems?.filter((system: any) => {
        if (system.key === data.key) {
          check = true;
        }

        return system.key === data.key;
      });

      return !check;
    };

    const isRowSelectable = (event: any) => (event.data ? isSelectable(event.data) : true);

    const rowClassName = (data: any) => (isSelectable(data) ? "" : "p-disabled");

    return (
      <div className="grid crud-demo" style={{ marginTop: "1rem" }}>
        <div className="col-12">
          <div>
            <SignumDataTable
              title={t("System")}
              value={systemsData}
              tableHeader={t("System List")}
              emptyMessage={t("System Not Found")}
              rows={lazyParams.rows}
              loading={loading}
              onPage={onPage}
              onSort={onSort}
              first={lazyParams.first}
              totalRecords={typeCounts}
              sortField={lazyParams.sortField}
              sortOrder={lazyParams.sortOrder}
              selection={selectedData}
              onSelectionChange={(e: any) => {
                setSelectedData(e.value);
                setSelectedRows(e.value);
                setSelectedNodeKey(e.value.map((item: any) => item.key));

                setSelectedSystems(e.value.map((item: any) => item.key));
              }}
              currentPageReportTemplate={countTemplate()}
              handleColumnSelect={() => setColumnShowDia(true)}
              ref={dtRef}
              filterMatchModeOptions={matchModes}
              sortable={isSortable}
              rowsPerPageOptions={[10, 25, 50]}
              isActionBodyTemplatePassive={true}
              isAddSelectedItemsActive={selectedData?.length >= 1 ? true : false}
              isAddSelectedItemsLoading={loading}
              handleAddSelectedItems={handleAddSystem}
              isDataSelectable={isRowSelectable}
              rowClassName={rowClassName}
              selectionMode={"multiple"}
              metaKeySelection={false}
            >
              {SignumColumn("name", t("Name"), "name", {
                filterMatchModeOptions: () => console.log("filterMatchModeOptions"),
                onFilterApplyClick: () => console.log("onFilterApplyClick"),
                onFilterClear: () => console.log("onFilterClear"),
                sortable: true,
              })}

              {SignumColumn("description", t("Description"), "description", {
                filterMatchModeOptions: () => console.log("filterMatchModeOptions"),
                onFilterApplyClick: () => console.log("onFilterApplyClick"),
                onFilterClear: () => console.log("onFilterClear"),
                sortable: true,
              })}

              {SignumColumn("createdAt", t("Created At"), "createdAt", {
                filterMatchModeOptions: () => console.log("filterMatchModeOptions"),
                onFilterApplyClick: () => console.log("onFilterApplyClick"),
                onFilterClear: () => console.log("onFilterClear"),
                sortable: true,
              })}

              {children}
            </SignumDataTable>
          </div>
        </div>
      </div>
    );
  },
);
