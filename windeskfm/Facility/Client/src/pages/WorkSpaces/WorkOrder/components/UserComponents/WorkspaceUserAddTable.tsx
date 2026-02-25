import React, { useEffect, useMemo, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import useToast from "../../../../../hooks/useToast";
import WorkspaceUsersService from "../../../../../services/workspaceUsers";
import { SignumDataTable, SignumGeneralDialog } from "../../../../../components/SignumComponents";
import { Column } from "primereact/column";
import { useWorkSpacesUsersReferenceIDsQuery } from "../../../../../graphql/queries/workorder/workspaceUsers.queries.general.hooks";
import {
  useGetAllUsersLazyQuery,
  useGetAllUsersQuery,
} from "../../../../../graphql/queries/user/userGetAll.queries.general.hooks";
import { InputText } from "primereact/inputtext";
import { SortDirection } from "../../../../../graphql/generalTypes";

interface Params {
  selectedWorkspaceId?: any;
  getUsers: () => void;
  showUserAddDialog: boolean;
  setShowUserAddDialog: React.Dispatch<React.SetStateAction<boolean>>;
  shouldRefetchSavedUserIDsToWorkspace: boolean;
  setShouldRefetchSavedUserIDsToWorkspace: React.Dispatch<React.SetStateAction<boolean>>;
}

export const WorkspaceUserAddTable = React.forwardRef(
  (
    {
      selectedWorkspaceId,
      getUsers,
      showUserAddDialog,
      setShowUserAddDialog,
      shouldRefetchSavedUserIDsToWorkspace,
      setShouldRefetchSavedUserIDsToWorkspace,
    }: Params,
    ref: any,
  ) => {
    const { toast } = useToast();
    const { t } = useTranslation(["common"]);
    const [users, setUsers] = useState<any[]>([]);
    const [selectedUsers, setSelectedUsers] = useState<any[]>([]);
    const [totalRecords, setTotalRecords] = useState<any>(0);
    const [searchKey, setSearchKey] = useState("");
    const [isSortable, setIsSortable] = useState<boolean>(true);
    const dtRef = useRef<any>(null);
    const [addDia, setAddDia] = useState<boolean>(false);
    const [mappedUsers, setMappedUsers] = useState<any[]>([]);
    const [filteredUsers, setFilteredUsers] = useState<any[]>([]);
    const escapeRegExp = (str: string): string => str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

    const [lazyParams, setLazyParams] = useState({
      first: 0,
      rows: 10,
      page: 0,
      orderByColumn: ["name"],
      sortField: "createdAt",
      sortOrder: 1,
      filters: {},
    });
    const [loading, setLoading] = useState<boolean>(false);

    const {
      data: addedUsersToWorkspaceData,
      loading: addedUsersToWorkspaceLoading,
      error: addedUsersToWorkspaceError,
      refetch: refetchAddedUsersToWorkspace,
    } = useWorkSpacesUsersReferenceIDsQuery({
      variables: {
        where: {
          id: +selectedWorkspaceId, // workSpaceId,
          isDeleted: false,
          hasMemberUsersConnection_SOME: {
            edge: {
              isDeleted: false,
            },
          },
        },
        hasMemberUsersConnectionWhere2: {
          edge: {
            isDeleted: false,
          },
          node: {
            isDeleted: false,
          },
        },
      },
    });
    // Initialize an array to store mapped data
    // Assuming addedUsersToWorkspaceData is of type WorkSpacesUsersReferenceIDsQuery | undefined
    const mappedDataArray: { name: string; referenceId: string }[] = [];

    if (addedUsersToWorkspaceData && addedUsersToWorkspaceData.workSpaces) {
      addedUsersToWorkspaceData.workSpaces.forEach((workspace) => {
        if (workspace?.hasMemberUsersConnection && workspace?.hasMemberUsersConnection?.edges) {
          workspace?.hasMemberUsersConnection?.edges?.forEach((edge) => {
            if (edge?.node && edge?.node?.name && edge?.node?.referenceId) {
              const { name, referenceId } = edge?.node;
              mappedDataArray.push({ name, referenceId });
            }
          });
        }
      });
    }

    useEffect(() => {
      if (shouldRefetchSavedUserIDsToWorkspace) {
        refetchAddedUsersToWorkspace();
        setShouldRefetchSavedUserIDsToWorkspace(false);
      }
    }, [shouldRefetchSavedUserIDsToWorkspace]);

    //-------------------------------------Get All Users
    const {
      data: allUsersData,
      loading: allUsersDataLoading,
      error: allUsersDataError,
      refetch: allUsersDataRefetch,
    } = useGetAllUsersQuery({
      variables: {
        options: {
          limit: lazyParams.rows,
          offset: lazyParams.first,
          sort: [
            {
              username: "ASC" as SortDirection,
            },
          ],
        },
        where: {
          ...(searchKey
            ? {
                OR: [
                  { username_MATCHES: `(?i).*${escapeRegExp(searchKey)}.*` },

                  { firstName_MATCHES: `(?i).*${escapeRegExp(searchKey)}.*` },

                  { lastName_MATCHES: `(?i).*${escapeRegExp(searchKey)}.*` },
                ],
              }
            : {}),
        },
        parentOfUsersAggregateWhere2: {
          ...(searchKey
            ? {
                OR: [
                  { username_MATCHES: `(?i).*${escapeRegExp(searchKey)}.*` },

                  { firstName_MATCHES: `(?i).*${escapeRegExp(searchKey)}.*` },

                  { lastName_MATCHES: `(?i).*${escapeRegExp(searchKey)}.*` },
                ],
              }
            : {}),
        },
      },
    });

    useEffect(() => {
      if (allUsersDataRefetch) {
        allUsersDataRefetch();
      }
    }, [lazyParams, searchKey]);

    useEffect(() => {
      if (allUsersData) {
        const mappedUsersData = allUsersData.usersMains.reduce((acc: any[], usersMain: any) => {
          return [
            ...acc,
            ...usersMain.parentOfUsers.map((parentUser: any) => ({
              firstName: parentUser.firstName,
              id: parentUser.id,
              lastName: parentUser.lastName,
              referenceId: parentUser.referenceId,
              username: parentUser.username,
            })),
          ];
        }, []);
        setMappedUsers(mappedUsersData);
      }
    }, [allUsersData]);

    // Now you have the mapped data saved in the mappedUsers array
    //-------------------------------------End of Get All Users

    const onSubmit = async () => {
      const selectedUsersIds = selectedUsers.map((user) => {
        return { id: user?.referenceId };
      });

      let newUsers = {
        userIdArray: selectedUsersIds,
      };

      setLoading(true);
      await WorkspaceUsersService.addUserToWorkspace(newUsers, selectedWorkspaceId)
        .then(async (response) => {
          getUsers();
          refetchAddedUsersToWorkspace();
          setLoading(false);
          setShowUserAddDialog(false);
          setSelectedUsers([]);
          toast?.current?.show({
            severity: "success",
            summary: t("Successful"),
            detail: t("User Added To Workspace Successfully"),
            life: 3000,
          });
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

    const handleSearchInputChange = (event: React.ChangeEvent<HTMLInputElement>) => {
      setSearchKey(event.target.value);
    };

    const onPage = (event: any) => {
      setLazyParams(event);
    };
    const onSort = (event: any) => {
      setLazyParams(event);
    };

    const isSelectable = (data: any) => {
      if (mappedDataArray.map((data) => data.referenceId).includes(data.referenceId)) {
        return false;
      } else return true;
    };

    const isRowSelectable = (event: any) => (event.data ? isSelectable(event.data) : true);

    const rowClassName = (data: any) => (isSelectable(data) ? "" : "p-disabled");

    const handleSearchReset = () => {
      setSearchKey(""); // Reset the search input
      allUsersDataRefetch(); // Call allUsersDataRefetch separately

      // Update the state separately
      setLazyParams({
        first: 0,
        rows: 10,
        page: 0,
        sortField: "createdAt",
        sortOrder: 1,
        filters: {},
        orderByColumn: ["name"],
      });
    };
    const countTemplate = () => {
      const counts = t("Showing {first} to {last} of {totalRecords} records");
      return allUsersDataLoading === true ? "Loading..." : counts;
    };
    return (
      <SignumGeneralDialog
        show={showUserAddDialog}
        setShow={setShowUserAddDialog}
        title={t("Add Users To Workspace")}
        handleSubmit={() => {
          onSubmit();
        }}
        submitButtonLoading={loading}
        onHide={() => {
          handleSearchReset(); // Reset the search input

          setSelectedUsers([]);
          setTotalRecords(0);
        }}
      >
        <div className="p-input-icon-left mb-3">
          <i className="pi pi-search"></i>
          <InputText type="search" onChange={handleSearchInputChange} placeholder={t("Search")} />
        </div>
        <SignumDataTable
          value={mappedUsers}
          paginator={true}
          rows={lazyParams.rows}
          rowsPerPageOptions={[10, 25, 50]}
          tableStyle={{ minWidth: "50rem" }}
          onSort={onSort}
          onPage={onPage}
          first={lazyParams.first}
          totalRecords={allUsersData?.usersMains[1]?.parentOfUsersAggregate?.count}
          lazy
          loading={allUsersDataLoading}
          selectionMode="multiple"
          selection={selectedUsers}
          onSelectionChange={(e: any) => {
            setSelectedUsers(e.value);
          }}
          currentPageReportTemplate={countTemplate()}
          metaKeySelection={false}
          isActionBodyTemplatePassive
          rowClassName={rowClassName || undefined}
          isDataSelectable={isRowSelectable || null} //note this may not effect the row selection, todo: check
        >
          <Column field="firstName" header={t("First Name")} />
          <Column field="lastName" header={t("Last Name")} />
          <Column field="username" header={t("User Name")} />
        </SignumDataTable>
      </SignumGeneralDialog>
    );
  },
);
