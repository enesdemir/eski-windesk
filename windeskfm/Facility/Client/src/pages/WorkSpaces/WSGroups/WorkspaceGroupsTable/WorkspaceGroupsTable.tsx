import React, { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";

import { SignumDataTable, SignumDeleteDialog, SignumToolbar } from "@/components/SignumComponents";
import useToast from "@/hooks/useToast";
import WorkspaceGroupsService from "@/services/workspaceGroups";
import { WorkspaceGroupForm } from "../forms/WorkspaceGroupForm";
import { WorkspaceGroupUsersTable } from "../WorkspaceGroupUsersTable/WorkspaceGroupUsersTable";
import { useLazyParams } from "@/hooks/useLazyParams";
import { ILazyParams, ITableProps } from "@/interfaces/signumTable";
import SignumTable from "@/components/SignumTable/SignumTable";
import useTable from "@/hooks/useTable";
import { useWorkSpaceGroupsQuery, useWorkSpacesGroupsWithRelationsQuery } from "@/graphql/queries/workorder/workSpaceGroups.queries.general.hooks";
import { columns } from "./workspaceGroups.column";
import { WorkSpaceGroupsQuery, WorkSpacesGroupsWithRelationsQuery } from "@/graphql/types/workorder.generalTypes";
import { useSocketListener } from "@/socket/useSocketListener";
import { SocketTypeEnum } from "@/socket/socket.type.enum";
import { ContainerType } from "@/services/admin";
import { SortDirection } from "@/Enums/Common/common.enum";
import { FilterType } from "@/Enums/Common/common.enum";
import { useAppSelector } from "@/app/hook";
import { useGetUserWorkSpaceRequestTypesQuery } from "@/graphql/queries/user/userGroups.queries.general.hooks";
import { WorkspaceGroupsSearchPanel } from "./WorkspaceGroupsSearchPanel";

interface Params {
  selectedWorkspaceId: string;
  refresh?: boolean;
  setRefresh?: any;
  setRefreshImmediately?: any;
  setRefreshThisPage?: any;
}

export const WorkspaceGroupsTable = React.forwardRef(({ selectedWorkspaceId, refresh, setRefreshThisPage }: Params) => {
  const { t } = useTranslation(["common"]);
  const { toast } = useToast();
  const [delDia, setDelDia] = useState<boolean>(false);
  const [delLoading, setDelLoading] = useState<boolean>(false);
  const [selectedItem, setSelectedItem] = useState<
    WorkSpacesGroupsWithRelationsQuery["workSpaces"][0]["usingWorkspaceAsUserGroupUserGroupsConnection"]["edges"][0]["node"]
  >
  ({} as WorkSpacesGroupsWithRelationsQuery["workSpaces"][0]["usingWorkspaceAsUserGroupUserGroupsConnection"]["edges"][0]["node"]);

  const [editableId, setEditableId] = useState<number | undefined | null>(null);
  const [formDia, setFormDia] = useState<boolean>(false);
  const [showGroupUsersDia, setShowGroupUsersDia] = useState(false);

  const language = useAppSelector((state) => state.language.language);
    const realm = useAppSelector((state) => state.auth.auth.realm);
    const userId = useAppSelector((state) => state.auth.auth.id);

    // console.log("userid ======================== ", userId);
    // console.log("realm ======================== ", realm);
    // console.log("language ======================== ", language);

  const { lazyParams, setLazyParams } = useLazyParams({ sortFieldParams: "name", sortTypeParams: "ASC" });
  const escapeRegExp = (str: string): string => str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const [filterValues, setFilterValues] = useState<{ groupName: string; requestTypeCode: string | null }>({
    groupName: "",
    requestTypeCode: null,
  });
  const handleEdit = (rowData: WorkSpacesGroupsWithRelationsQuery["workSpaces"][0]["usingWorkspaceAsUserGroupUserGroupsConnection"]["edges"][0]["node"]) => {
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

  const handleWorkspaceGroupUsers = () => {
    setShowGroupUsersDia(true);
  };


      const {
      data: sessionUserRequestTypes,
      loading: sessionUserRequestTypesLoading,
      error: sessionUserRequestTypesError,
    } = useGetUserWorkSpaceRequestTypesQuery({
        variables: {
            where: {
              realm
            },
            parentOfUsersConnectionWhere2: {
              edge: {
                isDeleted: false
              },
              node: {
                isDeleted: false,
                referenceId: userId
              }
            },
            workSpaceId: selectedWorkspaceId.toString(),
            referenceId: userId
        }
    });

    let codes = sessionUserRequestTypes?.users[0].parentOfUsersConnection.edges[0].node.requestTypeCodesByWorkSpace;

  const workspaceGroupsMapper = (data: WorkSpacesGroupsWithRelationsQuery) => {
    const edges =
      data?.workSpaces?.[0]?.usingWorkspaceAsUserGroupUserGroupsConnection?.edges || [];

    if (!edges.length) {
      return { data: [], totalCount: 0 };
    }

    let mapData: any[];

    // Eğer kullanıcının workspace bazlı request type kodu yoksa
    // veya backend'den henüz yüklenmediyse, tüm grupları göster.
    if (!codes || codes.length === 0) {
      mapData = edges.map((edge) => ({
        ...edge.node,
        requestType: edge.node.issueRequestTypeConnection?.edges?.[0]?.node?.name || "",
        requestTypeCode: edge.node.issueRequestTypeConnection?.edges?.[0]?.node?.code || "",
      }));
    } else {
      mapData = edges
        .map((edge) => {
          const requestTypeCode =
            edge.node.issueRequestTypeConnection?.edges?.[0]?.node?.code;

          if (requestTypeCode && codes.includes(requestTypeCode)) {
            return {
              ...edge.node,
              requestType:
                edge.node.issueRequestTypeConnection?.edges?.[0]?.node?.name || "",
              requestTypeCode: requestTypeCode || "",
            };
          }

          return undefined;
        })
        .filter((item) => item !== undefined) as any[];
    }

    // Offset-based pagination: GraphQL'den first + offset kadar çekip,
    // burada current page'i kesiyoruz.
    const offset = lazyParams.first;
    const pageSize = lazyParams.rows;
    const paginatedData = mapData.slice(offset, offset + pageSize);

    const workspaceGroups = {
      data: paginatedData,
      totalCount:
        data?.workSpaces?.[0]?.usingWorkspaceAsUserGroupUserGroupsAggregate?.count || 0,
    };

    return workspaceGroups;
  };



    //  let workspaceGroups = {data: data?.workSpaces?.[0]?.usingWorkspaceAsUserGroupUserGroupsConnection?.edges,

    //     totalCount: data?.workSpaces?.[0]?.usingWorkspaceAsUserGroupUserGroupsAggregate?.count};

    //   return workspaceGroups;
    // };

  

  const tableProps: ITableProps = {
    lazy: true,
    paginator: true,
    removableSort: true,
    actionColumns: {
      show:true,
      setSelectedItem: setSelectedItem,
      handleWorkspaceGroupUsers: handleWorkspaceGroupUsers,
      handleEdit: handleEdit,
      handleDelete: () => setDelDia(true),
    },
    isGeneralSearch: true,
  };

  const tableContext = useTable({
    columns,
    dataMapper: workspaceGroupsMapper,
    query: useWorkSpacesGroupsWithRelationsQuery,
    queryContext: {
      variables: {
        workSpacesWhere2: {
          isDeleted: false,
          isArchived: false,
          id: +selectedWorkspaceId,
        },
        where: {
          edge: {
            isCanceled: false,
            isDeleted: false,
          },
          node: {
            isCanceled: false,
            isDeleted: false,
            ...(filterValues.groupName?.trim()
              ? { name_MATCHES: `(?i).*${escapeRegExp(filterValues.groupName.trim())}.*` }
              : {}),
            ...(filterValues.requestTypeCode
              ? {
                  issueRequestTypeConnection_SOME: {
                    node: {
                      code: filterValues.requestTypeCode,
                    },
                  },
                }
              : {}),
          },
        },
        issueRequestTypeConnectionWhere2: {
          edge: {
            isDeleted: false,
            isCanceled: false,
          },
          node: {
            isDeleted: false,
            isCanceled: false,
            language: language,
          },
        },
        usingWorkspaceAsUserGroupUserGroupsAggregateWhere2: {
          isCanceled: false,
          isDeleted: false,
          ...(filterValues.groupName?.trim()
            ? { name_MATCHES: `(?i).*${escapeRegExp(filterValues.groupName.trim())}.*` }
            : {}),
          ...(filterValues.requestTypeCode
            ? {
                issueRequestTypeConnection_SOME: {
                  node: {
                    code: filterValues.requestTypeCode,
                  },
                },
              }
            : {}),
        },
      },
    },
    onOptions: (params: ILazyParams) => {
      // For offset-based pagination with Connection queries, we need to fetch from the beginning
      // and handle the offset in the data processing. Fetch first + offset items to get the correct page.
      const totalItemsToFetch = params.first + params.rows;
      return {
        first: totalItemsToFetch,
        after: undefined,
        sort: params.sortField !== null
          ? [
              {
                node: {
                  [`${params.sortField}`]: params.sortOrder === 1 ? SortDirection.Asc : SortDirection.Desc,
                },
              },
            ]
          : undefined,
      };
    },
    onGlobalFilter: (searchValue: string, searchField: string[]) => {
      const query = searchField.map((field) => {
         return { [`${field}_${FilterType.Matches}`]: `(?i).*${escapeRegExp(searchValue)}.*` };
      });

      return {
        where: {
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

  const applyFilters = (values: { groupName: string; requestTypeCode: string | null }) => {
    setFilterValues(values);
    setLazyParams((prev: ILazyParams) => {
      const nextFilters = { ...(prev.filters || {}) } as Record<string, any>;
      delete nextFilters.name;
      delete nextFilters.requestTypeCode;
      return {
        ...prev,
        first: 0,
        page: 0,
        filters: nextFilters,
      };
    });
  };

  const clearFilters = () => {
    setFilterValues({ groupName: "", requestTypeCode: null });
    setLazyParams((prev: ILazyParams) => {
      const nextFilters = { ...(prev.filters || {}) } as Record<string, any>;
      delete nextFilters.name;
      delete nextFilters.requestTypeCode;
      return {
        ...prev,
        first: 0,
        page: 0,
        filters: nextFilters,
      };
    });
  };

  const handleDelete = async () => {
    setDelLoading(true);
    await WorkspaceGroupsService.deleteGroupV2(ContainerType.WorkSpace,selectedItem?.referenceId, selectedWorkspaceId)
      .then(async (response) => {
        toast?.current?.show({
          severity: "success",
          summary: t("Successful"),
          detail: t("Group <group_name> has deleted successfully", { name: selectedItem?.name }),
          life: 3000,
        });
        tableContext.refetch();
        setDelDia(false);
        setDelLoading(false);
      })
      .catch((error) => {
        setDelLoading(false);
        toast?.current?.show({
          severity: "error",
          summary: t("Error"),
          detail: error.response ? error.response.data.message : error.message,
          life: 3000,
        });
      });
  };

  useSocketListener(SocketTypeEnum.WorkSpace_Group_Refetch, (data:any) => {
    handleFormSubmit && handleFormSubmit();
    handleFormClose && handleFormClose();
    setDelDia(false);
    if(data.success){
      toast?.current?.show({
        severity: "success",
        summary: t("Successful"),
        detail: t("Successful"),
        life: 3000,
      });
    }
    else{
      toast?.current?.show({
        severity: "error",
        summary: t("Error"),
        detail: data.message,
        life: 3000,
      });
    }
  });

  return (
    <>
      <SignumToolbar handleAdd={() => setFormDia(true)} />

      <div className="grid crud-demo">
        <div className="col-12">
          <WorkspaceGroupsSearchPanel value={filterValues} onApply={applyFilters} onClear={clearFilters} />
          <SignumTable registerTable={tableContext} /> 
        </div>

        {formDia === true && (
          <WorkspaceGroupForm
            editableId={editableId}
            selectedWorkspaceId={selectedWorkspaceId}
            handleFormClose={handleFormClose}
            handleFormSubmit={handleFormSubmit}
          />
        )}

        <SignumDeleteDialog
          delDia={delDia}
          handleDeleteItem={handleDelete}
          setDelDia={setDelDia}
          itemName={selectedItem?.name ?? ""}
          loading={delLoading}
        />

        {showGroupUsersDia && (
          <WorkspaceGroupUsersTable
            showGroupUsersDia={showGroupUsersDia}
            setShowGroupUsersDia={setShowGroupUsersDia}
            selectedGroup={selectedItem}
            selectedWorkspaceId={selectedWorkspaceId}
          />
        )}
      </div>
    </>
  );
});
