import React, { useEffect, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";

import { SignumDeleteDialog, SignumGeneralDialog, SignumToolbar } from "@/components/SignumComponents";
import useToast from "@/hooks/useToast";
import AdminService, {
  ContainerType,
  OperationalType,
  ProcessType,
  RemoveUserForWorkspaceGroupParams,
  SetUserAsAdminForWorkspaceGroupParams
} from "@/services/admin";
import { useLazyParams } from "@/hooks/useLazyParams";
import { ILazyParams, ITableProps } from "@/interfaces/signumTable";
import useTable from "@/hooks/useTable";
import { useUsersRelatedGroupsInfoQuery, useWorkSpaceGropUserReferenceIdsQuery } from "@/graphql/queries/workorder/workSpaceGroups.queries.general.hooks";
import { columns } from "./workspaceGroupUsers.column";
import { useAppSelector } from "@/app/hook";
import { uniqArray } from "@/utils/array.utils";
import SignumTable from "@/components/SignumTable/SignumTable";
import { WorkspaceGroupUserAddTable } from "../WorkspaceGroupUserAddTable/WorkspaceGroupUserAddTable";
import { WorkSpaceGropUserReferenceIdsQuery, WorkSpaceGroupsQuery, WorkSpacesGroupsWithRelationsQuery } from "@/graphql/types/workorder.generalTypes";
import { GetUsersWithoutWorkspacesByIdQuery } from "@/graphql/types/user.generalTypes";
import { useSocketListener } from "@/socket/useSocketListener";
import { SocketTypeEnum } from "@/socket/socket.type.enum";
import { SortDirection } from "@/Enums/Common/common.enum";
import { FilterType } from "@/Enums/Common/common.enum";
import { useGetUsersWithoutWorkspacesByIdQuery } from "@/graphql/queries/user/userGetAllWithoutWorkspaces.general.hooks";



interface Params {
  selectedGroup: WorkSpacesGroupsWithRelationsQuery["workSpaces"][0]["usingWorkspaceAsUserGroupUserGroupsConnection"]["edges"][0]["node"];
  showGroupUsersDia: boolean;
  setShowGroupUsersDia: React.Dispatch<React.SetStateAction<boolean>>;
  selectedWorkspaceId: string;
}

export const WorkspaceGroupUsersTable = ({
  showGroupUsersDia,
  setShowGroupUsersDia,
  selectedWorkspaceId,
  selectedGroup,
}: Params) => {
  const { t } = useTranslation(["common"]);
  const { toast } = useToast();
  const [delDia, setDelDia] = useState<boolean>(false);
  const [delAllDia, setDelAllDia] = useState<boolean>(false);
  const [selectedItem, setSelectedItem] = useState<GetUsersWithoutWorkspacesByIdQuery["users"][0]["parentOfUsers"][0]>(
    {} as GetUsersWithoutWorkspacesByIdQuery["users"][0]["parentOfUsers"][0],
  );
  const [editableId, setEditableId] = useState<number | undefined | null>(null);
  const [formDia, setFormDia] = useState<boolean>(false);
  const [showUserAddToGroupDialog, setShowUserAddToGroupDialog] = useState(false);
  const auth = useAppSelector((state) => state.auth);
  const [loadingRest, setLoadingRest] = useState<boolean>(false);

  const { lazyParams, setLazyParams } = useLazyParams({ sortFieldParams: "username", sortTypeParams: "ASC" });

  const removeFromGroup = async () => {
    let params: RemoveUserForWorkspaceGroupParams = {
      userIdArray: [{ id: selectedItem.referenceId }],
      groupId: selectedGroup?.referenceId,
      containerId: +selectedWorkspaceId,
      containerType: ContainerType.WorkSpace,
      processType: ProcessType.Delete,
    };
    setLoadingRest(true);
    await AdminService.removeUsersFromWorkspaceGroup(params)
      .then(async (res) => {
        toast?.current?.show({
          severity: "success",
          summary: t("Successful"),
          detail: t("User") + " " + selectedItem?.username + " " + t("remove from the group successfully"),
          life: 3000,
        });

        refetch();
        setDelDia(false);
        setLoadingRest(false);
      })
      .catch((err) => {
        toast?.current?.show({
          severity: "error",
          summary: t("Error"),
          detail: err.response ? err.response.data.message : err.message,
          life: 3000,
        });
        setLoadingRest(false);
        setDelDia(false);
      });
  };


  const setAsGroupAdmin = async () => {
    let params: SetUserAsAdminForWorkspaceGroupParams = {
      userIdArray: [{ id: selectedItem.referenceId }],
      groupId: selectedGroup?.referenceId,
      processType: ProcessType.Add,
    };
    setLoadingRest(true);
    await AdminService.setUserAsAdminForWorkspaceGroup(params)
      .then(async (res) => {
        toast?.current?.show({
          severity: "success",
          summary: t("Successful"),
          detail: t("User") + " " + selectedItem?.username + " " + t("added to group as admin successfully"),
          life: 3000,
        });
        filteredUsersRefetch();
        tableContext.refetch();
        setDelDia(false);
        setLoadingRest(false);
      })
      .catch((err) => {
        toast?.current?.show({
          severity: "error",
          summary: t("Error"),
          detail: err.response ? err.response.data.message : err.message,
          life: 3000,
        });
        setLoadingRest(false);
      });
  };

  const cancelGroupAdmin = async () => {
    let params: SetUserAsAdminForWorkspaceGroupParams = {
      userIdArray: [{ id: selectedItem.referenceId }],
      groupId: selectedGroup?.referenceId,
      processType: ProcessType.Delete,
    };
    setLoadingRest(true);
    await AdminService.setUserAsAdminForWorkspaceGroup(params)
      .then(async (res) => {
        toast?.current?.show({
          severity: "success",
          summary: t("Successful"),
          detail: t("User") + " " + selectedItem?.username + " " + t("'s group admin role canceled successfully"),
          life: 3000,
        });
        filteredUsersRefetch();
        tableContext.refetch();
        setDelDia(false);
        setLoadingRest(false);
      })
      .catch((err) => {
        toast?.current?.show({
          severity: "error",
          summary: t("Error"),
          detail: err.response ? err.response.data.message : err.message,
          life: 3000,
        });
        setLoadingRest(false);
      });
  };

  const { data, loading, error, refetch } = useWorkSpaceGropUserReferenceIdsQuery({
    variables: {
      where: {
        id: +selectedWorkspaceId,
        isDeleted: false,
      },
      usingWorkspaceAsUserGroupUserGroupsWhere2: {
        isDeleted: false,
        id: selectedGroup.id,
      },
      hasMemberUsersConnectionWhere2: {
        edge: {
          isDeleted: false,
        },
      },
    },
  });

  const getReferenceIds = (users: WorkSpaceGropUserReferenceIdsQuery) => {
    return users?.workSpaces?.flatMap((workspace) =>
      workspace?.usingWorkspaceAsUserGroupUserGroups?.flatMap((userGroup) =>
        userGroup?.hasMemberUsersConnection?.edges?.map((edge) => edge?.node?.referenceId),
      ),
    );
  };

  const wsGroupsUserReferenceIds = useMemo(
    () => uniqArray(getReferenceIds(data ?? ({} as WorkSpaceGropUserReferenceIdsQuery))),
    [data],
  );

  const tableProps: ITableProps = {
    lazy: true,
    paginator: true,
    removableSort: true,
    actionColumns: {
      show: true,
      setSelectedItem: setSelectedItem,
      removeFromGroup: () => setDelDia(true),
      setAsGroupAdmin: setAsGroupAdmin,
      cancelGroupAdmin: cancelGroupAdmin
    },
    isGeneralSearch: true,
    loading: loading || loadingRest,
  };

  const {
        data: filteredUsers,
        loading: filteredUsersLoading,
        error: filteredUsersError,
        refetch: filteredUsersRefetch,
      } = useUsersRelatedGroupsInfoQuery({
          variables: {
            where: {
              isDeleted: false,
              isCanceled:false,
              referenceId: selectedGroup?.referenceId
            },
             hasGroupAdminUsersConnectionWhere: {
              node: {
                isCanceled:false,
                isDeleted:false
              },
              edge: {
                isDeleted: false,
                isCanceled:false
              }
            
            }
          }
      });

         

   const wsGroupUserMapper = (data: GetUsersWithoutWorkspacesByIdQuery) => {
    
    if (!data?.users?.[0]?.parentOfUsers?.length) {
      return { data: [], totalCount: 0 };
    }
    let wsGroupUsers = {
      data: data?.users?.[0]?.parentOfUsers,
      totalCount: data?.users?.[0]?.parentOfUsersAggregate?.count,
    };

    for (let i in wsGroupUsers?.data) {
       let user =  wsGroupUsers?.data[i];
       user.isGroupAdmin = false;
     }

   if (filteredUsers && filteredUsers?.userGroupVirtualWorkSpaces?.[0]?.hasGroupAdminUsersConnection?.edges?.length > 0) {
    for (let i in wsGroupUsers?.data) {
      let user =  wsGroupUsers?.data[i];
          filteredUsers?.userGroupVirtualWorkSpaces?.[0]?.hasGroupAdminUsersConnection?.edges?.forEach((fUser) => {
          if (fUser?.node?.referenceId == user?.referenceId) {
            user.isGroupAdmin = true;
          }
        })
      } 
   }
   
    console.log("wsGroupUsers ======================== ", wsGroupUsers);
    return wsGroupUsers;
  };
 
   

  const tableContext = useTable({
    columns,
    dataMapper: wsGroupUserMapper,
    query: useGetUsersWithoutWorkspacesByIdQuery,
    queryContext: {
      variables: {
        where: {
          isDeleted: false,
          realm: auth?.auth?.realm,
        },
        parentOfUsersWhere2: {
          isDeleted: false,
          referenceId_IN: wsGroupsUserReferenceIds,
          OR: [
            {
              isSystemUser:false
            },
             {
              isSystemUser:null 
            }
          ]
        },
        parentOfUsersAggregateWhere2: {
          isDeleted: false,
          referenceId_IN: wsGroupsUserReferenceIds,
          OR: [
            {
              isSystemUser:false
            },
             {
              isSystemUser:null 
            }
          ]
        },
      },
      skip: wsGroupsUserReferenceIds !== undefined ? false : true,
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

  useSocketListener(SocketTypeEnum.WorkSpace_Group_Users_Refetch, () => {
    refetch();
    setLoadingRest(false);
    setDelDia(false);
  });

  // Refetch when modal opens
  useEffect(() => {
    if (showGroupUsersDia) {
      refetch();
      tableContext.refetch();
    }
  }, [showGroupUsersDia, selectedGroup?.id]);

  return (
    <>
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
        <div className="grid crud-demo">
          <div className="col-12">
            <SignumTable registerTable={tableContext} />
          </div>
        </div>
        {(delDia === true || delAllDia === true) && (
          <SignumDeleteDialog
            delDia={delDia}
            setDelDia={setDelDia}
            handleDeleteItem={removeFromGroup}
            itemName={selectedItem?.username ?? ""}
            delAllDia={delAllDia}
            setDelAllDia={setDelAllDia}
            loading={loadingRest}
          />
          
        )} 





        {showUserAddToGroupDialog && (
          <WorkspaceGroupUserAddTable
            addUsersDia={showUserAddToGroupDialog}
            setAddUsersDia={setShowUserAddToGroupDialog}
            selectedGroup={selectedGroup}
            selectedWorkspaceId={selectedWorkspaceId}
            wsGroupsUserReferenceIds={wsGroupsUserReferenceIds}
            refetch={refetch}
            loadingRest={loadingRest}
            setLoadingRest={setLoadingRest}
          />
        )}
      </SignumGeneralDialog>
    </>
  );
};
