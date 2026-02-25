import { t } from "i18next";
import { FilterMatchMode } from "primereact/api";
import { Button } from "primereact/button";
import { Column } from "primereact/column";
import { Dialog } from "primereact/dialog";
import { MultiSelect } from "primereact/multiselect";
import { Tooltip } from "primereact/tooltip";
import React, { forwardRef, useEffect, useMemo, useRef, useState } from "react";
import env from "@env";

import { SignumDeleteDialog, SignumToolbar } from "@/components/SignumComponents";
import { SignumColumn, SignumDataTable } from "@/components/SignumComponents/SignumDataTable";
import useToast from "@/hooks/useToast";
import SpareService from "@/services/spare";
import AddSpareToWareHouse from "../Forms/AddSpareToWareHouse";
import CreateSpareForm from "../Forms/CreateSpareForm";
import UpdateSpareForm from "../Forms/UpdateSpareForm";
import { SpareSearchPanel, SpareSearchFilters } from "./SpareSearchPanel";
import { useAssetSparesQuery } from "@/graphql/queries/asset/spare.queries.general.hooks";
import { useAppSelector } from "@/app/hook";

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

export const SpareTable = forwardRef(({}: {}, ref: React.Ref<any>) => {
  const columns = [
    { field: "tag", header: t("Tag") },
    // { field: "description", header: t("Description") },
  ];
  let emptySpare = {
    id: "",
    name: "",
    supplier: "",
    description: "",
    category: { code: "", name: "" },
    count: "",
    tag: [],
    tagNumber: "",
    structure: "",
    type: "",
  };
  const dtRef = useRef<any>(null);
  const [delDia, setDelDia] = useState<boolean>(false);
  const [delAllDia, setDelAllDia] = useState<boolean>(false);
  const [selectedNodeKey, setSelectedNodeKey] = useState<any>("");
  const [spare, setSpare] = useState(emptySpare);
  const [deleteButton, setDeleteButton] = useState<boolean>(false);
  const [selectedDataIDs, setSelectedDataIDs] = useState([""]);
  const [selectedNodeId, setSelectedNodeId] = useState<any>("");
  const [columnShowDia, setColumnShowDia] = useState<boolean>(false);
  const [selectedColumns, setSelectedColumns] = useState<IColumn[]>(columns);
  const [searchKey, setSearchKey] = useState("");
  const [columnSearchKey, setColumnSearchKey] = useState<string>("");
  const { toast } = useToast();
  const [selectedData, setSelectedData] = useState(null);
  const [addDia, setAddDia] = useState(false);
  const [addWareHouseDia, setAddWareHouseDia] = useState(false);
  const [editDia, setEditDia] = useState<boolean>(false);
  const [isSortable, setIsSortable] = useState<boolean>(true);
  const [selectedUpdateData, setSelectedUpdateData] = useState<any>();
  const escapeRegExp = (str: string): string => str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const [selectSearchType, setselectSearchType] = useState<string>("MATCHES");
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
  const [filters, setFilters] = useState<SpareSearchFilters>({
    name: "",
    type: "",
    sapCode: "",
    category: "",
  });

  const language = useAppSelector((state) => state.language.language);

  const matchModes = [
    { label: t("Starts With"), value: FilterMatchMode.STARTS_WITH },
    { label: t("Ends With"), value: FilterMatchMode.ENDS_WITH },
    { label: t("Contains"), value: FilterMatchMode.CONTAINS },
  ];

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
            description_MATCHES: `(?i).*${escapeRegExp(searchKey)}.*`,
          },
        ];

  const advancedFilters = useMemo(() => {
    const and: any[] = [];

    if (filters.name) {
      and.push({ name_MATCHES: `(?i).*${escapeRegExp(filters.name)}.*` });
    }

    if (filters.type) {
      and.push({
        assetType_SOME: {
          name_MATCHES: `(?i).*${escapeRegExp(filters.type)}.*`,
        },
      });
    }

    if (filters.category) {
      and.push({
        classifiedBySpareTypes_SOME: {
          code: filters.category,
        },
      });
    }

    if (filters.sapCode) {
      and.push({ tagNumber_MATCHES: `(?i).*${escapeRegExp(filters.sapCode)}.*` });
    }

    return and;
  }, [filters, escapeRegExp]);

  const combinedWhere = useMemo(() => {
    const orFilters = [...(generalSearch ? generalSearch : []), ...(columnSearch ? [columnSearch] : [])];
    return {
      isDeleted: false,
      ...(orFilters.length > 0 ? { OR: orFilters } : {}),
      ...(advancedFilters.length > 0 ? { AND: advancedFilters } : {}),
    };
  }, [generalSearch, columnSearch, advancedFilters]);

  useEffect(() => {
    setSelectedColumns([]);
  }, []);

  const spaceTooltipRef = useRef<any>(null);

  useEffect(() => {
    sparesDataRefetch();
    setSelectedData(null);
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

  const onSort = (event: any) => {
    setLazyParams((prev) => {
      return { ...prev, ...event };
    });
  };

  const {
    data: sparePartsData,
    loading: sparesDataLoading,
    error,
    refetch: sparesDataRefetch,
  } = useAssetSparesQuery({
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
      where: combinedWhere,
      classifiedBySpareTypesWhere2: {
        isDeleted: false,
        language: language,
      },
      measurementUnitByMeasurementUnitsWhere2: {
        language: language,
      },
      documentsWhere2: {
        isDeleted: false,
      },
      imagesWhere2: {
        isDeleted: false,
      },
      assetSparesConnectionWhere2: {
        ...combinedWhere,
      },
    },
  });

  useEffect(() => {
    spaceTooltipRef.current && spaceTooltipRef.current.updateTargetEvents();
  }, [sparePartsData]);

  const newSpareData = (res: any) => {
    if (!res?.assetSpares.length) return [];

    let spares = res?.assetSpares.map((spare: any) => {
      return {
        ...spare,
        category: {
          name: spare?.classifiedBySpareTypes?.[0]?.name,
          code: spare?.classifiedBySpareTypes?.[0]?.code,
        },
        type: spare?.assetType?.[0]?.name,
        measurementUnit: spare?.assetType?.[0]?.measurementUnitByMeasurementUnits?.[0]?.name,
        totalCount: spare?.assetSparesConnection?.totalCount,
      };
    });
    return spares;
  };

  const memorizedNewSpareData = useMemo(() => newSpareData(sparePartsData), [sparePartsData, searchKey]);

  const handleReset = async () => {
    if (dtRef.current !== null) {
      dtRef.current.reset();
    }

    setSearchKey("");
    setColumnSearchKey("");
    setFilters({
      name: "",
      type: "",
      sapCode: "",
      category: "",
    });

    setLazyParams({
      first: 0,
      rows: 10,
      page: 0,
      sortField: "createdAt",
      sortOrder: 1,
      filters: {},
      orderByColumn: ["name"],
    });

    sparesDataRefetch();
  };

  const handleFilterApply = () => {
    setLazyParams((prev) => ({
      ...prev,
      first: 0,
      page: 0,
    }));
  };

  const handleFilterClear = () => {
    setFilters({
      name: "",
      type: "",
      sapCode: "",
      category: "",
    });

    setLazyParams((prev) => ({
      ...prev,
      first: 0,
      page: 0,
    }));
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

    sparesDataRefetch();
  };

  const countTemplate = () => {
    const counts = t("Showing {first} to {last} of {totalRecords} records");
    return sparesDataLoading === true ? "Loading..." : counts;
  };
  const deleteSpare = () => {
    SpareService.remove(spare.id)
      .then((response) => {
        toast?.current?.show({
          severity: "success",
          summary: t("Successful"),
          detail: t("Spare Deleted"),
          life: 3000,
        });
        setDelDia(false);
        setSpare(emptySpare);
        sparesDataRefetch();
      })
      .catch((err) => {
        toast?.current?.show({
          severity: "error",
          summary: t("Error"),
          detail: err.response ? err.response.data.message : err.message,
          life: 3000,
        });
        setDelDia(false);
        setSpare(emptySpare);
        sparesDataRefetch();
      });
  };
  const deleteMultipleSpares = () => {
    SpareService.multipleDelete(selectedDataIDs)
      .then((response) => {
        toast?.current?.show({
          severity: "success",
          summary: t("Successful"),
          detail: t("Selected Spares Deleted"),
          life: 3000,
        });
        setSelectedData(null);
        setSelectedDataIDs([]);
        setDelAllDia(false);
        setSpare(emptySpare);
        sparesDataRefetch();
      })
      .catch((err) => {
        toast?.current?.show({
          severity: "error",
          summary: t("Error"),
          detail: err.response ? err.response.data.message : err.message,
          life: 3000,
        });
        setDelAllDia(false);
        setSpare(emptySpare);
        sparesDataRefetch();
      });
    setSelectedData(null);
    setSelectedDataIDs([]);
  };
  const handleEdit = (rowData: any) => {
    setSelectedUpdateData(rowData);
    setEditDia(true);
    setSelectedNodeKey(rowData.key);
    setSelectedNodeId(rowData.id);
  };
  // const handleAddSpareToWareHouse = (rowData: any) => {
  //   setAddWareHouseDia(true);
  //   setSelectedNodeKey(rowData.key);
  //   setSelectedNodeId(rowData.id);
  // };
  const tagTemplate = (rowData: any) => {
    return <span>{rowData.tag.toString()}</span>;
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

  const onColumnToggle = (event: any) => {
    let selectedColumns = event.value;
    let orderedSelectedColumns = columns.filter((col) =>
      selectedColumns.some((sCol: { field: string }) => sCol.field === col.field),
    );
    setSelectedColumns(orderedSelectedColumns);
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
        // filter
        filterField={col?.field}
        filterMatchModeOptions={matchModes}
        onFilterApplyClick={onFilterApplyClick}
        onFilterClear={handleReset}
        showFilterOperator={false}
        filterPlaceholder={t("Search")}
        filterClear={filterClearTemplate}
        filterApply={filterApplyTemplate}
        showAddButton={false}
        sortable={col.field === "tag" ? false : isSortable}
        filter={col.field === "tag" ? false : true}
      />
    );
  });

  return (
    <>
      <SignumToolbar
        addTitle={t("Add Spare")}
        handleAdd={() => {
          setAddDia(true);
        }}
      />
      <div className="grid crud-demo" id="ComponentGrid">
        <div className="col-12" id="ComponentColumn">
          <div className="card" id="ComponentCard">
            <SpareSearchPanel
              filters={filters}
              setFilters={setFilters}
              onApply={handleFilterApply}
              onClear={handleFilterClear}
            />
            <SignumDataTable
              title={t("Spare")}
              // value={sparesData}
              value={memorizedNewSpareData}
              rows={lazyParams.rows}
              tableHeader={t("Spare List")}
              emptyMessage={t("Spares Not Found")}
              handleReset={handleReset}
              loading={sparesDataLoading}
              ref={dtRef}
              onSort={onSort}
              onPage={onPage}
              first={lazyParams.first}
              totalRecords={sparePartsData?.assetSparesConnection?.totalCount}
              sortField={lazyParams.sortField}
              sortOrder={lazyParams.sortOrder}
              selection={selectedData}
              onSelectionChange={(e: any) => {
                setSelectedData(e.value);
                setSelectedDataIDs(e.value.map((item: any) => item.id));
              }}
              filterMatchModeOptions={matchModes}
              onFilterApplyClick={onFilterApplyClick}
              onFilterClear={handleReset}
              currentPageReportTemplate={countTemplate()}
              onColumnToggle={onColumnToggle}
              // selectedColumns={selectedColumns}
              sortable={isSortable}
              handleColumnSelect={() => setColumnShowDia(true)}
              handleDelete={(rowData: any) => {
                setSpare(rowData);
                setDelDia(true);
              }}
              handleDeleteAll={() => {
                setDelAllDia(true);
              }}
              isDeleteActive={deleteButton}
              handleEdit={handleEdit}
              // handleAddSpareToWareHouse={handleAddSpareToWareHouse}
              tagTemplate={tagTemplate}
              isSelectionBoxPassive={true}
            >
              {SignumColumn("name", t("Name"), "name", {
                filterMatchModeOptions: matchModes,
                onFilterApplyClick,
                onFilterClear: handleReset,
                sortable: true,
              })}
              {SignumColumn("type", t("Type"), "type", {
                filterMatchModeOptions: matchModes,
                onFilterApplyClick,
                onFilterClear: handleReset,
                sortable: false,
                isFilter: false,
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
                    onFilterApplyClick,
                    onFilterClear: handleReset,
                    sortable: true,
                    isFilter: false,
                  })
                : null}
              {SignumColumn("category.name", t("Category"), "category.name", {
                filterMatchModeOptions: matchModes,
                onFilterApplyClick,
                onFilterClear: handleReset,
                sortable: false,
                isFilter: false,
              })}
              {SignumColumn("count", t("Spare Count"), "count", {
                filterMatchModeOptions: matchModes,
                onFilterApplyClick,
                onFilterClear: handleReset,
                isFilter: false,
                sortable: true,
              })}
              {SignumColumn("measurementUnit", t("Measurement Unit"), "measurementUnit", {
                filterMatchModeOptions: matchModes,
                onFilterApplyClick,
                onFilterClear: handleReset,
                sortable: false,
                isFilter: false,
              })}
              {columnComponents}
            </SignumDataTable>
          </div>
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
          {delDia ? (
            <SignumDeleteDialog
              delDia={delDia}
              setDelDia={setDelDia}
              handleDeleteItem={deleteSpare}
              itemName={spare?.name}
              delAllDia={delAllDia}
              setDelAllDia={setDelAllDia}
              handleDeleteMultipleItems={deleteMultipleSpares}
            />
          ) : null}

          {addDia && <CreateSpareForm addDia={addDia} setAddDia={setAddDia} sparesDataRefetch={sparesDataRefetch} />}

          {editDia && (
            <UpdateSpareForm
              selectedNodeId={selectedNodeId}
              editDia={editDia}
              setEditDia={setEditDia}
              selectedUpdateData={selectedUpdateData}
              sparesDataRefetch={sparesDataRefetch}
            />
          )}
          {addWareHouseDia ? (
            <AddSpareToWareHouse
              addWareHouseDia={addWareHouseDia}
              setAddWareHouseDia={setAddWareHouseDia}
              selectedNodeKey={selectedNodeKey}
              selectedNodeId={selectedNodeId}
              sparesDataRefetch={sparesDataRefetch}
            />
          ) : null}
        </div>
      </div>
    </>
  );
});
