import { FilterMatchMode } from "primereact/api";
import { Button } from "primereact/button";
import { Column } from "primereact/column";
import { Dialog } from "primereact/dialog";
import { MultiSelect } from "primereact/multiselect";
import { Tooltip } from "primereact/tooltip";
import React, { forwardRef, useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import env from '@env'

import { SignumColumn, SignumDataTable } from "../../../../../../../components/SignumComponents/SignumDataTable";
import useToast from "../../../../../../../hooks/useToast";
import ComponentService from "../../../../../../../services/components";
import { ComponentAdvanceSearch } from "../../../../../../Component/components/ComponentAdvanceSearch";

interface Node {
  id: string;
  assetIdentifier: string;
  barCode: string;
  description: string;
  installationDate: string;
  name: string;
  serialNo: string;
  tag: string[];
  tagNumber: string;
  warrantyDurationLabor: string;
  warrantyDurationParts: string;
  warrantyStartDate: string;
  cantDeleted: boolean;
  isActive: boolean;
  isDeleted: boolean;
  key: string;
  realm: string;
  children: Node[];
  label: string;
  nodeType: string;
  selectable: boolean;
}

interface IColumn {
  field: string;
  header: string;
}

interface Params {
  setShowComponents: React.Dispatch<React.SetStateAction<boolean>>;
  selectedComponent: any;
  setSelectedComponent: React.Dispatch<React.SetStateAction<any>>;
}

export const ComponentTable = forwardRef(
  ({ setShowComponents, selectedComponent, setSelectedComponent }: Params, ref: React.Ref<any>) => {
    const { t } = useTranslation(["common"]);

    const [componentsData, setComponentsData] = useState<Node[]>([]);
    const [isSortable, setIsSortable] = useState<boolean>(true);
    const [searchKey, setSearchKey] = useState("");
    let [advancedSearchKey, setAdvancedSearchKey] = useState([]);
    const [selectedColumn, setSelectedColumn] = useState<string>("");
    const [loadingCount, setLoadingCount] = useState<boolean>(false);
    const [componentCounts, setComponentCounts] = useState(0);
    const [loading, setLoading] = useState<boolean>(false);
    const [lazyParams, setLazyParams] = useState({
      first: 0,
      rows: 10,
      page: 0,
      orderByColumn: ["createdAt"],
      sortField: null || undefined,
      sortOrder: 1,
      filters: {},
    });

    const columns = [
      { field: "tag", header: t("Tag") },
      { field: "serialNo", header: t("Serial No") },
      { field: "installationDate", header: t("Installation Date") },
      { field: "warrantyStartDate", header: t("Warranty Start Date") },
      { field: "barCode", header: t("Barcode") },
      { field: "assetIdentifier", header: t("Asset Identifier") },
      { field: "warrantyDurationParts", header: t("Warranty Duration Parts") },
      { field: "warrantyDurationLabor", header: t("Warranty Duration Labor") },
      { field: "warrantyDurationUnit", header: t("Warranty Duration Unit") },
    ];
    const [addDia, setAddDia] = useState<boolean>(false);
    const [columnSearchKey, setColumnSearchKey] = useState<string>("");
    const { toast } = useToast();
    const [searchType, setSearchType] = useState<string>("");
    const [columnShowDia, setColumnShowDia] = useState<boolean>(false);
    const dtRef = useRef<any>(null);
    const [selectedColumns, setSelectedColumns] = useState<IColumn[]>(columns);
    const [advancedSearchVisible, setAdvancedSearchVisible] = useState<boolean>(false);

    const matchModes = [
      { label: t("Starts With"), value: FilterMatchMode.STARTS_WITH },
      { label: t("Ends With"), value: FilterMatchMode.ENDS_WITH },
      { label: t("Contains"), value: FilterMatchMode.CONTAINS },
    ];
    const spaceTooltipRef = useRef<any>(null);

    useEffect(() => {
      spaceTooltipRef.current && spaceTooltipRef.current.updateTargetEvents();
    }, [componentsData]);

    useEffect(() => {
      getComponents();
    }, [lazyParams]);

    useEffect(() => {
      setSelectedColumns([]);
    }, []);

    const getComponents = (isClear = false) => {
      advancedSearchKey = isClear ? [] : advancedSearchKey; // for advance search clear
      if (searchKey === "" && selectedColumn === "" && advancedSearchKey.length === 0) {
        setLoadingCount(true);
        setIsSortable(false);
        ComponentService.getComponentCounts().then((response) => {
          setComponentCounts(response.data.totalCount);
          setLoadingCount(false);
        });

        setLoading(true);
        ComponentService.findAll({
          page: lazyParams.page + 1,
          limit: lazyParams.rows,
          orderBy: lazyParams.sortOrder === 1 && !addDia ? "ASC" : "DESC",
          orderByColumn: lazyParams.sortField ? [lazyParams.sortField] : ["createdAt"],
          filterParam: "",
        })
          .then((response) => {
            setComponentsData(response.data.children);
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
      } else if (searchKey === "" && selectedColumn !== "" && advancedSearchKey.length === 0) {
        setLoadingCount(true);
        setIsSortable(false);
        setLoading(true);
        ComponentService.findSearchByColumnOrder({
          page: lazyParams.page + 1,
          limit: lazyParams.rows,
          orderBy: lazyParams.sortOrder === 1 ? "ASC" : "DESC",
          orderByColumn: lazyParams.sortField ? lazyParams.sortField : "",
          searchColumn: selectedColumn,
          searchString: columnSearchKey,
          searchType: searchType,
          searchedStringTotalCount: componentCounts,
        })
          .then((response) => {
            setComponentsData(response.data.children);
            setLoading(false);
            setLoadingCount(false);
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
      } else if (searchKey === "" && advancedSearchKey.length > 0) {
        setLoadingCount(true);
        setIsSortable(false);
        ComponentService.getAdvanceSearchTotalCounts(advancedSearchKey).then((response) => {
          setComponentCounts(response.data.totalCount);
          setLoadingCount(false);
        });

        setLoading(true);
        ComponentService.findAdvanceSearch(
          {
            page: lazyParams.page + 1,
            limit: lazyParams.rows,
            orderBy: lazyParams.sortOrder === 1 ? "ASC" : "DESC",
            orderByColumn: lazyParams.sortField ? lazyParams.sortField : "",
          },
          advancedSearchKey,
        )
          .then((response) => {
            setComponentsData(response.data.children);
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
      } else {
        setLoadingCount(true);
        setIsSortable(false);
        setLoading(true);
        ComponentService.findSearchOrder({
          page: lazyParams.page + 1,
          limit: lazyParams.rows,
          orderBy: lazyParams.sortOrder === 1 ? "ASC" : "DESC",
          orderByColumn: lazyParams.sortField ? lazyParams.sortField : "",
          searchString: searchKey,
          searchedStringTotalCount: componentCounts,
        })
          .then((response) => {
            setComponentsData(response.data.children);
            setLoading(false);
            setLoadingCount(false);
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

    const handleReset = async () => {
      if (dtRef.current !== null) {
        dtRef.current.reset();
      }

      setSearchKey("");

      setLoadingCount(true);
      setIsSortable(false);
      ComponentService.getComponentCounts().then((response) => {
        setComponentCounts(response.data.totalCount);
        setLoadingCount(false);

        setLazyParams({
          first: 0,
          rows: 10,
          page: 0,
          sortField: null || undefined,
          sortOrder: 1,
          filters: {},
          orderByColumn: ["createdAt"],
        });

        setSelectedColumn("");
      });

      setLoading(true);
      ComponentService.findAll({
        page: lazyParams.page + 1,
        limit: lazyParams.rows,
        orderBy: lazyParams.sortOrder === 1 ? "ASC" : "DESC",
        orderByColumn: lazyParams.sortField ? [lazyParams.sortField] : ["createdAt"],
      })
        .then((response) => {
          setComponentsData(response.data.children);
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

    const onPage = (event: any) => {
      setLazyParams(event);
    };

    const onSort = (event: any) => {
      setLazyParams((prev) => {
        return { ...prev, ...event };
      });
    };

    const countTemplate = () => {
      const counts = t("Showing {first} to {last} of {totalRecords} Components");
      return loadingCount === true ? "Loading..." : counts;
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
      ComponentService.getSearchColumnTotalCounts({
        searchColumn: e.field,
        searchString: _searchKey,
        searchType: searchType,
      }).then((response) => {
        setComponentCounts(response.data.totalCount);
        setLoadingCount(false);
      });

      setLoading(true);
      ComponentService.findSearchByColumn({
        page: lazyParams.page + 1,
        limit: lazyParams.rows,
        orderBy: lazyParams.sortOrder === 1 ? "ASC" : "DESC",
        orderByColumn: lazyParams.sortField ? lazyParams.sortField : "",
        searchColumn: e.field,
        searchString: _searchKey,
        searchType: searchType,
      })
        .then((response) => {
          setComponentsData(response.data.children);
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

    const tagTemplate = (rowData: any) => {
      return <span>{rowData.tag.toString()}</span>;
    };

    const columnComponents = selectedColumns?.map((col: any) => {
      return (
        <Column
          key={col.field}
          field={col.field}
          header={col.header}
          filter
          filterField={col.field}
          sortable={col.field === "tag" ? false : isSortable}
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

    const spaceNameColumnBody = (rowData: any) => {
      return (
        <>
          <span className="space-tooltip" data-pr-tooltip={getSpaceNameTooltipContent(rowData.structure)}>
            {rowData?.structure?.properties?.name}
          </span>
        </>
      );
    };

    const getSpaceNameTooltipContent = (structure: any) => {
      return `${t("Building: ")}  ${structure?.properties?.Building} \n
            ${t("Block: ")}  ${structure?.properties?.Block} \n 
            ${t("Floor: ")}  ${structure?.properties?.Floor} \n`;
    };

    return (
      <div>
        <div className="grid crud-demo">
          <div className="col-12">
            <div className="card">
              <ComponentAdvanceSearch
                setData={setComponentsData}
                setComponentCounts={setComponentCounts}
                setLoadingCount={setLoadingCount}
                setIsSortable={setIsSortable}
                setLazyParamsMain={setLazyParams}
                getComponents={getComponents}
                searchKey={searchKey}
                setSearchKey={setSearchKey}
                advancedSearchKey={advancedSearchKey}
                setAdvancedSearchKey={setAdvancedSearchKey}
                visible={advancedSearchVisible} //todo apply to other advance search components
                setVisible={setAdvancedSearchVisible} //todo apply to other advance search components
              />

              <SignumDataTable
                title={t("Component")}
                value={componentsData}
                rows={lazyParams.rows}
                tableHeader={t("Component List")}
                handleReset={handleReset}
                loading={loading}
                ref={dtRef}
                onSort={onSort}
                onPage={onPage}
                first={lazyParams.first}
                totalRecords={componentCounts}
                sortField={lazyParams.sortField}
                sortOrder={lazyParams.sortOrder}
                selection={{ id: selectedComponent.id }}
                onSelectionChange={(e: any) => {
                  setSelectedComponent({
                    id: e?.value?.id,
                    name:  e?.value?.tagNumber ?? e?.value?.name,
                    tagNumber : e?.value?.tagNumber

                  });
                  if (e?.value != null) {
                    setShowComponents(false);
                  }
                }}
                filterMatchModeOptions={matchModes}
                onFilterApplyClick={onFilterApplyClick}
                onFilterClear={handleReset}
                currentPageReportTemplate={countTemplate()}
                onColumnToggle={onColumnToggle}
                selectedColumns={selectedColumns}
                sortable={isSortable}
                handleColumnSelect={() => setColumnShowDia(true)}
                spaceNameColumnBody={spaceNameColumnBody}
                tagTemplate={tagTemplate}
                isActionBodyTemplatePassive={true}
                selectionMode={"single"}
                isAddComponentToTask={true}
                handleAddComponentToTask={() => {
                  if (selectedComponent?.id !== "") {
                    setShowComponents(false);
                  } else {
                    toast?.current?.show({
                      severity: "error",
                      summary: t("Error"),
                      detail: t("Please select a component"),
                      life: 3000,
                    });
                  }
                }}
              >
                {SignumColumn("type", t("Component Type"), "type", {
                  filterMatchModeOptions: matchModes,
                  onFilterApplyClick,
                  onFilterClear: handleReset,
                  sortable: true,
                  isFilter: false
                })}
                 {SignumColumn("tagNumber", t("Tag Number"), "tagNumber", {
                  filterMatchModeOptions: matchModes,
                  onFilterApplyClick,
                  onFilterClear: handleReset,
                  sortable: true,
                })}
                {SignumColumn("name", t("Component Code"), "name", {
                  filterMatchModeOptions: matchModes,
                  onFilterApplyClick,
                  onFilterClear: handleReset,
                  // sortable: true,
                })}
                {SignumColumn("structureName", t("Space Name"), "structureName", {
                  filterMatchModeOptions: matchModes,
                  onFilterApplyClick,
                  onFilterClear: handleReset,
                  sortable: true,
                  body: spaceNameColumnBody,
                  isFilter: false
                })}
                {SignumColumn("description", t("Component Name"), "description", {
                  filterMatchModeOptions: matchModes,
                  onFilterApplyClick,
                  onFilterClear: handleReset,
                  sortable: true,
                })}
               
                {columnComponents}
              </SignumDataTable>
            </div>

            <Tooltip ref={spaceTooltipRef} target=".space-tooltip" />

            <Dialog
              header={t("More Columns")}
              visible={columnShowDia}
              style={{ width: "35%", height: "20%" }}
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
        </div>
      </div>
    );
  },
);
