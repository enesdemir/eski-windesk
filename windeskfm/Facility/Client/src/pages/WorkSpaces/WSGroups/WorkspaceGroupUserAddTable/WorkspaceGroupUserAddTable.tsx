import React, { useEffect, useMemo, useState } from "react";
import { yupResolver } from "@hookform/resolvers/yup";
import { useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";
import * as yup from "yup";

import useToast from "@/hooks/useToast";
import AdminService, { ContainerType, ProcessType } from "@/services/admin";
import { SignumGeneralDialog } from "@/components/SignumComponents";
import { useWorkSpacesUsersReferenceIDsQuery } from "@/graphql/queries/workorder/workspaceUsers.queries.general.hooks";
import { useGetUsersFilteredByWorkSpaceAndRequestTypeQuery, useGetUsersWithoutWorkspacesByIdQuery } from "@/graphql/queries/user/userGetAllWithoutWorkspaces.general.hooks";
import { useAppSelector } from "@/app/hook";
import { uniqArray } from "@/utils/array.utils";
import { columns } from "./workspaceGroupUserAddTable.column";
import { ILazyParams, ITableProps } from "@/interfaces/signumTable";
import useTable from "@/hooks/useTable";
import { useLazyParams } from "@/hooks/useLazyParams";
import SignumTable from "@/components/SignumTable/SignumTable";
import { WorkSpaceGroupsQuery, WorkSpacesGroupsWithRelationsQuery, WorkSpacesUsersReferenceIDsQuery } from "@/graphql/types/workorder.generalTypes";
import { GetUsersFilteredByWorkSpaceAndRequestTypeQuery, GetUsersWithoutWorkspacesByIdQuery } from "@/graphql/types/user.generalTypes";
import { DataTableSelectionMultipleChangeEvent } from "primereact/datatable";
import { SortDirection } from "@/Enums/Common/common.enum";
import { FilterType } from "@/Enums/Common/common.enum";

interface Params {
  selectedGroup: WorkSpacesGroupsWithRelationsQuery["workSpaces"][0]["usingWorkspaceAsUserGroupUserGroupsConnection"]["edges"][0]["node"];
  addUsersDia: boolean;
  setAddUsersDia: React.Dispatch<React.SetStateAction<boolean>>;
  selectedWorkspaceId: string;
  wsGroupsUserReferenceIds: (string | null | undefined)[];
  refetch: () => void;
  loadingRest: boolean;
  setLoadingRest: React.Dispatch<React.SetStateAction<boolean>>;
}

export const WorkspaceGroupUserAddTable = ({
  addUsersDia,
  setAddUsersDia,
  selectedGroup,
  selectedWorkspaceId,
  wsGroupsUserReferenceIds,
  refetch,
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
  const { lazyParams, setLazyParams } = useLazyParams({ sortFieldParams: "username", sortTypeParams: "ASC" });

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

  const {
    data: wsUsers,
    loading: wsUsersLoading,
    error: wsUsersError,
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
    () => getReferenceIds(wsUsers ?? ({} as WorkSpacesUsersReferenceIDsQuery)),
    [wsUsers],
  );

  useEffect(() => {
    let difference = wsUserReferenceIds?.filter((item) => !wsGroupsUserReferenceIds?.includes(item));
    setAddableUsers(difference);
  }, [wsUserReferenceIds, wsGroupsUserReferenceIds]);

   let addableUsersArray = addableUsers?.filter((id): id is string => id !== null && id !== undefined);

    const {
    data: filteredUsers,
    loading: filteredUsersLoading,
    error: filteredUsersError,
  } = useGetUsersFilteredByWorkSpaceAndRequestTypeQuery({
      variables: {
        where: {
          isDeleted: false,
          referenceId: selectedWorkspaceId.toString(),
        },
        requestType: selectedGroup?.issueRequestTypeConnection?.edges[0]?.node?.code,
        workSpaceId: selectedWorkspaceId.toString(),
        referenceIds: addableUsersArray
      },
      skip: !addUsersDia || !addableUsersArray?.length || !selectedGroup?.issueRequestTypeConnection?.edges[0]?.node?.code,
  });
 

  


   const filteredUsersIds: (string | null | undefined)[] | undefined = filteredUsers?.virtualWorkSpaces?.[0]?.filteredUsers?.map((user) =>{
      return  user?.referenceId;
   });

  const dedupedFilteredUsersIds = useMemo(
    () => uniqArray(filteredUsersIds),
    [filteredUsersIds],
  );
      
 
  

  console.log("filteredUsersIds ======================== >>>>>>>>>>>>>",filteredUsersIds)  



  const tableProps: ITableProps = {
    lazy: true,
    paginator: true,
    removableSort: true,
    selectionMode: "multiple",
    selection: selectedUsers,
    onSelectionChange: (e: DataTableSelectionMultipleChangeEvent<any>) => setSelectedUsers(e.value),
    metaKeySelection: false,
    isGeneralSearch: true,
    loading: filteredUsersLoading || wsUsersLoading,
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
          ...(dedupedFilteredUsersIds && dedupedFilteredUsersIds.length > 0 && { referenceId_IN: dedupedFilteredUsersIds }),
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
          ...(dedupedFilteredUsersIds && dedupedFilteredUsersIds.length > 0 && { referenceId_IN: dedupedFilteredUsersIds }),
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
     skip: !addUsersDia || !dedupedFilteredUsersIds || dedupedFilteredUsersIds.length === 0 || filteredUsersLoading || !wsUsers || !wsUserReferenceIds?.length,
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

  const onSubmit = () => {
    const selectedUsersIds = selectedUsers.map((user) => {
      return { id: user.referenceId.toString() };
    });

    let params = {
      userIdArray: selectedUsersIds,
      groupIds: [selectedGroup.referenceId].filter((id): id is string => id !== null && id !== undefined),
      containerId: +selectedWorkspaceId,
      containerType: ContainerType.WorkSpace,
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

        refetch();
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
  )
}
