import React, { useState } from "react";
import { useTranslation } from "react-i18next";

import { SignumDeleteDialog, SignumGeneralDialog } from "@/components/SignumComponents";
import useToast from "@/hooks/useToast";
import WorkspaceGroupsService from "@/services/workspaceGroups";
import { useLazyParams } from "@/hooks/useLazyParams";
import { ILazyParams, ITableProps } from "@/interfaces/signumTable";
import SignumTable from "@/components/SignumTable/SignumTable";
import useTable from "@/hooks/useTable";
import { useWorkSpaceGroupsQuery } from "@/graphql/queries/workorder/workSpaceGroups.queries.general.hooks";
import { GetUsersByIdQuery, GetUsersWithoutWorkspacesByIdQuery } from "@/graphql/types/user.generalTypes";
import { columns } from "./allGroup.column";
import { WorkSpaceGroupsQuery } from "@/graphql/types/workorder.generalTypes";
import AdminService, { ContainerType, ProcessType } from "@/services/admin";
import { DataTableSelectionMultipleChangeEvent } from "primereact/datatable";
import { SortDirection } from "@/Enums/Common/common.enum";
import { FilterType } from "@/Enums/Common/common.enum";

interface Params {
  selectedWorkspaceId: string;
  showUserAddToGroupDia: boolean;
  setShowUserAddToGroupDia: React.Dispatch<React.SetStateAction<boolean>>;
  selectedUser:
    | GetUsersByIdQuery["users"][0]["parentOfUsers"][0]
    | GetUsersWithoutWorkspacesByIdQuery["users"][0]["parentOfUsers"][0];
  userGroups: any;
  groupsRefetch?: () => void;
  refresh?: boolean;
  setRefresh?: any;
  setRefreshImmediately?: any;
  setRefreshThisPage?: any;
}

export const AllGroupTable = React.forwardRef(
  ({
    selectedWorkspaceId,
    selectedUser,
    showUserAddToGroupDia,
    setShowUserAddToGroupDia,
    userGroups,
    groupsRefetch,
    refresh,
    setRefreshThisPage,
  }: Params) => {
    const { t } = useTranslation(["common"]);
    const { toast } = useToast();
    const [selectedGroup, setSelectedGroup] = useState<any>([]);
    const [loading, setLoading] = useState<boolean>(false);
    const { lazyParams, setLazyParams } = useLazyParams({ sortFieldParams: "name", sortTypeParams: "ASC" });

    const workspaceGroupsMapper = (data: WorkSpaceGroupsQuery) => {
      if (!data?.workSpaces?.[0]?.usingWorkspaceAsUserGroupUserGroups) {
        return { data: [], totalCount: 0 };
      }
      let workspaceGroups = {
        data: data?.workSpaces?.[0]?.usingWorkspaceAsUserGroupUserGroups,
        totalCount: data?.workSpaces?.[0]?.usingWorkspaceAsUserGroupUserGroupsAggregate?.count,
      };
      return workspaceGroups;
    };

    const isSelectable = (data: any) => {
      if (userGroups?.data?.map((group: any) => group?.referenceId).includes(data.referenceId)) {
        return false;
      } else return true;
    };

    const isRowSelectable = (event: any) => (event.data ? isSelectable(event.data) : true);

    const rowClassName = (data: any) => (isSelectable(data) ? "" : "p-disabled");

    const tableProps: ITableProps = {
      lazy: true,
      paginator: true,
      removableSort: true,
      selectionMode: "single",
      selection: selectedGroup,
      onSelectionChange: (e: DataTableSelectionMultipleChangeEvent<any>) => setSelectedGroup(e.value),
      metaKeySelection: false,
      isGeneralSearch: false,
      isDataSelectable: isRowSelectable,
      rowClassName: rowClassName,
    };

    const tableContext = useTable({
      columns,
      dataMapper: workspaceGroupsMapper,
      query: useWorkSpaceGroupsQuery,
      queryContext: {
        variables: {
          where: {
            id: +selectedWorkspaceId,
            isDeleted: false,
          },
          usingWorkspaceAsUserGroupUserGroupsWhere2: {
            isDeleted: false,
          },
          usingWorkspaceAsUserGroupUserGroupsAggregateWhere2: {
            isDeleted: false,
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
          usingWorkspaceAsUserGroupUserGroupsWhere2: {
            OR: query,
          },
          usingWorkspaceAsUserGroupUserGroupsAggregateWhere2: {
            OR: query,
          },
        };
      },
      lazyParams,
      setLazyParams,
      tableProps,
    });

    const onSubmit = () => {
      const selectedUsersIds = [{ id: selectedUser.referenceId }];

      let params = {
        userIdArray: selectedUsersIds,
        groupIds: [selectedGroup.referenceId],
        containerId: +selectedWorkspaceId,
        containerType: ContainerType.WorkSpace,
        processType: ProcessType.Add,
      };
      setLoading(true);
      AdminService.addUsersToWorkspaceGroup(params)
        .then(async (res) => {
          toast?.current?.show({
            severity: "success",
            summary: t("Successful"),
            detail: t("User added to group successfully"),
            life: 3000,
          });
          groupsRefetch && groupsRefetch();
          setLoading(false);
          setShowUserAddToGroupDia(false);
        })
        .catch((err) => {
          setLoading(false);
          toast?.current?.show({
            severity: "error",
            summary: t("Error"),
            detail: err.response ? err.response.data.message : err.message,
            life: 3000,
          });
        });
      setSelectedGroup([]);
    };

    return (
      <>
        <SignumGeneralDialog
          title={t("Groups")}
          show={showUserAddToGroupDia}
          setShow={setShowUserAddToGroupDia}
          dialogStyle={{ width: "50vw" }}
          onHide={() => {
            setShowUserAddToGroupDia(false);
          }}
          handleSubmit={() => {
            onSubmit();
          }}
          submitButtonLoading={loading}
          submitButtonDisabled={selectedGroup.length === 0}
        >
          <div className="grid crud-demo">
            <div className="col-12">
              <SignumTable registerTable={tableContext} />
            </div>
          </div>
        </SignumGeneralDialog>
      </>
    );
  },
);
