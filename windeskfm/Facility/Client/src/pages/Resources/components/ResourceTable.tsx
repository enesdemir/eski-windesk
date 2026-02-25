import Fuse from "fuse.js";
import { FilterMatchMode } from "primereact/api";
import { Button } from "primereact/button";
import { Column } from "primereact/column";
import { Dialog } from "primereact/dialog";
import { MultiSelect } from "primereact/multiselect";
import React, { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import env from "@env";

import { SignumDataTable, SignumDeleteDialog, SignumToolbar } from "../../../components/SignumComponents";
import { SignumColumn } from "../../../components/SignumComponents/SignumDataTable";
import useToast from "../../../hooks/useToast";
import ResourceService from "../../../services/resources";
import AddResourceToWareHouse from "../forms/AddResourceToWareHouse";
import ResourceForm from "../forms/ResourceForm";
import { ResourceTableFilters, normalizeResource } from "./ResourceTableFilters";
import { ResourceExport } from "./ResourceExport";
import { ResourceImport } from "./ResourceImport";

//todo add interface Node
interface IColumn {
  field: string;
  header: string;
}

interface Params {
  setSelectedResources?: any;
  children?: any;
  isToolbarActive?: boolean;
}

export const ResourceTable = React.forwardRef(
  (
    { children, setSelectedResources, isToolbarActive = true }: Params, //todo if it is unnecessary, remove "isToolbarActive"
    ref: React.Ref<any>,
  ) => {
    //---------------CONSTANTS-----------------//
    const { t } = useTranslation(["common"]);
    const { toast } = useToast();
    const matchModes = [
      { label: t("Starts With"), value: FilterMatchMode.STARTS_WITH },
      { label: t("Ends With"), value: FilterMatchMode.ENDS_WITH },
      { label: t("Contains"), value: FilterMatchMode.CONTAINS },
    ];
    const dtRef = useRef<any>(null);
    const [lazyParams, setLazyParams] = useState({
      first: 0,
      rows: 10,
      page: 0,
      sortField: null || undefined,
      sortOrder: 1,
      filters: {},
    });

    const columns = [
      //{ field: "name", header: t("Name") },
      { field: "createdBy", header: t("Created By") },
      { field: "createdOn", header: t("Created On") },
      //{ field: "category", header: t("Category") },
      //{ field: "description", header: t("Description") },
      //{ field: "count", header: t("Count") },
    ];
    //-----------------------------------------//

    let emptyResource = {
      id: "",
      name: "",
      createdBy: "",
      createdOn: "",
      category: "",
      description: "",
      location: "",
      count: 0,
      tag: [],

      documents: "",
      images: "",
    };

    const [resourcesData, setResourcesData] = useState<Node[]>([]);
    const [baseResources, setBaseResources] = useState<Node[]>([]);
    const [allResourcesData, setAllResourcesData] = useState<Node[]>([]);
    const [isFilterActive, setIsFilterActive] = useState(false);
    const [isUpdate, setIsUpdate] = useState<boolean>(false);
    const [editDia, setEditDia] = useState<boolean>(false);
    const [selectedNodeKey, setSelectedNodeKey] = useState<any>(""); //TODO MERGE SELECTEDNODEID AND SELECTEDNODEKEY IF ONE OF THEM IS NOT NECESSARY
    const [selectedNodeId, setSelectedNodeId] = useState<any>("");
    const [selectedNode, setSelectedNode] = useState<any>({});
    const [resource, setResource] = useState(emptyResource);
    const [delDia, setDelDia] = useState<boolean>(false);
    const [resourceCounts, setResourceCounts] = useState(0);
    const [isSortable, setIsSortable] = useState<boolean>(true);

    const [searchKey, setSearchKey] = useState("");
    const [loading, setLoading] = useState<boolean>(false);
    const [isClear, setIsClear] = useState<boolean>(false); //will be added
    const [selectedColumn, setSelectedColumn] = useState<string>(""); //will be added
    const [selectedData, setSelectedData] = useState(null);
    const [loadingCount, setLoadingCount] = useState<boolean>(false); //will be added
    const [selectedColumns, setSelectedColumns] = useState<IColumn[]>(columns);
    const [columnShowDia, setColumnShowDia] = useState<boolean>(false);
    const [columnSearchKey, setColumnSearchKey] = useState<string>("");
    const [searchType, setSearchType] = useState<string>("");
    const [submitted, setSubmitted] = useState(false);
    const [addDia, setAddDia] = useState(false);
    const [importDia, setImportDia] = useState(false);
    const [exportDia, setExportDia] = useState(false);
    const [addWareHouseDia, setAddWareHouseDia] = useState(false);

    const sortable = (count: number) => {
      if (count > 10000) {
        setIsSortable(false);
      } else {
        setIsSortable(true);
      }
    };
    useEffect(() => {
      getResources();
      setSelectedData(null);
    }, [lazyParams]);

    useEffect(() => {
      setSelectedColumns([]);
    }, []);

    const getResources = () => {
      if (isFilterActive) {
        return;
      }

      if (searchKey === "" && selectedColumn === "") {
        setLoadingCount(true);
        setIsSortable(false);
        ResourceService.getResourceCounts().then((response) => {
          setResourceCounts(response.data.totalCount);
          sortable(response.data.totalCount);
          setLoadingCount(false);
        });
        if (!isClear) {
          setLoading(true);
        }

        ResourceService.findResources({
          page: lazyParams.page + 1,
          limit: lazyParams.rows,
          orderBy: lazyParams.sortOrder === 1 && !addDia ? "ASC" : "DESC",
          orderByColumn: lazyParams.sortField ? [lazyParams.sortField] : addDia ? ["createdAt"] : ["name"],
        })
          .then((res) => {
            let temp = res.data.children?.map((child: any) => ({
              ...child,
            }));
            // setTypesData(temp);
            const normalized = temp.map(normalizeResource);
            setResourcesData(normalized);
            setBaseResources(normalized);
            setLoading(false);
          })
          .catch((err) => {
            toast?.current?.show({
              severity: "error",
              summary: "Error",
              detail: err.response ? err.response.data.message : err.message,
              life: 2000,
            });
            setLoading(false);
          });
      } else if (searchKey === "" && selectedColumn !== "") {
        setLoadingCount(true);
        setIsSortable(false);
        setLoading(true);

        ResourceService.findSearchByColumnOrder({
          page: lazyParams.page + 1,
          limit: lazyParams.rows,
          orderBy: lazyParams.sortOrder === 1 ? "ASC" : "DESC",
          orderByColumn: lazyParams.sortField ? lazyParams.sortField : "",
          searchColumn: selectedColumn,
          searchString: columnSearchKey,
          searchType: searchType,
          searchedStringTotalCount: resourceCounts,
        })
          .then((response: any) => {
            // setData(response.data.children);
            // setTypesData(response.data.children);
            const normalized = response.data.children.map(normalizeResource);
            setResourcesData(normalized);
            setBaseResources(normalized);
            setLoading(false);
            setLoadingCount(false);
            sortable(resourceCounts);
          })
          .catch((err: any) => {
            toast?.current?.show({
              severity: "error",
              summary: "Error",
              detail: err.response ? err.response.data.message : err.message,
              life: 2000,
            });
            setLoading(false);
          });
      } else {
        setLoadingCount(true);
        setIsSortable(false);
        setLoading(true);

        ResourceService.findSearchOrder({
          page: lazyParams.page + 1,
          limit: lazyParams.rows,
          orderBy: lazyParams.sortOrder === 1 ? "ASC" : "DESC",
          orderByColumn: lazyParams.sortField ? lazyParams.sortField : "",
          searchString: searchKey,
          searchedStringTotalCount: resourceCounts,
        })
          .then((response) => {
            // setData(response.data.children);
            // setTypesData(response.data.children);
            const normalized = response.data.children.map(normalizeResource);
            setResourcesData(normalized);
            setBaseResources(normalized);

            setLoading(false);
            setLoadingCount(false);
            sortable(resourceCounts);
          })
          .catch((err) => {
            toast?.current?.show({
              severity: "error",
              summary: "Error",
              detail: err.response ? err.response.data.message : err.message,
              life: 2000,
            });
            setLoading(false);
          });
      }
    };

    const handleEdit = (rowData: any) => {
      setIsUpdate(true);
      setEditDia(true);
      setSelectedNodeKey(rowData.key);
      setSelectedNodeId(rowData.id);
      setSelectedNode(rowData);
    };

    const handleDelete = (rowData: any) => {
      // setType(rowData);
      setResource(rowData);
      setDelDia(true);
    };

    const handleFindInPageSearch = async (event: any) => {
      const options = {
        keys: ["name", "modelNo", "modelReference", "createdAt", "className"],
        threshold: 0.1,
        location: 0,
        distance: 100,
      };
      // const fuse = new Fuse(typesData, options);
      const fuse = new Fuse(resourcesData, options);

      if (event.key === "Enter") {
        event.preventDefault();
        let _searchKey = await event.target.value;
        if (_searchKey !== "") {
          setSearchKey(_searchKey);
          let results = fuse.search(_searchKey);
          setResourceCounts(results.length);
          let _data = results.map((result: any) => result.item);
          // setData(_data);
          // setTypesData(_data);
          setResourcesData(_data);
        } else {
          handleReset();
        }
      }
    };

    const handleReset = async () => {
      if (dtRef.current !== null) {
        dtRef.current.reset();
      }

      setIsClear(true);
      setIsFilterActive(false);
      setFilters({
        name: "",
        sapCode: "",
        category: "",
      });
      setSearchKey("");

      setLoadingCount(true);
      setIsSortable(false);
      ResourceService.getResourceCounts().then((response) => {
        setResourceCounts(response.data.totalCount);
        sortable(response.data.totalCount);
        setLoadingCount(false);

        setLazyParams({
          first: 0,
          rows: 10,
          page: 0,
          // orderBy: "ASC",
          // orderByColumn: ["email"],
          sortField: null || undefined,
          sortOrder: 1,
          filters: {},
        });

        setSelectedColumn("");
      });
      setLoading(true);
      ResourceService.findResources({
        page: lazyParams.page + 1,
        limit: lazyParams.rows,
        orderBy: lazyParams.sortOrder === 1 ? "ASC" : "DESC",
        orderByColumn: lazyParams.sortField ? [lazyParams.sortField] : [],
      })
        .then((response) => {
          // setData(response.data.children);
          // setTypesData(response.data.children)
          const normalized = response.data.children.map(normalizeResource);
          setResourcesData(normalized);
          setBaseResources(normalized);
          setLoading(false);
        })
        .catch((err) => {
          toast?.current?.show({
            severity: "error",
            summary: "Error",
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
      const typesString = t("Showing {first} to {last} of {totalRecords} Resources");
      return loadingCount === true ? t("Loading...") : typesString;
    };

    const onColumnToggle = (event: any) => {
      let selectedColumns = event.value;
      let orderedSelectedColumns = columns.filter((col) =>
        selectedColumns.some((sCol: { field: string }) => sCol.field === col.field),
      );
      setSelectedColumns(orderedSelectedColumns);
    };

    const onFilterApplyClick = (e: any) => {
      let _searchKey = e.constraints.constraints[0].value;

      let searchType = e.constraints.constraints[0].matchMode.toUpperCase();
      if (searchType === "STARTSWITH") {
        searchType = "STARTS WITH";
      }

      if (searchType === "ENDSWITH") {
        searchType = "ENDS WITH";
      }

      setColumnSearchKey(_searchKey);
      setSelectedColumn(e.field);
      setSearchType(searchType);

      setLoadingCount(true);
      setIsSortable(false);
      ResourceService.getSearchColumnTypeCounts({
        searchColumn: e.field,
        searchString: _searchKey,
        searchType: searchType,
      }).then((response) => {
        setResourceCounts(response.data.totalCount);
        sortable(response.data.totalCount);
        setLoadingCount(false);
      });

      setLoading(true);
      ResourceService.findSearchByColumn({
        page: lazyParams.page + 1,
        limit: lazyParams.rows,
        orderBy: lazyParams.sortOrder === 1 ? "ASC" : "DESC",
        orderByColumn: lazyParams.sortField ? lazyParams.sortField : "",
        searchColumn: e.field,
        searchString: _searchKey,
        searchType: searchType,
      })
        .then((response) => {
          // setData(response.data.children);
          // setTypesData(response.data.children);
          const normalized = response.data.children.map(normalizeResource);
          setResourcesData(normalized);
          setBaseResources(normalized);
          _searchKey = "";
          setLoading(false);
        })
        .catch((err) => {
          toast?.current?.show({
            severity: "error",
            summary: "Error",
            detail: err.response ? err.response.data.message : err.message,
            life: 2000,
          });
          setLoading(false);
        });
    };
    // const handleAddResourceToWareHouse = (rowData: any) => {
    //   setAddWareHouseDia(true);
    //   setSelectedNodeKey(rowData.key);
    //   setSelectedNodeId(rowData.id);
    // };
    const filterApplyTemplate = (options: any) => {
      return (
        <Button
          type="button"
          icon="pi pi-check"
          label={t("Apply")}
          onClick={options.filterApplyCallback}
          className="p-button-sm"
        />
      );
    };

    const filterClearTemplate = (options: any) => {
      return (
        <Button
          type="button"
          icon="pi pi-times"
          label={t("Clear")}
          onClick={() => options.filterClearCallback()}
          className="p-button-text"
        />
      );
    };

    const columnComponents = selectedColumns?.map((col: any, key: any) => {
      col.field = col.field.toString();

      return (
        <Column
          key={col.field}
          field={col?.field || ""}
          header={col.header}
          filter
          filterField={col?.field}
          sortable={isSortable}
          filterMatchModeOptions={matchModes}
          onFilterApplyClick={onFilterApplyClick}
          onFilterClear={handleReset}
          showFilterOperator={false}
          filterPlaceholder={t("Search")}
          filterClear={filterClearTemplate}
          filterApply={filterApplyTemplate}
          showAddButton={false}
        />
      );
    });

    const deleteResource = () => {
      ResourceService.remove(resource.id)
        .then((response: any) => {
          toast?.current?.show({
            severity: "success",
            summary: t("Successful"),
            detail: t("Type Deleted"),
            life: 3000,
          });
          setDelDia(false);
          setResource(emptyResource);
          getResources();
        })
        .catch((err: any) => {
          toast?.current?.show({
            severity: "error",
            summary: "Error",
            detail: err.response ? err.response.data.message : err.message,
            life: 2000,
          });
          setDelDia(false);
          setResource(emptyResource);
          getResources();
        });
    };

    const allResources = () => {
      ResourceService.findAllResources()
        .then((res) => {
          setAllResourcesData(res.data);
        })
        .catch((err) => {
          toast?.current?.show({
            severity: "error",
            summary: "Error",
            detail: err.response ? err.response.data.message : err.message,
            life: 2000,
          });
        });
    };
    return (
      <>
        <SignumToolbar
          addTitle={t("Add Resource")}
          handleAdd={() => setAddDia(true)}
          // handleImport={() => setImportDia(true)}
          // handleExport={() => {
          //   setExportDia(true);
          //   allResources();
          // }}
        />
        <div className="grid crud-demo">
          <div className="col-12">
            <div className="card">
              <ResourceTableFilters
                baseResources={baseResources}
                isFilterActive={isFilterActive}
                lazyParams={lazyParams}
                setResourcesData={setResourcesData}
                setResourceCounts={setResourceCounts}
                setIsSortable={setIsSortable}
                setIsFilterActive={setIsFilterActive}
                setLazyParams={setLazyParams}
                onReset={handleReset}
              />

              <SignumDataTable
                title={t("Resources")}
                // value={mockResourceData}
                value={resourcesData}
                tableHeader={t("Resources List")}
                emptyMessage={t("Resources Not Found")}
                rows={lazyParams.rows}
                handleEdit={handleEdit}
                handleDelete={handleDelete}
                handleFindInPageSearch={handleFindInPageSearch}
                handleReset={handleReset}
                loading={loading}
                onPage={onPage}
                onSort={onSort}
                first={lazyParams.first}
                totalRecords={resourceCounts}
                sortField={lazyParams.sortField}
                sortOrder={lazyParams.sortOrder}
                selection={selectedData}
                onSelectionChange={(e: any) => {
                  setSelectedData(e.value);
                  setSelectedNodeKey(e.value.map((item: any) => item.key));
                  if (!isToolbarActive) {
                    setSelectedResources(e.value.map((item: any) => item.key));
                  }
                }}
                currentPageReportTemplate={countTemplate()}
                onColumnToggle={onColumnToggle}
                selectedColumns={selectedColumns}
                handleColumnSelect={() => setColumnShowDia(true)}
                ref={dtRef}
                filterMatchModeOptions={matchModes}
                onFilterApplyClick={onFilterApplyClick}
                onFilterClear={handleReset}
                sortable={isSortable}
                rowsPerPageOptions={[10, 25, 50]}
                // handleAddResourceToWareHouse={handleAddResourceToWareHouse}
              >
                {SignumColumn("name", t("Name"), "name", {
                  filterMatchModeOptions: matchModes,
                  onFilterApplyClick,
                  onFilterClear: handleReset,
                  sortable: true,
                })}
                {SignumColumn("description", t("Description"), "description", {
                  filterMatchModeOptions: matchModes,
                  onFilterApplyClick,
                  onFilterClear: handleReset,
                  sortable: true,
                })}
                {env.VITE_API_SHOW_INTEGRATION_INFORMATION
                  ? SignumColumn("sap_code", t("Sap Code"), "sap_code", {
                      filterMatchModeOptions: matchModes,
                      // onFilterApplyClick:onFilterSapCodeApplyClick,
                      onFilterApplyClick,
                      onFilterClear: handleReset,
                      sortable: true,
                    })
                  : null}
                {SignumColumn("category", t("Category"), "category", {
                  filterMatchModeOptions: matchModes,
                  onFilterApplyClick,
                  onFilterClear: handleReset,
                  sortable: false,
                  isFilter: false,
                })}

                {SignumColumn("count", t("Count"), "count", {
                  filterMatchModeOptions: matchModes,
                  onFilterApplyClick,
                  onFilterClear: handleReset,
                  sortable: true,
                })}
                {SignumColumn("measurementUnit", t("Measurement Unit"), "measurementUnit", {
                  filterMatchModeOptions: matchModes,
                  onFilterApplyClick,
                  onFilterClear: handleReset,
                  sortable: false,
                  isFilter: false,
                })}

                {children}

                {columnComponents}
              </SignumDataTable>
            </div>

            <div>
              <Dialog
                header={t("More Columns")}
                visible={columnShowDia}
                style={{ width: "20vw" }}
                onHide={() => {
                  setColumnShowDia(false);
                }}
                blockScroll
              >
                <MultiSelect
                  value={selectedColumns}
                  options={columns}
                  optionLabel="header"
                  onChange={onColumnToggle}
                  placeholder={t("Select Column")}
                  style={{ width: "100%" }}
                />
              </Dialog>

              {resourcesData && (
                <SignumDeleteDialog
                  delDia={delDia}
                  setDelDia={setDelDia}
                  handleDeleteItem={deleteResource}
                  itemName={resource?.name}
                />
              )}

              <ResourceForm
                submitted={submitted}
                setSubmitted={setSubmitted}
                selectedNodeKey={selectedNodeKey}
                selectedNodeId={selectedNodeId}
                selectedNode={selectedNode}
                editDia={editDia}
                getResources={getResources}
                setAddDia={setAddDia}
                setEditDia={setEditDia}
                isUpdate={isUpdate}
                setIsUpdate={setIsUpdate}
                addDia={addDia}
              />

              <ResourceImport setImportDia={setImportDia} importDia={importDia} />

              <ResourceExport
                data={allResourcesData}
                setExportDia={setExportDia}
                exportDia={exportDia}
                setSubmitted={setSubmitted}
                submitted={submitted}
              />
              <AddResourceToWareHouse
                addWareHouseDia={addWareHouseDia}
                setAddWareHouseDia={setAddWareHouseDia}
                selectedNodeKey={selectedNodeKey}
                selectedNodeId={selectedNodeId}
                getResources={getResources}
              />
            </div>
          </div>
        </div>
      </>
    );
  },
);
