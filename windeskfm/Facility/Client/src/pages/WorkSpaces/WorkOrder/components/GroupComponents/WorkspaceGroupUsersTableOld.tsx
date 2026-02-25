import React, { useEffect, useState } from "react";
import Fuse from "fuse.js";
import { FilterMatchMode } from "primereact/api";
import { useTranslation } from "react-i18next";

import {
  SignumDataTable,
  SignumDeleteDialog,
  SignumGeneralDialog,
  SignumToolbar,
} from "../../../../../components/SignumComponents";
import { SignumColumn } from "../../../../../components/SignumComponents/SignumDataTable";
import useToast from "../../../../../hooks/useToast";
import WorkspaceGroupsService from "../../../../../services/workspaceGroups";
import { WorkspaceGroupUserAddTableOld } from "../../forms/WorkspaceGroupUserAddTableOld";
import AdminService, { ContainerType, OperationalType, ProcessType } from "../../../../../services/admin";

interface Params {
  selectedGroupId: string;
  selectedGroup: any;
  getGroups: () => void;
  showGroupUsersDia: boolean;
  setShowGroupUsersDia: React.Dispatch<React.SetStateAction<boolean>>;
  selectedWorkspaceId?: any;
}

export const WorkspaceGroupUsersTableOld = ({
  getGroups,
  showGroupUsersDia,
  setShowGroupUsersDia,
  selectedGroup,
  selectedWorkspaceId,
}: Params) => {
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
  const [groupUsers, setGroupUsers] = useState<any[]>([]);
  const [selectedData, setSelectedData] = useState([]);
  const [delDia, setDelDia] = useState(false);
  const [delAllDia, setDelAllDia] = useState(false);
  const [selectedUser, setSelectedUser] = useState<any>([]);
  const [totalCount, setTotalCount] = useState(0);
  const [showWorkspaceAllUsersDia, setShowWorkspaceAllUsersDia] = useState(false);

  const [showUserAddToGroupDialog, setShowUserAddToGroupDialog] = useState(false);
  const [shouldRefetchSavedUsersToGroup, setShouldRefetchSavedUsersToGroup] = useState(false);

  const matchModes = [
    { label: t("Starts With"), value: FilterMatchMode.STARTS_WITH },
    { label: t("Ends With"), value: FilterMatchMode.ENDS_WITH },
    { label: t("Contains"), value: FilterMatchMode.CONTAINS },
  ];
  const [loading, setLoading] = useState<boolean>(false);

  useEffect(() => {
    if (showGroupUsersDia === true) {
      getGroupUsers();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [showGroupUsersDia, lazyParams]);

  const getGroupUsers = () => {
    setLoading(true);
    try {
      AdminService.getUsersOfGroup(selectedGroup?.id, {
        page: lazyParams.page + 1,
        limit: lazyParams.rows,
        orderBy: lazyParams.sortOrder === 1 ? "ASC" : "DESC",
        orderByColumn: lazyParams.sortField ? [lazyParams.sortField] : ["firstName"],
      })
        .then((response) => {
          setTotalCount(response?.data?.groupMembers?.length);

          setGroupUsers(response?.data?.groupMembers);
          setLoading(false);
        })
        .catch((error) => {
          toast?.current?.show({
            severity: "error",
            summary: "Error",
            detail: error.response ? error.response.data.message : error.message,
            life: 2000,
          });
          setLoading(false);
        });
    } catch (e) {
      console.error(e);
    }
  };

  const handleRemoveUserFromGroup = async (rowData: any) => {
    let params:any = {
      userIdArray: [{ id: rowData.id }],
      groupId: selectedGroup.id,
      containerId: +selectedWorkspaceId,
      containerType: ContainerType.WorkSpace,
      processType: ProcessType.Delete,
    };

    await AdminService.removeUsersFromWorkspaceGroup(params)
      .then(async (res) => {
        toast?.current?.show({
          severity: "success",
          summary: t("Successful"),
          detail: t("User") + " " + rowData?.firstName + " " + t("deleted from the group successfully"),
          life: 3000,
        });
        getGroupUsers();
        setShouldRefetchSavedUsersToGroup(true);
        setDelDia(false);
      })
      .catch((err) => {
        toast?.current?.show({
          severity: "error",
          summary: t("Error"),
          detail: err.response ? err.response.data.message : err.message,
          life: 3000,
        });

        setDelDia(false);
      });
  };

  const handleRemoveUsersFromGroup = () => {
    let removedUserIds = selectedData.map((item: any) => item.id);
    let removedUser = {
      userIdArray: removedUserIds,
      workSpaceId: "string",
      workSpaceLabel: ["string"],
    };
    WorkspaceGroupsService.userRemoveGroup(selectedGroup?.id, removedUser)
      .then(async (res) => {
        toast?.current?.show({
          severity: "success",
          summary: t("Successful"),
          detail: t("Users deleted from the group successfully"),
          life: 3000,
        });
        getGroupUsers();
        setSelectedData([]);
        setDelAllDia(false);
      })
      .catch((err) => {
        toast?.current?.show({
          severity: "error",
          summary: t("Error"),
          detail: err.response ? err.response.data.message : err.message,
          life: 3000,
        });
        setDelAllDia(false);
      });
  };

  const handleFindInPageSearch = async (event: any) => {
    const options = {
      keys: ["username"],
      threshold: 0.1,
      location: 0,
      distance: 100,
    };
    const fuse = new Fuse(groupUsers, options);

    if (event.key === "Enter") {
      event.preventDefault();
      let _searchKey = await event.target.value;
      if (_searchKey !== "") {
        let results = fuse.search(_searchKey);
        let _data = results.map((result: any) => result.item);
        setGroupUsers(_data);
      } else {
        getGroupUsers();
      }
    }
  };

  const handleReset = async () => {
    getGroupUsers();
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
    const typesString = t("Showing {first} to {last} of {totalRecords} Users");
    return typesString;
  };

  const onFilterApplyClick = (e: any) => {
    console.log("onFilterApplyClick", e);
  };

  return (
    <SignumGeneralDialog
      title={selectedGroup?.name}
      show={showGroupUsersDia}
      setShow={setShowGroupUsersDia}
      dialogStyle={{ width: "80vw" }}
      onHide={() => {
        setShowGroupUsersDia(false);
      }}
    >
      <SignumToolbar addTitle={t("Add User To Group")} handleAdd={() => setShowUserAddToGroupDialog(true)} />
      <SignumDataTable
        title={t("Group Users")}
        value={groupUsers || []}
        rows={lazyParams.rows || ""}
        handleDelete={(rowData: any) => {
          setDelDia(true);
          setSelectedUser(rowData);
        }}
        handleFindInPageSearch={handleFindInPageSearch}
        handleReset={handleReset}
        loading={loading}
        onPage={onPage}
        onSort={onSort}
        sortable={true}
        first={lazyParams.first}
        totalRecords={totalCount}
        sortField={lazyParams.sortField}
        sortOrder={lazyParams.sortOrder}
        selection={selectedData}
        onSelectionChange={(e: any) => {
          setSelectedData(e.value);
        }}
        currentPageReportTemplate={countTemplate()}
        rowsPerPageOptions={[10, 25, 50]}
        isDeleteActive={selectedData.length >= 2 ? true : false}
        handleDeleteAll={() => setDelAllDia(true)}
        isSelectionBoxPassive={true}
      >
        {SignumColumn("firstName", t("First Name"), "firstName", {
          filterMatchModeOptions: matchModes,
          onFilterApplyClick,
          onFilterClear: handleReset,
          sortable: true,
        })}
        {SignumColumn("lastName", t("Last Name"), "lastName", {
          filterMatchModeOptions: matchModes,
          onFilterApplyClick,
          onFilterClear: handleReset,
          sortable: true,
        })}
        {SignumColumn("username", t("User Name"), "username", {
          filterMatchModeOptions: matchModes,
          onFilterApplyClick,
          onFilterClear: handleReset,
          sortable: true,
        })}
      </SignumDataTable>

      <SignumDeleteDialog
        delDia={delDia}
        setDelDia={setDelDia}
        handleDeleteItem={() => handleRemoveUserFromGroup(selectedUser)}
        itemName={selectedUser?.firstName}
        delAllDia={delAllDia}
        handleDeleteMultipleItems={() => handleRemoveUsersFromGroup()}
        setDelAllDia={setDelAllDia}
      />

      <WorkspaceGroupUserAddTableOld
        addUsersDia={showUserAddToGroupDialog}
        setAddUsersDia={setShowUserAddToGroupDialog}
        getGroups={getGroups}
        selectedGroup={selectedGroup}
        selectedGroupId={selectedGroup?.id}
        getGroupUsers={getGroupUsers}
        selectedWorkspaceId={selectedWorkspaceId}
        shouldRefetchSavedUsersToGroup={shouldRefetchSavedUsersToGroup}
        setShouldRefetchSavedUsersToGroup={setShouldRefetchSavedUsersToGroup}
      />
    </SignumGeneralDialog>
  );
};
