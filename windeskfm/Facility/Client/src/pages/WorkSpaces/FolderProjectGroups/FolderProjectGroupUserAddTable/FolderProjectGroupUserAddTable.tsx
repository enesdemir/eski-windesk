import React, { useEffect, useMemo, useState } from "react";
import { yupResolver } from "@hookform/resolvers/yup";
import { set, useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";
import * as yup from "yup";

import useToast from "@/hooks/useToast";
import AdminService, { ContainerType, ProcessType } from "@/services/admin";
import { SignumGeneralDialog } from "@/components/SignumComponents";
import { useGetUsersWithoutWorkspacesByIdQuery } from "@/graphql/queries/user/userGetAllWithoutWorkspaces.general.hooks";
import { useAppSelector } from "@/app/hook";
import { columns } from "./folderProjectGroupUserAddTable.column";
import { ILazyParams, ITableProps } from "@/interfaces/signumTable";
import useTable from "@/hooks/useTable";
import { useLazyParams } from "@/hooks/useLazyParams";
import SignumTable from "@/components/SignumTable/SignumTable";
import { FolderUsersReferenceIDsQuery, ProjectUsersReferenceIDsQuery } from "@/graphql/types/workorder.generalTypes";
import { GetUsersWithoutWorkspacesByIdQuery } from "@/graphql/types/user.generalTypes";
import { DataTableSelectionMultipleChangeEvent } from "primereact/datatable";
import {
  useFolderUsersReferenceIDsQuery,
  useProjectUsersReferenceIDsQuery,
} from "@/graphql/queries/workorder/folderProject.queries.general.hooks";
import { SortDirection } from "@/Enums/Common/common.enum";
import { FilterType } from "@/Enums/Common/common.enum";

interface Params {
  selectedGroup: any;
  addUsersDia: boolean;
  setAddUsersDia: React.Dispatch<React.SetStateAction<boolean>>;
  selectedWorkspaceId: string;
  selectedFolderProjectId: string;
  selectedType: string;
  folderGroupsUserReferenceIds: (string | null | undefined)[];
  projectGroupsUserReferenceIds: (string | null | undefined)[];
  folderGroupsUsersRefetch: () => void;
  projectGroupsUsersRefetch: () => void;
  loadingRest: boolean;
  setLoadingRest: React.Dispatch<React.SetStateAction<boolean>>;
}

export const FolderProjectGroupUserAddTable = ({
  addUsersDia,
  setAddUsersDia,
  selectedGroup,
  selectedWorkspaceId,
  selectedFolderProjectId,
  selectedType,
  folderGroupsUserReferenceIds,
  projectGroupsUserReferenceIds,
  folderGroupsUsersRefetch,
  projectGroupsUsersRefetch,
  loadingRest,
  setLoadingRest,
}: Params) => {
  const { toast } = useToast();
  const { t } = useTranslation(["common"]);
  const [data, setData] = useState<any>();
  const [selectedUsers, setSelectedUsers] = useState<GetUsersWithoutWorkspacesByIdQuery["users"][0]["parentOfUsers"]>(
    [],
  );
  const [addableUsers, setAddableUsers] = useState<(string | null | undefined)[]>([]);
  const auth = useAppSelector((state) => state.auth);
  const { lazyParams, setLazyParams } = useLazyParams();

  const schema = yup.object({});

  const {
    formState: { errors },
    control,
  } = useForm({
    defaultValues: {
      ...data,
    },
    resolver: yupResolver(schema),
  });

  // Folder Users

  const {
    data: folderUsers,
    loading: folderUsersLoading,
    error: folderUsersError,
  } = useFolderUsersReferenceIDsQuery({
    variables: {
      where: {
        id: +selectedFolderProjectId,
        isDeleted: false,
      },
      hasMemberUsersConnectionWhere2: {
        edge: {
          isDeleted: false,
        },
      },
    },
  });

  const getFolderUserReferenceIds = (folderUsers: FolderUsersReferenceIDsQuery) => {
    return folderUsers?.folders?.flatMap((folder) =>
      folder?.hasMemberUsersConnection?.edges?.map((edge) => edge?.node?.referenceId),
    );
  };

  const folderUserReferenceIds = useMemo(
    () => getFolderUserReferenceIds(folderUsers ?? ({} as FolderUsersReferenceIDsQuery)),
    [folderUsers],
  );

  // Project Users

  const {
    data: projectUsers,
    loading: projectUsersLoading,
    error: projectUsersError,
  } = useProjectUsersReferenceIDsQuery({
    variables: {
      where: {
        id: +selectedFolderProjectId,
        isDeleted: false,
      },
      hasMemberUsersConnectionWhere2: {
        edge: {
          isDeleted: false,
        },
      },
    },
  });

  const getProjectUserReferenceIds = (projectUsers: ProjectUsersReferenceIDsQuery) => {
    return projectUsers?.projects?.flatMap((project) =>
      project?.hasMemberUsersConnection?.edges?.map((edge) => edge?.node?.referenceId),
    );
  };

  const projectUserReferenceIds = useMemo(
    () => getProjectUserReferenceIds(projectUsers ?? ({} as ProjectUsersReferenceIDsQuery)),
    [projectUsers],
  );

  useEffect(() => {
    let differenceFolderUsers = folderUserReferenceIds?.filter((item) => !folderGroupsUserReferenceIds?.includes(item));
    let differenceProjectUsers = projectUserReferenceIds?.filter(
      (item) => !projectGroupsUserReferenceIds?.includes(item),
    );

    selectedType === ContainerType.Folder
      ? setAddableUsers(differenceFolderUsers)
      : setAddableUsers(differenceProjectUsers);
  }, [folderUserReferenceIds, folderGroupsUserReferenceIds, projectUserReferenceIds, projectGroupsUserReferenceIds]);

  const tableProps: ITableProps = {
    lazy: true,
    paginator: true,
    removableSort: true,
    selectionMode: "multiple",
    selection: selectedUsers,
    onSelectionChange: (e: DataTableSelectionMultipleChangeEvent<any>) => setSelectedUsers(e.value),
    metaKeySelection: false,
    isGeneralSearch: true,
  };

  const wsAddableUserMapper = (data: GetUsersWithoutWorkspacesByIdQuery) => {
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
    dataMapper: wsAddableUserMapper,
    query: useGetUsersWithoutWorkspacesByIdQuery,
    queryContext: {
      variables: {
        where: {
          isDeleted: false,
          realm: auth?.auth?.realm,
        },
        parentOfUsersWhere2: {
          isDeleted: false,
          referenceId_IN: addableUsers,
        },
        parentOfUsersAggregateWhere2: {
          isDeleted: false,
          referenceId_IN: addableUsers,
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

  const onSubmit = () => {
    const selectedUsersIds = selectedUsers.map((user) => {
      return { id: user.referenceId.toString() };
    });

    let params = {
      userIdArray: selectedUsersIds,
      groupIds: [selectedGroup.referenceId],
      containerId: +selectedFolderProjectId,
      containerType: selectedType === ContainerType.Folder ? ContainerType.Folder : ContainerType.Project,
      processType: ProcessType.Add,
    };
    setLoadingRest(true);
    AdminService.addUsersToWorkspaceGroup(params)
      .then(async (res) => {
        toast?.current?.show({
          severity: "success",
          summary: t("Successful"),
          detail: t("User added to group successfully"),
          life: 3000,
        });
        selectedType === ContainerType.Folder ? folderGroupsUsersRefetch() : projectGroupsUsersRefetch();
        setLoadingRest(false);
        setAddUsersDia(false);
      })
      .catch((err) => {
        setLoadingRest(false);
        toast?.current?.show({
          severity: "error",
          summary: t("Error"),
          detail: err.response ? err.response.data.message : err.message,
          life: 3000,
        });
      });
    setSelectedUsers([]);
  };

  return (
    <div className="formgrid grid">
      <SignumGeneralDialog
        title={t("Add User To <group_name>", { name: selectedGroup?.name })}
        show={addUsersDia}
        setShow={setAddUsersDia}
        handleSubmit={() => {
          onSubmit();
        }}
        submitButtonLoading={loadingRest}
        submitButtonDisabled={selectedUsers.length === 0}
      >
        <div className="grid crud-demo mt-4">
          <div className="col-12">
            <SignumTable registerTable={tableContext} />
          </div>
        </div>
      </SignumGeneralDialog>
    </div>
  );
};
