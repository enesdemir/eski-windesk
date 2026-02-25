import Fuse from "fuse.js";
import { FilterMatchMode } from "primereact/api";
import { Button } from "primereact/button";
import { Column } from "primereact/column";
import { Dialog } from "primereact/dialog";
import { ListBox } from "primereact/listbox";
import { MultiSelect } from "primereact/multiselect";
import { Tooltip } from "primereact/tooltip";
import React, { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";

import { SignumDataTable, SignumDeleteDialog } from "../../../components/SignumComponents";
import { SignumColumn } from "../../../components/SignumComponents/SignumDataTable";
import useToast from "../../../hooks/useToast";
import SystemComponentService from "../../../services/systemComponent";
import SystemService from "../../../services/systems";
import TypesService from "../../../services/types";
import DisplayNode from "../../FacilityStructure/Display/DisplayNode";
import SystemComponentAdvanceSearch from "./SystemComponentAdvanceSearch";
import { SystemComponentFilterValues, SystemComponentSearchPanel } from "./SystemComponentSearchPanel";

interface Node {
  assetIdentifier: string;
  barCode: string;
  canDelete: boolean;
  canDisplay: boolean;
  className: string;
  createdAt: string;
  description: string;
  id: number;
  installationDate: string;
  isActive: boolean;
  isDeleted: boolean;
  key: string;
  name: string;
  serialNo: string;
  tag: string[];
  tagNumber: string;
  updatedAt: string;
  warrantyDurationLabor: number;
  warrantyDurationParts: number;
  warrantyStartDate: string;
  children: Node[];
}

interface IColumn {
  field: string;
  header: string;
}

export const SystemComponentTable = (props: any) => {
  const defaultSearchPanelFilters: SystemComponentFilterValues = {
    name: "",
    className: "",
    createdAtRange: null,
    areaName: "",
  };

  let emptyComponent = {
    assetIdentifier: "",
    barCode: "",
    className: "",
    createdAt: "",
    description: "",
    documents: "",
    images: "",
    installationDate: "",
    key: "",
    name: "",
    serialNo: "",
    tag: [],
    tagNumber: "",
    updatedAt: "",
    warrantyDurationLabor: "",
    warrantyDurationParts: "",
    warrantyStartDate: "",
  };

  const { t } = useTranslation(["common"]);
  const { toast } = useToast();
  const dtRef = useRef<any>(null);

  const columns = [
    { field: "serialNo", header: t("Serial Number") },
    { field: "updatedAt", header: t("Updated At") },
    { field: "barCode", header: t("Barcode") },
  ];

  const [searchKey, setSearchKey] = useState("");
  const [sortable, setSortable] = useState(true);
  const [loading, setLoading] = useState<boolean>(false);
  const [components, setComponents] = useState<Node[]>([]);
  const [component, setComponent] = useState(emptyComponent);
  const [columnShowDia, setColumnShowDia] = useState<boolean>(false);
  const [typeListDia, setTypeListDia] = useState<boolean>(false);
  const [selectedColumns, setSelectedColumns] = useState<IColumn[]>(columns); //ekranda görülmesi istenen seçili columnlar
  const [selectedColumn, setSelectedColumn] = useState<string>("");
  const [columnSearchKey, setColumnSearchKey] = useState<string>("");
  const [searchType, setSearchType] = useState<string>("");
  const [delDia, setDelDia] = useState<boolean>(false);
  const [delAllDia, setDelAllDia] = useState<boolean>(false);
  const [countComponents, setCountComponents] = useState(0);
  const [loadingCount, setLoadingCount] = useState<boolean>(false);
  const [selectedData, setSelectedData] = useState([]);
  const [typeList, setTypeList] = useState([]);
  const [selectedDataKeys, setSelectedDataKeys] = useState([]);
  const [deleteButton, setDeleteButton] = useState<boolean>(false);
  const [systemId, setSystemId] = useState<string>("");
  const [display, setDisplay] = useState(false);
  const [displayTypeKey, setDisplayTypeKey] = useState<string>("");
  const [advancedSearchVisible, setAdvancedSearchVisible] = useState<boolean>(false);
  const [searchPanelFilters, setSearchPanelFilters] = useState<SystemComponentFilterValues>(defaultSearchPanelFilters);
  const [appliedSearchPanelFilters, setAppliedSearchPanelFilters] =
    useState<SystemComponentFilterValues>(defaultSearchPanelFilters);
  const [lazyParams, setLazyParams] = useState({
    first: 0,
    rows: 10,
    page: 0,
    sortField: null || undefined,
    sortOrder: null,
    filters: {},
  });
  const spaceTooltipRef = useRef<any>(null);
  useEffect(() => {
    spaceTooltipRef.current && spaceTooltipRef.current.updateTargetEvents();
  }, [components]);
  const isSortable = (count: number) => {
    if (count > 10000) {
      setSortable(false);
    } else {
      setSortable(true);
    }
  };
  const filterMatchModeOptions = [
    { label: t("Starts With"), value: FilterMatchMode.STARTS_WITH },
    { label: t("Ends With"), value: FilterMatchMode.ENDS_WITH },
    { label: t("Contains"), value: FilterMatchMode.CONTAINS },
  ];
  useEffect(() => {
    setSelectedColumns([]);
  }, []);
  useEffect(() => {
    setSelectedData([]);
    setSelectedDataKeys([]);
    if (props.selectedSystemData !== "") {
      if (hasSearchPanelFilters) {
        loadComponentsForSearchPanel();
      } else {
        getComponentsBySystem();
      }
    }
  }, [lazyParams]);
  const onColumnToggle = (e: any) => {
    setSelectedColumns(e.value);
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
  const onFilterClear = async () => {
    if (systemId) {
      if (dtRef.current !== null) {
        dtRef.current.reset();
      }

      setSearchKey("");

      setLoadingCount(true);
      setSortable(false);
      SystemComponentService.findOneTotalCountByKey(props.selectedSystemData).then((response) => {
        setCountComponents(response.data.totalCount);
        isSortable(response.data.totalCount);
        setLoadingCount(false);
        setLazyParams({
          first: 0,
          rows: 10,
          page: 0,
          sortField: null || undefined,
          sortOrder: null,
          filters: {},
        });

        setSelectedColumn("");
      });
      setLoading(true);
      SystemComponentService.findComponentsIncludedBySystem(props.selectedSystemData, {
        page: lazyParams.page + 1,
        limit: lazyParams.rows,
        orderBy: lazyParams.sortOrder === 1 ? "ASC" : "DESC",
        orderByColumn: lazyParams.sortField ? [lazyParams.sortField] : [],
      })
        .then((res) => {
          setComponents(res.data.properties);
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
  };
  const getSystemId = () => {
    SystemService.findOneNode(props.selectedSystemData).then((res) => {
      setSystemId(res.data.identity.low.toString());
    });
  };

  const hasSearchPanelFilters = Boolean(
    appliedSearchPanelFilters.name.trim() ||
      appliedSearchPanelFilters.className.trim() ||
      appliedSearchPanelFilters.areaName.trim() ||
      (Array.isArray(appliedSearchPanelFilters.createdAtRange) &&
        (appliedSearchPanelFilters.createdAtRange?.[0] || appliedSearchPanelFilters.createdAtRange?.[1])),
  );

  const normalizeText = (value: any) => String(value ?? "").toLocaleLowerCase("tr-TR");
  const includesText = (source: any, target: string) => {
    if (!target?.trim()) return true;
    return normalizeText(source).includes(normalizeText(target.trim()));
  };

  const isInDateRange = (value: any, range: [Date | null, Date | null] | null) => {
    if (!range || (!range[0] && !range[1])) return true;
    const date = value ? new Date(value) : null;
    if (!date || Number.isNaN(date.getTime())) return false;

    const start = range[0] ? new Date(range[0]) : null;
    const end = range[1] ? new Date(range[1]) : null;

    if (start) {
      start.setHours(0, 0, 0, 0);
      if (date < start) return false;
    }
    if (end) {
      end.setHours(23, 59, 59, 999);
      if (date > end) return false;
    }
    return true;
  };

  const loadComponentsForSearchPanel = async () => {
    if (!props.selectedSystemData) return;
    try {
      setLoading(true);
      setLoadingCount(true);
      setSortable(true);

      const totalRes = await SystemComponentService.findOneTotalCountByKey(props.selectedSystemData.toString());
      const totalCount = Number(totalRes?.data?.totalCount ?? 0);

      const listRes = await SystemComponentService.findComponentsIncludedBySystem(props.selectedSystemData, {
        page: 1,
        limit: totalCount > 0 ? totalCount : 1000,
        orderBy: "DESC",
        orderByColumn: [],
      });

      const sourceRows = Array.isArray(listRes?.data?.properties) ? listRes.data.properties : [];
      const filteredRows = sourceRows.filter((item: any) => {
        return (
          includesText(item?.name, appliedSearchPanelFilters.name) &&
          includesText(item?.className, appliedSearchPanelFilters.className) &&
          includesText(item?.spaceName, appliedSearchPanelFilters.areaName) &&
          isInDateRange(item?.createdAt, appliedSearchPanelFilters.createdAtRange)
        );
      });

      const sortedRows = [...filteredRows];
      if (lazyParams.sortField) {
        const sortField = String(lazyParams.sortField);
        sortedRows.sort((a: any, b: any) => {
          const aValue = normalizeText(a?.[sortField]);
          const bValue = normalizeText(b?.[sortField]);
          const compare = aValue.localeCompare(bValue, "tr");
          return lazyParams.sortOrder === 1 ? compare : compare * -1;
        });
      }

      const page = lazyParams.page ?? 0;
      const rows = lazyParams.rows ?? 10;
      const start = page * rows;
      const end = start + rows;

      setCountComponents(sortedRows.length);
      setComponents(sortedRows.slice(start, end));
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
  const getTypeList = (typeId: string) => {
    TypesService.findAllComponentsByTypeId(typeId)
      .then((res) => {
        if (res.data.length > 0) {
          setTypeListDia(true);
          let componentsOfType = res.data.map((item: any) => ({ label: item.name, value: item.name }));
          setTypeList(componentsOfType);
        } else {
          toast?.current?.show({
            severity: "info",
            summary: t("Info"),
            detail: t("There are no components on the selected type"),
            life: 2000,
          });
        }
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

  // const handleKeyDown = async (event: any) => {
  //   if (systemId) {
  //     if (event.key === "Enter") {
  //       event.preventDefault();
  //       let _searchKey = await event.target.value;
  //       setSearchKey(_searchKey);

  //       setLoadingCount(true);
  //       setSortable(false);
  //       SystemComponentService.findWithSearchStringTotalCount(systemId, { searchString: _searchKey }).then(
  //         (response) => {
  //           setCountComponents(response.data.totalCount);
  //           isSortable(response.data.totalCount);
  //           setLoadingCount(false);
  //         },
  //       );

  //       setLoading(true);
  //       SystemComponentService.findWithSearchString(systemId, {
  //         page: lazyParams.page + 1,
  //         limit: lazyParams.rows,
  //         orderBy: lazyParams.sortOrder === 1 ? "ASC" : "DESC",
  //         orderByColumn: lazyParams.sortField ? lazyParams.sortField : "",
  //         searchString: _searchKey,
  //       })
  //         .then((response) => {
  //           setComponents(response.data.children);
  //           _searchKey = "";
  //           setLoading(false);
  //         })
  //         .catch((err) => {
  //           toast?.current?.show({
  //             severity: "error",
  //             summary: "Error",
  //             detail: err.response ? err.response.data.message : err.message,
  //             life: 2000,
  //           });
  //           setLoading(false);
  //         });
  //     }
  //   }
  // };
  const handleFindInPageSearch = async (event: any) => {
    const options = {
      keys: ["name", "description", "createdAt", "className", "spaceName", "barCode"],
      threshold: 0.1,
      location: 0,
      distance: 100,
    };
    const fuse = new Fuse(components, options);

    if (event.key === "Enter") {
      event.preventDefault();
      let _searchKey = await event.target.value;
      if (_searchKey !== "") {
        setSearchKey(_searchKey);
        let results = fuse.search(_searchKey);
        setCountComponents(results.length);
        let _data = results.map((result: any) => result.item);
        setComponents(_data);
        setSearchKey("");
      } else {
        getComponentsBySystem();
      }
    }
  };
  const onFilterApplyClick = (e: any) => {
    if (systemId) {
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
      setSortable(false);

      SystemComponentService.findWithSearchStringByColumnTotalCOunt(systemId, {
        searchColumn: e.field,
        searchString: _searchKey,
        searchType: searchType,
      }).then((response) => {
        setCountComponents(response.data.totalCount);
        isSortable(response.data.totalCount);
        setLoadingCount(false);
      });
      setLoading(true);

      SystemComponentService.findWithSearchStringByColumn(systemId, {
        page: lazyParams.page + 1,
        limit: lazyParams.rows,
        orderBy: lazyParams.sortOrder === 1 ? "ASC" : "DESC",
        orderByColumn: lazyParams.sortField ? lazyParams.sortField : "",
        searchColumn: e.field,
        searchString: _searchKey,
        searchType: searchType,
      })
        .then((response) => {
          setComponents(response.data.children);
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
    }
  };
  const columnComponents = selectedColumns?.map((col) => {
    return (
      <Column
        key={col.field}
        field={col.field}
        header={col.header}
        filter
        filterField={col.field}
        sortable
        filterMatchModeOptions={filterMatchModeOptions}
        onFilterApplyClick={onFilterApplyClick}
        onFilterClear={onFilterClear}
        showFilterOperator={false}
        filterPlaceholder={t("Search")}
        filterClear={filterClearTemplate}
        filterApply={filterApplyTemplate}
        showAddButton={false}
      />
    );
  });
  const countTemplate = () => {
    const counts = t("Showing {first} to {last} of {totalRecords} Components and Types");
    return loadingCount === true ? "Loading..." : counts;
  };
  useEffect(() => {
    if (props.selectedSystemData !== "") {
      if (hasSearchPanelFilters) {
        loadComponentsForSearchPanel();
      } else {
        getComponentsBySystem();
      }
    }
    if (props.selectedSystemData !== "") {
      getSystemId();
    }
  }, [props.selectedSystemData]);

  useEffect(() => {
    if (props.renderTable) {
      getComponentsBySystem();
    }
    props.setRenderTable(false);
  }, [props.renderTable]);
  const getComponentsBySystem = () => {
    if (searchKey === "" && selectedColumn === "") {
      setLoadingCount(true);
      setSortable(false);
      SystemComponentService.findOneTotalCountByKey(props.selectedSystemData.toString()).then((res) => {
        setCountComponents(res.data.totalCount);
        isSortable(res.data.totalCount);
        setLoadingCount(false);
      });
      setLoading(true);
      SystemComponentService.findComponentsIncludedBySystem(props.selectedSystemData, {
        page: lazyParams.page + 1,
        limit: lazyParams.rows,
        orderBy: lazyParams.sortOrder === 1 ? "ASC" : "DESC",
        orderByColumn: lazyParams.sortField ? [lazyParams.sortField] : [],
      })
        .then((res) => {
          setComponents(res.data.properties);
          setLoading(false);
        })

        .catch((err) => {
          toast?.current?.show({
            severity: "error",
            summary: t("Error"),
            detail: err.response ? err.response.data.message : err.message,
            life: 3000,
          });
        });
    } else if (searchKey === "" && selectedColumn !== "") {
      setLoadingCount(true);
      setSortable(false);
      setLoading(true);
      SystemComponentService.findWithSearchStringByColumnOrderSearchedString(systemId, {
        page: lazyParams.page + 1,
        limit: lazyParams.rows,
        orderBy: lazyParams.sortOrder === 1 ? "ASC" : "DESC",
        orderByColumn: lazyParams.sortField ? lazyParams.sortField : "",
        searchColumn: selectedColumn,
        searchString: columnSearchKey,
        searchType: searchType,
        searchedStringTotalCount: countComponents,
      })
        .then((response) => {
          setComponents(response.data.children);
          setLoading(false);
          setLoadingCount(false);
          isSortable(countComponents);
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
    } else {
      setLoadingCount(true);
      setSortable(false);
      setLoading(true);
      SystemComponentService.findWithSearchStringOrderSearchedString(systemId, {
        page: lazyParams.page + 1,
        limit: lazyParams.rows,
        orderBy: lazyParams.sortOrder === 1 ? "ASC" : "DESC",
        orderByColumn: lazyParams.sortField ? lazyParams.sortField : "",
        searchString: searchKey,
        searchedStringTotalCount: countComponents,
      })
        .then((response) => {
          setComponents(response.data.children);
          setLoading(false);
          setLoadingCount(false);
          isSortable(countComponents);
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
  const deleteComponent = async () => {
    await SystemComponentService.remove(props.selectedSystemData, [component.key])
      .then((response) => {
        toast?.current?.show({
          severity: "success",
          summary: t("Successful"),
          detail: t("Item Deleted"),
          life: 3000,
        });
        setDelDia(false);
        setSelectedData([]);
        setSelectedDataKeys([]);
        setComponent(emptyComponent);
      })
      .catch((err) => {
        toast?.current?.show({
          severity: "error",
          summary: "Error",
          detail: err.response ? err.response.data.message : err.message,
          life: 2000,
        });
        setDelDia(false);
        setComponent(emptyComponent);
      })
      .finally(() => {
        setTimeout(() => {
          getComponentsBySystem();
        }, 250);
      });
  };
  const deleteAllComponent = () => {
    SystemComponentService.remove(props.selectedSystemData, selectedDataKeys)
      .then((response) => {
        toast?.current?.show({
          severity: "success",
          summary: t("Successful"),
          detail: t("Items Deleted"),
          life: 3000,
        });
        setDelAllDia(false);
        setSelectedData([]);
        setSelectedDataKeys([]);
        getComponentsBySystem();
      })
      .catch((err) => {
        toast?.current?.show({
          severity: "error",
          summary: "Error",
          detail: err.response ? err.response.data.message : err.message,
          life: 2000,
        });
      })
      .finally(() => {
        setTimeout(() => {
          getComponentsBySystem();
        }, 1000);
      });
  };

  useEffect(() => {
    if (selectedDataKeys.length > 1) {
      setDeleteButton(true);
    } else {
      setDeleteButton(false);
    }
  }, [selectedDataKeys, selectedData]);
  const onSort = (event: any) => {
    setLazyParams((prev) => ({ ...prev, ...event }));
  };
  const onPage = (event: any) => {
    setLazyParams(event);
  };

  const applySearchPanelFilters = (values: SystemComponentFilterValues) => {
    setSearchPanelFilters(values);
    setAppliedSearchPanelFilters(values);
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

  const clearSearchPanelFilters = () => {
    setSearchPanelFilters(defaultSearchPanelFilters);
    setAppliedSearchPanelFilters(defaultSearchPanelFilters);
    setLazyParams((prev) => ({
      ...prev,
      first: 0,
      page: 0,
    }));
  };
  const spaceNameColumnBody = (rowData: any) => {
    return (
      <>
        <span className="space-tooltip" data-pr-tooltip={getSpaceNameTooltipContent(rowData.space)}>
          {rowData.spaceName}
        </span>
      </>
    );
  };

  const getSpaceNameTooltipContent = (space: any) => {
    return `${t("Building: ")}  ${space?.properties?.Building} \n
            ${t("Block: ")}  ${space?.properties?.Block} \n 
            ${t("Floor: ")}  ${space?.properties?.Floor} \n`;
  };
  return (
    <>
      <SystemComponentSearchPanel
        value={searchPanelFilters}
        onApply={applySearchPanelFilters}
        onClear={clearSearchPanelFilters}
      />
      <SystemComponentAdvanceSearch
        systemId={systemId}
        setLoadingCount={setLoadingCount}
        setSortable={setSortable}
        isSortable={isSortable}
        setComponents={setComponents}
        selectedSystemData={props.selectedSystemData}
        searchKey={searchKey}
        setSearchKey={setSearchKey}
        getComponentsBySystem={getComponentsBySystem}
        visible={advancedSearchVisible}
        setVisible={setAdvancedSearchVisible}
      />
      <SignumDataTable
        tableHeader={t("System Component List")}
        title={t("System Component")}
        value={components}
        rows={lazyParams.rows}
        emptyMessage={t("System Components not found")}
        //body={actionBodyTemplate}
        handleFindInPageSearch={handleFindInPageSearch}
        handleReset={onFilterClear}
        loading={loading}
        ref={dtRef}
        onPage={onPage}
        onSort={onSort}
        sortable={sortable}
        first={lazyParams.first}
        totalRecords={countComponents}
        sortField={lazyParams.sortField}
        sortOrder={lazyParams.sortOrder}
        filterClear={filterClearTemplate}
        filterApply={filterApplyTemplate}
        selection={selectedData}
        onSelectionChange={(e: any) => {
          setSelectedData(e.value);
          setSelectedDataKeys(e.value.map((item: any) => item.key));
        }}
        currentPageReportTemplate={countTemplate()}
        onColumnToggle={props.onColumnToggle}
        selectedColumns={props.selectedColumns}
        handleColumnSelect={() => setColumnShowDia(true)}
        isDeleteActive={deleteButton}
        isSelectionBoxPassive={true}
        handleDelete={(rowData: any) => {
          setComponent(rowData);
          setDelDia(true);
        }}
        handleDeleteAll={() => {
          setDelAllDia(true);
        }}
        handleDetails={async (rowData: any) => {
          console.log("rowdata from table", rowData);
          if (rowData.className === "Type") {
            getTypeList(rowData.id.low ? rowData.id.low : rowData.id);
          } else if (rowData.className === "Component") {
            setDisplay(true);
            setDisplayTypeKey(rowData.key);
          }
        }}
      >
        {SignumColumn("name", t("Name"), "name", {
          filterMatchModeOptions,
          sortable,
          onFilterApplyClick,
          onFilterClear,
        })}
        {SignumColumn("className", t("Class Name"), "className", {
          filterMatchModeOptions,
          sortable,
          onFilterApplyClick,
          onFilterClear,
        })}
        {SignumColumn("description", t("Description"), "description", {
          filterMatchModeOptions,
          sortable,
          onFilterApplyClick,
          onFilterClear,
        })}
        {SignumColumn("createdAt", t("Created At"), "createdAt", {
          filterMatchModeOptions,
          sortable,
          onFilterApplyClick,
          onFilterClear,
        })}
        {SignumColumn("spaceName", t("Space Name"), "spaceName", {
          filterMatchModeOptions,
          sortable,
          onFilterApplyClick,
          onFilterClear,
          body: spaceNameColumnBody,
        })}
        {props.children}
        {columnComponents}
      </SignumDataTable>
      <div>
        <Tooltip ref={spaceTooltipRef} target=".space-tooltip" />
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
      </div>

      {components && (
        <SignumDeleteDialog
          delDia={delDia}
          setDelDia={setDelDia}
          delAllDia={delAllDia}
          setDelAllDia={setDelAllDia}
          handleDeleteItem={deleteComponent}
          handleDeleteMultipleItems={deleteAllComponent}
          itemName={component?.name}
        />
      )}

      <Dialog
        header={t("List Of Type's Components")}
        visible={typeListDia}
        position={"right"}
        style={{ width: "40vw" }}
        onHide={() => {
          setTypeListDia(false);
        }}
      >
        <div>
          <ListBox options={typeList} filter />
        </div>
      </Dialog>

      <Dialog
        className="mydialogpanel mygeneraldialogpanel"
        header={() => (
          <div className="flex" style={{ paddingBottom: "1.5rem" }}>
            <span className="task-header-title mt-2">{t("Component Detail")}</span>
          </div>
        )}
        visible={display}
        position={"right"}
        modal={false}
        style={{ width: "40vw" }}
        onHide={() => {
          setDisplay(false);
        }}
        resizable
      >
        <div className="card">
          <DisplayNode displayTypeKey={displayTypeKey} />
        </div>
      </Dialog>
    </>
  );
};
