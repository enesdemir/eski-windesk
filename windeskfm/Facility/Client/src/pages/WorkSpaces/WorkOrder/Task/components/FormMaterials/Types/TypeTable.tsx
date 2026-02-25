import Fuse from "fuse.js";
import { FilterMatchMode, FilterOperator } from "primereact/api";
import { Button } from "primereact/button";
import { Column } from "primereact/column";
import { DataTable } from "primereact/datatable";
import { Dialog } from "primereact/dialog";
import { MultiSelect } from "primereact/multiselect";
import React, { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import env from '@env'

import { SignumDeleteDialog, SignumToolbar } from "../../../../../../../components/SignumComponents";
import { SignumColumn, SignumDataTable } from "../../../../../../../components/SignumComponents/SignumDataTable";
import useToast from "../../../../../../../hooks/useToast";
import AssetClassificationsService from "../../../../../../../services/assetclassifications";
import TypesService from "../../../../../../../services/types";
import { TypeAdvanceSearch } from "./TypeAdvanceSearch";

interface Node {
  id: string;
  name: string;
  description: string;
  tag: string[];
  accessibilityPerformance: string;
  codePerformance: string;
  color: string;
  constituents: string;
  documents: string;
  expectedLife: number;
  features: string;
  finish: string;
  images: string;
  material: string;
  modelNo: string;
  modelReference: string;
  nominalHeight: string;
  nominalLength: string;
  nominalWidth: string;
  replacementCost: string;
  shape: string;
  size: string;
  sustainabilityPerformance: string;
  warranty: string;
  warrantyDurationLabor: string;
  warrantyDurationParts: string;

  className: string;
  canDelete: boolean;
  isActive: boolean;
  isDeleted: boolean;
  key: string;
  realm: string;
  children: Node[];
  // updatedAt: string,
  // createdAt:string
}
interface IColumn {
  field: string;
  header: string;
}

interface Params {
  setSelectedTypes?: any;
  children?: any;
  isToolbarActive?: boolean;
  isActionBodyTemplatePassive?: boolean;
  isAdvanceSearchActive?: boolean;
}

export const TypeTable = React.forwardRef(
  (
    {
      children,
      setSelectedTypes,
      isToolbarActive = false,
      isActionBodyTemplatePassive = true,
      isAdvanceSearchActive = true,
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

    let emptyType = {
      id: "",
      name: "",
      description: "",
      tag: [],
      accessibilityPerformance: "",
      codePerformance: "",
      color: "",
      constituents: "",
      documents: "",
      expectedLife: "",
      features: "",
      finish: "",
      images: "",
      material: "",
      modelNo: "",
      modelReference: "",
      nominalHeight: "",
      nominalLength: "",
      nominalWidth: "",
      replacementCost: "",
      shape: "",
      size: "",
      sustainabilityPerformance: "",
      warranty: "",
      warrantyDurationLabor: "",
      warrantyDurationParts: "",
    };
    const { t } = useTranslation(["common"]);
    const columns = [
      { field: "className", header: t("Class Name") },
      { field: "codePerformance", header: t("Code Performance") },
      { field: "expectedLife", header: t("Expected Life") },
      { field: "features", header: t("Features") },
      { field: "material", header: t("Material") },
      { field: "measurementUnit", header: t("Measurement Unit") },
      { field: "modelNo", header: t("Model No") },
      { field: "modelReference", header: t("Model Reference") },
      { field: "nominalHeight", header: t("Nominal Height") },
      { field: "nominalLength", header: t("Nominal Length") },
      { field: "nominalWidth", header: t("Nominal Width") },
      { field: "replacementCost", header: t("Replacement Cost") },
      { field: "shape", header: t("Shape") },
      { field: "size", header: t("Size") },
      {
        field: "sustainabilityPerformance",
        header: t("Sustainability Performance"),
      },
      { field: "tag", header: t("Tag") },
      { field: "warranty", header: t("Warranty") },
      { field: "warrantyDurationLabor", header: t("Warranty Duration Labor") },
      { field: "warrantyDurationParts", header: t("Warranty Duration Parts") },
    ];

    const { toast } = useToast();
    const [typesData, setTypesData] = useState<Node[]>([]);
    const [selectedTypesData, setSelectedTypesData] = useState<Node[]>([]);
    const [allTypesData, setAllTypesData] = useState<Node[]>([]);
    const [isUpdate, setIsUpdate] = useState<boolean>(false);
    const [editDia, setEditDia] = useState<boolean>(false);
    const [selectedNodeKey, setSelectedNodeKey] = useState<any>("");
    const [selectedNodeId, setSelectedNodeId] = useState<any>("");
    const [type, setType] = useState(emptyType);
    const [delDia, setDelDia] = useState<boolean>(false);
    const [typeCounts, setTypeCounts] = useState(0);
    const [isSortable, setIsSortable] = useState<boolean>(true);
    const [searchKey, setSearchKey] = useState("");
    const [loading, setLoading] = useState<boolean>(false);
    const [data, setData] = useState<Node[]>([]);
    const dtRef = useRef<any>(null);
    const [isClear, setIsClear] = useState<boolean>(false); //will be added
    const [selectedColumn, setSelectedColumn] = useState<string>(""); //will be added
    const [selectedData, setSelectedData] = useState<any>();
    const [loadingCount, setLoadingCount] = useState<boolean>(false); //will be added
    const [selectedColumns, setSelectedColumns] = useState<IColumn[]>(columns);
    const [columnShowDia, setColumnShowDia] = useState<boolean>(false);
    const [columnSearchKey, setColumnSearchKey] = useState<string>("");
    const [searchType, setSearchType] = useState<string>("");
    const [submitted, setSubmitted] = useState(false);
    const [addDia, setAddDia] = useState(false);
    const [importDia, setImportDia] = useState(false);
    const [exportDia, setExportDia] = useState(false);
    const [cloneDia, setCloneDia] = useState(false);
    const [advancedSearchVisible, setAdvancedSearchVisible] = useState<boolean>(false);

    const matchModes = [
      { label: t("Starts With"), value: FilterMatchMode.STARTS_WITH },
      { label: t("Ends With"), value: FilterMatchMode.ENDS_WITH },
      { label: t("Contains"), value: FilterMatchMode.CONTAINS },
    ];

    useEffect(() => {
      getTypes();
      setSelectedData(null);
    }, [lazyParams]);

    useEffect(() => {
      setSelectedColumns([]);
    }, []);

    const sortable = (count: number) => {
      if (count > 10000) {
        setIsSortable(false);
      } else {
        setIsSortable(true);
      }
    };

    const getTypes = () => {
      if (searchKey === "" && selectedColumn === "") {
        setLoadingCount(true);
        setIsSortable(false);
        TypesService.getTypeCounts().then((response) => {
          setTypeCounts(response.data.totalCount);
          sortable(response.data.totalCount);
          setLoadingCount(false);
        });
        if (!isClear) {
          setLoading(true);
        }

        TypesService.findAll({
          page: lazyParams.page + 1,
          limit: lazyParams.rows,
          orderBy: lazyParams.sortOrder === 1 && !addDia ? "ASC" : "DESC",
          orderByColumn: lazyParams.sortField ? [lazyParams.sortField] : addDia ? ["createdAt"] : ["name"],
        })
          .then((res) => {
            // let temp = res.data.children?.map((child: any) => ({
            //   ...child,
            // }));
            // setTypesData(temp);
            setTypesData(res.data.children);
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
      } else if (searchKey === "" && selectedColumn != "") {
        setLoadingCount(true);
        setIsSortable(false);
        setLoading(true);

        TypesService.findSearchByColumnOrder({
          page: lazyParams.page + 1,
          limit: lazyParams.rows,
          orderBy: lazyParams.sortOrder === 1 ? "ASC" : "DESC",
          orderByColumn: lazyParams.sortField ? lazyParams.sortField : "",
          searchColumn: selectedColumn,
          searchString: columnSearchKey,
          searchType: searchType,
          searchedStringTotalCount: typeCounts,
        })
          .then((response: any) => {
            // setData(response.data.children);
            setTypesData(response.data.children);
            setLoading(false);
            setLoadingCount(false);
            sortable(typeCounts);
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
        // console.log(lazyParams.sortField);

        TypesService.findSearchOrder({
          page: lazyParams.page + 1,
          limit: lazyParams.rows,
          orderBy: lazyParams.sortOrder === 1 ? "ASC" : "DESC",
          orderByColumn: lazyParams.sortField ? [lazyParams.sortField] : [],
          searchString: searchKey,
          searchedStringTotalCount: typeCounts,
        })
          .then((response) => {
            // setData(response.data.children);
            setTypesData(response.data.children);
            setLoading(false);
            setLoadingCount(false);
            sortable(typeCounts);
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
    };

    const handleClone = (rowData: any) => {
      setCloneDia(true);
      setSelectedNodeKey(rowData.key);
      setSelectedNodeId(rowData.id);
    };
    const handleDelete = (rowData: any) => {
      setType(rowData);
      setDelDia(true);
    };

    const handleFindInPageSearch = async (event: any) => {
      const options = {
        keys: [
          "name",
          "modelNo",
          "modelReference",
          "createdAt",
          "className",
          ...selectedColumns.map((col: any) => col.field),
        ],
        threshold: 0.1,
        location: 0,
        distance: 100,
      };
      const fuse = new Fuse(typesData, options);

      if (event.key === "Enter") {
        event.preventDefault();
        let _searchKey = await event.target.value;
        if (_searchKey !== "") {
          setSearchKey(_searchKey);
          // console.log(fuse.search(_searchKey));
          let results = fuse.search(_searchKey);
          // console.log(results.length);
          setTypeCounts(results.length);
          let _data = results.map((result: any) => result.item);
          // setData(_data);
          setTypesData(_data);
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
      // setSearchKey("");

      setLoadingCount(true);
      setIsSortable(false);
      TypesService.getTypeCounts().then((response) => {
        setTypeCounts(response.data.totalCount);
        sortable(response.data.totalCount);
        setLoadingCount(false);
        setSelectedColumn("");
      });
      setLoading(true);
      TypesService.findAll({
        page: lazyParams.page + 1,
        limit: lazyParams.rows,
        orderBy: lazyParams.sortOrder === 1 ? "ASC" : "DESC",
        orderByColumn: lazyParams.sortField ? [lazyParams.sortField] : ["name"],
      })
        .then((response) => {
          // setData(response.data.children);
          setTypesData(response.data.children);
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

    const onSelectionChange = (e: any) => {
      setSelectedData(e.value);
    };

    const countTemplate = () => {
      const typesString = t("Showing {first} to {last} of {totalRecords} Types");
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
      TypesService.getSearchColumnTypeCounts({
        searchColumn: e.field,
        searchString: _searchKey,
        searchType: searchType,
      }).then((response) => {
        setTypeCounts(response.data.totalCount);
        sortable(response.data.totalCount);
        setLoadingCount(false);
      });

      setLoading(true);
      TypesService.findSearchByColumn({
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
          setTypesData(response.data.children);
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

    const onFilterSapCodeApplyClick = (e: any) => {
      let _searchKey = e.constraints.constraints[0].value;

      if (_searchKey === null || _searchKey.match(/^ *$/) !== null) {
        handleReset();
        return;
      }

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
      TypesService.getSearchColumnTypeCounts({
        searchColumn: e.field,
        searchString: _searchKey,
        searchType: searchType,
      }).then((response) => {
        setTypeCounts(response.data.totalCount);
        sortable(response.data.totalCount);
        setLoadingCount(false);
      });

      setLoading(true);
      TypesService.findSearchByColumn({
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
          setTypesData(response.data.children);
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
    const deleteType = () => {
      TypesService.remove(type.id)
        .then((response) => {
          toast?.current?.show({
            severity: "success",
            summary: t("Successful"),
            detail: t("Type Deleted"),
            life: 3000,
          });
          setDelDia(false);
          setType(emptyType);
          getTypes(); //loadLazyData();
        })
        .catch((err) => {
          toast?.current?.show({
            severity: "error",
            summary: "Error",
            detail: err.response ? err.response.data.message : err.message,
            life: 2000,
          });
          setDelDia(false);
          setType(emptyType);
          getTypes(); //loadLazyData();
        });
    };

    const allTypes = () => {
      TypesService.findAllType()
        .then((res) => {
          setAllTypesData(res.data);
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
      <div className="grid crud-demo">
        <div className="col-5">
          {!isToolbarActive ? (
            <div></div>
          ) : (
            <SignumToolbar
              fieldString={t("Type")}
              handleAdd={() => setAddDia(true)}
              handleImport={() => setImportDia(true)}
              handleExport={() => {
                setExportDia(true);
                allTypes();
              }}
              addTitle={t("Add Type")}
            />
          )}

          <div>
            {isAdvanceSearchActive ? (
              <TypeAdvanceSearch
                setData={setTypesData}
                setItemCounts={setTypeCounts}
                setLoadingCount={setLoadingCount}
                setIsSortable={setIsSortable}
                getItems={getTypes}
                sortable={sortable}
                handleGlobalReset={handleReset}
                lazyParams={lazyParams}
                setSearchKey={setSearchKey}
                visible={advancedSearchVisible}
                setVisible={setAdvancedSearchVisible}
              />
            ) : null}
            <SignumDataTable
              title={t("Type")}
              value={typesData}
              tableHeader={t("Type List")}
              emptyMessage={t("Types Not Found")}
              rows={lazyParams.rows}
              handleEdit={handleEdit}
              handleDelete={handleDelete}
              handleFindInPageSearch={handleFindInPageSearch}
              handleReset={handleReset}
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
                setSelectedNodeKey(e.value.map((item: any) => item.key));
                if (!isToolbarActive) {
                  setSelectedTypes(e.value.map((item: any) => item.key));
                }
              }}
              currentPageReportTemplate={countTemplate()}
              // onColumnToggle={onColumnToggle}
              selectedColumns={selectedColumns}
              handleColumnSelect={() => setColumnShowDia(true)}
              ref={dtRef}
              filterMatchModeOptions={matchModes}
              onFilterApplyClick={onFilterApplyClick}
              onFilterClear={handleReset}
              sortable={isSortable}
              rowsPerPageOptions={[10, 25, 50]}
              handleClone={handleClone}
              isActionBodyTemplatePassive={isActionBodyTemplatePassive}
            >
              {SignumColumn("name", t("Name"), "name", {
                filterMatchModeOptions: matchModes,
                onFilterApplyClick,
                onFilterClear: handleReset,
                sortable: true,
              })}
              {/* {env.VITE_API_SHOW_INTEGRATION_INFORMATION
                ? SignumColumn("sap_code", t("Sap Code"), "sap_code", {
                    filterMatchModeOptions: matchModes,
                    onFilterApplyClick: onFilterSapCodeApplyClick,
                    onFilterClear: handleReset,
                    sortable: true,
                  })
                : null} */}

              {SignumColumn("superSet", t("Super Set"), "superSet", {
                filterMatchModeOptions: matchModes,
                onFilterApplyClick,
                onFilterClear: handleReset,
                sortable: true,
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

            {typesData && (
              <SignumDeleteDialog
                delDia={delDia}
                setDelDia={setDelDia}
                handleDeleteItem={deleteType}
                itemName={type?.name}
              />
            )}
          </div>
        </div>

        {/* ---------------------Buttons------------------- */}

        <div className="card">
          <div className="flex align-content-center flex-wrap card-container" style={{ minHeight: "100%" }}>
            <div className="flex align-items-center justify-content-center">
              <Button
                label="Selected Types"
                className="p-button-raised p-button-info"
              // onClick={() => setShowTypes(true)}
              />
            </div>
          </div>
        </div>

        {/* ---------------------Selected Types------------------- */}

        <div className="col-5">
          {!isToolbarActive ? (
            <div></div>
          ) : (
            <SignumToolbar
              fieldString={t("Type")}
              handleAdd={() => setAddDia(true)}
              handleImport={() => setImportDia(true)}
              handleExport={() => {
                setExportDia(true);
                allTypes();
              }}
              addTitle={t("Add Type")}
            />
          )}

          <div>
            <SignumDataTable
              title={t("Type")}
              value={selectedTypesData}
              tableHeader={t("Selected Type List")}
              emptyMessage={t("Types Not Found")}
              rows={lazyParams.rows}
              handleEdit={handleEdit}
              handleDelete={handleDelete}
              handleFindInPageSearch={handleFindInPageSearch}
              handleReset={handleReset}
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
                setSelectedNodeKey(e.value.map((item: any) => item.key));
                if (!isToolbarActive) {
                  setSelectedTypes(e.value.map((item: any) => item.key));
                }
              }}
              currentPageReportTemplate={countTemplate()}
              // onColumnToggle={onColumnToggle}
              selectedColumns={selectedColumns}
              handleColumnSelect={() => setColumnShowDia(true)}
              ref={dtRef}
              filterMatchModeOptions={matchModes}
              onFilterApplyClick={onFilterApplyClick}
              onFilterClear={handleReset}
              sortable={isSortable}
              rowsPerPageOptions={[10, 25, 50]}
              handleClone={handleClone}
              isActionBodyTemplatePassive={isActionBodyTemplatePassive}
            >
              {SignumColumn("name", t("Name"), "name", {
                filterMatchModeOptions: matchModes,
                onFilterApplyClick,
                onFilterClear: handleReset,
                sortable: true,
              })}
              {/* {env.VITE_API_SHOW_INTEGRATION_INFORMATION
                ? SignumColumn("sap_code", t("Sap Code"), "sap_code", {
                    filterMatchModeOptions: matchModes,
                    onFilterApplyClick: onFilterSapCodeApplyClick,
                    onFilterClear: handleReset,
                    sortable: true,
                  })
                : null} */}

              {SignumColumn("superSet", t("Super Set"), "superSet", {
                filterMatchModeOptions: matchModes,
                onFilterApplyClick,
                onFilterClear: handleReset,
                sortable: true,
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

            {typesData && (
              <SignumDeleteDialog
                delDia={delDia}
                setDelDia={setDelDia}
                handleDeleteItem={deleteType}
                itemName={type?.name}
              />
            )}
          </div>
        </div>
      </div>
    );
  },
);
