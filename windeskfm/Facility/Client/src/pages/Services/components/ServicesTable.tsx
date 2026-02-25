import Fuse from "fuse.js";
import { FilterMatchMode } from "primereact/api";
import { Button } from "primereact/button";
import { Column } from "primereact/column";
import { Dialog } from "primereact/dialog";
import { MultiSelect } from "primereact/multiselect";
import { Tooltip } from "primereact/tooltip";
import React, { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";

import { SignumDeleteDialog, SignumToolbar } from "../../../components/SignumComponents";
import { SignumColumn, SignumDataTable } from "../../../components/SignumComponents/SignumDataTable";
import useToast from "../../../hooks/useToast";
import ServicesService from "../../../services/services";
import { ServicesAdvanceSearch } from "../components/ServicesAdvanceSearch";
import ServicesForm from "../forms/ServicesForm";

interface Node {
  id: string;
  name: string;
  category: string;
  serviceType: string;
  purchasingGroup: string;
  measurementUnit: string;
  materialGrup: string;
  description: string;
  tag: string[];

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
  children?: any;
}

export const ServicesTable = React.forwardRef(({ children }: Params, ref: React.Ref<any>) => {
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
    category: "",
    serviceType: "",
    description: "",
    tag: [],
  };
  const { t } = useTranslation(["common"]);
  const columns = [
    { field: "material", header: t("Material") },
    { field: "features", header: t("Features") },
  ];

  const { toast } = useToast();
  const [servicesData, setServicesData] = useState<Node[]>([]);
  const [isUpdate, setIsUpdate] = useState<boolean>(false);
  const [editDia, setEditDia] = useState<boolean>(false);
  const [selectedNodeKey, setSelectedNodeKey] = useState<any>("");
  const [selectedNodeId, setSelectedNodeId] = useState<any>("");
  const [service, setService] = useState(emptyType);
  const [delDia, setDelDia] = useState<boolean>(false);
  const [serviceCounts, setServiceCounts] = useState(0);
  const [isSortable, setIsSortable] = useState<boolean>(true);
  const [searchKey, setSearchKey] = useState("");
  const [loading, setLoading] = useState<boolean>(false);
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
  const [advancedSearchVisible, setAdvancedSearchVisible] = useState<boolean>(false);

  const matchModes = [
    { label: t("Starts With"), value: FilterMatchMode.STARTS_WITH },
    { label: t("Ends With"), value: FilterMatchMode.ENDS_WITH },
    { label: t("Contains"), value: FilterMatchMode.CONTAINS },
  ];

  const type_code_tooltip_ref = useRef<any>(null);

  useEffect(() => {
    type_code_tooltip_ref.current && type_code_tooltip_ref.current.updateTargetEvents();
  }, [servicesData]);

  useEffect(() => {
    getServices();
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

  const getServices = () => {
    if (searchKey === "" && selectedColumn === "") {
      setLoadingCount(true);
      setIsSortable(false);
      ServicesService.getServicesCounts().then((response) => {
        setServiceCounts(response.data.totalCount);
        sortable(response.data.totalCount);
        setLoadingCount(false);
      });
      if (!isClear) {
        setLoading(true);
      }

      ServicesService.findAll({
        page: lazyParams.page + 1,
        limit: lazyParams.rows,
        orderBy: lazyParams.sortOrder === 1 && !addDia ? "ASC" : "DESC",
        orderByColumn: lazyParams.sortField ? [lazyParams.sortField] : addDia ? ["createdAt"] : ["name"],
      })
        .then((res) => {
          setServicesData(res.data.children);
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

      ServicesService.findSearchByColumnOrder({
        page: lazyParams.page + 1,
        limit: lazyParams.rows,
        orderBy: lazyParams.sortOrder === 1 ? "ASC" : "DESC",
        orderByColumn: lazyParams.sortField ? lazyParams.sortField : "",
        searchColumn: selectedColumn,
        searchString: columnSearchKey,
        searchType: searchType,
        searchedStringTotalCount: serviceCounts,
      })
        .then((response: any) => {
          // setData(response.data.children);
          setServicesData(response.data.children);
          setLoading(false);
          setLoadingCount(false);
          sortable(serviceCounts);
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

      ServicesService.findSearchOrder({
        page: lazyParams.page + 1,
        limit: lazyParams.rows,
        orderBy: lazyParams.sortOrder === 1 ? "ASC" : "DESC",
        orderByColumn: lazyParams.sortField ? [lazyParams.sortField] : [],
        searchString: searchKey,
        searchedStringTotalCount: serviceCounts,
      })
        .then((response) => {
          // setData(response.data.children);

          setServicesData(response.data.children);
          setLoading(false);
          setLoadingCount(false);
          sortable(serviceCounts);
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

  const handleDelete = (rowData: any) => {
    setService(rowData);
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
    const fuse = new Fuse(servicesData, options);

    if (event.key === "Enter") {
      event.preventDefault();
      let _searchKey = await event.target.value;
      if (_searchKey !== "") {
        setSearchKey(_searchKey);
        let results = fuse.search(_searchKey);
        setServiceCounts(results.length);
        let _data = results.map((result: any) => result.item);
        // setData(_data);
        setServicesData(_data);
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
    ServicesService.getServicesCounts().then((response) => {
      setServiceCounts(response.data.totalCount);
      sortable(response.data.totalCount);
      setLoadingCount(false);
      setSelectedColumn("");
    });
    setLoading(true);
    ServicesService.findAll({
      page: lazyParams.page + 1,
      limit: lazyParams.rows,
      orderBy: lazyParams.sortOrder === 1 ? "ASC" : "DESC",
      orderByColumn: lazyParams.sortField ? [lazyParams.sortField] : ["name"],
    })
      .then((response) => {
        // setData(response.data.children);
        setServicesData(response.data.children);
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

  // const onSelectionChange = (e: any) => {
  //   setSelectedData(e.value);
  // };

  const countTemplate = () => {
    const typesString = t("Showing {first} to {last} of {totalRecords} Services");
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
    ServicesService.getSearchColumnServicesCounts({
      searchColumn: e.field,
      searchString: _searchKey,
      searchType: searchType,
    }).then((response) => {
      setServiceCounts(response.data.totalCount);
      sortable(response.data.totalCount);
      setLoadingCount(false);
    });

    setLoading(true);
    ServicesService.findSearchByColumn({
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
        setServicesData(response.data.children);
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
    ServicesService.remove(service.id)
      .then((response) => {
        toast?.current?.show({
          severity: "success",
          summary: t("Successful"),
          detail: t("Service Deleted"),
          life: 3000,
        });
        setDelDia(false);
        setService(emptyType);
        getServices(); //loadLazyData();
      })
      .catch((err) => {
        toast?.current?.show({
          severity: "error",
          summary: "Error",
          detail: err.response ? err.response.data.message : err.message,
          life: 2000,
        });
        setDelDia(false);
        setService(emptyType);
        getServices(); //loadLazyData();
      });
  };

  return (
    <>
      {/* <SignumToolbar
        addTitle={t("Add Service")}
        handleAdd={() => setAddDia(true)} /> */}

      <div className="grid crud-demo">
        <Tooltip ref={type_code_tooltip_ref} target=".type_code_tooltip" />
        <div className="col-12">
          <div className="card">
            <ServicesAdvanceSearch
              setData={setServicesData}
              setItemCounts={setServiceCounts}
              setLoadingCount={setLoadingCount}
              setIsSortable={setIsSortable}
              getItems={getServices}
              sortable={sortable}
              handleGlobalReset={handleReset}
              lazyParams={lazyParams}
              setSearchKey={setSearchKey}
              visible={advancedSearchVisible}
              setVisible={setAdvancedSearchVisible}
            />
            <SignumDataTable
              title={t("Services")}
              value={servicesData}
              tableHeader={t("Service List")}
              emptyMessage={t("Services Not Found")}
              rows={lazyParams.rows}
              handleEdit={handleEdit}
              handleDelete={handleDelete}
              handleFindInPageSearch={handleFindInPageSearch}
              handleReset={handleReset}
              loading={loading}
              onPage={onPage}
              onSort={onSort}
              first={lazyParams.first}
              totalRecords={serviceCounts}
              sortField={lazyParams.sortField}
              sortOrder={lazyParams.sortOrder}
              selection={selectedData}
              onSelectionChange={(e: any) => {
                setSelectedData(e.value);
                setSelectedNodeKey(e.value.map((item: any) => item.key));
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
            >
              {SignumColumn("name", t("Service Description"), "name", {
                filterMatchModeOptions: matchModes,
                onFilterApplyClick,
                onFilterClear: handleReset,
                sortable: true,
              })}
              {SignumColumn("serviceType", t("Service Type"), "serviceType", {
                filterMatchModeOptions: matchModes,
                onFilterApplyClick,
                onFilterClear: handleReset,
                sortable: true,
              })}
              {SignumColumn("category", t("Category"), "category", {
                filterMatchModeOptions: matchModes,
                onFilterApplyClick,
                onFilterClear: handleReset,
                sortable: true,
              })}
              {SignumColumn("purchasingGroup", t("Purchase Group"), "purchasingGroup", {
                filterMatchModeOptions: matchModes,
                onFilterApplyClick,
                onFilterClear: handleReset,
                sortable: true,
              })}
              {SignumColumn("unit", t("Measurement Unit"), "unit", {
                filterMatchModeOptions: matchModes,
                onFilterApplyClick,
                onFilterClear: handleReset,
                sortable: true,
              })}
              {SignumColumn("materialGroup", t("Material Group"), "materialGroup", {
                filterMatchModeOptions: matchModes,
                onFilterApplyClick,
                onFilterClear: handleReset,
                sortable: true,
              })}
              {SignumColumn("description", t("Description"), "description", {
                filterMatchModeOptions: matchModes,
                onFilterApplyClick,
                onFilterClear: handleReset,
                sortable,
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

            {servicesData && (
              <SignumDeleteDialog
                delDia={delDia}
                setDelDia={setDelDia}
                handleDeleteItem={deleteType}
                itemName={service?.name}
              />
            )}

            <ServicesForm
              submitted={submitted}
              setSubmitted={setSubmitted}
              selectedNodeKey={selectedNodeKey}
              selectedNodeId={selectedNodeId}
              editDia={editDia}
              getServices={getServices}
              setAddDia={setAddDia}
              setEditDia={setEditDia}
              isUpdate={isUpdate}
              setIsUpdate={setIsUpdate}
              addDia={addDia}
            />
          </div>
        </div>
      </div>
    </>
  );
});
