import React, { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";

import { SignumDeleteDialog, SignumGeneralDialog, SignumToolbar } from "@components/SignumComponents";
import { useUpdateAnnouncementMutation } from "@graphql/mutations/announcement/announcement.mutation.hooks";
import useToast from "@hooks/useToast";
import UserForm from "../forms/UserForm";
import useTable from "@hooks/useTable";
import SignumTable from "@components/SignumTable/SignumTable";
import { useLazyParams } from "@hooks/useLazyParams";
import { ILazyParams, ITableProps } from "@/interfaces/signumTable";
import { columns } from "../user.column";
import { useAppSelector } from "@/app/hook";
import { SortDirection } from "@/Enums/Common/common.enum";
import { FilterType } from "@/Enums/Common/common.enum";
import { useGetUsersWithoutWorkspacesByIdQuery } from "@/graphql/queries/user/userGetAllWithoutWorkspaces.general.hooks";
import { GetUsersWithoutWorkspacesByIdQuery } from "@/graphql/types/user.generalTypes";
import UpdatePasswordForm from "../forms/UpdatePasswordForm";
import { CompositeRolesPickList } from "@/pages/AdminPanel/components/CompositeRolesPickList";
import { UserSearchPanel, UserSearchFilters } from "./UserSearchPanel";

const UserTable = () => {
  const { t } = useTranslation(["common"]);
  const { toast } = useToast();
  const [delDia, setDelDia] = useState<boolean>(false);
  const [delAllDia, setDelAllDia] = useState<boolean>(false);
  const [selectedItem, setSelectedItem] = useState<
    GetUsersWithoutWorkspacesByIdQuery["users"][0]["parentOfUsers"][0] | null
  >(null);
  const [editableId, setEditableId] = useState<string | undefined | null>(null);
  const [formDia, setFormDia] = useState<boolean>(false);
  const [updatePasswordFormDia, setUpdatePasswordFormDia] = useState<boolean>(false);
  const auth = useAppSelector((state) => state.auth);

  const { lazyParams, setLazyParams } = useLazyParams({ sortFieldParams: "username", sortTypeParams: "ASC" });
  const escapeRegExp = (str: string): string => str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

  const [showRolePiclList, setShowRolePickList] = useState(false);
  const [submitted, setSubmitted] = useState<boolean>(false);
  const [selectedUser, setSelectedUser] = useState<any>();
  const [assignRolesLoading, setAssignRolesLoading] = useState<boolean>(false);
  const [filters, setFilters] = useState<UserSearchFilters>({
    username: "",
    firstName: "",
    lastName: "",
    pid: "",
  });

  const handleEdit = (rowData: GetUsersWithoutWorkspacesByIdQuery["users"][0]["parentOfUsers"][0]) => {
    setEditableId(rowData.referenceId);
    setFormDia(true);
  };

  const handleFormClose = () => {
    setEditableId(null);
    setFormDia(false);
    setUpdatePasswordFormDia(false);
  };

  const handleFormSubmit = () => {
    setEditableId(null);
    tableContext.refetch();
  };

  const handleUpdatePassword = (rowData: GetUsersWithoutWorkspacesByIdQuery["users"][0]["parentOfUsers"][0]) => {
    setEditableId(rowData.referenceId);
    setUpdatePasswordFormDia(true);
  };

  const handleUpdateRoles = (rowData: GetUsersWithoutWorkspacesByIdQuery["users"][0]["parentOfUsers"][0]) => {
    setEditableId(rowData.referenceId);
    setShowRolePickList(true);
    setSelectedUser(rowData);
  };

  const handleDelete = () => {
    let deleteAnnouncement: any = {};

    deleteAnnouncement = {
      updateAnnouncementInput: {
        id: selectedItem?.uid?.toString() ?? "",
        payload: {
          updateAnnouncementTypeEnum: "DELETE",
          announcementStatus: "0",
        },
      },
    };

    updateAnnouncementMutation({ variables: deleteAnnouncement })
      .then((res) => {
        setDelDia(false);
        tableContext.refetch();
        toast?.current?.show({
          severity: "success",
          summary: t("Successful"),
          detail: t("Announcement Deleted"),
          life: 3000,
        });
      })
      .catch((error) => {
        toast?.current?.show({
          severity: "error",
          summary: t("Error"),
          detail: error.response ? error.response.data.message : error.message,
        });
      });
  };

  const tableProps: ITableProps = {
    lazy: true,
    paginator: true,
    removableSort: true,
    actionColumns: {
      show: true,
      setSelectedItem: setSelectedItem,
      handleEdit: handleEdit,
      handleUpdatePassword: handleUpdatePassword,
      handleUpdateRoles: handleUpdateRoles,
      // handleDelete: () => setDelDia(true),
    },
    isGeneralSearch: true,
  };

  const [updateAnnouncementMutation, { loading: updateAnnouncementLoading, error: updateAnnouncementError }] =
    useUpdateAnnouncementMutation();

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
        },
        parentOfUsersAggregateWhere2: {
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

  return (
    <>
      <SignumToolbar handleAdd={() => setFormDia(true)} />

      <div className="grid crud-demo" id="ComponentGrid">
        <div className="col-12" id="ComponentColumn">
          <div className="card" id="ComponentCard">
            <UserSearchPanel filters={filters} setFilters={setFilters} setLazyParams={setLazyParams} />
            <SignumTable registerTable={tableContext} />
          </div>

          {(delDia === true || delAllDia === true) && (
            <SignumDeleteDialog
              delDia={delDia}
              setDelDia={setDelDia}
              handleDeleteItem={handleDelete}
              itemName={selectedItem?.username ?? ""}
              delAllDia={delAllDia}
              setDelAllDia={setDelAllDia}
              loading={updateAnnouncementLoading}
            />
          )}

          {formDia === true && (
            <UserForm editableId={editableId} handleFormClose={handleFormClose} handleFormSubmit={handleFormSubmit} />
          )}

          {updatePasswordFormDia === true && (
            <UpdatePasswordForm
              editableId={editableId}
              handleFormClose={handleFormClose}
              handleFormSubmit={handleFormSubmit}
            />
          )}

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
      </div>
    </>
  );
};

export default UserTable;
