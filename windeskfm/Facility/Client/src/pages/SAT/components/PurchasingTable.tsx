import Fuse from "fuse.js";
import { FilterMatchMode, FilterOperator } from "primereact/api";
import { Button } from "primereact/button";
import { Column } from "primereact/column";
import { DataTable } from "primereact/datatable";
import { Dialog } from "primereact/dialog";
import { MultiSelect } from "primereact/multiselect";
import React, { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";

import { SignumDeleteDialog, SignumToolbar } from "../../../components/SignumComponents";
import { SignumColumn, SignumDataTable } from "../../../components/SignumComponents/SignumDataTable";
import useToast from "../../../hooks/useToast";
import SatService from "../../../services/sat";
import TypesService from "../../../services/types";
import PurchasingForm from "../forms/PurchasingForm";

interface Node {
  id: string;
  topic: string;
  orderType: string;
  requesting: string;
  orderTime: string;
  description: string;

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
  setSelectedTypes?: any;
  children?: any;
  isToolbarActive?: boolean;
  setActiveIndex?: any;
  setShowPurchasingForm?: any;
  setpurchasingIdProp?: any;
  setPurchasingEdit?: any;
  showPurchasingForm?: boolean;
}

export const PurchasingTable = React.forwardRef(
  (
    {
      children,
      setSelectedTypes,
      setActiveIndex,
      setShowPurchasingForm,
      setpurchasingIdProp,
      setPurchasingEdit,
      showPurchasingForm,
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

    let emptyPurchasing = {
      id: "",
      topic: "",
      orderType: "",
      requesting: "",
      orderTime: "",
      description: "",
    };
    const columns: any = [
      // { field: 'material', header: 'Material' },
    ];

    const { t } = useTranslation(["common"]);
    const { toast } = useToast();
    const [purchasingsData, setPurchasingsData] = useState<Node[]>([]);
    const [purchasing, setPurchasing] = useState(emptyPurchasing);
    const [delDia, setDelDia] = useState<boolean>(false);
    const [purchasingCounts, setPurchasingCounts] = useState(0);
    const [isSortable, setIsSortable] = useState<boolean>(true);
    const [searchKey, setSearchKey] = useState("");
    const [loading, setLoading] = useState<boolean>(false);
    const dtRef = useRef<any>(null);
    const [isClear, setIsClear] = useState<boolean>(false); //will be added
    const [selectedColumn, setSelectedColumn] = useState<string>(""); //will be added
    const [selectedData, setSelectedData] = useState(null);
    const [loadingCount, setLoadingCount] = useState<boolean>(false); //will be added
    const [selectedColumns, setSelectedColumns] = useState<IColumn[]>(columns);
    const [columnShowDia, setColumnShowDia] = useState<boolean>(false);
    const [columnSearchKey, setColumnSearchKey] = useState<string>("");
    const [searchType, setSearchType] = useState<string>("");
    const [addDia, setAddDia] = useState(false);

    const matchModes = [
      { label: t("Starts With"), value: FilterMatchMode.STARTS_WITH },
      { label: t("Ends With"), value: FilterMatchMode.ENDS_WITH },
      { label: t("Contains"), value: FilterMatchMode.CONTAINS },
    ];

    useEffect(() => {
      getPurchasings();
      setSelectedData(null);
    }, [lazyParams]);

    // useEffect(() => {
    //   setSelectedColumns([]);
    //   setpurchasingIdProp("");
    // }, []);

    const sortable = (count: number) => {
      if (count > 10000) {
        setIsSortable(false);
      } else {
        setIsSortable(true);
      }
    };

    const getPurchasings = () => {
      if (searchKey === "" && selectedColumn === "") {
        if (!isClear) {
          setLoading(true);
        }

        setLoadingCount(true);
        SatService.findPurchasings({
          page: lazyParams.page + 1,
          limit: lazyParams.rows,
          orderBy: lazyParams.sortOrder === 1 && !addDia ? "ASC" : "DESC",
          orderByColumn: lazyParams.sortField ? [lazyParams.sortField] : addDia ? ["createdAt"] : ["topic"],
        })
          .then((res) => {
            let temp = res.data.children?.map((child: any) => ({
              ...child,
            }));
            setPurchasingsData(temp);
            setPurchasingCounts(res.data.totalCount);
            setLoading(false);
            setLoadingCount(false);
          })
          .catch((err) => {
            toast.current?.show({
              severity: "error",
              summary: t("Error"),
              detail: err.response ? err.response.data.message : err.message,
              life: 2000,
            });
            setLoading(false);
          });
      } else if (searchKey === "" && selectedColumn != "") {
        // setLoadingCount(true);
        // setIsSortable(false);
        // setLoading(true);
        // TypesService.findSearchByColumnOrder({
        //     page: lazyParams.page + 1,
        //     limit: lazyParams.rows,
        //     orderBy: lazyParams.sortOrder === 1 ? "ASC" : "DESC",
        //     orderByColumn: lazyParams.sortField ? lazyParams.sortField : "",
        //     searchColumn: selectedColumn,
        //     searchString: columnSearchKey,
        //     searchType: searchType,
        //     searchedStringTotalCount: purchasingCounts
        // })
        //     .then((response: any) => {
        //         // setData(response.data.children);
        //         setPurchasingsData(response.data.children);
        //         setLoading(false);
        //         setLoadingCount(false);
        //         sortable(purchasingCounts);
        //     })
        //     .catch((err: any) => {
        //         toast?.current?.show({
        //             severity: "error",
        //             summary: "Error",
        //             detail: err.response ? err.response.data.message : err.message,
        //             life: 2000,
        //         });
        //         setLoading(false);
        //     });
      } else {
        //     setLoadingCount(true);
        //     setIsSortable(false);
        //     setLoading(true);
        //     TypesService.findSearchOrder({
        //         page: lazyParams.page + 1,
        //         limit: lazyParams.rows,
        //         orderBy: lazyParams.sortOrder === 1 ? "ASC" : "DESC",
        //         orderByColumn: lazyParams.sortField ? lazyParams.sortField : "",
        //         searchString: searchKey,
        //         searchedStringTotalCount: purchasingCounts
        //     })
        //         .then((response) => {
        //             // setData(response.data.children);
        //             setPurchasingsData(response.data.children);
        //             setLoading(false);
        //             setLoadingCount(false);
        //             sortable(purchasingCounts);
        //         })
        //         .catch((err) => {
        //             toast?.current?.show({
        //                 severity: "error",
        //                 summary: "Error",
        //                 detail: err.response ? err.response.data.message : err.message,
        //                 life: 2000,
        //             });
        //             setLoading(false);
        //         });
      }
    };

    const handleEdit = (rowData: any) => {
      setActiveIndex(1);
      setpurchasingIdProp(rowData.id);
      setPurchasingEdit(true);
    };

    const handleDelete = (rowData: any) => {
      setPurchasing(rowData);
      setDelDia(true);
    };

    const handleFindInPageSearch = async (event: any) => {
      const options = {
        keys: ["topic", "orderType", "requesting", "orderTime", "description"],
        threshold: 0.1,
        location: 0,
        distance: 100,
      };
      const fuse = new Fuse(purchasingsData, options);

      if (event.key === "Enter") {
        event.preventDefault();
        let _searchKey = await event.target.value;
        if (_searchKey !== "") {
          setSearchKey(_searchKey);

          let results = fuse.search(_searchKey);
          setPurchasingCounts(results.length);
          let _data = results.map((result: any) => result.item);
          // setData(_data);
          setPurchasingsData(_data);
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
      setSearchKey("");

      setLoadingCount(true);
      SatService.findPurchasings({
        page: lazyParams.page + 1,
        limit: lazyParams.rows,
        orderBy: lazyParams.sortOrder === 1 && !addDia ? "ASC" : "DESC",
        orderByColumn: lazyParams.sortField ? [lazyParams.sortField] : addDia ? ["createdAt"] : ["topic"],
      })
        .then((res) => {
          let temp = res.data.children?.map((child: any) => ({
            ...child,
          }));
          setPurchasingsData(temp);
          setPurchasingCounts(res.data.totalCount);
          setLoading(false);
          setLoadingCount(false);
        })
        .catch((err) => {
          toast.current?.show({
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

    const onSelectionChange = (e: any) => {
      setSelectedData(e.value);
    };

    const countTemplate = () => {
      const typesString = t("Showing {first} to {last} of {totalRecords} records");
      return loadingCount === true ? t("Loading...") : typesString;
    };

    const onColumnToggle = (event: any) => {
      let selectedColumns = event.value;
      let orderedSelectedColumns = columns.filter((col: any) =>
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
        setPurchasingCounts(response.data.totalCount);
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
          setPurchasingsData(response.data.children);
          _searchKey = "";
          setLoading(false);
        })
        .catch((err) => {
          toast.current?.show({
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
      SatService.removePurchasing(purchasing.id)
        .then((response) => {
          toast?.current?.show({
            severity: "success",
            summary: t("Successful"),
            detail: t("SAT deleted successfully"),
            life: 3000,
          });
          setpurchasingIdProp("");
          setDelDia(false);
          setPurchasing(emptyPurchasing);
          getPurchasings(); //loadLazyData();
        })
        .catch((err) => {
          toast.current?.show({
            severity: "error",
            summary: t("Error"),
            detail: err.response ? err.response.data.message : err.message,
            life: 2000,
          });
          setDelDia(false);
          setPurchasing(emptyPurchasing);
          getPurchasings(); //loadLazyData();
        });
    };

    return (
      <div className="grid crud-demo">
        <div className="col-12">
          <PurchasingForm
            setAddDia={setAddDia}
            addDia={showPurchasingForm}
            setShowPurchasingForm={setShowPurchasingForm}
            setpurchasingId={setpurchasingIdProp}
            setActiveIndex={setActiveIndex}
          />

          <SignumToolbar
            addTitle={t("New Request")}
            handleAdd={() => {
              setShowPurchasingForm(true);
            }}
          />

          <div>
            <SignumDataTable
              tableHeader={t("Purchasing List")}
              value={purchasingsData}
              rows={lazyParams.rows}
              handleEdit={handleEdit}
              handleDelete={handleDelete}
              isDeleteDeActiveByStatus
              handleFindInPageSearch={handleFindInPageSearch}
              handleReset={handleReset}
              loading={loading}
              onPage={onPage}
              onSort={onSort}
              first={lazyParams.first}
              totalRecords={purchasingCounts}
              sortField={lazyParams.sortField}
              sortOrder={lazyParams.sortOrder}
              selection={selectedData}
              onSelectionChange={(e: any) => {
                setSelectedData(e.value);

                setSelectedTypes(e.value.map((item: any) => item.key));
              }}
              currentPageReportTemplate={countTemplate()}
              // onColumnToggle={onColumnToggle}
              // selectedColumns={selectedColumns}
              // handleColumnSelect={() => setColumnShowDia(true)}
              ref={dtRef}
              filterMatchModeOptions={matchModes}
              onFilterApplyClick={onFilterApplyClick}
              onFilterClear={handleReset}
              sortable={isSortable}
              rowsPerPageOptions={[10, 25, 50]}
              isMoreColumnShow={false}
              emptyMessage={t("No data found")}
              isSelectionBoxPassive={true}
            >
              {SignumColumn("topic", t("Topic"), "topic", {
                filterMatchModeOptions: matchModes,
                onFilterApplyClick,
                onFilterClear: handleReset,
                sortable: true,
                isFilter: false,
              })}
              {SignumColumn("orderType", t("Order Type"), "orderType", {
                filterMatchModeOptions: matchModes,
                onFilterApplyClick,
                onFilterClear: handleReset,
                sortable: false,
                isFilter: false,
              })}
              {SignumColumn("requesterName", t("Order Owner"), "requesterName", {
                filterMatchModeOptions: matchModes,
                onFilterApplyClick,
                onFilterClear: handleReset,
                sortable: false,
                isFilter: false,
              })}
              {SignumColumn("orderTime", t("Order Time"), "orderTime", {
                filterMatchModeOptions: matchModes,
                onFilterApplyClick,
                onFilterClear: handleReset,
                sortable: true,
                isFilter: false,
              })}
              {SignumColumn("documentNo", t("Documnent Number"), "documentNo", {
                filterMatchModeOptions: matchModes,
                onFilterApplyClick,
                onFilterClear: handleReset,
                sortable: true,
                isFilter: false,
              })}
              {SignumColumn("etNumber", t("Et Number"), "etNumber", {
                filterMatchModeOptions: matchModes,
                onFilterApplyClick,
                onFilterClear: handleReset,
                sortable: true,
                isFilter: false,
              })}
              {SignumColumn("description", t("Description"), "description", {
                filterMatchModeOptions: matchModes,
                onFilterApplyClick,
                onFilterClear: handleReset,
                sortable: false,
                isFilter: false,
              })}
              {SignumColumn("status", t("Status"), "status", {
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
                style={{ width: "20em" }}
              />
            </Dialog>

            {purchasingsData && (
              <SignumDeleteDialog
                delDia={delDia}
                setDelDia={setDelDia}
                handleDeleteItem={deleteType}
                itemName={purchasing?.topic}
              />
            )}
          </div>
        </div>
      </div>
    );
  },
);
