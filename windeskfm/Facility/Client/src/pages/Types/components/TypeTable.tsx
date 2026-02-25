import Fuse from "fuse.js";
import { FilterMatchMode } from "primereact/api";
import { Button } from "primereact/button";
import { Column } from "primereact/column";
import { Dialog } from "primereact/dialog";
import { MultiSelect } from "primereact/multiselect";
import React, { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import env from "@env";

import { SignumDeleteDialog, SignumToolbar } from "@/components/SignumComponents";
import { SignumColumn, SignumDataTable } from "@/components/SignumComponents/SignumDataTable";
import useToast from "@/hooks/useToast";
import TypesService from "@/services/types";
import WorkspaceResourcesService from "@/services/workspaceResources";
import TypeForm from "../forms/TypeForm";
import { TypeAdvanceSearch } from "./TypeAdvanceSearch";
import { TypeExport } from "./TypeExport";
import { TypeImport } from "./TypeImport";
import { TypeFilterValues, TypeSearchPanel } from "./TypeSearchPanel";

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
}
interface IColumn {
  field: string;
  header: string;
}

interface Params {
  selectedTypes?: any;
  setSelectedTypes?: any;
  children?: any;
  isToolbarActive?: boolean;
  isActionBodyTemplatePassive?: boolean;
  isAdvanceSearchActive?: boolean;
  isAddSelectedItemsActive?: boolean;
  isAddSelectedItemsLoading?: boolean;
  handleAddSelectedItems?: (deneme: any) => void;
  isRowSelectable?: (deneme: any) => boolean;
  rowClassName?: any;
  resourcesOwner?: string;
  resourceOwnerId?: string;
  selectedWorkspaceId?: string;
  selectedResourceTypes?: any;
  setSelectedResourceTypes?: React.Dispatch<React.SetStateAction<any>>;
  locatedIn?: string;
}

const defaultTypeFilterValues: TypeFilterValues = {
  name: "",
  sapCode: "",
  modelNo: "",
  superSet: "",
};

export const TypeTable = React.forwardRef(
  (
    {
      children,
      setSelectedTypes,
      isActionBodyTemplatePassive = false,
      isAdvanceSearchActive = true,
      isAddSelectedItemsActive = false,
      isAddSelectedItemsLoading,
      handleAddSelectedItems = () => {
        console.log("first");
      },
      selectedTypes,
      isRowSelectable = () => true,
      rowClassName = "",
      resourcesOwner = "WorkSpace",
      resourceOwnerId = "",
      selectedWorkspaceId = "",
      selectedResourceTypes,
      setSelectedResourceTypes,
      locatedIn,
      isToolbarActive = true,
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
      { field: "material", header: t("Material") },
      { field: "features", header: t("Features") },
      { field: "expectedLife", header: t("Expected Life") },
      { field: "codePerformance", header: t("Code Performance") },
      { field: "nominalHeight", header: t("Nominal Height") },
      { field: "nominalLength", header: t("Nominal Length") },
      { field: "nominalWidth", header: t("Nominal Width") },
      { field: "replacementCost", header: t("Replacement Cost") },
      { field: "shape", header: t("Shape") },
      { field: "size", header: t("Size") },
      { field: "tag", header: t("Tag") },
      { field: "className", header: t("Class Name") },
      { field: "measurementUnit", header: t("Measurement Unit") },
      {
        field: "sustainabilityPerformance",
        header: t("Sustainability Performance"),
      },
      { field: "warranty", header: t("Warranty") },
      { field: "warrantyDurationLabor", header: t("Warranty Duration Labor") },
      { field: "warrantyDurationParts", header: t("Warranty Duration Parts") },
    ];

    const { toast } = useToast();
    const [typesData, setTypesData] = useState<Node[]>([]);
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
    const dtRef = useRef<any>(null);
    const [isClear, setIsClear] = useState<boolean>(false); //will be added
    const [selectedColumn, setSelectedColumn] = useState<string>(""); //will be added
    const [selectedData, setSelectedData] = useState<any>(null);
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
    const [filterValues, setFilterValues] = useState<TypeFilterValues>(defaultTypeFilterValues);
    const [appliedFilterValues, setAppliedFilterValues] = useState<TypeFilterValues>(defaultTypeFilterValues);

    const matchModes = [
      { label: t("Starts With"), value: FilterMatchMode.STARTS_WITH },
      { label: t("Ends With"), value: FilterMatchMode.ENDS_WITH },
      { label: t("Contains"), value: FilterMatchMode.CONTAINS },
    ];

    const hasAppliedFilter = Boolean(
      appliedFilterValues.name.trim() ||
        appliedFilterValues.sapCode.trim() ||
        appliedFilterValues.modelNo.trim() ||
        appliedFilterValues.superSet.trim(),
    );

    useEffect(() => {
      if (hasAppliedFilter) {
        loadTypesForFilterPanel();
      } else {
        getTypes();
      }
      setSelectedResourceTypes && setSelectedResourceTypes(null);
    }, [lazyParams, hasAppliedFilter, appliedFilterValues]);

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

    const getTypes = async () => {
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

        if (!resourcesOwner || resourcesOwner === "Project") {
          await WorkspaceResourcesService.getWorkspaceTypes(
            "WorkSpace",
            {
              page: lazyParams.page + 1,
              limit: lazyParams.rows,
              orderBy: lazyParams.sortOrder === 1 ? "ASC" : "DESC",
              orderByColumn: lazyParams.sortField ? [lazyParams.sortField] : ["name"],
            },
            selectedWorkspaceId,
          )
            .then((res) => {
              let types = res?.data?.nodeResources?.map((type: any) => {
                return { ...type?.properties, id: type?.identity?.low, realNodeId: type?.realNodeId };
              });

              setTypesData(types);
              setLoading(false);
            })
            .catch((err) => {
              toast?.current?.show({
                severity: "error",
                summary: t("Error"),
                detail: err.response ? err.response.data.message : err.message,
                life: 3000,
              });
              setLoading(false);
            });
        } else {
          await TypesService.findAll({
            page: lazyParams.page + 1,
            limit: lazyParams.rows,
            orderBy: lazyParams.sortOrder === 1 && !addDia ? "ASC" : "DESC",
            orderByColumn: lazyParams.sortField ? [lazyParams.sortField] : addDia ? ["createdAt"] : ["name"],
          })
            .then((res) => {
              setTypesData(res.data.children);
              setLoading(false);
            })
            .catch((err) => {
              toast?.current?.show({
                severity: "error",
                summary: t("Error"),
                detail: err.response ? err.response.data.message : err.message,
                life: 3000,
              });

              setLoading(false);
            });
        }
      } else if (searchKey === "" && selectedColumn !== "") {
        setLoadingCount(true);
        setIsSortable(false);
        setLoading(true);

        await TypesService.findSearchByColumnOrder({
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
            setTypesData(response.data.children);
            setLoading(false);
            setLoadingCount(false);
            sortable(typeCounts);
          })
          .catch((err: any) => {
            toast?.current?.show({
              severity: "error",
              summary: t("Error"),
              detail: err.response ? err.response.data.message : err.message,
              life: 3000,
            });
            setLoading(false);
          });
      } else {
        setLoadingCount(true);
        setIsSortable(false);
        setLoading(true);

        await TypesService.findSearchOrder({
          page: lazyParams.page + 1,
          limit: lazyParams.rows,
          orderBy: lazyParams.sortOrder === 1 ? "ASC" : "DESC",
          orderByColumn: lazyParams.sortField ? [lazyParams.sortField] : [],
          searchString: searchKey,
          searchedStringTotalCount: typeCounts,
        })
          .then((response) => {
            setTypesData(response.data.children);
            setLoading(false);
            setLoadingCount(false);
            sortable(typeCounts);
          })
          .catch((err) => {
            toast?.current?.show({
              severity: "error",
              summary: t("Error"),
              detail: err.response ? err.response.data.message : err.message,
              life: 3000,
            });
            setLoading(false);
          });
      }
    };

    const normalizeText = (value: any): string => String(value ?? "").toLocaleLowerCase("tr-TR").trim();

    const matchesText = (source: any, target: string): boolean => {
      if (!target.trim()) return true;
      return normalizeText(source).includes(normalizeText(target));
    };

    const loadTypesForFilterPanel = async () => {
      try {
        setLoading(true);
        setLoadingCount(true);

        const response = await TypesService.findAllType();
        const allTypes = Array.isArray(response?.data) ? response.data : [];

        const filtered = allTypes.filter((item: any) => {
          const sapCodeValue = item?.sap_code ?? item?.entegrasyonID ?? "";

          return (
            matchesText(item?.name, appliedFilterValues.name) &&
            matchesText(sapCodeValue, appliedFilterValues.sapCode) &&
            matchesText(item?.modelNo, appliedFilterValues.modelNo) &&
            matchesText(item?.superSet, appliedFilterValues.superSet)
          );
        });

        const sortField = lazyParams.sortField as string | undefined;
        const sortOrder = lazyParams.sortOrder ?? 1;

        if (sortField) {
          filtered.sort((a: any, b: any) => {
            const aValue = normalizeText(a?.[sortField]);
            const bValue = normalizeText(b?.[sortField]);
            const compare = aValue.localeCompare(bValue, "tr");
            return sortOrder === 1 ? compare : compare * -1;
          });
        }

        const page = lazyParams.page ?? 0;
        const rows = lazyParams.rows ?? 10;
        const start = page * rows;
        const end = start + rows;

        setTypesData(filtered.slice(start, end));
        setTypeCounts(filtered.length);
        setIsSortable(true);
      } catch (err: any) {
        toast?.current?.show({
          severity: "error",
          summary: t("Error"),
          detail: err.response ? err.response.data.message : err.message,
          life: 3000,
        });
      } finally {
        setLoading(false);
        setLoadingCount(false);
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
          let results = fuse.search(_searchKey);
          setTypeCounts(results.length);
          let _data = results.map((result: any) => result.item);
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

      setSearchKey("");
      setIsClear(true);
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
          setTypesData(response.data.children);
          setLoading(false);
        })
        .catch((err) => {
          toast?.current?.show({
            severity: "error",
            summary: t("Error"),
            detail: err.response ? err.response.data.message : err.message,
            life: 3000,
          });
          setLoading(false);
        });
    };

    const applyFilters = (values: TypeFilterValues) => {
      setFilterValues(values);
      setAppliedFilterValues(values);
      setSearchKey("");
      setSelectedColumn("");
      setColumnSearchKey("");
      setSearchType("");
      setLazyParams((prev) => ({
        ...prev,
        first: 0,
        page: 0,
      }));
    };

    const clearFilters = () => {
      setFilterValues(defaultTypeFilterValues);
      setAppliedFilterValues(defaultTypeFilterValues);
      setLazyParams((prev) => ({
        ...prev,
        first: 0,
        page: 0,
      }));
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
      const typesString = t("Showing {first} to {last} of {totalRecords} records");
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
          setTypesData(response.data.children);
          _searchKey = "";
          setLoading(false);
        })
        .catch((err) => {
          toast?.current?.show({
            severity: "error",
            summary: t("Error"),
            detail: err.response ? err.response.data.message : err.message,
            life: 3000,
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
          setTypesData(response.data.children);
          _searchKey = "";
          setLoading(false);
        })
        .catch((err) => {
          toast?.current?.show({
            severity: "error",
            summary: t("Error"),
            detail: err.response ? err.response.data.message : err.message,
            life: 3000,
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
    const deleteType = async () => {
      setLoading(true);
      await TypesService.remove(type.id)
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
          setLoading(false);
        })
        .catch((err) => {
          toast?.current?.show({
            severity: "error",
            summary: t("Error"),
            detail: err.response ? err.response.data.message : err.message,
            life: 3000,
          });
          setDelDia(false);
          setType(emptyType);
          getTypes(); //loadLazyData();
          setLoading(false);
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
            summary: t("Error"),
            detail: err.response ? err.response.data.message : err.message,
            life: 3000,
          });
        });
    };

    const imageColumnBody = (rowData: any) => {
      return (
        <>
          {rowData?.images && (
            <img
              src={rowData?.images?.filter((image: any) => image.main === true)[0]?.url}
              style={{ height: "80px", width: "100%", objectFit: "cover" }}
            />
          )}
        </>
      );
    };

    return (
      <>
        {isToolbarActive && (
          <SignumToolbar
            addTitle={t("Add Type")}
            handleAdd={() => setAddDia(true)}
            handleImport={() => setImportDia(true)}
            handleExport={() => {
              setExportDia(true);
              allTypes();
            }}
          />
        )}
        <div className="grid crud-demo">
          <div className="col-12">
            <div className="card">
              {isAdvanceSearchActive ? (
                <TypeSearchPanel
                  value={filterValues}
                  onApply={applyFilters}
                  onClear={clearFilters}
                  showSapCode={Boolean(env.VITE_API_SHOW_INTEGRATION_INFORMATION)}
                />
              ) : null}

              {isAdvanceSearchActive ? (
                <TypeAdvanceSearch
                  setData={setTypesData}
                  setItemCounts={setTypeCounts}
                  setLoadingCount={setLoadingCount}
                  setIsSortable={setIsSortable}
                  getItems={getTypes}
                  sortable={sortable}
                  handleGlobalReset={handleReset}
                  setTypeCounts={setTypeCounts}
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
                selection={selectedResourceTypes ? selectedResourceTypes : selectedData}
                onSelectionChange={(e: any) => {
                  setSelectedData(e.value);
                  setSelectedResourceTypes && setSelectedResourceTypes(e.value);
                  setSelectedNodeKey(e.value.map((item: any) => item.key));

                  setSelectedTypes !== undefined && setSelectedTypes(e.value.map((item: any) => item.key));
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
                isAddSelectedItemsActive={isAddSelectedItemsActive ? (selectedData?.length >= 1 ? true : false) : false}
                isAddSelectedItemsLoading={isAddSelectedItemsLoading}
                handleAddSelectedItems={() => handleAddSelectedItems(selectedData)}
                isDataSelectable={isRowSelectable}
                rowClassName={rowClassName}
                isSelectionBoxPassive={locatedIn === "WorkSpaceResourceSelection" ? false : true}
                selectionMode={locatedIn === "WorkSpaceResourceSelection" || "SystemType" ? "multiple" : undefined}
                metaKeySelection={locatedIn === "WorkSpaceResourceSelection" ? false : undefined}
              >
                {SignumColumn("name", t("Name"), "name", {
                  filterMatchModeOptions: matchModes,
                  onFilterApplyClick,
                  onFilterClear: handleReset,
                  sortable: true,
                })}
                {SignumColumn("image", t("Image"), "image", {
                  body: imageColumnBody,
                  filterMatchModeOptions: matchModes,
                  onFilterApplyClick,
                  onFilterClear: handleReset,
                  isFilter: false,
                })}
                {env.VITE_API_SHOW_INTEGRATION_INFORMATION
                  ? SignumColumn("sap_code", t("Sap Code"), "sap_code", {
                      filterMatchModeOptions: matchModes,
                      onFilterApplyClick: onFilterSapCodeApplyClick,
                      onFilterClear: handleReset,
                      sortable: true,
                    })
                  : null}
                {SignumColumn("modelNo", t("Model No"), "modelNo", {
                  filterMatchModeOptions: matchModes,
                  onFilterApplyClick,
                  onFilterClear: handleReset,
                  sortable: true,
                })}
                {SignumColumn("modelReference", t("Model Reference"), "modelReference", {
                  filterMatchModeOptions: matchModes,
                  onFilterApplyClick,
                  onFilterClear: handleReset,
                  sortable: true,
                })}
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
                  loading={loading}
                />
              )}

              <TypeForm
                submitted={submitted}
                setSubmitted={setSubmitted}
                selectedNodeKey={selectedNodeKey}
                selectedNodeId={selectedNodeId}
                editDia={editDia}
                getTypes={getTypes}
                setAddDia={setAddDia}
                setEditDia={setEditDia}
                isUpdate={isUpdate}
                setIsUpdate={setIsUpdate}
                addDia={addDia}
                cloneDia={cloneDia}
                setCloneDia={setCloneDia}
              />

              <TypeImport setImportDia={setImportDia} importDia={importDia} />

              <TypeExport
                typesData={allTypesData}
                setExportDia={setExportDia}
                exportDia={exportDia}
                setSubmitted={setSubmitted}
                submitted={submitted}
              />
            </div>
          </div>
        </div>
      </>
    );
  },
);
