import React, { useEffect, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";

import { SignumDeleteDialog, SignumGeneralDialog, SignumToolbar } from "@/components/SignumComponents";
import useToast from "@/hooks/useToast";
import AdminService, {
  ContainerType,
  OperationalType,
  ProcessType,
  RemoveUserForWorkspaceGroupParams,
} from "@/services/admin";
import { useLazyParams } from "@/hooks/useLazyParams";
import { ILazyParams, ITableProps } from "@/interfaces/signumTable";
import useTable from "@/hooks/useTable";
import { useGetUsersWithoutWorkspacesByIdLazyQuery } from "@/graphql/queries/user/userGetAllWithoutWorkspaces.general.hooks";
import { columns } from "./folderProjectGroupUsers.column";
import { useAppSelector } from "@/app/hook";
import SignumTable from "@/components/SignumTable/SignumTable";
import { FolderProjectGroupUserAddTable } from "../FolderProjectGroupUserAddTable/FolderProjectGroupUserAddTable";
import {
  FolderGroupUserReferenceIdsQuery,
  ProjectGroupUserReferenceIdsQuery,
  WorkSpaceGroupsQuery,
} from "@/graphql/types/workorder.generalTypes";
import { GetUsersWithoutWorkspacesByIdQuery } from "@/graphql/types/user.generalTypes";
import {
  useFolderGroupUserReferenceIdsQuery,
  useProjectGroupUserReferenceIdsQuery,
} from "@/graphql/queries/workorder/folderProject.queries.general.hooks";
import { useSocketListener } from "@/socket/useSocketListener";
import { SocketTypeEnum } from "@/socket/socket.type.enum";
import { SortDirection } from "@/Enums/Common/common.enum";
import { FilterType } from "@/Enums/Common/common.enum";

interface Params {
  selectedGroup: any;
  showGroupUsersDia: boolean;
  setShowGroupUsersDia: React.Dispatch<React.SetStateAction<boolean>>;
  selectedWorkspaceId: string;
  selectedFolderProjectId: string;
  selectedType: string;
}

export const FolderProjectGroupUsersTable = ({
  showGroupUsersDia,
  setShowGroupUsersDia,
  selectedWorkspaceId,
  selectedFolderProjectId,
  selectedGroup,
  selectedType,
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

  const { lazyParams, setLazyParams } = useLazyParams();

  const handleDelete = async () => {
    let params: RemoveUserForWorkspaceGroupParams = {
      userIdArray: [{ id: selectedItem.referenceId }],
      groupId: selectedGroup?.referenceId,
      containerId: +selectedFolderProjectId,
      containerType: selectedType === ContainerType.Folder ? ContainerType.Folder : ContainerType.Project,
      processType: ProcessType.Delete,
    };
    setLoadingRest(true);
    await AdminService.removeUsersFromWorkspaceGroup(params)
      .then(async (res) => {
        toast?.current?.show({
          severity: "success",
          summary: t("Successful"),
          detail: t("User") + " " + selectedItem?.username + " " + t("deleted from the group successfully"),
          life: 3000,
        });
        selectedType === ContainerType.Folder ? folderGroupsUsersRefetch() : projectGroupsUsersRefetch();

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

  // Folder Group Users Reference Ids

  const {
    data: folderGroupsUsers,
    loading: folderGroupsUsersLoading,
    error: folderGroupsUsersError,
    refetch: folderGroupsUsersRefetch,
  } = useFolderGroupUserReferenceIdsQuery({
    variables: {
      where: {
        id: +selectedFolderProjectId,
        isDeleted: false,
      },
      usingFolderAsUserGroupUserGroupsWhere2: {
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

  const getFolderGroupsUserReferenceIds = (users: FolderGroupUserReferenceIdsQuery) => {
    return users?.folders?.flatMap((folder) =>
      folder?.usingFolderAsUserGroupUserGroups?.flatMap((userGroup) =>
        userGroup?.hasMemberUsersConnection?.edges?.map((edge) => edge?.node?.referenceId),
      ),
    );
  };

  const folderGroupsUserReferenceIds = useMemo(
    () => getFolderGroupsUserReferenceIds(folderGroupsUsers ?? ({} as FolderGroupUserReferenceIdsQuery)),
    [folderGroupsUsers],
  );

  // Project Group Users Reference Ids

  const {
    data: projectGroupsUsers,
    loading: projectGroupsUsersLoading,
    error: projectGroupsUsersError,
    refetch: projectGroupsUsersRefetch,
  } = useProjectGroupUserReferenceIdsQuery({
    variables: {
      where: {
        id: +selectedFolderProjectId,
        isDeleted: false,
      },
      usingProjectAsUserGroupUserGroupsWhere2: {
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

  const getProjectGroupsUserReferenceIds = (users: ProjectGroupUserReferenceIdsQuery) => {
    return users?.projects?.flatMap((folder) =>
      folder?.usingProjectAsUserGroupUserGroups?.flatMap((userGroup) =>
        userGroup?.hasMemberUsersConnection?.edges?.map((edge) => edge?.node?.referenceId),
      ),
    );
  };

  const projectGroupsUserReferenceIds = useMemo(
    () => getProjectGroupsUserReferenceIds(projectGroupsUsers ?? ({} as ProjectGroupUserReferenceIdsQuery)),
    [projectGroupsUsers],
  );

  const tableProps: ITableProps = {
    lazy: true,
    paginator: true,
    removableSort: true,
    actionColumns: {
      show: true,
      setSelectedItem: setSelectedItem,
      handleDelete: () => setDelDia(true),
    },
    isGeneralSearch: true,
    loading: folderGroupsUsersLoading || projectGroupsUsersLoading || loadingRest,
  };

  const folderProjectGroupUserMapper = (data: GetUsersWithoutWorkspacesByIdQuery) => {
    if (!data?.users?.[0]?.parentOfUsers?.length) {
      return { data: [], totalCount: 0 };
    }
    let folderProjectGroupUsers = {
      data: data?.users?.[0]?.parentOfUsers,
      totalCount: data?.users?.[0]?.parentOfUsersAggregate?.count,
    };
    return folderProjectGroupUsers;
  };

  const tableContext = useTable({
    columns,
    dataMapper: folderProjectGroupUserMapper,
    query: useGetUsersWithoutWorkspacesByIdLazyQuery,
    queryContext: {
      variables: {
        where: {
          isDeleted: false,
          realm: auth?.auth?.realm,
        },
        parentOfUsersWhere2: {
          isDeleted: false,
          referenceId_IN:
            selectedType === ContainerType.Folder ? folderGroupsUserReferenceIds : projectGroupsUserReferenceIds,
        },
        parentOfUsersAggregateWhere2: {
          isDeleted: false,
          referenceId_IN:
            selectedType === ContainerType.Folder ? folderGroupsUserReferenceIds : projectGroupsUserReferenceIds,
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
                  [`${params.sortField}`]: params.sortOrder === 1 ? SortDirection.Desc : SortDirection.Asc,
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
    selectedType === ContainerType.Folder ? folderGroupsUsersRefetch() : projectGroupsUsersRefetch();
    setLoadingRest(false);
    setDelDia(false);
  });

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
            handleDeleteItem={handleDelete}
            itemName={selectedItem?.username ?? ""}
            delAllDia={delAllDia}
            setDelAllDia={setDelAllDia}
            loading={loadingRest}
          />
        )}

        {showUserAddToGroupDialog && (
          <FolderProjectGroupUserAddTable
            addUsersDia={showUserAddToGroupDialog}
            setAddUsersDia={setShowUserAddToGroupDialog}
            selectedGroup={selectedGroup}
            selectedWorkspaceId={selectedWorkspaceId}
            selectedFolderProjectId={selectedFolderProjectId}
            selectedType={selectedType}
            folderGroupsUserReferenceIds={folderGroupsUserReferenceIds}
            projectGroupsUserReferenceIds={projectGroupsUserReferenceIds}
            folderGroupsUsersRefetch={folderGroupsUsersRefetch}
            projectGroupsUsersRefetch={projectGroupsUsersRefetch}
            loadingRest={loadingRest}
            setLoadingRest={setLoadingRest}
          />
        )}
      </SignumGeneralDialog>
    </>
  );
};
