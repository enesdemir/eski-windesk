import React, { useEffect, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";

import AdminService, {
  ContainerType,
  OperationalType,
  ProcessType,
  RemoveUserForWorkspaceGroupParams,
} from "@/services/admin";
import { SignumDeleteDialog, SignumGeneralDialog, SignumToolbar } from "@/components/SignumComponents";
import useToast from "@/hooks/useToast";
import { useLazyParams } from "@/hooks/useLazyParams";
import { ILazyParams, ITableProps } from "@/interfaces/signumTable";
import useTable from "@/hooks/useTable";
import { useWsUserGroupsQuery } from "@/graphql/queries/workorder/workSpaceGroups.queries.general.hooks";
import { WorkSpaceGroupsQuery } from "@/graphql/types/workorder.generalTypes";
import { columns } from "./wsUserGroupsTable.column";
import { useAppSelector } from "@/app/hook";
import SignumTable from "@/components/SignumTable/SignumTable";
import { GetUsersWithoutWorkspacesByIdQuery } from "@/graphql/types/user.generalTypes";
import { SortDirection } from "@/Enums/Common/common.enum";
import { FilterType } from "@/Enums/Common/common.enum";
import { AllGroupTable } from "../AllGroupTable/AllGroupTable";

interface Params {
  selectedUser: GetUsersWithoutWorkspacesByIdQuery["users"][0]["parentOfUsers"][0];
  showUserGroupsDia: boolean;
  setShowUserGroupsDia: React.Dispatch<React.SetStateAction<boolean>>;
  selectedWorkspaceId: string;
}

export const WSUserGroupsTable = ({
  showUserGroupsDia,
  setShowUserGroupsDia,
  selectedWorkspaceId,
  selectedUser,
}: Params) => {
  const { t } = useTranslation(["common"]);
  const { toast } = useToast();
  const [delDia, setDelDia] = useState<boolean>(false);
  const [delAllDia, setDelAllDia] = useState<boolean>(false);
  const [selectedItem, setSelectedItem] = useState<
    WorkSpaceGroupsQuery["workSpaces"][0]["usingWorkspaceAsUserGroupUserGroups"][0]
  >({} as WorkSpaceGroupsQuery["workSpaces"][0]["usingWorkspaceAsUserGroupUserGroups"][0]);
  const [editableId, setEditableId] = useState<number | undefined | null>(null);
  const [formDia, setFormDia] = useState<boolean>(false);
  const [showUserAddToGroupDia, setShowUserAddToGroupDia] = useState(false);
  const auth = useAppSelector((state) => state.auth);
  const [loading, setLoading] = useState<boolean>(false);

  const { lazyParams, setLazyParams } = useLazyParams({ sortFieldParams: "name", sortTypeParams: "ASC" });

  const handleDelete = async () => {
    let params: RemoveUserForWorkspaceGroupParams = {
      userIdArray: [{ id: selectedUser.referenceId }],
      groupId: selectedItem?.referenceId,
      containerId: +selectedWorkspaceId,
      containerType: ContainerType.WorkSpace,
      processType: ProcessType.Delete,
    };
    setLoading(true);
    await AdminService.removeUsersFromWorkspaceGroup(params)
      .then(async (res) => {
        toast?.current?.show({
          severity: "success",
          summary: t("Successful"),
          detail: t("User") + " " + selectedUser?.username + " " + t("deleted from the group successfully"),
          life: 3000,
        });

        tableContext.refetch();
        setDelDia(false);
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

  const tableProps: ITableProps = {
    lazy: true,
    paginator: true,
    removableSort: true,
    actionColumns: {
      show: true,
      setSelectedItem: setSelectedItem,
      handleDelete: () => setDelDia(true),
    },
    isGeneralSearch: false,
  };

  const wsUserGroupsMapper = (data: any) => {
    if (!data?.workSpaces?.[0]?.usingWorkspaceAsUserGroupUserGroups?.length) {
      return { data: [], totalCount: 0 };
    }
    let wsUserGroups = {
      data: data.workSpaces[0].usingWorkspaceAsUserGroupUserGroups.map((group: any) => ({
        id: group.id,
        name: group.name,
        referenceId: group.referenceId,
      })),
      totalCount: data?.workSpaces?.[0]?.usingWorkspaceAsUserGroupUserGroupsConnection?.totalCount,
    };
    return wsUserGroups;
  };

  const tableContext = useTable({
    columns,
    dataMapper: wsUserGroupsMapper,
    query: useWsUserGroupsQuery,
    queryContext: {
      variables: {
        where: {
          id: +selectedWorkspaceId,
          isDeleted: false,
        },
        usingWorkspaceAsUserGroupUserGroupsWhere2: {
          hasMemberUsersConnection_SOME: {
            node: {
              referenceId: selectedUser?.referenceId,
            },
            edge: {
              isDeleted: false,
            },
          },
          isDeleted: false,
        },
        usingWorkspaceAsUserGroupUserGroupsConnectionWhere2: {
          node: {
            hasMemberUsersConnection_SOME: {
              node: {
                referenceId: selectedUser?.referenceId,
              },
              edge: {
                isDeleted: false,
              },
            },
            isDeleted: false,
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
        return { [`${field}_${FilterType.Contains}`]: searchValue };
      });

      return {
        parentOfUsersWhere2: {
          OR: query,
        },
        parentOfUsersAggregateWhere2: {
          OR: query,
        },
      };
    },
    lazyParams,
    setLazyParams,
    tableProps,
  });

  return (
    <>
      <SignumGeneralDialog
        title={selectedUser?.username + " " + t("Groups")}
        show={showUserGroupsDia}
        setShow={setShowUserGroupsDia}
        dialogStyle={{ width: "50vw" }}
        onHide={() => {
          setShowUserGroupsDia(false);
        }}
      >
        <SignumToolbar addTitle={t("Add User To Group")} handleAdd={() => setShowUserAddToGroupDia(true)} />
        <div className="grid crud-demo">
          <div className="col-12">
            <SignumTable registerTable={tableContext} />
          </div>
        </div>
        {(delDia === true || delAllDia === true) && (
          <SignumDeleteDialog
            delDia={delDia}
            setDelDia={setDelDia}
            handleDeleteItem={handleDelete}
            itemName={selectedItem?.name ?? ""}
            delAllDia={delAllDia}
            setDelAllDia={setDelAllDia}
            loading={loading}
          />
        )}

        {showUserAddToGroupDia && (
          <AllGroupTable
            showUserAddToGroupDia={showUserAddToGroupDia}
            setShowUserAddToGroupDia={setShowUserAddToGroupDia}
            selectedWorkspaceId={selectedWorkspaceId}
            selectedUser={selectedUser}
            userGroups={tableContext?.memoizedData}
            groupsRefetch={tableContext?.refetch}
          />
        )}
      </SignumGeneralDialog>
    </>
  );
};
