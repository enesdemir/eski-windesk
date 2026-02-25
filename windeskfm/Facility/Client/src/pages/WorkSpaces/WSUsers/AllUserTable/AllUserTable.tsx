import React, { useState } from "react";
import { yupResolver } from "@hookform/resolvers/yup";
import { useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";
import * as yup from "yup";

import useToast from "@/hooks/useToast";
import { SignumGeneralDialog } from "@/components/SignumComponents";
import { useWorkSpacesUsersReferenceIDsQuery } from "@/graphql/queries/workorder/workspaceUsers.queries.general.hooks";
import { useGetUsersWithoutWorkspacesByIdQuery } from "@/graphql/queries/user/userGetAllWithoutWorkspaces.general.hooks";
import { useAppSelector } from "@/app/hook";
import { columns } from "./allUser.column";
import { ILazyParams, ITableProps } from "@/interfaces/signumTable";
import useTable from "@/hooks/useTable";
import { useLazyParams } from "@/hooks/useLazyParams";
import SignumTable from "@/components/SignumTable/SignumTable";
import WorkspaceUsersService from "@/services/workspaceUsers";
import { GetUsersWithoutWorkspacesByIdQuery } from "@/graphql/types/user.generalTypes";
import { DataTableSelectionMultipleChangeEvent } from "primereact/datatable";
import { SortDirection } from "@/Enums/Common/common.enum";
import { FilterType } from "@/Enums/Common/common.enum";

interface Params {
  showAllUsersDia: boolean;
  setShowAllUsersDia: React.Dispatch<React.SetStateAction<boolean>>;
  selectedWorkspaceId: string;
  wsUsersRefetch?: () => void;
}

export const AllUserTable = ({ showAllUsersDia, setShowAllUsersDia, selectedWorkspaceId, wsUsersRefetch }: Params) => {
  const { toast } = useToast();
  const { t } = useTranslation(["common"]);
  const [data, setData] = useState<any>();
  const [selectedUsers, setSelectedUsers] = useState<GetUsersWithoutWorkspacesByIdQuery["users"][0]["parentOfUsers"]>(
    [],
  );
  const [loading, setLoading] = useState<boolean>(false);
  const auth = useAppSelector((state) => state.auth);
  const { lazyParams, setLazyParams } = useLazyParams({ sortFieldParams: "username", sortTypeParams: "ASC" });
  const escapeRegExp = (str: string): string => str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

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

  const isSelectable = (data: any) => {
    if (
      wsUsers?.workSpaces?.[0]?.hasMemberUsersConnection?.edges
        ?.map((edge) => edge?.node?.referenceId)
        .includes(data.referenceId)
    ) {
      return false;
    } else return true;
  };

  const isRowSelectable = (event: any) => (event.data ? isSelectable(event.data) : true);

  const rowClassName = (data: any) => (isSelectable(data) ? "" : "p-disabled");

  const tableProps: ITableProps = {
    lazy: true,
    paginator: true,
    removableSort: true,
    selectionMode: "multiple",
    selection: selectedUsers,
    onSelectionChange: (e: DataTableSelectionMultipleChangeEvent<any>) => setSelectedUsers(e.value),
    metaKeySelection: false,
    isGeneralSearch: true,
    isDataSelectable: isRowSelectable,
    rowClassName: rowClassName,
  };

  const allUsersMapper = (data: GetUsersWithoutWorkspacesByIdQuery) => {
    if (!data?.users?.[0]?.parentOfUsers?.length) {
      return { data: [], totalCount: 0 };
    }
    let allUsers = {
      data: data.users?.[0]?.parentOfUsers,
      totalCount: data?.users?.[0]?.parentOfUsersAggregate?.count,
    };
    return allUsers;
  };

  const tableContext = useTable({
    columns,
    dataMapper: allUsersMapper,
    query: useGetUsersWithoutWorkspacesByIdQuery,
    queryContext: {
      variables: {
        where: {
          isDeleted: false,
          realm: auth?.auth?.realm,
        },
        parentOfUsersWhere2: {
          isDeleted: false,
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

  const onSubmit = async () => {
    const selectedUsersIds = selectedUsers.map((user) => {
      return { id: user.referenceId.toString() };
    });

    let newUsers = {
      userIdArray: selectedUsersIds,
    };

    setLoading(true);
    await WorkspaceUsersService.addUserToWorkspace(newUsers, selectedWorkspaceId)
      .then(async (response) => {
        setLoading(false);
        setShowAllUsersDia(false);
        setSelectedUsers([]);
        wsUsersRefetch && wsUsersRefetch();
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
    setSelectedUsers([]);
  };

  return (
    <div className="formgrid grid">
      <SignumGeneralDialog
        title={t("Add User")}
        show={showAllUsersDia}
        setShow={setShowAllUsersDia}
        handleSubmit={() => {
          onSubmit();
        }}
        submitButtonLoading={loading}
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
