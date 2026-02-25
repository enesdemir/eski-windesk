import { Toolbar } from "primereact/toolbar";
import PurchasingFormEdit from "../forms/PurchasingFormEdit";
import React, { useEffect, useRef, useState } from "react";
import { Button } from "primereact/button";
import { useTranslation } from "react-i18next";
import MaterialForm from "../forms/MaterialForm";
import NewServiceForm from "../forms/NewServiceForm";
import TypesService from "../../../services/types";
import SAPService from "../../../services/sat";
import useToast from "../../../hooks/useToast";
import { SignumDataTable, SignumColumn } from "../../../components/SignumComponents/SignumDataTable";
import { SignumDeleteDialog } from "../../../components/SignumComponents";
import Fuse from "fuse.js";
import { FilterMatchMode } from "primereact/api";
import { Column } from "primereact/column";
import { ConfirmPopup, confirmPopup } from "primereact/confirmpopup";

interface IColumn {
  field: string;
  header: string;
}

interface PurchasingNode {
  id?: string;
  topic: string;
  orderType: string;
  requesting: string;
  requesterName: string;
  orderTime: string;
  description: string;
  status?: string;
  documentNo: string;
  className?: string;
  canDelete?: boolean;
  isActive?: boolean;
  isDeleted?: boolean;
  etNumber?: string;
  key?: string;
}

const RequestGrid = ({ selectedRequest, requests, getRequests }: any) => {
  const columns: any = [
    // { field: 'features', header: 'Features' },
  ];

  const { t } = useTranslation(["common"]);
  const { toast } = useToast();

  const [lazyParams, setLazyParams] = useState({
    first: 0,
    rows: 10,
    page: 0,
    sortField: null || undefined,
    sortOrder: 1,
    filters: {},
  });

  let emptyMaterial = {
    id: "",
    purGroup: "",
    itemCat: "",
    material: "",
    quantity: "",
    preqPrice: "",
    currency: "",
    shortText: "",
    name: "",
  };

  useEffect(() => {
    getMaterials();
    setSelectedData(null);
  }, [lazyParams]);

  useEffect(() => {
    getMaterials();
  }, [selectedRequest]);

  useEffect(() => {
    setSelectedColumns([]);
  }, []);

  const matchModes = [
    { label: t("Starts With"), value: FilterMatchMode.STARTS_WITH },
    { label: t("Ends With"), value: FilterMatchMode.ENDS_WITH },
    { label: t("Contains"), value: FilterMatchMode.CONTAINS },
  ];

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
      setMaterialCounts(response.data.totalCount);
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
        setMaterialsData(response.data.children);
        _searchKey = "";
        setLoading(false);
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

  const [addDia, setAddDia] = React.useState(false);
  const [editDia, setEditDia] = React.useState(false);
  const dtRef = useRef<any>(null);
  const [isUpdate, setIsUpdate] = React.useState(false);
  const [submitted, setSubmitted] = React.useState(false);
  const [serviceDialog, setServiceDialog] = React.useState(false);
  const [columnShowDia, setColumnShowDia] = useState<boolean>(false);
  const [selectedNodeKey, setSelectedNodeKey] = useState<any>("");
  const [searchKey, setSearchKey] = useState("");
  const [cancelDia, setCancelDia] = useState<boolean>(false);
  const [selectedColumns, setSelectedColumns] = useState<IColumn[]>(columns);
  const [selectedColumn, setSelectedColumn] = useState<string>("");
  const [loading, setLoading] = useState(false);
  const [isClear, setIsClear] = useState<boolean>(false);
  const [selectedData, setSelectedData] = useState(null);
  const [loadingCount, setLoadingCount] = useState<boolean>(false);
  const [materialsData, setMaterialsData] = useState<Node[]>([]);
  const [materialCounts, setMaterialCounts] = useState(0);
  const [status, setStatus] = useState("");
  const [loadingRequest, setLoadingRequest] = useState<boolean>(false);
  const [isSortable, setIsSortable] = useState<boolean>(true);
  const [columnSearchKey, setColumnSearchKey] = useState<string>("");
  const [searchType, setSearchType] = useState<string>("");
  const [material, setMaterial] = useState(emptyMaterial);
  const [delDia, setDelDia] = useState<boolean>(false);
  const [purchasingData, setPurchasingData] = useState<PurchasingNode>({
    id: "",
    topic: "",
    orderType: "",
    requesting: "",
    requesterName: "",
    orderTime: "",
    description: "",
    status: "",
    documentNo: "",
    etNumber: "",
  });

  const sortable = (count: number) => {
    if (count > 10000) {
      setIsSortable(false);
    } else {
      setIsSortable(true);
    }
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

  const handleApproval = async () => {
    let params = {
      status: "onay bekliyor",
    };
    await SAPService.updateApproval(selectedRequest?.id, params)
      .then(async (res) => {
        getMaterials();
        toast?.current?.show({
          severity: "success",
          summary: t("Successful"),
          detail: t("Sent for approval successfully"),
          life: 3000,
        });
      })
      .catch((err) => {
        toast?.current?.show({
          severity: "error",
          summary: t("Error"),
          detail: err.response ? err.response.data.message : err.message,
          life: 2000,
        });
      });
  };

  const handleRequest = () => {
    setLoadingRequest(true);
    SAPService.sendRequest(selectedRequest?.id)
      .then((res) => {
        getMaterials(() => {
          setLoadingRequest(false);
        });
        toast?.current?.show({
          severity: "success",
          summary: t("Successful"),
          detail: t("Order Request Sent Successfully"),
          life: 3000,
        });
      })
      .catch((err) => {
        setLoadingRequest(false);
        toast?.current?.show({
          severity: "error",
          summary: t("Error"),
          detail: err.response ? err.response.data.message : err.message,
          life: 2000,
        });
      });
  };

  const deleteType = () => {
    SAPService.removeMaterial(selectedRequest?.id, material.id)
      .then((response) => {
        toast?.current?.show({
          severity: "success",
          summary: t("Successful"),
          detail: t("Material deleted successfully"),
          life: 3000,
        });
        setDelDia(false);
        setMaterial(emptyMaterial);
        getMaterials(); //loadLazyData();
      })
      .catch((err) => {
        toast?.current?.show({
          severity: "error",
          summary: t("Error"),
          detail: err.response ? err.response.data.message : err.message,
          life: 2000,
        });
        setDelDia(false);
        setMaterial(emptyMaterial);
        getMaterials(); //loadLazyData();
      });
  };

  const rightToolbarContents = (
    <>
      <Button
        className="p-button-primary mr-4"
        label={t("Send for approval")}
        autoFocus
        onClick={handleApproval}
        disabled
      />

      <ConfirmPopup />

      <Button
        loading={loadingRequest}
        className="p-button-primary"
        label={t("Send Request")}
        autoFocus
        onClick={(event) => {
          confirmPopup({
            target: event.currentTarget,
            message: t("Are you sure you want to proceed?"),
            icon: "pi pi-exclamation-triangle",
            accept: handleRequest,
          });
        }}
        disabled={status === "New" ? false : true}
      />
    </>
  );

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

  const showAccountAssignment = (accountAssignment: any, type: any) => {
    if (type === "service") {
      const accountAssignments = [
        { label: t("Service at Cost"), value: "K" },
        { label: t("Domestic Order Service"), value: "F" },
        { label: t("Service to YOY"), value: "Y" },
      ];

      return accountAssignments.find((item: any) => item.value === accountAssignment)?.label;
    } else {
      const accountAssignments = [
        { label: t("Stocked Material"), value: "" },
        { label: t("Material Instead of Cost"), value: "K" },
        { label: t("Material to Internal Order"), value: "F" },
        { label: t("Material to YOY"), value: "Y" },
      ];

      return accountAssignments.find((item: any) => item.value === accountAssignment)?.label;
    }
  };

  const handleDelete = (rowData: any) => {
    setMaterial(rowData);
    setDelDia(true);
  };

  const onPage = (event: any) => {
    setLazyParams(event);
  };

  const countTemplate = () => {
    const typesString = t("Showing {first} to {last} of {totalRecords} records");
    return loadingCount === true ? t("Loading...") : typesString;
  };

  const onSort = (event: any) => {
    setLazyParams((prev) => {
      return { ...prev, ...event };
    });
  };

  const handleFindInPageSearch = async (event: any) => {
    const options = {
      keys: ["name", "modelNo", "modelReference", "createdAt", "className"],
      threshold: 0.1,
      location: 0,
      distance: 100,
    };
    const fuse = new Fuse(materialsData, options);

    if (event.key === "Enter") {
      let _searchKey = await event.target.value;
      console.log(fuse.search(_searchKey));
      if (_searchKey !== "") {
        setSearchKey(_searchKey);

        let results = fuse.search(_searchKey);
        console.log(results.length);
        setMaterialCounts(results.length);
        let _data = results.map((result: any) => result.item);
        // setData(_data);
        setMaterialsData(_data);
      } else {
        handleReset();
      }
    }
  };

  const handleCancel = (rowData: any) => {
    setMaterial(rowData);
    setCancelDia(true);
  };

  const handleReset = async () => {
    if (dtRef.current !== null) {
      dtRef.current.reset();
    }

    setIsClear(true);
    setSearchKey("");

    setLoadingCount(true);
    setIsSortable(false);
    TypesService.getTypeCounts().then((response) => {
      setMaterialCounts(response.data.totalCount);
      sortable(response.data.totalCount);
      setLoadingCount(false);

      setLazyParams({
        first: 0,
        rows: 10,
        page: 0,
        // orderBy: "ASC",
        // orderByColumn: ["email"],
        sortField: null || undefined,
        sortOrder: 1,
        filters: {},
      });

      setSelectedColumn("");
    });
    setLoading(true);
    TypesService.findAll({
      page: lazyParams.page + 1,
      limit: lazyParams.rows,
      orderBy: lazyParams.sortOrder === 1 ? "ASC" : "DESC",
      orderByColumn: lazyParams.sortField ? [lazyParams.sortField] : [],
    })
      .then((response) => {
        // setData(response.data.children);
        setMaterialsData(response.data.children);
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

  const getMaterials = (callback = () => {}) => {
    if (searchKey === "" && selectedColumn === "") {
      if (!isClear) {
        setLoading(true);
      }

      if (selectedRequest?.id !== "") {
        setLoading(true);
        setLoadingCount(true);
        SAPService.findMaterials(
          {
            page: lazyParams.page + 1,
            limit: lazyParams.rows,
            orderBy: lazyParams.sortOrder === 1 && !addDia ? "ASC" : "DESC",
            orderByColumn: lazyParams.sortField ? [lazyParams.sortField] : addDia ? ["createdAt"] : ["name"],
          },
          selectedRequest?.id,
        )
          .then((res) => {
            console.log(res.data);

            let temp = res.data.children?.map((child: any) => ({
              ...child,
            }));
            setMaterialsData(temp);
            setMaterialCounts(res.data.totalCount);
            setPurchasingData({
              topic: res.data.topic,
              orderType: res.data.orderType,
              requesting: res.data.requesting,
              requesterName: res.data.requesterName,
              orderTime: res.data.orderTime,
              description: res.data.description,
              status: res.data.status,
              documentNo: res.data.documentNo,
              etNumber: res.data.etNumber,
            });
            setLoading(false);
            setLoadingCount(false);
            setStatus(res.data.status);
            callback();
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
      } else {
        setLoading(false);
      }
    } else if (searchKey === "" && selectedColumn !== "") {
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
        searchedStringTotalCount: materialCounts,
      })
        .then((response: any) => {
          // setData(response.data.children);
          setMaterialsData(response.data.children);
          setLoading(false);
          setLoadingCount(false);
          sortable(materialCounts);
        })
        .catch((err: any) => {
          toast?.current?.show({
            severity: "error",
            summary: t("Error"),
            detail: err.response ? err.response.data.message : err.message,
            life: 2000,
          });
          setLoading(false);
        });
    } else {
      setLoadingCount(true);
      setIsSortable(false);
      setLoading(true);

      TypesService.findSearchOrder({
        page: lazyParams.page + 1,
        limit: lazyParams.rows,
        orderBy: lazyParams.sortOrder === 1 ? "ASC" : "DESC",
        orderByColumn: lazyParams.sortField ? lazyParams.sortField : "",
        searchString: searchKey,
        searchedStringTotalCount: materialCounts,
      })
        .then((response) => {
          // setData(response.data.children);
          setMaterialsData(response.data.children);
          setLoading(false);
          setLoadingCount(false);
          sortable(materialCounts);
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
    }
  };

  return (
    <div
      className="col-9 flex surface-100"
      style={{
        borderTopLeftRadius:
          (selectedRequest && requests.length > 0 && requests[0].id === selectedRequest.id && "0rem") || "1rem",
        borderBottomLeftRadius:
          (selectedRequest && requests[requests.length - 1].id === selectedRequest.id && "0rem") || "1rem",
        borderTopRightRadius: "1rem",
        borderBottomRightRadius: "1rem",
        transition: "all 0.3s ease-in-out",
      }}
    >
      <div>
        <MaterialForm
          submitted={submitted}
          setSubmitted={setSubmitted}
          selectedNodeId={""}
          editDia={editDia}
          getMaterials={getMaterials}
          setAddDia={setAddDia}
          setEditDia={setEditDia}
          isUpdate={isUpdate}
          setIsUpdate={setIsUpdate}
          addDia={addDia}
          setShowPurchasingForm={() => {}}
          purchasingId={selectedRequest?.id}
        />

        <NewServiceForm
          serviceDialog={serviceDialog}
          setServiceDialog={setServiceDialog}
          purchasingId={selectedRequest?.id}
          getMaterials={getMaterials}
        />
        {selectedRequest && (
          <div>
            <div className="col-12">
              <div>
                {selectedRequest?.topic !== "" ? (
                  <PurchasingFormEdit
                    purchasingData={selectedRequest}
                    purchasingId={selectedRequest.id}
                    getRequests={getRequests}
                  />
                ) : (
                  <div></div>
                )}
              </div>

              {!selectedRequest ? (
                <div></div>
              ) : selectedRequest.status === "New" ? (
                <Toolbar
                  className="mb-4"
                  left={() => {
                    return (
                      <React.Fragment>
                        <Button
                          label={t("New Material")}
                          icon="pi pi-plus"
                          className="mr-2"
                          severity="secondary"
                          onClick={() => setAddDia(true)}
                        />{" "}
                        <Button
                          label={t("New Service")}
                          icon="pi pi-plus"
                          className="mr-2"
                          severity="secondary"
                          onClick={() => setServiceDialog(true)}
                        />
                      </React.Fragment>
                    );
                  }}
                />
              ) : (
                <div></div>
              )}
            </div>
          </div>
        )}
        <div>
          <SignumDataTable
            tableHeader={t("Material List")}
            value={materialsData}
            rows={lazyParams.rows}
            // handleEdit={handleEdit}
            handleDelete={status === "New" ? handleDelete : undefined}
            handleCancel={status === "Sent" ? handleCancel : undefined}
            activeStatusLabel={"SAP Gönderildi"}
            handleFindInPageSearch={handleFindInPageSearch}
            handleReset={handleReset}
            loading={loading}
            onPage={onPage}
            onSort={onSort}
            first={lazyParams.first}
            totalRecords={materialCounts}
            sortField={lazyParams.sortField}
            sortOrder={lazyParams.sortOrder}
            selection={selectedData}
            onSelectionChange={(e: any) => {
              setSelectedData(e.value);
              setSelectedNodeKey(e.value.map((item: any) => item.key));
              // if (!isToolbarActive) {
              //   setSelectedTypes(e.value.map((item: any) => item.key));
              // }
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
            isMoreColumnShow={false}
            emptyMessage={t("Material Not Found")}
          >
            {SignumColumn("type", t("Type"), "type", {
              filterMatchModeOptions: matchModes,
              onFilterApplyClick,
              onFilterClear: handleReset,
              sortable: false,
              isFilter: false,
            })}
            {SignumColumn("accountAssignment", t("Account Assignment"), "accountAssignment", {
              filterMatchModeOptions: matchModes,
              onFilterApplyClick,
              onFilterClear: handleReset,
              sortable: false,
              isFilter: false,
              body: (rowData: any) => {
                return <div>{showAccountAssignment(rowData.accountAssignment, rowData.type)}</div>;
              },
            })}
            {SignumColumn("shortText", t("Description"), "shortText", {
              filterMatchModeOptions: matchModes,
              onFilterApplyClick,
              onFilterClear: handleReset,
              sortable: false,
              isFilter: false,
            })}
            {SignumColumn("quantity", t("Quantity"), "quantity", {
              filterMatchModeOptions: matchModes,
              onFilterApplyClick,
              onFilterClear: handleReset,
              sortable: false,
              isFilter: false,
            })}
            {SignumColumn("preqPrice", t("Price"), "preqPrice", {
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
            {/* {SignumColumn("currency", "Para Birimi", "currency", { filterMatchModeOptions: matchModes, onFilterApplyClick, onFilterClear: handleReset, sortable: false, isFilter: false })} */}

            {[]}

            {columnComponents}
          </SignumDataTable>
          <div>
            <Toolbar right={rightToolbarContents} />
          </div>
          {/* {
                        status === "New" ?
                            <div>
                                <Toolbar right={rightToolbarContents} />
                            </div>
                            :
                            <div></div>
                    } */}
        </div>
      </div>
      {materialsData && (
              <SignumDeleteDialog
                delDia={delDia}
                setDelDia={setDelDia}
                handleDeleteItem={deleteType}
                itemName={material?.name}
              />
            )}
    </div>
  );
};

export default RequestGrid;
