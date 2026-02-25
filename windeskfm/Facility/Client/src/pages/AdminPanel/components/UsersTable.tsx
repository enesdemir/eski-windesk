import { useAppSelector } from "@/app/hook";
import { SignumGeneralDialog } from "@/components/SignumComponents";
import { FilterType, SortDirection } from "@/Enums/Common/common.enum";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { CompositeRolesPickList } from "./CompositeRolesPickList";
import SignumTable from "@/components/SignumTable/SignumTable";
import useTable from "@/hooks/useTable";
import { columns } from "./user.column";
import { GetUsersWithoutWorkspacesByIdQuery } from "@/graphql/types/user.generalTypes";
import { useGetUsersWithoutWorkspacesByIdQuery } from "@/graphql/queries/user/userGetAllWithoutWorkspaces.general.hooks";
import { ILazyParams, ITableProps } from "@/interfaces/signumTable";
import { useLazyParams } from "@/hooks/useLazyParams";
import { UsersSearchPanel, UsersFilterValues } from "./UsersSearchPanel";

export default function UsersTable() {
  const auth = useAppSelector((state) => state.auth);
  const { t } = useTranslation(["common"]);

  const escapeRegExp = (str: string): string => str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

  const [showRolePiclList, setShowRolePickList] = useState(false);
  const [selectedUser, setSelectedUser] = useState<any>();
  const [submitted, setSubmitted] = useState<boolean>(false);
  const [assignRolesLoading, setAssignRolesLoading] = useState<boolean>(false);
  const [filterValues, setFilterValues] = useState<UsersFilterValues>({
    username: "",
    firstName: "",
    lastName: "",
  });

  const { lazyParams, setLazyParams } = useLazyParams({ sortFieldParams: "username", sortTypeParams: "ASC" });

  const handleShowUpdateRolesDialog = (rowData: GetUsersWithoutWorkspacesByIdQuery["users"][0]["parentOfUsers"][0]) => {
    setSelectedUser(rowData);
    console.log("rowData", rowData);
    setShowRolePickList(true);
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

  const tableProps: ITableProps = {
    lazy: true,
    paginator: true,
    removableSort: true,
    // actionColumns: {
    //   show: true,
    //   setSelectedItem: setSelectedItem,
    //   handleShowUpdateRolesDialog: handleShowUpdateRolesDialog,
    // },
    isGeneralSearch: true,
    selectionMode: "single",
    onSelectionChange: (e: any) => {
      handleShowUpdateRolesDialog(e?.value);
    },
    selection: selectedUser,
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
          ...(filterValues.username?.trim()
            ? { username_MATCHES: `(?i).*${escapeRegExp(filterValues.username.trim())}.*` }
            : {}),
          ...(filterValues.firstName?.trim()
            ? { firstName_MATCHES: `(?i).*${escapeRegExp(filterValues.firstName.trim())}.*` }
            : {}),
          ...(filterValues.lastName?.trim()
            ? { lastName_MATCHES: `(?i).*${escapeRegExp(filterValues.lastName.trim())}.*` }
            : {}),
        },
        parentOfUsersAggregateWhere2: {
          isDeleted: false,
          ...(filterValues.username?.trim()
            ? { username_MATCHES: `(?i).*${escapeRegExp(filterValues.username.trim())}.*` }
            : {}),
          ...(filterValues.firstName?.trim()
            ? { firstName_MATCHES: `(?i).*${escapeRegExp(filterValues.firstName.trim())}.*` }
            : {}),
          ...(filterValues.lastName?.trim()
            ? { lastName_MATCHES: `(?i).*${escapeRegExp(filterValues.lastName.trim())}.*` }
            : {}),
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

  const applyFilters = (values: UsersFilterValues) => {
    setFilterValues(values);
    setLazyParams((prev: ILazyParams) => ({
      ...prev,
      first: 0,
      page: 0,
    }));
  };

  const clearFilters = () => {
    setFilterValues({
      username: "",
      firstName: "",
      lastName: "",
    });
    setLazyParams((prev: ILazyParams) => ({
      ...prev,
      first: 0,
      page: 0,
    }));
  };

  return (
    <div className="card">
      <UsersSearchPanel value={filterValues} onApply={applyFilters} onClear={clearFilters} />
      <SignumTable registerTable={tableContext} />

      <SignumGeneralDialog
        show={showRolePiclList}
        setShow={setShowRolePickList}
        onHide={() => {
          setShowRolePickList(false);
          setSubmitted(false);
          setSelectedUser(null);
        }}
        title={selectedUser ? t("Roles of", { name: selectedUser?.firstName + " " + selectedUser?.lastName }) : ""}
        handleSubmit={() => {
          setSubmitted(true);
        }}
        submitButtonLoading={assignRolesLoading}
      >
        <CompositeRolesPickList
          selectedUser={selectedUser}
          submitted={submitted}
          setSubmitted={setSubmitted}
          setAssignRolesLoading={setAssignRolesLoading}
        />
      </SignumGeneralDialog>
    </div>
  );
}
