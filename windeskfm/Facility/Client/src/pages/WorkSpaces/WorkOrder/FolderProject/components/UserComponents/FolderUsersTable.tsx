import Fuse from "fuse.js";
import React, { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";

import { SignumDataTable, SignumDeleteDialog } from "../../../../../../components/SignumComponents";
import { SignumColumn } from "../../../../../../components/SignumComponents/SignumDataTable";
import useToast from "../../../../../../hooks/useToast";
import FolderService from "../../../../../../services/folder";
import { FolderUserAddBar } from "./FolderUserAddBar";
import { FolderUserAdvanceSearch } from "./FolderUserAdvanceSearch";

interface Params {
  selectedWorkspaceId?: any;
  selectedFolderId?: any;
  refresh?: boolean;
  setRefresh?: any;
  setRefreshImmediately?: any;
  setRefreshThisPage?: any;
  selectedType: string;
}

export function FolderUsersTable({ selectedWorkspaceId, selectedFolderId, selectedType, refresh, setRefresh }: Params) {
  const { toast } = useToast();
  const { t } = useTranslation(["common"]);
  const [lazyParams, setLazyParams] = useState({
    first: 0,
    rows: 10,
    page: 0,
    sortField: null || undefined,
    sortOrder: 1,
    filters: {},
  });

  const [usersData, setUsersData] = useState<any[]>([]);
  const [delDia, setDelDia] = useState(false);
  const [selectedUser, setSelectedUser] = useState<any>();
  const [searchKey, setSearchKey] = useState("");
  const dtRef = useRef<any>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [totalCount, setTotalCount] = useState<number>(0);
  let [advancedSearchKey, setAdvancedSearchKey] = useState([]);
  const [selectedColumn, setSelectedColumn] = useState<string>("");
  const [advancedSearchVisible, setAdvancedSearchVisible] = useState<boolean>(false);

  useEffect(() => {
    if (refresh) {
      // endpoint call
      getUsers();
    }
  }, [refresh]);

  useEffect(() => {
    getUsers();
  }, [lazyParams]);

  const getUsers = (isClear = false) => {
    advancedSearchKey = isClear ? [] : advancedSearchKey;
    if (searchKey === "" && selectedColumn === "") {
      setLoading(true);
      FolderService.getFolderUsers(
        selectedWorkspaceId,
        selectedFolderId,
        {
          page: lazyParams.page + 1,
          limit: lazyParams.rows,
          orderBy: lazyParams.sortOrder === 1 ? "ASC" : "DESC",
          orderByColumn: lazyParams.sortField ? [lazyParams.sortField] : ["name"],
        },
        selectedType,
      )
        .then((res: any) => {
          setTotalCount(res.data[res.data.length - 1]?.totalCount);
          let filteredUsers = res?.data?.filter((user: any) => user?.totalCount === undefined || "");

          let users = filteredUsers?.map((user: any) => {
            return {
              ...user?.properties,
            };
          });
          setUsersData(users);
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
    } else if (searchKey !== "") {
      setLoading(true);
      FolderService.getFolderUsersWithSearch(
        selectedWorkspaceId,
        selectedFolderId,
        searchKey,
        {
          page: lazyParams.page + 1,
          limit: lazyParams.rows,
          orderBy: lazyParams.sortOrder === 1 ? "ASC" : "DESC",
          orderByColumn: lazyParams.sortField ? [lazyParams.sortField] : ["name"],
        },
        selectedType,
      )
        .then((res: any) => {
          setTotalCount(res.data[res.data.length - 1]?.totalCount);
          let filteredUsers = res?.data?.filter((user: any) => user?.totalCount === undefined || "");

          let users = filteredUsers?.map((user: any) => {
            return {
              ...user?.properties,
            };
          });
          setUsersData(users);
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

  const handleDelete = (rowData: any) => {
    let deletedUser = {
      userIdArray: [{ id: selectedUser?.referenceId }],
    };

    setLoading(true);
    FolderService.removeUsersFromFolder(selectedWorkspaceId, selectedFolderId, deletedUser, selectedType)
      .then((res) => {
        setDelDia(false);
        getUsers();

        toast?.current?.show({
          severity: "success",
          summary: t("Successful"),
          detail: t("User removed successfully"),
          life: 3000,
        });
        setLoading(false);
      })
      .catch((err) => {
        setDelDia(false);
        getUsers();

        toast?.current?.show({
          severity: "error",
          summary: t("Error"),
          detail: err.response ? err.response.data.message : err.message,
          life: 3000,
        });

        setLoading(false);
      });
  };

  const handleFindInPageSearch = async (event: any) => {
    const options = {
      keys: [
        "firstName",
        "lastName",
        "username",
      ],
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
        // setContactCounts(results.length); //todo add count
        let _data = results.map((result: any) => result.item);
        setUsersData(_data);
      }
    }
  };

  const handleReset = async () => {
    setLoading(true);
    if (dtRef.current !== null) {
      dtRef.current.reset();
    }

    setSearchKey("");
    setLazyParams((prev) => ({
      ...prev,
      page: 0,
      first: 0,
    }));

    FolderService.getFolderUsers(
      selectedWorkspaceId,
      selectedFolderId,
      {
        page: lazyParams.page + 1,
        limit: lazyParams.rows,
        orderBy: lazyParams.sortOrder === 1 ? "ASC" : "DESC",
        orderByColumn: lazyParams.sortField ? [lazyParams.sortField] : ["name"],
      },
      selectedType,
    )
      .then((res: any) => {
        setUsersData(res.data);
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

  return (
    <div className="grid crud-demo">
      <div className="col-12">
        <FolderUserAddBar
          selectedWorkspaceId={selectedWorkspaceId}
          selectedFolderId={selectedFolderId}
          getUsers={getUsers}
          selectedType={selectedType}
          setLoading={setLoading}
          loading={loading}
          setRefresh={setRefresh}
        />

        <FolderUserAdvanceSearch
          setData={setUsersData}
          setTotalCounts={setTotalCount}
          setLazyParams={setLazyParams}
          getUsers={getUsers}
          searchKey={searchKey}
          setSearchKey={setSearchKey}
          advancedSearchKey={advancedSearchKey}
          setAdvancedSearchKey={setAdvancedSearchKey}
          lazyParams={lazyParams}
          setSelectedColumn={setSelectedColumn}
          selectedWorkspaceId={selectedWorkspaceId}
          visible={advancedSearchVisible}
          setVisible={setAdvancedSearchVisible}
        />

        <SignumDataTable
          title={"Groups"}
          value={usersData}
          rows={lazyParams.rows}
          //   handleEdit={handleEdit}
          handleDelete={(rowData: any) => {
            setDelDia(true);
            setSelectedUser(rowData);
          }}
          //   handleAddUsers={(rowData: any) => {
          //       setSelectedNodeId(rowData?.id);
          //       setAddUsersDia(true)
          //       console.log("selected node", rowData);
          //       setSelectedNode(rowData);
          //   }}
          handleFindInPageSearch={handleFindInPageSearch}
          handleReset={handleReset}
          loading={loading}
          onPage={onPage}
          onSort={onSort}
          first={lazyParams.first}
          totalRecords={totalCount}
          //   sortField={lazyParams.sortField}
          //   sortOrder={lazyParams.sortOrder}
          //   selection={selectedData}
          //   onSelectionChange={(e: any) => {
          //       setSelectedData(e.value);
          //       //   setSelectedNodeKey(e.value.map((item: any) => item.key));
          //       //       if (!isToolbarActive) {
          //       //           setSelectedTypes(e.value.map((item: any) => item.key));
          //       //       }
          //   }}
          //   //   currentPageReportTemplate={countTemplate()}
          //   // onColumnToggle={onColumnToggle}
          //   //   selectedColumns={selectedColumns}
          //   //   handleColumnSelect={() => setColumnShowDia(true)}
          //   //   ref={dtRef}
          //   filterMatchModeOptions={matchModes}
          //   onFilterApplyClick={onFilterApplyClick}
          //   //   onFilterClear={handleReset}
          //   sortable={true}
          //   currentPageReportTemplate={countTemplate()}
          rowsPerPageOptions={[10, 25, 50]}
          // değişiklik gerekebilir
          currentPageReportTemplate={""}
        >
          {/* {SignumColumn("name", t("Name"), "name", { filterMatchModeOptions: matchModes, onFilterApplyClick, onFilterClear: handleReset, sortable: true })} */}
          {SignumColumn("username", t("Username"), "username", {
            filterMatchModeOptions: () => console.log("filterMathcModeOptions"),
            onFilterApplyClick: () => console.log("onFilterApplyClick"),
            onFilterClear: () => console.log("onFilterClear"),
            sortable: true,
          })}
          {SignumColumn("firstName", t("First Name"), "firstName", {
            filterMatchModeOptions: () => console.log("filterMathcModeOptions"),
            onFilterApplyClick: () => console.log("onFilterApplyClick"),
            onFilterClear: () => console.log("onFilterClear"),
            sortable: true,
          })}
          {SignumColumn("lastName", t("Last Name"), "lastName", {
            filterMatchModeOptions: () => console.log("filterMathcModeOptions"),
            onFilterApplyClick: () => console.log("onFilterApplyClick"),
            onFilterClear: () => console.log("onFilterClear"),
            sortable: true,
          })}
        </SignumDataTable>
      </div>

      <SignumDeleteDialog
        delDia={delDia}
        handleDeleteItem={handleDelete}
        setDelDia={setDelDia}
        itemName={selectedUser?.username}

        // delAllDia={delAllDia}
        // handleDeleteMultipleItems={() => handleDelete()}
        // setDelAllDia={setDelAllDia}
      />
    </div>
  );
}
