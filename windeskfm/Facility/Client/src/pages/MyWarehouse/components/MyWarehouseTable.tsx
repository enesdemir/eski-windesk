import Fuse from "fuse.js";
import { t } from "i18next";
import { FilterMatchMode } from "primereact/api";
import { Button } from "primereact/button";
import { Column } from "primereact/column";
import React, { forwardRef, useEffect, useRef, useState } from "react";

import { SignumColumn, SignumDataTable } from "../../../components/SignumComponents/SignumDataTable";
import { useUserInventoryForSparesQuery } from "../../../graphql/queries/user/user.queries.hooks";
import useToast from "../../../hooks/useToast";
import SpareService from "../../../services/spare";

interface IColumn {
  field: string;
  header: string;
}

interface Node {
  cantDeleted: boolean;
  children: Node[];
  description: string;
  isActive: boolean;
  isDeleted: boolean;
  key: string;
  name: string;
  realm: string;
  tag: string[];
  formTypeId?: string;
  _id: {
    low: string;
    high: string;
  };

  selectable?: boolean;
  nodeType?: string;
  icon?: string;
  label?: string;
  labels?: string[]; // for form type
  parentId?: string;
  className?: string;
  email?: string;
}

export const MyWarehouseTable = forwardRef(({}: {}, ref: React.Ref<any>) => {
  const columns = [
    { field: "tag", header: t("Tag") },
    { field: "description", header: t("Description") },
  ];
  let emptySpare = {
    id: "",
    name: "",
    // supplier: "",
    description: "",
    // category: "",
    count: "",
    tag: [],
    tagNumber: "",
    structure: "",
  };

  const [mockData, setMockData] = useState<any>([
    {
      name: "Civata",
      count: "10",
      sap_code: "DFDD127",
    },
    {
      name: "Boru",
      count: "12",
      sap_code: "WTYDF18",
    },
    {
      name: "Filtre",
      count: "13",
      sap_code: "WCDF132",
    },
  ]);
  const dtRef = useRef<any>(null);
  const [deleteButton, setDeleteButton] = useState<boolean>(false);
  // const [globalFilterValue, setGlobalFilterValue] = useState("");
  const [selectedDataIDs, setSelectedDataIDs] = useState([""]);
  const [columnShowDia, setColumnShowDia] = useState<boolean>(false);
  const [selectedColumns, setSelectedColumns] = useState<IColumn[]>(columns);
  // const [searchKey, setSearchKey] = useState("");
  const [sparesData, setSparesData] = useState<Node[]>([]);
  // const [columnSearchKey, setColumnSearchKey] = useState<string>("");
  const { toast } = useToast();
  // const [searchType, setSearchType] = useState<string>("");
  // const [selectedColumn, setSelectedColumn] = useState<string>("");
  const [loadingCount, setLoadingCount] = useState<boolean>(false);
  // const [loading, setLoading] = useState<boolean>(false);
  const [spareCounts, setSpareCounts] = useState(0);
  // const [selectedData, setSelectedData] = useState(null);
  const [isSortable, setIsSortable] = useState<boolean>(true);
  const [lazyParams, setLazyParams] = useState({
    first: 0,
    rows: 10,
    page: 0,
    // orderBy: "ASC",
    orderByColumn: ["name"],
    sortField: null || undefined,
    sortOrder: 1,
    filters: {},
  });
  const matchModes = [
    { label: t("Starts With"), value: FilterMatchMode.STARTS_WITH },
    { label: t("Ends With"), value: FilterMatchMode.ENDS_WITH },
    { label: t("Contains"), value: FilterMatchMode.CONTAINS },
  ];
  useEffect(() => {
    setSelectedColumns([]);
  }, []);
  const spaceTooltipRef = useRef<any>(null);
  useEffect(() => {
    spaceTooltipRef.current && spaceTooltipRef.current.updateTargetEvents();
  }, [sparesData]);
  useEffect(() => {
    // getSpares();
    // setSelectedData(null);
    setSelectedDataIDs([]);
  }, [lazyParams]);
  useEffect(() => {
    if (selectedDataIDs.length > 1) {
      setDeleteButton(true);
    } else {
      setDeleteButton(false);
    }
  }, [selectedDataIDs]);
  const onPage = (event: any) => {
    setLazyParams(event);
  };

  const sortable = (count: number) => {
    if (count > 10000) {
      setIsSortable(false);
    } else {
      setIsSortable(true);
    }
  };

  const onSort = (event: any) => {
    setLazyParams((prev) => {
      return { ...prev, ...event };
    });
  };

  const { data, loading: inventoryLoading, error, refetch } = useUserInventoryForSparesQuery({});

  useEffect(() => {
    // Call the refetch function whenever the data changes
    if (data) {
      refetch();
    }
  }, [data, refetch]);

  // const getSpares = () => {
  //     if (searchKey === "" && selectedColumn === "") {
  //         setLoadingCount(true);
  //         setIsSortable(false);
  //         SpareService.getSpareCounts()
  //             .then((response) => {
  //                 setSpareCounts(response.data.totalCount);
  //                 sortable(response.data.totalCount);
  //                 setLoadingCount(false);
  //             });
  //         if (!isClear) {
  //             setLoading(true);
  //         }

  //         SpareService.findSpares({
  //             page: lazyParams.page + 1,
  //             limit: lazyParams.rows,
  //             orderBy: lazyParams.sortOrder === 1 && !addDia ? "ASC" : "DESC",
  //             orderByColumn: lazyParams.sortField ? [lazyParams.sortField] : (addDia ? ["createdAt"] : ["name"]),
  //         })
  //             .then((res) => {
  //                 let temp = res.data.children?.map((child: any) => ({
  //                     ...child,
  //                 }),
  //                 );
  //                 setSparesData(temp);
  //                 setLoading(false);
  //             })
  //             .catch((err) => {
  //                 toast?.current?.show({
  //                     severity: "error",
  //                     summary: "Error",
  //                     detail: err.response ? err.response.data.message : err.message,
  //                     life: 2000,
  //                 });
  //                 setLoading(false);
  //             });
  //     } else if (searchKey === "" && selectedColumn != "") {
  //         setLoadingCount(true);
  //         setIsSortable(false);
  //         setLoading(true);

  //         SpareService.findSearchByColumnOrder({
  //             page: lazyParams.page + 1,
  //             limit: lazyParams.rows,
  //             orderBy: lazyParams.sortOrder === 1 ? "ASC" : "DESC",
  //             orderByColumn: lazyParams.sortField ? lazyParams.sortField : "",
  //             searchColumn: selectedColumn,
  //             searchString: columnSearchKey,
  //             searchType: searchType,
  //             searchedStringTotalCount: spareCounts,
  //         })
  //             .then((response: any) => {
  //                 setSparesData(response.data.children);
  //                 setLoading(false);
  //                 setLoadingCount(false);
  //                 sortable(spareCounts);

  //             })
  //             .catch((err: any) => {
  //                 toast?.current?.show({
  //                     severity: "error",
  //                     summary: "Error",
  //                     detail: err.response ? err.response.data.message : err.message,
  //                     life: 2000,
  //                 });
  //                 setLoading(false);
  //             });
  //     } else {
  //         setLoadingCount(true);
  //         setIsSortable(false);
  //         setLoading(true);

  //         SpareService.findSearchOrder({
  //             page: lazyParams.page + 1,
  //             limit: lazyParams.rows,
  //             orderBy: lazyParams.sortOrder === 1 ? "ASC" : "DESC",
  //             orderByColumn: lazyParams.sortField ? lazyParams.sortField : "",
  //             searchString: searchKey,
  //             searchedStringTotalCount: spareCounts,
  //         })
  //             .then((response) => {
  //                 setLoading(false);
  //                 setLoadingCount(false);
  //                 sortable(spareCounts);
  //             })
  //             .catch((err) => {
  //                 toast?.current?.show({
  //                     severity: "error",
  //                     summary: "Error",
  //                     detail: err.response ? err.response.data.message : err.message,
  //                     life: 2000,
  //                 });
  //                 setLoading(false);
  //             });
  //     }
  // };
  const handleFindInPageSearch = async (event: any) => {
    //named handleOnPageSearch
    const options = {
      keys: [
        "name",
        // "supplier",
        // "category",
        "count",
        // "sap_code",
        "space",
        "tag",
        "description",
        ...selectedColumns.map((column: any) => column.field),
      ],
      threshold: 0.1,
      // location: 0,
      distance: 100,
    };
    const fuse = new Fuse(sparesData, options);

    if (event.key === "Enter") {
      event.preventDefault();
      let _searchKey = await event.target.value;
      if (_searchKey !== "") {
        // setSearchKey(_searchKey);

        let results = fuse.search(_searchKey);
        setSpareCounts(results.length);
        let _data = results.map((result: any) => result.item);

        setSparesData(_data);
      } else {
        handleReset();
      }
    }
  };
  const handleReset = async () => {
    if (dtRef.current !== null) {
      dtRef.current.reset();
    }

    // setGlobalFilterValue("");
    // setSearchKey("");

    setLoadingCount(true);
    setIsSortable(false);
    SpareService.getSpareCounts().then((response) => {
      setSpareCounts(response.data.totalCount);
      sortable(response.data.totalCount);
      setLoadingCount(false);

      setLazyParams({
        first: 0,
        rows: 10,
        page: 0,
        sortField: null || undefined,
        sortOrder: 1,
        filters: {},
        orderByColumn: lazyParams.sortField ? [lazyParams.sortField] : [],
      });

      // setSelectedColumn("");
    });

    // setLoading(true);
    SpareService.findSpares({
      page: lazyParams.page + 1,
      limit: lazyParams.rows,
      orderBy: lazyParams.sortOrder === 1 ? "ASC" : "DESC",
      orderByColumn: lazyParams.sortField ? [lazyParams.sortField] : [],
    })
      .then((response) => {
        setSparesData(response.data.children);
        // setLoading(false);
      })
      .catch((err) => {
        toast?.current?.show({
          severity: "error",
          summary: t("Error"),
          detail: err.response ? err.response.data.message : err.message,
          life: 2000,
        });
        // setLoading(false);
      });
  };
  const onFilterApplyClick = (e: any) => {
    let _searchKey = e.constraints.constraints[0].value;
    // setSearchKey(_searchKey);

    let searchType = e.constraints.constraints[0].matchMode.toUpperCase();
    if (searchType === "STARTSWITH") {
      searchType = "STARTS WITH";
    }

    if (searchType === "ENDSWITH") {
      searchType = "ENDS WITH";
    }

    // setColumnSearchKey(_searchKey);
    // setSelectedColumn(e.field);
    // setSearchType(searchType);

    setLoadingCount(true);
    setIsSortable(false);
    SpareService.getSearchColumnSpareCounts({
      searchColumn: e.field,
      searchString: _searchKey,
      searchType: searchType,
    }).then((response) => {
      setSpareCounts(response.data.totalCount);
      sortable(response.data.totalCount);
      setLoadingCount(false);
    });

    // setLoading(true);
    SpareService.findSearchByColumn({
      page: lazyParams.page + 1,
      limit: lazyParams.rows,
      orderBy: lazyParams.sortOrder === 1 ? "ASC" : "DESC",
      orderByColumn: lazyParams.sortField ? lazyParams.sortField : "",
      searchColumn: e.field,
      searchString: _searchKey,
      searchType: searchType,
    })
      .then((response) => {
        setSparesData(response.data.children);
        _searchKey = "";
        // setLoading(false);
      })
      .catch((err) => {
        toast?.current?.show({
          severity: "error",
          summary: t("Error"),
          detail: err.response ? err.response.data.message : err.message,
          life: 2000,
        });
        // setLoading(false);
      });
  };
  const countTemplate = () => {
    const counts = t("Showing {first} to {last} of {totalRecords} records");
    return loadingCount === true ? "Loading..." : counts;
  };
  // const deleteSpare = () => {
  //     SpareService.remove(spare.id)
  //         .then((response) => {
  //             toast?.current?.show({
  //                 severity: "success",
  //                 summary: t("Successful"),
  //                 detail: t("Spare Deleted"),
  //                 life: 3000,
  //             });
  //             setDelDia(false);
  //             setSpare(emptySpare);
  //             // getSpares(); //loadLazyData();
  //         })
  //         .catch((err) => {
  //             toast?.current?.show({
  //                 severity: "error",
  //                 summary: t("Error"),
  //                 detail: err.response ? err.response.data.message : err.message,
  //                 life: 2000,
  //             });
  //             setDelDia(false);
  //             setSpare(emptySpare);
  //             // getSpares(); //loadLazyData();
  //         });
  // };

  const tagTemplate = (rowData: any) => {
    return <span>{rowData.tag.toString()}</span>;
  };

  // const spaceNameColumnBody = (rowData: any) => {
  //     return (
  //         <>
  //             <span className="space-tooltip" data-pr-tooltip={getSpaceNameTooltipContent(rowData.structure)}>
  //                 {rowData.structureName}
  //             </span>
  //         </>
  //     );
  // };

  // const getSpaceNameTooltipContent = (space: any) => {
  //     return `${t("Building: ")}  ${space?.properties?.Building} \n
  //             ${t("Block: ")}  ${space?.properties?.Block} \n
  //             ${t("Floor: ")}  ${space?.properties?.Floor} \n`;
  // };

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
        showAddButton={false}
      />
    );
  });

  return (
    <div>
      {/* <SignumToolbar
                fieldString={t("Spare")}
                handleImport={() => { console.log("handle import") }}
                handleExport={() => { console.log("handle export") }}
            /> */}
      <SignumDataTable
        title={t("My Inventory")}
        // value={mockData}
        value={data?.userInventory?.materials}
        rows={lazyParams.rows}
        tableHeader={t("My Inventory")}
        emptyMessage={t("Inventory Not Found")}
        handleFindInPageSearch={handleFindInPageSearch}
        handleReset={handleReset}
        loading={inventoryLoading}
        ref={dtRef}
        onSort={onSort}
        onPage={onPage}
        first={lazyParams.first}
        totalRecords={spareCounts}
        sortField={lazyParams.sortField}
        sortOrder={lazyParams.sortOrder}
        // selection={selectedData}
        isActionBodyTemplatePassive={true}
        // onSelectionChange={(e: any) => {
        //     setSelectedData(e.value);
        //     setSelectedDataIDs(e.value.map((item: any) => item.id));
        // }}
        filterMatchModeOptions={matchModes}
        onFilterApplyClick={onFilterApplyClick}
        onFilterClear={handleReset}
        currentPageReportTemplate={countTemplate()}
        // selectedColumns={selectedColumns}
        sortable={isSortable}
        handleColumnSelect={() => setColumnShowDia(true)}
        isDeleteActive={deleteButton}
        tagTemplate={tagTemplate}
      >
        {SignumColumn("properties.name", t("Spare Parts"), "properties.name", {
          filterMatchModeOptions: matchModes,
          onFilterApplyClick,
          onFilterClear: handleReset,
          sortable,
        })}
        {SignumColumn("type.properties.name", t("Type"), "type.properties.name", {
          filterMatchModeOptions: matchModes,
          onFilterApplyClick,
          onFilterClear: handleReset,
          sortable,
        })}
        {SignumColumn("inventoryStoredInRelationship.usable", t("Amount"), "inventoryStoredInRelationship.usable", {
          filterMatchModeOptions: matchModes,
          onFilterApplyClick,
          onFilterClear: handleReset,
          sortable,
        })}

        {SignumColumn("type.measurementUnit.properties.name", t("Unit"), "type.measurementUnit.properties.name", {
          filterMatchModeOptions: matchModes,
          onFilterApplyClick,
          onFilterClear: handleReset,
          sortable,
        })}

        {/* {children} */}

        {columnComponents}
      </SignumDataTable>
    </div>
  );
});
