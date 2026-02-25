import React, { useEffect, useRef, useState } from "react";
import { SignumDataTable, SignumDeleteDialog, SignumToolbar } from "../../../components/SignumComponents";
import { useTranslation } from "react-i18next";
import useToast from "../../../hooks/useToast";
import { SignumColumn } from "../../../components/SignumComponents/SignumDataTable";
import { FilterMatchMode } from "primereact/api";
import BlockService from "../../../services/block";
import { RequestForm } from "../forms/RequestForm";
import Fuse from "fuse.js";

interface Params {
  setActiveIndex: React.Dispatch<React.SetStateAction<number>>;
  setRequestIdProp: React.Dispatch<React.SetStateAction<string>>;
  setRequestEdit: React.Dispatch<React.SetStateAction<boolean>>;
}
export const RequestsTable = React.forwardRef(
  ({ setActiveIndex, setRequestIdProp, setRequestEdit }: Params, ref: React.Ref<any>) => {
    const [lazyParams, setLazyParams] = useState({
      first: 0,
      rows: 10,
      page: 0,
      sortField: null || undefined,
      sortOrder: 1,
      filters: {},
    });

    const dtRef = useRef<any>(null);

    let emptyRequest = {
      id: "",
      orderType: "",
      description: "",
    };

    const { t } = useTranslation(["common"]);
    const { toast } = useToast();
    const matchModes = [
      { label: t("Starts With"), value: FilterMatchMode.STARTS_WITH },
      { label: t("Ends With"), value: FilterMatchMode.ENDS_WITH },
      { label: t("Contains"), value: FilterMatchMode.CONTAINS },
    ];

    const [requestsData, setRequestsData] = useState<any>([]);
    const [requestCounts, setRequestCounts] = useState(0);
    const [loading, setLoading] = useState<boolean>(false);
    const [showRequestForm, setShowRequestForm] = useState<boolean>(false);
    const [submitted, setSubmitted] = useState<boolean>(false);
    const [request, setRequest] = useState(emptyRequest);
    const [delDia, setDelDia] = useState<boolean>(false);
    const [searchKey, setSearchKey] = useState("");
    const [isClear, setIsClear] = useState<boolean>(false);
    const [loadingCount, setLoadingCount] = useState<boolean>(false);

    useEffect(() => {
      getRequests();
      // setSelectedData(null);
    }, [lazyParams]);

    useEffect(() => {
      // setSelectedColumns([]);
      // setpurchasingIdProp("");
    }, []);

    const getRequests = () => {
      // if (searchKey === "" && selectedColumn === "") {

      if (!isClear) {
        setLoading(true);
      }

      setLoadingCount(true);
      BlockService.getRequests({
        page: lazyParams.page + 1,
        limit: lazyParams.rows,
        // orderBy: lazyParams.sortOrder === 1 && !addDia ? "ASC" : "DESC",
        orderBy: lazyParams.sortOrder === 1 ? "ASC" : "DESC",
        // orderByColumn: lazyParams.sortField ? [lazyParams.sortField] : (addDia ? ["createdAt"] : ["topic"]),
        orderByColumn: lazyParams.sortField ? [lazyParams.sortField] : ["orderType"],
      })
        .then((res) => {
          console.log(res.data);

          let temp = res.data.children?.map((child: any) => ({
            ...child,
          }));
          setRequestsData(temp);
          setRequestCounts(res.data.totalCount);
          setLoading(false);
          setLoadingCount(false);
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
      // }
      // else if (searchKey === "" && selectedColumn != "") {
      //     setLoadingCount(true);
      //     setIsSortable(false);
      //     setLoading(true);

      //     TypesService.findSearchByColumnOrder({
      //         page: lazyParams.page + 1,
      //         limit: lazyParams.rows,
      //         orderBy: lazyParams.sortOrder === 1 ? "ASC" : "DESC",
      //         orderByColumn: lazyParams.sortField ? lazyParams.sortField : "",
      //         searchColumn: selectedColumn,
      //         searchString: columnSearchKey,
      //         searchType: searchType,
      //         searchedStringTotalCount: purchasingCounts
      //     })
      //         .then((response: any) => {
      //             // setData(response.data.children);
      //             setPurchasingsData(response.data.children);
      //             setLoading(false);
      //             setLoadingCount(false);
      //             sortable(purchasingCounts);

      //         })
      //         .catch((err: any) => {
      //             toast?.current?.show({
      //                 severity: "error",
      //                 summary: "Error",
      //                 detail: err.response ? err.response.data.message : err.message,
      //                 life: 2000,
      //             });
      //             setLoading(false);
      //         });
      // } else {
      //         setLoadingCount(true);
      //         setIsSortable(false);
      //         setLoading(true);

      //         TypesService.findSearchOrder({
      //             page: lazyParams.page + 1,
      //             limit: lazyParams.rows,
      //             orderBy: lazyParams.sortOrder === 1 ? "ASC" : "DESC",
      //             orderByColumn: lazyParams.sortField ? lazyParams.sortField : "",
      //             searchString: searchKey,
      //             searchedStringTotalCount: purchasingCounts
      //         })
      //             .then((response) => {
      //                 // setData(response.data.children);
      //                 setPurchasingsData(response.data.children);
      //                 setLoading(false);
      //                 setLoadingCount(false);
      //                 sortable(purchasingCounts);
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
      // }
    };

    const onFilterApplyClick = (e: any) => {
      // let _searchKey = e.constraints.constraints[0].value;
      // let searchType = e.constraints.constraints[0].matchMode.toUpperCase();
      // if (searchType === "STARTSWITH") {
      //     searchType = "STARTS WITH";
      // }
      // if (searchType === "ENDSWITH") {
      //     searchType = "ENDS WITH";
      // }
      // setColumnSearchKey(_searchKey);
      // setSelectedColumn(e.field);
      // setSearchType(searchType);
      // setLoadingCount(true);
      // setIsSortable(false);
      // TypesService.getSearchColumnTypeCounts({
      //     searchColumn: e.field,
      //     searchString: _searchKey,
      //     searchType: searchType
      // })
      //     .then((response) => {
      //         setPurchasingCounts(response.data.totalCount);
      //         sortable(response.data.totalCount);
      //         setLoadingCount(false);
      //     })
      // setLoading(true);
      // TypesService.findSearchByColumn({
      //     page: lazyParams.page + 1,
      //     limit: lazyParams.rows,
      //     orderBy: lazyParams.sortOrder === 1 ? "ASC" : "DESC",
      //     orderByColumn: lazyParams.sortField ? lazyParams.sortField : "",
      //     searchColumn: e.field,
      //     searchString: _searchKey,
      //     searchType: searchType
      // })
      //     .then((response) => {
      //         // setData(response.data.children);
      //         setPurchasingsData(response.data.children);
      //         _searchKey = "";
      //         setLoading(false);
      //     })
      //     .catch((err) => {
      //         toast?.current?.show({
      //             severity: "error",
      //             summary: "Error",
      //             detail: err.response ? err.response.data.message : err.message,
      //             life: 2000,
      //         });
      //         setLoading(false);
      // });
    };

    const countTemplate = () => {
      const counts = t("Showing {first} to {last} of {totalRecords} Contacts");
      return loadingCount === true ? "Loading..." : counts;
    };

    const onPage = (event: any) => {
      setLazyParams(event);
    };

    const onSort = (event: any) => {
      setLazyParams((prev) => {
        return { ...prev, ...event };
      });
    };

    const handleReset = async () => {
      if (dtRef.current !== null) {
        dtRef.current.reset();
      }

      setIsClear(true);
      setSearchKey("");

      setLoadingCount(true);

      BlockService.getRequests({
        page: lazyParams.page + 1,
        limit: lazyParams.rows,
        // orderBy: lazyParams.sortOrder === 1 && !addDia ? "ASC" : "DESC",
        orderBy: lazyParams.sortOrder === 1 ? "ASC" : "DESC",
        // orderByColumn: lazyParams.sortField ? [lazyParams.sortField] : (addDia ? ["createdAt"] : ["topic"]),
        orderByColumn: lazyParams.sortField ? [lazyParams.sortField] : ["orderType"],
      })
        .then((res) => {
          console.log(res.data);

          let temp = res.data.children?.map((child: any) => ({
            ...child,
          }));
          setRequestsData(temp);
          setRequestCounts(res.data.totalCount);
          setLoading(false);
          setLoadingCount(false);
        })
        .catch((err) => {
          toast?.current?.show({
            severity: "error",
            summary: t("Error"),
            detail: err.response ? err.response.data.message : err.message,
            life: 2000,
          });
          setLoading(false);
        });
    };

    const handleEdit = (rowData: any) => {
      setActiveIndex(1);
      setRequestIdProp(rowData.id);
      setRequestEdit(true);
    };

    const handleDelete = (rowData: any) => {
      //todo redraw the delete functions (remove unnecessary states)
      setDelDia(true);
      setRequest(rowData);
    };

    const deleteRequest = () => {
      setLoading(true);
      BlockService.removeRequest(request.id)
        .then((response) => {
          toast?.current?.show({
            severity: "success",
            summary: t("Successful"),
            detail: t("SAT deleted successfully"),
            life: 3000,
          });
          setDelDia(false);
          setRequest(emptyRequest);
          getRequests();
          setLoading(false);
        })
        .catch((err) => {
          toast?.current?.show({
            severity: "error",
            summary: t("Error"),
            detail: err.response ? err.response.data.message : err.message,
            life: 2000,
          });
          setDelDia(false);
          setRequest(emptyRequest);
          getRequests();
          setLoading(false);
        });
    };

    const handleFindInPageSearch = async (event: any) => {
      const options = {
        keys: [
          "orderType",
          "description",
          "status",
          // ...selectedColumns.map((column: any) => column.field) //todo add selected columns
        ],
        threshold: 0.1,
        location: 0,
        distance: 100,
      };
      const fuse = new Fuse(requestsData, options);

      if (event.key === "Enter") {
        event.preventDefault();
        let _searchKey = await event.target.value;
        if (_searchKey !== "") {
          setSearchKey(_searchKey);

          let results = fuse.search(_searchKey);
          setRequestCounts(results.length);
          let _data = results.map((result: any) => result.item);
          setRequestsData(_data);
        } else {
          handleReset();
        }
      }
    };

    return (
      <>
        <SignumToolbar
          addTitle={t("Add Material Request")}
          handleAdd={() => {
            setShowRequestForm(true);
          }}
        />

        <div className="grid crud-demo">
          <div className="col-12">
            <div className="card">
              <SignumDataTable
                tableHeader={t("Requests List")}
                value={requestsData}
                rows={lazyParams.rows}
                handleEdit={handleEdit}
                handleDelete={handleDelete}
                canDeleteBeDisabled
                handleFindInPageSearch={handleFindInPageSearch}
                handleReset={handleReset}
                loading={loading}
                onPage={onPage}
                onSort={onSort}
                first={lazyParams.first}
                totalRecords={requestCounts}
                sortField={lazyParams.sortField}
                sortOrder={lazyParams.sortOrder}
                //   selection={selectedData}
                //   onSelectionChange={(e: any) => {
                //       setSelectedData(e.value);
                //       if (!isToolbarActive) {
                //           setSelectedTypes(e.value.map((item: any) => item.key));
                //       }
                //   }}
                currentPageReportTemplate={countTemplate()}
                //   // onColumnToggle={onColumnToggle}
                //   selectedColumns={selectedColumns}
                //   handleColumnSelect={() => setColumnShowDia(true)}
                ref={dtRef}
                filterMatchModeOptions={matchModes}
                onFilterApplyClick={onFilterApplyClick}
                onFilterClear={handleReset}
                //   sortable={isSortable}
                rowsPerPageOptions={[10, 25, 50]}
                isMoreColumnShow={false}
                emptyMessage={t("Requests not found")}
                isSelectionBoxPassive={true}
                // isActionBodyTemplatePassive
              >
                {SignumColumn("orderType", t("Order Type"), "orderType", {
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

                {/* {children}

                      {columnComponents}  */}
              </SignumDataTable>
            </div>

            <RequestForm
              getRequests={getRequests}
              selectedNode={{}}
              setShowRequestForm={setShowRequestForm}
              showRequestForm={showRequestForm}
              setSubmitted={setSubmitted}
              submitted={submitted}
              isUpdate={false}
              setIsUpdate={() => console.log("set is update")}
              setLoading={setLoading}
            />

            {requestsData && (
              <SignumDeleteDialog
                delDia={delDia}
                setDelDia={setDelDia}
                handleDeleteItem={deleteRequest}
                //   itemName={request?.topic}
              />
            )}
          </div>
        </div>
      </>
    );
  },
);
