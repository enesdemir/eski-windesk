import Fuse from "fuse.js";
import { FilterMatchMode } from "primereact/api";
import { Button } from "primereact/button";
import { Column } from "primereact/column";
import { DataTable } from "primereact/datatable";
import { Dialog } from "primereact/dialog";
import { Dropdown } from "primereact/dropdown";
import { InputText } from "primereact/inputtext";
import { MultiSelect } from "primereact/multiselect";
import { Toolbar } from "primereact/toolbar";
import React, { forwardRef, useEffect, useRef, useState } from "react";
import { getInitialProps, useTranslation } from "react-i18next";
import { useNavigate } from "react-router-dom";

import { useAppSelector } from "../../../app/hook";
import { SignumDeleteDialog, SignumToolbar } from "../../../components/SignumComponents";
import { SignumColumn, SignumDataTable } from "../../../components/SignumComponents/SignumDataTable";
import useToast from "../../../hooks/useToast";
import FacilityStructureLazyService from "../../../services/facilitystructurelazy";
import UserService from "../../../services/users";
import { UserAdvanceSearch } from "../UserList/components/UserAdvanceSearch";
import UserForm from "../UserList/forms/UserForm";

interface Node {
  id: string;
  username: string;
  firstName: string;
  lastName: string;
  email: string;
  enabled: boolean;
}

interface IColumn {
  field: string;
  header: string;
}

interface Params {
  setSelectedTypes?: any;
  children?: any;
  isToolbarActive?: boolean;
}
const SessionManagement = forwardRef(
  ({ children, setSelectedTypes, isToolbarActive = true }: Params, ref: React.Ref<any>) => {
    // Your component logic here
    let emptyUser = {
      id: "",
      username: "",
      firstName: "",
      lastName: "",
      email: "",
      enabled: "",
    };

    const columns: any = [
      // { field: 'username', header: 'User Name' },
    ];

    const [lazyParams, setLazyParams] = useState({
      first: 0,
      rows: 10,
      page: 0,
      sortField: null || undefined,
      sortOrder: 1,
      filters: {},
    });
    const dtRef = useRef<any>(null);
    const [usersData, setUsersData] = useState<Node[]>([]);
    const [selectedNodeKey, setSelectedNodeKey] = useState<any>("");
    const [selectedNodeId, setSelectedNodeId] = useState<any>("");
    const [loading, setLoading] = useState<boolean>(false);
    const [loadingCount, setLoadingCount] = useState<boolean>(false);
    const [buildings, setBuildings] = React.useState([]);
    const [selectedBuildings, setSelectedBuildings] = React.useState<string>("");
    const [userCounts, setUserCounts] = useState(0);
    const [addDia, setAddDia] = useState<boolean>(false);
    const [editDia, setEditDia] = useState<boolean>(false);
    const [delDia, setDelDia] = useState<boolean>(false);
    const [delAllDia, setDelAllDia] = useState<boolean>(false);
    const [columnShowDia, setColumnShowDia] = useState<boolean>(false);
    const [user, setUser] = useState(emptyUser);
    const [submitted, setSubmitted] = useState<boolean>(false);
    const [isUpdate, setIsUpdate] = useState<boolean>(false);
    const isActive = useState<boolean>(true); //test edildi ama çalışmıyor
    const { t } = useTranslation(["common"]);
    const { toast } = useToast();
    const [globalFilterValue, setGlobalFilterValue] = useState("");
    const [searchKey, setSearchKey] = useState("");
    const [selectedColumns, setSelectedColumns] = useState<IColumn[]>(columns);
    const [importDia, setImportDia] = useState<boolean>(false);
    const [exportDia, setExportDia] = useState(false);
    const [selectedData, setSelectedData] = useState(null);
    const [selectedDataKeys, setSelectedDataKeys] = useState([]);
    const [selectedDataIDs, setSelectedDataIDs] = useState([]);
    const [selectedColumn, setSelectedColumn] = useState<string>("");
    const [columnSearchKey, setColumnSearchKey] = useState<string>("");
    const [searchType, setSearchType] = useState<string>("");
    const [isSortable, setIsSortable] = useState<boolean>(true);
    const [advancedSearchVisible, setAdvancedSearchVisible] = useState<boolean>(false);

    const rowData = usersData;
    const matchModes = [
      { label: t("Starts With"), value: FilterMatchMode.STARTS_WITH },
      { label: t("Ends With"), value: FilterMatchMode.ENDS_WITH },
      { label: t("Contains"), value: FilterMatchMode.CONTAINS },
    ];

    const sortable = (count: number) => {
      if (count > 10000) {
        setIsSortable(false);
      } else {
        setIsSortable(true);
      }
    };

    const getUsers = () => {
      setLoading(true);
      setLoadingCount(true);
      if (searchKey) {
        UserService.findSearchUsers({
          page: lazyParams.page + 1,
          limit: lazyParams.rows,
          orderBy: lazyParams.sortOrder === 1 ? "ASC" : "DESC",
          orderByColumn: lazyParams.sortField ? lazyParams.sortField : "",
          searchColumn: "search",
          searchString: searchKey,
        })
          .then((response) => {
            // setContactCounts(response.data.totalCount);

            setUsersData(response.data.users);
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
      } else {
        UserService.findAllUsers({
          page: lazyParams.page + 1,
          limit: lazyParams.rows,
          orderBy: lazyParams.sortOrder === 1 && !addDia ? "ASC" : "DESC",
          orderByColumn: lazyParams.sortField ? [lazyParams.sortField] : addDia ? ["createdAt"] : ["username"],
        })
          .then((response) => {
            const activeUsers = response.data.users.filter((user: any) => {
              return user?.enabled === true;
            });
            setUsersData(activeUsers);
            setUserCounts(response.data.totalCount);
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

    useEffect(() => {
      getUsers();
      setSelectedData(null);
      setSelectedDataKeys([]);
    }, [lazyParams]);

    useEffect(() => {
      setSelectedColumns([]);
    }, []);

    const onPage = (event: any) => {
      setLazyParams(event);
    };

    const onSort = (event: any) => {
      setLazyParams((prev) => {
        return { ...prev, ...event };
      });
    };

    const countTemplate = () => {
      const usersString = t("Showing {first} to {last} of {totalRecords} Users");
      return loadingCount === true ? "Loading..." : usersString;
    };

    const onColumnToggle = (event: any) => {
      let selectedColumns = event.value;
      let orderedSelectedColumns = columns.filter((col: any) =>
        selectedColumns.some((sCol: { field: string }) => sCol.field === col.field),
      );
      setSelectedColumns(orderedSelectedColumns);
    };

    const handleFindInPageSearch = async (event: any) => {
      const options = {
        keys: ["username", "firstName", "lastName", "email", "enabled"],
        threshold: 0.1,
        location: 0,
        distance: 100,
      };
      const fuse = new Fuse(usersData, options);

      if (event.key === "Enter") {
        event.preventDefault();
        let _searchKey = await event.target.value;
        if (_searchKey !== "") {
          setSearchKey(_searchKey);

          let results = fuse.search(_searchKey);
          setUserCounts(results.length);
          let _data = results.map((result: any) => result.item);
          setUsersData(_data);
        }
      }
    };

    const handleReset = async () => {
      if (dtRef.current !== null) {
        dtRef.current.reset();
      }

      setGlobalFilterValue("");
      setSearchKey("");

      setLoadingCount(true);
      setIsSortable(false);
      UserService.findAllUsers({
        page: lazyParams.page + 1,
        limit: lazyParams.rows,
        orderBy: lazyParams.sortOrder === 1 && !addDia ? "ASC" : "DESC",
        orderByColumn: lazyParams.sortField ? [lazyParams.sortField] : addDia ? ["createdAt"] : ["username"],
      })
        .then((response) => {
          const activeUsers = response.data.users.filter((user: any) => {
            return user?.enabled === true;
          });
          setUsersData(activeUsers);
          setUserCounts(response.data.totalCount);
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
    };

    const handleEdit = (rowData: any) => {
      setIsUpdate(true);
      setEditDia(true);
      setSelectedNodeKey(rowData.key);
      setSelectedNodeId(rowData.id);
    };

    const handleDelete = (rowData: any) => {
      setUser(rowData);
      setDelDia(true);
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

      setLoading(true);
      setLoadingCount(true);
      setIsSortable(false);
      UserService.findSearchUsers({
        page: lazyParams.page + 1,
        limit: lazyParams.rows,
        orderBy: lazyParams.sortOrder === 1 ? "ASC" : "DESC",
        orderByColumn: lazyParams.sortField ? lazyParams.sortField : "",
        searchColumn: e.field,
        searchString: _searchKey,
        // searchType: searchType
      })
        .then((response) => {
          setUsersData(response.data.users);
          setUserCounts(response.data.totalCount);
          _searchKey = "";
          setLoading(false);
          setLoadingCount(false);
          sortable(response.data.totalCount);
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

    const columnComponents = selectedColumns?.map((col: any) => {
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

    const deleteUser = () => {
      let deleteNode: any = {};
      deleteNode = {
        enabled: false,
      };
      UserService.userUpdate(user.id, deleteNode)
        .then((response) => {
          toast?.current?.show({
            severity: "success",
            summary: "Successful",
            detail: "User Deleted",
            life: 3000,
          });
          setDelDia(false);
          setUser(emptyUser);
          getUsers();
        })
        .catch((err) => {
          toast?.current?.show({
            severity: "error",
            summary: t("Error"),
            detail: err.response ? err.response.data.message : err.message,
            life: 3000,
          });
          setDelDia(false);
          setUser(emptyUser);
          getUsers();
        });
    };

    return (
      <>
        <div>
          <div className="grid crud-demo">
            <div className="col-12">
              {!isToolbarActive ? (
                <div></div>
              ) : (
                <SignumToolbar
                  fieldString="User"
                  handleAdd={() => setAddDia(true)}
                  handleImport={() => setImportDia(true)}
                  handleExport={() => {
                    setExportDia(true);
                  }}
                />
              )}

              <div>
                <UserAdvanceSearch
                  setData={setUsersData}
                  setItemCounts={setUserCounts}
                  setLoadingCount={setLoadingCount}
                  setIsSortable={setIsSortable}
                  getItems={getUsers}
                  sortable={sortable}
                  handleGlobalReset={handleReset}
                  lazyParams={lazyParams}
                  searchKey={searchKey}
                  setSearchKey={setSearchKey}
                  visible={advancedSearchVisible}
                  setVisible={setAdvancedSearchVisible}
                />

                <SignumDataTable
                  title={"User"}
                  tableHeader={t("User List")}
                  value={usersData}
                  rows={lazyParams.rows}
                  handleEdit={handleEdit}
                  handleDelete={handleDelete}
                  handleFindInPageSearch={handleFindInPageSearch}
                  handleReset={handleReset}
                  loading={loading}
                  onPage={onPage}
                  onSort={onSort}
                  first={lazyParams.first}
                  totalRecords={userCounts}
                  sortField={lazyParams.sortField}
                  sortOrder={lazyParams.sortOrder}
                  selection={selectedData}
                  onSelectionChange={(e: any) => {
                    setSelectedData(e.value);
                    setSelectedNodeKey(e.value.map((item: any) => item.key));
                    if (!isToolbarActive) {
                      setSelectedTypes(e.value.map((item: any) => item.key));
                    }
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
                  isSelectionBoxPassive={true}
                >
                  {SignumColumn("username", t("User Name"), "username", {
                    filterMatchModeOptions: matchModes,
                    onFilterApplyClick,
                    onFilterClear: handleReset,
                  })}
                  {SignumColumn("firstName", t("First Name"), "firstName", {
                    filterMatchModeOptions: matchModes,
                    onFilterApplyClick,
                    onFilterClear: handleReset,
                  })}
                  {SignumColumn("lastName", t("Last Name"), "lastName", {
                    filterMatchModeOptions: matchModes,
                    onFilterApplyClick,
                    onFilterClear: handleReset,
                  })}
                  {SignumColumn("email", t("Email"), "email", {
                    filterMatchModeOptions: matchModes,
                    onFilterApplyClick,
                    onFilterClear: handleReset,
                  })}
                  {SignumColumn("enabled", t("Active"), "enabled", {
                    filterMatchModeOptions: matchModes,
                    onFilterApplyClick,
                    onFilterClear: handleReset,
                    isFilter: false,
                    body: () => {
                      const usersData = rowData as Array<{ enabled: boolean }>;

                      for (let i = 0; i < usersData.length; i++) {
                        const isActive = usersData[i].enabled;
                        const circle = isActive ? (
                          <div style={{ display: "flex", justifyContent: "center", alignItems: "center" }}>
                            <div
                              style={{ backgroundColor: "#689F38", width: "30px", height: "30px", borderRadius: "50%" }}
                            />
                          </div>
                        ) : (
                          <div style={{ display: "flex", justifyContent: "center", alignItems: "center" }}>
                            //dhsfd
                            <div
                              style={{ backgroundColor: "red", width: "30px", height: "30px", borderRadius: "50%" }}
                            ></div>
                          </div>
                        );

                        return <div>{circle}</div>;
                      }

                      return null;
                    },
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

                {usersData && (
                  <SignumDeleteDialog
                    delDia={delDia}
                    setDelDia={setDelDia}
                    handleDeleteItem={deleteUser}
                    itemName={user?.username}
                  />
                )}

                {/* <UserForm
                  submitted={submitted}
                  setSubmitted={setSubmitted}
                  selectedNodeKey={selectedNodeKey}
                  selectedNodeId={selectedNodeId}
                  editDia={editDia}
                  getUsers={getUsers}
                  setAddDia={setAddDia}
                  setEditDia={setEditDia}
                  isUpdate={isUpdate}
                  setIsUpdate={setIsUpdate}
                  addDia={addDia}
                 
                /> */}

                {/* <UserImport
                        setImportDia={setImportDia}
                        importDia={importDia}
                    /> */}

                {/* <UserExport
                        typesData={allTypesData}
                        setExportDia={setExportDia}
                        exportDia={exportDia}
                        setSubmitted={setSubmitted}
                        submitted={submitted}

                    /> */}
              </div>
            </div>
          </div>
        </div>
      </>
    );
  },
);
export default SessionManagement;
