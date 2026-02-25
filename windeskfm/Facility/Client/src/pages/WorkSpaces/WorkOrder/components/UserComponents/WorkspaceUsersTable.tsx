import React, { useEffect, useMemo, useRef, useState } from "react";
import Fuse from "fuse.js";
import { Button } from "primereact/button";
import { useTranslation } from "react-i18next";

import {
  SignumDataTable,
  SignumDeleteDialog,
  SignumGeneralDialog,
  SignumTableOverlayPanel,
  SignumToolbar,
} from "../../../../../components/SignumComponents";
import { SignumColumn } from "../../../../../components/SignumComponents/SignumDataTable";
import useToast from "../../../../../hooks/useToast";
import WorkspaceUsersService from "../../../../../services/workspaceUsers";
import { WorkspaceUserAddTable } from "./WorkspaceUserAddTable";
import { WorkspaceUsersAdvanceSearch } from "./WorkspaceUsersAdvanceSearch";
import AdminService, { ContainerType, OperationalType, ProcessType } from "../../../../../services/admin";

import { PickList } from "primereact/picklist";
import { DataTable } from "primereact/datatable";
import Column from "../../../../../components/Kanban/components/Column";
import { useGetUserContainerGroupsQuery } from "@/graphql/queries/user/userGetUsersGroups.queries.hooks";
import { useSearchParams } from "react-router-dom";
import { array } from "yup";
import { MenuItem } from "primereact/menuitem";
import { t } from "i18next";
interface User {
  id: string; // or whatever type id should be
  // other properties of the user object if needed
}
interface Group {
  __typename?: "Groups";
  name?: string | null;
  path?: string | null;
  id?: string | null;
}
interface Params {
  selectedWorkspaceId: string;
  refresh?: boolean;
  setRefresh?: any;
  setRefreshImmediately?: any;
  setRefreshThisPage?: any;
}
interface UserInterface {
  userIdArray: {
    id: string;
  }[];
}

export const WorkspaceUsersTable = React.forwardRef(({ selectedWorkspaceId, refresh }: Params, ref: React.Ref<any>) => {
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
  const dtRef = React.useRef<any>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [usersData, setUsersData] = useState<any>();
  const [selectedUser, setSelectedUser] = useState<any>();
  const [delDia, setDelDia] = useState(false);
  const [delAllDia, setDelAllDia] = useState(false);
  const [selectedUsers, setSelectedUsers] = useState([]);
  const [searchKey, setSearchKey] = useState("");
  const [addUserFlag, setAddUserFlag] = useState(false);
  const [isUpdate, setIsUpdate] = useState<boolean>(false);
  const [editDia, setEditDia] = useState<boolean>(false);
  const [selectedNode, setSelectedNode] = useState<any>({});
  const [submitted, setSubmitted] = useState(false);
  const [totalCounts, setTotalCounts] = useState<number>(0);

  let [advancedSearchKey, setAdvancedSearchKey] = useState([]);
  const [selectedColumn, setSelectedColumn] = useState<string>("");
  const [advancedSearchVisible, setAdvancedSearchVisible] = useState<boolean>(false);
  const [showUserAddDialog, setShowUserAddDialog] = useState<boolean>(false);
  const [shouldRefetchSavedUserIDsToWorkspace, setShouldRefetchSavedUserIDsToWorkspace] = useState(false);
  const [showGroups, setShowGroups] = useState<boolean>(false);
  const [groupsDataForUser, setGroupsDataForUser] = useState([]);
  const [totalCountForUser, setTotalCountForUser] = useState<any>();
  const [addUserToGroup, setAddUserToGroup] = useState<boolean>(false);
  const [selectedUserForGroups, setSelectedUserForGroups] = useState([]);
  const [selectedUserForGroupsRefId, setSelectedUserForGroupsRefId] = useState();
  const [searchParams] = useSearchParams();
  const [selectedGroupsAdd, setSelectedGroupsAdd] = useState([]);

  useEffect(() => {
    if (refresh) {
      // endpointler buraya yazılacak
      getUsers();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [refresh]);

  useEffect(() => {
    getUsers();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    getUsers();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lazyParams]);

  const getUsers = async (isClear = false) => {
    advancedSearchKey = isClear ? [] : advancedSearchKey;

    if (searchKey === "" && selectedColumn === "") {
      setLoading(true);
      await WorkspaceUsersService.getUsersOfWorkspace(selectedWorkspaceId, {
        page: lazyParams.page + 1,
        limit: lazyParams.rows,
        orderBy: lazyParams.sortOrder === 1 ? "ASC" : "DESC",
        orderByColumn: lazyParams.sortField ? [lazyParams.sortField] : ["username"],
      })
        .then((response) => {
          let users = response?.data?.map((user: any) => {
            let filteredUserRoles = user?.roles?.filter((obj: any) => obj?.roleName?.startsWith("workspace"));
            let mappedUserRoles = filteredUserRoles?.map((role: any) => {
              //note new
              return {
                id: role?.id,
                name: role?.roleName,
              };
            });

            return { ...user?.properties, roles: mappedUserRoles, customRoles: user.customRoles };
          });
          setTotalCounts(response.data[response.data.length - 1]?.totalCount);

          setUsersData(users.filter((_: any, index: number) => index !== users.length - 1));
          setLoading(false);
        })
        .catch((error) => {
          toast?.current?.show({
            severity: "error",
            summary: t("Error"),
            detail: error.response ? error.response.data.message : error.message,
            life: 3000,
          });
          setLoading(false);
        });
    } else if (searchKey !== "") {
      setLoading(true);

      await WorkspaceUsersService.getUsersOfWorkspaceWithSearch(selectedWorkspaceId, searchKey, {
        page: lazyParams.page + 1,
        limit: lazyParams.rows,
        orderBy: lazyParams.sortOrder === 1 ? "ASC" : "DESC",
        orderByColumn: lazyParams.sortField ? [lazyParams.sortField] : ["username"],
      })
        .then((response) => {
          let users = response?.data?.map((user: any) => {
            return { ...user?.properties, roles: user.roles };
          });

          setTotalCounts(response.data[response.data.length - 1]?.totalCount);

          setUsersData(users.filter((_: any, index: number) => index !== users.length - 1));
          setLoading(false);
        })
        .catch((error) => {
          toast?.current?.show({
            severity: "error",
            summary: t("Error"),
            detail: error.response ? error.response.data.message : error.message,
            life: 3000,
          });
          setLoading(false);
        });
    }
  };

  const handleDelete = async () => {
    let deletedUsers: UserInterface = { userIdArray: [{ id: "" }] };

    if (delDia) {
      deletedUsers = {
        userIdArray: [{ id: selectedUser.referenceId }],
      };
    } else if (delAllDia) {
      let removedUserIds = selectedUsers.map((user: any) => {
        return { id: user.referenceId };
      });

      deletedUsers = {
        userIdArray: removedUserIds,
      };
    }

    setLoading(true);
    await WorkspaceUsersService.removeUserFromWorkspace(deletedUsers, selectedWorkspaceId)
      .then((response) => {
        setDelDia(false);
        getUsers();
        setSelectedUsers([]);
        setDelAllDia(false);
        setShouldRefetchSavedUserIDsToWorkspace(true);

        toast?.current?.show({
          severity: "success",
          summary: t("Successful"),
          detail: delDia ? t("User deleted successfully") : t("Users deleted successfully"),
          life: 3000,
        });

        setLoading(false);
      })
      .catch((error) => {
        toast?.current?.show({
          severity: "error",
          summary: t("Error"),
          detail: error.response ? error.response.data.message : error.message,
          life: 3000,
        });
        setDelDia(false);
        setDelAllDia(false);
        setLoading(false);
      });
  };

  //! Get User's Groups
  const {
    data: usersGroupData,
    loading: usersGroupLoading,
    error: usersGroupError,
    refetch: usersGroupRefetch,
  } = useGetUserContainerGroupsQuery({
    variables: {
      userContainerGroupsInput: {
        containerId: searchParams.get("id"),
        userId: selectedUserForGroupsRefId,
        containerType: ContainerType.WorkSpace,
      },
    },
    notifyOnNetworkStatusChange: true,
  });
  useEffect(() => {
    usersGroupRefetch();
  }, [selectedUserForGroups, lazyParams]);

  const memoizedUserContainerGroups: Group[] = useMemo(
    () => (usersGroupData?.GetUserContainerGroups || []).filter((group): group is Group => group !== null),
    [usersGroupData],
  );
  //! get groups

  const getGroups = async () => {
    setLoading(true);
    await AdminService.getAllWorkspaceGroups(
      +selectedWorkspaceId,
      ContainerType.WorkSpace,
      OperationalType.OperationalGroup,
      {
        page: lazyParams.page + 1,
        limit: lazyParams.rows,
        orderBy: lazyParams.sortOrder === 1 ? "ASC" : "DESC",
        orderByColumn: lazyParams.sortField ? [lazyParams.sortField] : ["name"],
      },
    )
      .then((response) => {
        setGroupsDataForUser(response?.data?.groups);
        setTotalCountForUser(response?.data?.totalCount?.count);
        setLoading(false);
      })
      .catch((error) => {
        toast?.current?.show({
          severity: "error",
          summary: t("Error"),
          detail: error.response ? error.response.data.message : error.message,
          life: 2000,
        });
        setLoading(false);
      });
  };

  useEffect(() => {
    if (refresh) {
      getGroups();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [refresh, lazyParams, addUserFlag]);

  const handleReset = async () => {
    setSearchKey("");
    setLazyParams((prev) => ({
      ...prev,
      page: 0,
      first: 0,
    }));
  };

  const onPage = (event: any) => {
    setLazyParams(event);
  };

  const onSort = (event: any) => {
    setLazyParams((prev) => {
      return { ...prev, ...event };
    });
  };

  const handleFindInPageSearch = async (event: any) => {
    const options = {
      keys: ["username", "firstName", "lastName"], //todo add roles as well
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
        // setUserCounts(results.length); //todo add user count
        let _data = results.map((result: any) => result.item);
        setUsersData(_data);
      } else {
        getUsers();
      }
    }
  };
  const handleShowGroupList = (data: any) => {};

  const countTemplate = () => {
    const typesString = t("Showing {first} to {last} of {totalRecords} Types");
    return typesString;
  };

  //! Creating array of ids
  let selectedUsersIdss: any[] = [];

  if (Array.isArray(selectedUserForGroupsRefId)) {
    // If selectedUserForGroupsRefId is an array, assign it to selectedUsersIds
    selectedUsersIdss = selectedUserForGroupsRefId;
  } else if (selectedUserForGroupsRefId) {
    // If selectedUserForGroupsRefId is a single user ID, push it to selectedUsersIds array
    selectedUsersIdss.push({ id: selectedUserForGroupsRefId });
  }

  //-------------------------------onsubmit
  const onSubmit = () => {
    setLoading(true);

    // Ensure selectedUsers is properly typed

    const ids = selectedGroupsAdd.map((item: any) => item.id);
    let params = {
      userIdArray: selectedUsersIdss,
      groupIds: ids,
      containerId: +selectedWorkspaceId,
      containerType: ContainerType.WorkSpace,
      processType: ProcessType.Add,
    };

    AdminService.addUsersToWorkspaceGroup(params)
      .then(async (res) => {
        toast?.current?.show({
          severity: "success",
          summary: t("Successful"),
          detail: t("User added to group successfully"),
          life: 3000,
        });
        //getGroupUsers();
        setLoading(false);
        setSelectedUsers([]);
        usersGroupRefetch();
      })
      .catch((err) => {
        setLoading(false);
        toast?.current?.show({
          severity: "error",
          summary: t("Error"),
          detail: err.response ? err.response.data.message : err.message,
          life: 3000,
        });
      });
  };

  const handleDeleteGroupFromUser = (rowData: any) => {
    setLoading(true);

    // Ensure selectedUsers is properly typed

    const ids = selectedGroupsAdd.map((item: any) => item.id);
    let params = {
      userIdArray: selectedUsersIdss,
      groupIds: [rowData?.id],
      containerId: +selectedWorkspaceId,
      containerType: ContainerType.WorkSpace,
      processType: ProcessType.Delete,
    };

    AdminService.addUsersToWorkspaceGroup(params)
      .then(async (res) => {
        toast?.current?.show({
          severity: "success",
          summary: t("Deleted Successfully"),
          detail: t("Group Deleted From User Successfully"),
          life: 3000,
        });
        //getGroupUsers();
        setLoading(false);
        //setAddUsersDia(false);
        usersGroupRefetch();
        setSelectedUsers([]);
      })
      .catch((err) => {
        setLoading(false);
        toast?.current?.show({
          severity: "error",
          summary: t("Error"),
          detail: err.response ? err.response.data.message : err.message,
          life: 3000,
        });
      });
  };
  //! data control to match each other
  const isSelectable = (data: any) => {
    let check: boolean = false;
    memoizedUserContainerGroups?.filter((user: any) => {
      if (user?.id === data?.id) {
        check = true;
      }
      return user?.referenceId === data?.referenceId;
    });
    return !check;
  };

  const isRowSelectable = (event: any) => (event.data ? isSelectable(groupsDataForUser) : true);

  const rowClassName = (data: any) => (isSelectable(data) ? "" : "p-disabled");
  const memoizedUserContainerGroupsCount = memoizedUserContainerGroups.length;

  return (
    <div className="grid crud-demo">
      <div className="col-12">
        <SignumToolbar addTitle={t("Add User To Workspace")} handleAdd={() => setShowUserAddDialog(true)} />

        <WorkspaceUserAddTable
          showUserAddDialog={showUserAddDialog}
          setShowUserAddDialog={setShowUserAddDialog}
          getUsers={getUsers}
          selectedWorkspaceId={selectedWorkspaceId}
          shouldRefetchSavedUserIDsToWorkspace={shouldRefetchSavedUserIDsToWorkspace}
          setShouldRefetchSavedUserIDsToWorkspace={setShouldRefetchSavedUserIDsToWorkspace}
        />

        <WorkspaceUsersAdvanceSearch
          setData={setUsersData}
          setTotalCounts={setTotalCounts}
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
        <Button
          label={t("Refresh Table")}
          onClick={() => getUsers()}
          className="p-text-raised p-button-outlined p-button-success"
        />
        <br />
        <br />

        <SignumDataTable
          title={"Users"}
          value={usersData}
          rows={lazyParams.rows}
          ref={dtRef}
          onPage={onPage}
          onSort={onSort}
          emptyMessage={t("Users Not Found")}
          tableHeader={t("Users List")}
          handleDelete={(rowData: any) => {
            setSelectedUser(rowData);
            setDelDia(true);
          }}
          handleGroupShow={(rowData: any) => {
            setShowGroups(true);
            handleShowGroupList(rowData);
            setSelectedUserForGroups(rowData);
            setSelectedUserForGroupsRefId(rowData.referenceId);
          }}
          isDeleteActive={selectedUsers.length >= 2 ? true : false}
          handleDeleteAll={() => setDelAllDia(true)}
          handleFindInPageSearch={handleFindInPageSearch}
          handleReset={handleReset}
          loading={loading}
          first={lazyParams.first}
          totalRecords={totalCounts}
          sortField={lazyParams.sortField}
          sortOrder={lazyParams.sortOrder}
          onFilterClear={handleReset}
          onSelectionChange={(e: any) => {
            setSelectedUsers(e.value);
          }}
          isSelectionBoxPassive={true}
          currentPageReportTemplate={countTemplate()}
          sortable={true}
          rowsPerPageOptions={[10, 25, 50]}
        >
          {SignumColumn("username", t("User Name"), "username", {
            filterMatchModeOptions: () => console.log("filterMathcModeOptions"),
            onFilterApplyClick: () => console.log("onFilterApplyClick"),
            onFilterClear: () => console.log("onFilterClear"),
            sortable: false,
            isFilter: false,
          })}
          {SignumColumn("firstName", t("First Name"), "firstName", {
            filterMatchModeOptions: () => console.log("filterMathcModeOptions"),
            onFilterApplyClick: () => console.log("onFilterApplyClick"),
            onFilterClear: () => console.log("onFilterClear"),
            sortable: false,
            isFilter: false,
          })}
          {SignumColumn("lastName", t("Last Name"), "lastName", {
            filterMatchModeOptions: () => console.log("filterMathcModeOptions"),
            onFilterApplyClick: () => console.log("onFilterApplyClick"),
            onFilterClear: () => console.log("onFilterClear"),
            sortable: false,
            isFilter: false,
          })}
        </SignumDataTable>
      </div>

      <SignumGeneralDialog
        show={showGroups}
        setShow={setShowGroups}
        title={t("Groups of the User")}
        handleSubmit={() => {
          setShowGroups(false);
          usersGroupRefetch();
        }}
      >
        {/* //! Tool bar to add user to group */}
        <div>
          <SignumToolbar
            addTitle={t("Add User To Groups")}
            handleAdd={() => {
              setAddUserToGroup(true);
              setAddUserFlag(true);
              getGroups();
            }}
          />
          {/* //! All Groups List */}
          <SignumGeneralDialog
            show={addUserToGroup}
            setShow={setAddUserToGroup}
            handleSubmit={() => {
              setAddUserToGroup(false);
              onSubmit();
              usersGroupRefetch();
            }}
            title={t("Add User To Groups")}
            onHide={() => setSelectedGroupsAdd([])}
          >
            <DataTable
              value={groupsDataForUser}
              title={t("Add User To Groups")}
              emptyMessage={t("Group Not Found")}
              selection={selectedGroupsAdd}
              onSelectionChange={(e) => setSelectedGroupsAdd(e.value)}
              selectionMode="multiple"
              dataKey="id"
              rowClassName={rowClassName}
              isDataSelectable={isRowSelectable}
            >
              <Column field="name" header={t("Group Name")} />
            </DataTable>
          </SignumGeneralDialog>
          {/* //! assigned groups list */}
          <DataTable
            value={memoizedUserContainerGroups}
            loading={usersGroupLoading}
            emptyMessage={t("Group Not Found")}
          >
            <Column field="name" style={{ width: "85%" }} header={t("Group Name")} />
            <Column
              header={t("Actions")}
              body={(rowData: any) => (
                <Button
                  icon="pi pi-trash"
                  className="p-button-danger p-button-rounded p-button-text p-button-lg"
                  onClick={() => {
                    handleDeleteGroupFromUser(rowData);
                  }}
                />
              )}
            />
          </DataTable>
        </div>
      </SignumGeneralDialog>

      <SignumDeleteDialog
        delDia={delDia}
        handleDeleteItem={handleDelete}
        setDelDia={setDelDia}
        itemName={selectedUser?.username}
        delAllDia={delAllDia}
        handleDeleteMultipleItems={() => handleDelete()}
        setDelAllDia={setDelAllDia}
        loading={loading}
        setLoading={setLoading}
      />
    </div>
  );
});
