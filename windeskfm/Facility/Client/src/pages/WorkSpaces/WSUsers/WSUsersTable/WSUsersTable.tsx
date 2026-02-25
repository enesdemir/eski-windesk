import React, { useState, useMemo } from "react";
import { useTranslation } from "react-i18next";

import { SignumDeleteDialog, SignumToolbar } from "@/components/SignumComponents";
import useToast from "@/hooks/useToast";
import { useLazyParams } from "@/hooks/useLazyParams";
import { ILazyParams, ITableProps } from "@/interfaces/signumTable";
import SignumTable from "@/components/SignumTable/SignumTable";
import useTable from "@/hooks/useTable";
import { useWorkSpacesUsersReferenceIDsQuery } from "@/graphql/queries/workorder/workspaceUsers.queries.general.hooks";
import { useGetUsersWithoutWorkspacesByIdQuery } from "@/graphql/queries/user/userGetAllWithoutWorkspaces.general.hooks";
import { WorkSpaceGroupsQuery, WorkSpacesUsersReferenceIDsQuery } from "@/graphql/types/workorder.generalTypes";
import WorkspaceUsersService from "@/services/workspaceUsers";
import { GetUsersWithoutWorkspacesByIdQuery } from "@/graphql/types/user.generalTypes";
import { columns } from "./wsUsers.column";
import { SortDirection } from "@/Enums/Common/common.enum";
import { FilterType } from "@/Enums/Common/common.enum";
import { useAppSelector } from "@/app/hook";
import { uniqArray } from "@/utils/array.utils";
import { AllUserTable } from "../AllUserTable/AllUserTable";
import { WSUserGroupsTable } from "../WSUserGroupsTable/WSUserGroupsTable";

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

export const WSUsersTable = React.forwardRef(({ selectedWorkspaceId, refresh, setRefreshThisPage }: Params) => {
  const { t } = useTranslation(["common"]);
  const { toast } = useToast();
  const [delDia, setDelDia] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(false);
  const [selectedItem, setSelectedItem] = useState<GetUsersWithoutWorkspacesByIdQuery["users"][0]["parentOfUsers"][0]>(
    {} as GetUsersWithoutWorkspacesByIdQuery["users"][0]["parentOfUsers"][0],
  );
  const [editableId, setEditableId] = useState<number | undefined | null>(null);
  const [formDia, setFormDia] = useState<boolean>(false);
  const [showUserGroupsDia, setShowUserGroupsDia] = useState(false);
  const [showAllUsersDia, setShowAllUsersDia] = useState(false);
  const auth = useAppSelector((state) => state.auth);

  const { lazyParams, setLazyParams } = useLazyParams({ sortFieldParams: "username", sortTypeParams: "ASC" });
  const escapeRegExp = (str: string): string => str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

  const handleEdit = (rowData: WorkSpaceGroupsQuery["workSpaces"][0]["usingWorkspaceAsUserGroupUserGroups"][0]) => {
    setEditableId(rowData.id);
    setFormDia(true);
  };

  const handleFormClose = () => {
    setEditableId(null);
    setFormDia(false);
  };

  const handleFormSubmit = () => {
    setEditableId(null);
    tableContext.refetch();
  };

  const handleUserGroups = () => {
    setShowUserGroupsDia(true);
  };

  const {
    data: wsUsers,
    loading: wsUsersLoading,
    error: wsUsersError,
    refetch: wsUsersRefetch,
  } = useWorkSpacesUsersReferenceIDsQuery({
    variables: {
      where: {
        id: +selectedWorkspaceId,
        isDeleted: false,
      },
      hasMemberUsersConnectionWhere2: {
        edge: {
          isDeleted: false,
        },
      },
    },
  });

  const getReferenceIds = (wsUsers: WorkSpacesUsersReferenceIDsQuery) => {
    return wsUsers?.workSpaces?.flatMap((workspace) =>
      workspace?.hasMemberUsersConnection?.edges?.map((edge) => edge?.node?.referenceId),
    );
  };

  const wsUserReferenceIds = useMemo(
    () => uniqArray(getReferenceIds(wsUsers ?? ({} as WorkSpacesUsersReferenceIDsQuery))),
    [wsUsers],
  );

  const tableProps: ITableProps = {
    lazy: true,
    paginator: true,
    removableSort: true,
    actionColumns: {
      show: true,
      setSelectedItem: setSelectedItem,
      handleUserGroups: handleUserGroups,
      handleDelete: () => setDelDia(true),
    },
    isGeneralSearch: true,
  };

  const wsUserMapper = (data: GetUsersWithoutWorkspacesByIdQuery) => {
    if (!data?.users?.[0]?.parentOfUsers?.length) {
      return { data: [], totalCount: 0 };
    }
    let wsAddableUsers = {
      data: data.users?.[0]?.parentOfUsers,
      totalCount: data?.users?.[0]?.parentOfUsersAggregate?.count,
    };
    return wsAddableUsers;
  };

  const tableContext = useTable({
    columns,
    dataMapper: wsUserMapper,
    query: useGetUsersWithoutWorkspacesByIdQuery,
    queryContext: {
      variables: {
        where: {
          isDeleted: false,
          realm: auth?.auth?.realm,
        },
        parentOfUsersWhere2: {
          isDeleted: false,
          referenceId_IN: wsUserReferenceIds,
          OR: [
            {
              isSystemUser: false,
            },
            {
              isSystemUser: null,
            },
          ],
        },
        parentOfUsersAggregateWhere2: {
          isDeleted: false,
          referenceId_IN: wsUserReferenceIds,
          OR: [
            {
              isSystemUser: false,
            },
            {
              isSystemUser: null,
            },
          ],
        },
      },
      skip: wsUserReferenceIds !== undefined ? false : true,
    },
    onOptions: (params: ILazyParams) => {
      return {
        options: {
          limit: params.rows,
          offset: params.first,
          sort: [
            params.sortField !== null
              ? {
                  [`${params.sortField}`]: params.sortOrder === 1 ? SortDirection.Asc : SortDirection.Desc,
                }
              : {},
          ],
        },
      };
    },
    onGlobalFilter: (searchValue: string, searchField: string[]) => {
      const query = searchField.map((field) => {
        return { [`${field}_${FilterType.Matches}`]: `(?i).*${escapeRegExp(searchValue)}.*` };
      });

      return {
        parentOfUsersWhere2: {
          AND: [
            {
              OR: query,
            },
            {
              OR: [{ isSystemUser: false }, { isSystemUser: null }],
            },
          ],
        },
        parentOfUsersAggregateWhere2: {
          AND: [
            {
              OR: query,
            },
            {
              OR: [{ isSystemUser: false }, { isSystemUser: null }],
            },
          ],
        },
      };
    },
    lazyParams,
    setLazyParams,
    tableProps,
  });

  const handleDelete = async () => {
    let deletedUsers: UserInterface = { userIdArray: [{ id: "" }] };

    if (delDia) {
      deletedUsers = {
        userIdArray: [{ id: selectedItem?.referenceId }],
      };
    }

    setLoading(true);
    await WorkspaceUsersService.removeUserFromWorkspace(deletedUsers, selectedWorkspaceId)
      .then((response) => {
        setLoading(false);
        setDelDia(false);
        wsUsersRefetch && wsUsersRefetch();

        toast?.current?.show({
          severity: "success",
          summary: t("Successful"),
          detail: delDia ? t("User deleted successfully") : t("Users deleted successfully"),
          life: 3000,
        });
      })
      .catch((error) => {
        toast?.current?.show({
          severity: "error",
          summary: t("Error"),
          detail: error.response ? error.response.data.message : error.message,
          life: 3000,
        });
        setDelDia(false);
        setLoading(false);
      });
  };

  return (
    <>
      <SignumToolbar handleAdd={() => setShowAllUsersDia(true)} />

      <div className="grid crud-demo">
        <div className="col-12">
          <SignumTable registerTable={tableContext} />
        </div>

        <SignumDeleteDialog
          delDia={delDia}
          handleDeleteItem={handleDelete}
          setDelDia={setDelDia}
          itemName={selectedItem?.username ?? ""}
          loading={loading}
        />

        {showAllUsersDia && (
          <AllUserTable
            showAllUsersDia={showAllUsersDia}
            setShowAllUsersDia={setShowAllUsersDia}
            selectedWorkspaceId={selectedWorkspaceId}
            wsUsersRefetch={wsUsersRefetch}
          />
        )}
        {showUserGroupsDia && (
          <WSUserGroupsTable
            showUserGroupsDia={showUserGroupsDia}
            setShowUserGroupsDia={setShowUserGroupsDia}
            selectedWorkspaceId={selectedWorkspaceId}
            selectedUser={selectedItem}
          />
        )}
      </div>
    </>
  );
});
