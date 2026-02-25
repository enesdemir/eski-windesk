import { FilterMatchMode } from "primereact/api";
import { Button } from "primereact/button";
import { Column } from "primereact/column";
import { ProgressSpinner } from "primereact/progressspinner";
import React, { useEffect, useMemo, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router-dom";

import { SignumDataTable, SignumDeleteDialog, SignumToolbar } from "../../../components/SignumComponents";
import { SignumColumn } from "../../../components/SignumComponents/SignumDataTable";
import { useDeleteWareHouseMutation } from "../../../graphql/mutations/facility/warehouse.muations.hooks";
import { useWareHousesQuery } from "../../../graphql/queries/facility/warehouse.queries.general.hooks";
import useToast from "../../../hooks/useToast";
// import WorkspaceGroupsService from "../../../services/workspaceGroups";
import { WarehouseForm } from "../forms/WarehouseForm";
import { WareHouseAdvanceSearch } from "./WareHouseAdvanceSearch";

interface IColumn {
  field: string;
  header: string;
}

export default function WarehouseTable() {
  const { t } = useTranslation(["common"]);
  const dtRef = useRef<any>(null);
  const navigate = useNavigate();
  const columns = [{ field: "serialNo", header: t("Serial No") }];
  const [columnSearchKey, setColumnSearchKey] = useState<string>("");
  // const [selectedColumn, setSelectedColumn] = useState<string>("");
  const [searchKey, setSearchKey] = useState("");
  const [selectedColumns, setSelectedColumns] = useState<IColumn[]>(columns);
  const [submitted, setSubmitted] = useState(false);
  const [addDia, setAddDia] = useState(false);
  const [selectedNode, setSelectedNode] = useState({});
  const [editDia, setEditDia] = useState<boolean>(false);
  const escapeRegExp = (str: string): string => str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const [selectSearchType, setselectSearchType] = useState<string>("MATCHES");
  let emptyWarehouse = {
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
  const [warehouse, setWarehouse] = useState(emptyWarehouse);
  const [delDia, setDelDia] = useState<boolean>(false);
  const [selectedWarehouses, setSelectedWarehouses] = useState<any>([]);
  const [advancedSearchVisible, setAdvancedSearchVisible] = useState<boolean>(false);

  const { toast } = useToast();

  const [lazyParams, setLazyParams] = useState({
    first: 0,
    rows: 10,
    page: 0,
    orderByColumn: ["name"],
    sortField: "createdAt",
    sortOrder: 1,
    filters: {},
  });
  let refColumnSearchField: any = useRef("name_CONTAINS");

  const columnSearch =
    columnSearchKey === ""
      ? null
      : selectSearchType == "MATCHES"
        ? { [`${refColumnSearchField.current}`]: `(?i).*${escapeRegExp(columnSearchKey)}.*` }
        : { [`${refColumnSearchField.current}`]: columnSearchKey };

  const generalSearch =
    searchKey === ""
      ? null
      : [
          {
            name_MATCHES: `(?i).*${escapeRegExp(searchKey)}.*`,
          },
          {
            wareHouseCode_MATCHES: `(?i).*${escapeRegExp(searchKey)}.*`,
          },
          {
            description_MATCHES: `(?i).*${escapeRegExp(searchKey)}.*`,
          },
        ];

  const matchModes = [
    { label: t("Starts With"), value: FilterMatchMode.STARTS_WITH },
    { label: t("Ends With"), value: FilterMatchMode.ENDS_WITH },
    { label: t("Contains"), value: FilterMatchMode.CONTAINS },
  ];

  const [spinner, setSpinner] = useState(true);

  const {
    data: warehouseNewAllData,
    loading: warehouseNewDataLoading,
    error,
    refetch: warehousesRefetch,
  } = useWareHousesQuery({
    variables: {
      options: {
        limit: lazyParams.rows,
        offset: lazyParams.first,
        sort: [
          {
            [`${lazyParams.sortField}`]: lazyParams.sortOrder === 1 ? "DESC" : "ASC",
          },
        ],
      },
      where: {
        isDeleted: false,
        OR: [...(generalSearch ? generalSearch : []), ...(columnSearch ? [columnSearch] : [])],
      },
      wareHousesAggregateWhere2: {
        isDeleted: false,
      },
      documentsWhere2: {
        isDeleted: false,
      },
      imagesWhere2: {
        isDeleted: false,
      },
    },
  });

  const newWareHouseData = (res: any) => {
    // if (!res?.checkListMains[0]?.parentOfCheckList.length) return [];

    let warehousesPlanTestData = res?.wareHouses?.map((item: any) => {
      return {
        ...item,
        name: item?.name,
        wareHouseCode: item?.wareHouseCode,
        warehouseType: item?.type,
        fifoLifo: item?.fifoLifo,
        description: item?.description,
      };
    });

    return warehousesPlanTestData;
  };

  const memorizedWareHousesData = useMemo(
    () => newWareHouseData(warehouseNewAllData),
    [warehouseNewAllData, searchKey],
  );

  useEffect(() => {
    setSelectedColumns([]);
  }, []);

  useEffect(() => {
    if (warehouseNewAllData) {
      warehousesRefetch();
    }
  }, [warehouseNewAllData, warehousesRefetch]);

  const handleEdit = (rowData: any) => {
    setEditDia(true);
    setSelectedNode(rowData);
  };

  const [
    deleteWareHouseMutation,
    {
      // data: deleteData,
      // loading: deleteLoading,
      // error: deleteError
    },
  ] = useDeleteWareHouseMutation({
    variables: {
      deleteWareHouseId: "",
    },
  });

  const handleDelete = (rowData: any) => {
    setWarehouse(rowData);
    setDelDia(true);
  };

  const handleReset = async () => {
    // column search reset
    if (dtRef.current !== null) {
      dtRef.current.reset();
    }

    setSearchKey("");
    setColumnSearchKey("");

    setLazyParams({
      first: 0,
      rows: 10,
      page: 0,
      sortField: "createdAt",
      sortOrder: 1,
      filters: {},
      orderByColumn: ["name"],
    });

    // setSelectedColumn("");

    warehousesRefetch();
  };
  const onPage = (event: any) => {
    setLazyParams(event);
  };

  const onSort = (event: any) => {
    setLazyParams((prev) => {
      return { ...prev, ...event };
    });
  };
  const deleteWarehouse = () => {
    let deleteNode: any = {};
    deleteNode = {
      deleteWareHouseId: warehouse.id,
    };

    deleteWareHouseMutation({ variables: deleteNode })
      .then((res) => {
        warehousesRefetch();
        if (res?.errors) {
          throw res.errors;
        }
        toast?.current?.show({
          severity: "success",
          summary: t("Successful"),
          detail: t("Warehouse Deleted"),
          life: 3000,
        });
        setDelDia(false);
      })
      .catch((error) => {
        toast?.current?.show({
          severity: "error",
          summary: t("Error"),
          detail: error.response ? error.response.data.message : error.message,
        });
        setDelDia(false);
      });
  };

  const selectTemplate = (rowData: any) => {
    return (
      <React.Fragment>
        <Button
          icon="pi pi-sign-in"
          className="p-button-text p-button-info p-button-lg"
          onClick={() => {
            navigate({
              pathname: `/warehouse/${rowData.id}`,
            });
          }}
        />
      </React.Fragment>
    );
  };

  const typeTemplate = (rowData: any) => {
    return (
      <div>
        {(rowData.type === "Physical_Warehouse" && t("Physical Warehouse")) ||
          (rowData.type === "Virtual_Warehouse" && t("Virtual Warehouse")) ||
          (rowData.type === "Vehicle_Warehouse" && t("Vehicle Warehouse")) ||
          ""}
      </div>
    );
  };

  const onFilterApplyClick = (e: any) => {
    let _searchKey = e.constraints.constraints[0].value;

    let searchType = e.constraints.constraints[0].matchMode.toUpperCase();
    if (searchType === "STARTSWITH") {
      searchType = "STARTS_WITH";
    }

    if (searchType === "ENDSWITH") {
      searchType = "ENDS_WITH";
    }

    if (searchType === "CONTAINS") {
      searchType = "MATCHES";
    }
    setselectSearchType(searchType);
    setColumnSearchKey(_searchKey);

    // setSelectedColumn(e.field);

    refColumnSearchField.current = e.field + "_" + searchType;

    warehousesRefetch();
  };

  const filterApplyTemplate = (options: any) => {
    return (
      <Button
        id="ApplyBtn"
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
        id="ClearBtn"
        type="button"
        icon="pi pi-times"
        label={t("Clear")}
        onClick={() => options.filterClearCallback()}
        className="p-button-text"
      />
    );
  };

  const tagTemplate = (rowData: any) => {
    return <span>{rowData.tag.toString()}</span>;
  };

  const onColumnToggle = (event: any) => {
    let selectedColumns = event.value;
    let orderedSelectedColumns = columns.filter((col) =>
      selectedColumns.some((sCol: { field: string }) => sCol.field === col.field),
    );
    setSelectedColumns(orderedSelectedColumns);
  };
  const countTemplate = () => {
    const counts = t("Showing {first} to {last} of {totalRecords} records");
    return warehouseNewDataLoading === true ? "Loading..." : counts;
  };

  const columnComponents = selectedColumns?.map((col: any) => {
    // let column: any = col;
    // const filterMatchModeOptions = matchModes;
    // const onFilterClear = handleReset;
    // return SignumColumn(column?.field, column?.header, column?.field, { filterMatchModeOptions:{matchModes}, onFilterApplyClick:{onFilterApplyClick}, onFilterClear:{getContactReset} });
    return (
      <Column
        key={col.field}
        field={col.field}
        header={col.header}
        filter
        filterField={col.field}
        filterMatchModeOptions={matchModes}
        onFilterApplyClick={onFilterApplyClick}
        onFilterClear={handleReset}
        showFilterOperator={false}
        filterPlaceholder={t("Search")}
        filterClear={filterClearTemplate}
        filterApply={filterApplyTemplate}
        showAddButton={false}
        body={col.field === "tag" ? tagTemplate : null}
      />
    );
  });

  return !spinner ? (
    <div className="form-spinner">
      <ProgressSpinner />
    </div>
  ) : (
    <>
      <div className="col-12">
        <SignumToolbar
          handleAdd={() => {
            setAddDia(true);
          }}
          // handleImport={() => setImportDia(true)}
          // handleExport={() => {
          //   setExportDia(true);
          //   // allTypes();
          // }}
        />

        <div className="card">
          <WareHouseAdvanceSearch
            handleGlobalReset={handleReset}
            setSearchKey={setSearchKey}
            visible={advancedSearchVisible}
            setVisible={setAdvancedSearchVisible}
          />
          <SignumDataTable
            title={t("Type")}
            // value={warehousesPlanTestData || []}
            value={memorizedWareHousesData || []}
            tableHeader={t("Warehouse List")}
            emptyMessage={t("Warehouse Not Found")}
            paginator={true}
            rows={lazyParams.rows}
            handleEdit={handleEdit}
            handleDelete={handleDelete}
            handleReset={handleReset}
            loading={warehouseNewDataLoading}
            onPage={onPage}
            onSort={onSort}
            first={lazyParams.first}
            totalRecords={warehouseNewAllData?.wareHousesAggregate?.count} // Backend!den gelecek
            sortField={lazyParams.sortField}
            sortOrder={lazyParams.sortOrder}
            selection={selectedWarehouses}
            onSelectionChange={(e: any) => {
              setSelectedWarehouses(e.value);
            }}
            currentPageReportTemplate={countTemplate()}
            onColumnToggle={onColumnToggle}
            selectedColumns={selectedColumns}
            // handleColumnSelect={() => setColumnShowDia(true)}
            ref={dtRef}
            filterMatchModeOptions={matchModes}
            onFilterApplyClick={onFilterApplyClick}
            onFilterClear={handleReset}
            sortable={true}
            isMoreColumnShow={false}
            isSelectionBoxPassive={true}
          >
            {SignumColumn("select", t("Select"), "select", {
              sortable: false,
              isFilter: false,
              body: selectTemplate,
              bodyStyle: { textAlign: "center", overflow: "visible" },
              style: { width: "3rem" },
            })}
            {SignumColumn("name", t("Name"), "name", {
              filterMatchModeOptions: matchModes,
              onFilterApplyClick,
              onFilterClear: handleReset,
              sortable: true,
            })}
            {SignumColumn("wareHouseCode", t("Warehouse Code"), "wareHouseCode", {
              filterMatchModeOptions: matchModes,
              onFilterApplyClick,
              onFilterClear: handleReset,
              sortable: true,
            })}
            {SignumColumn("type", t("Warehouse Type"), "type", {
              filterMatchModeOptions: matchModes,
              onFilterApplyClick,
              onFilterClear: handleReset,
              sortable: true,
              body: typeTemplate,
            })}
            {SignumColumn("fifoLifo", t("Stock Valuation Method"), "fifoLifo", {
              filterMatchModeOptions: () => console.log("filterMathcModeOptions"),
              onFilterApplyClick: () => console.log("onFilterApplyClick"),
              onFilterClear: () => console.log("onFilterClear"),
              isFilter: false,
              // sortable: true,
            })}
            {SignumColumn("description", t("Description"), "description", {
              filterMatchModeOptions: matchModes,
              onFilterApplyClick,
              onFilterClear: handleReset,
              // sortable: true,
            })}
            {columnComponents}
          </SignumDataTable>
        </div>
      </div>
      <div>
        {warehouse && (
          <SignumDeleteDialog
            delDia={delDia}
            setDelDia={setDelDia}
            handleDeleteItem={deleteWarehouse}
            itemName={warehouse?.name}
          />
        )}
        <WarehouseForm
          submitted={submitted}
          setSubmitted={setSubmitted}
          selectedNode={selectedNode}
          editDia={editDia}
          setAddDia={setAddDia}
          setEditDia={setEditDia}
          addDia={addDia}
          refetch={warehousesRefetch}
          setSelectedNode={setSelectedNode}
        />
      </div>
    </>
  );
}
