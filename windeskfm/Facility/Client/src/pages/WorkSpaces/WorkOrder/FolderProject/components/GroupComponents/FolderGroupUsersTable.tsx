import Fuse from "fuse.js";
import { FilterMatchMode } from "primereact/api";
import { Dialog } from "primereact/dialog";
import { TabPanel, TabView } from "primereact/tabview";
import React, { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";

import { SignumDataTable, SignumDeleteDialog } from "../../../../../../components/SignumComponents";
import { SignumColumn } from "../../../../../../components/SignumComponents/SignumDataTable";
import useToast from "../../../../../../hooks/useToast";
import FolderService from "../../../../../../services/folder";
import { FolderGroupUserForm } from "../../forms/FolderGroupUserForm";

interface Params {
  selectedGroupId: string;
  selectedGroup: any;
  getGroups: () => void;
  addUsersDia: boolean;
  setAddUsersDia: React.Dispatch<React.SetStateAction<boolean>>;
  selectedWorkspaceId?: any;
  selectedFolderId: string;
  selectedType: string;
}

// interface Node {
//   cantDeleted: boolean;
//   children: Node[];
//   description: string;
//   isActive: boolean;
//   isDeleted: boolean;
//   name: string;
// }

export const FolderGroupUsersTable = ({
  getGroups,
  addUsersDia,
  setAddUsersDia,
  selectedGroup,
  selectedWorkspaceId,
  selectedFolderId,
  selectedType,
}: Params) => {
  const { toast } = useToast();
  const { t } = useTranslation(["common"]);
  const [lazyParams, setLazyParams] = useState({
    first: 0,
    rows: 2,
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
  const [totalRecords, setTotalRecords] = useState(0);
  const matchModes = [
    { label: t("Starts With"), value: FilterMatchMode.STARTS_WITH },
    { label: t("Ends With"), value: FilterMatchMode.ENDS_WITH },
    { label: t("Contains"), value: FilterMatchMode.CONTAINS },
  ];
  const [loading, setLoading] = useState<boolean>(false);

  useEffect(() => {
    if (addUsersDia === true && selectedGroup?.id) {
      getGroupUsers();
    }
  }, [addUsersDia]);

  useEffect(() => {
    if (selectedGroup?.id) {
      getGroupUsers();
    }
  }, []);

  useEffect(() => {
    if (selectedGroup?.id) {
      getGroupUsers();
    }
  }, [lazyParams]);

  const getGroupUsers = async () => {
    setLoading(true);
    try {
      await FolderService.getGroupUsers(selectedWorkspaceId, selectedFolderId, selectedGroup?.id, selectedType, {
        page: lazyParams.page + 1,
        limit: lazyParams.rows,
        orderBy: lazyParams.sortOrder === 1 ? "ASC" : "DESC",
      })
        .then((response) => {
          setTotalRecords(response?.data[response?.data.length - 1]?.totalCount);

          let users = response?.data?.slice(0, response?.data.length - 1).map((user: any) => {
            return {
              ...user.properties,
              id: user.identity?.low,
            };
          });
          setGroupUsers(users);
          console.log("users", users);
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
    } catch (e) {
      console.error(e);
    }
  };

  const handleRemoveUserFromGroup = (rowData: any) => {
    let removedUser = {
      userIdArray: [
        {
          id: rowData.referenceId,
        },
      ],
    };

    FolderService.userRemoveGroup(selectedGroup?.id, selectedFolderId, selectedWorkspaceId, removedUser, selectedType)
      .then(async (res) => {
        toast?.current?.show({
          severity: "success",
          summary: t("Successful"),
          detail: t("User ") + rowData?.firstName + t(" deleted from the group successfully"),
          life: 3000,
        });

        getGroupUsers();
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
    let removedUserIds = selectedData.map((user: any) => {
      return { id: user.referenceId };
    });
    let removedUser = {
      userIdArray: removedUserIds,
    };
    FolderService.userRemoveGroup(selectedGroup?.id, selectedFolderId, selectedWorkspaceId, removedUser, selectedType)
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
      keys: ["firstName"],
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
    const typesString = "Showing {first} to {last} of {totalRecords} Users";
    return typesString;
  };

  const onFilterApplyClick = (e: any) => {
    console.log("on filter apply click");
  };

  return (
    <Dialog
      header={selectedGroup?.name}
      visible={addUsersDia}
      style={{ width: "80vw" }}
      onHide={() => {
        setAddUsersDia(false);
      }}
      footer
    >
      <TabView>
        <TabPanel header={t("Group Users")}>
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
            totalRecords={totalRecords}
            sortField={lazyParams.sortField}
            sortOrder={lazyParams.sortOrder}
            selection={selectedData}
            onSelectionChange={(e: any) => {
              setSelectedData(e.value);
            }}
            currentPageReportTemplate={countTemplate()}
            rowsPerPageOptions={[10, 25, 50]}
            isSelectionBoxPassive={true}
            isDeleteActive={selectedData.length >= 2 ? true : false}
            handleDeleteAll={() => setDelAllDia(true)}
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
            {SignumColumn("userName", t("User Name"), "userName", {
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
        </TabPanel>

        <TabPanel header={t("Add User")}>
          <FolderGroupUserForm
            addUsersDia={addUsersDia}
            getGroups={getGroups}
            selectedGroup={selectedGroup}
            selectedGroupId={selectedGroup?.id}
            setAddUsersDia={setAddUsersDia}
            getGroupUsers={getGroupUsers}
            selectedWorkspaceId={selectedWorkspaceId}
            selectedFolderId={selectedFolderId}
            selectedType={selectedType}
          />
        </TabPanel>
      </TabView>
    </Dialog>
  );
};
