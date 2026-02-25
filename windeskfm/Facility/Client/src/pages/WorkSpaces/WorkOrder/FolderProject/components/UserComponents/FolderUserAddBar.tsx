import React, { useEffect, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { Button } from "primereact/button";

import useToast from "../../../../../../hooks/useToast";
import { useTranslation } from "react-i18next";
import { MultiSelect } from "primereact/multiselect";
import { yupResolver } from "@hookform/resolvers/yup";
import * as yup from "yup";
import WorkspaceGroupsService from "../../../../../../services/workspaceGroups";
import FolderService from "../../../../../../services/folder";
import WorkspaceUserService from "../../../../../../services/workspaceUsers";

interface Params {
  selectedWorkspaceId?: any;
  selectedFolderId?: any;
  getUsers: () => void;
  loading: boolean;
  setLoading: React.Dispatch<React.SetStateAction<boolean>>;
  selectedType: string;
  setRefresh?: any;

}

export function FolderUserAddBar({
  selectedWorkspaceId,
  selectedFolderId,
  getUsers,
  loading,
  setLoading,
  selectedType,
  setRefresh
}: Params) {
  const { toast } = useToast();
  const { t } = useTranslation(["common"]);
  const [data, setData] = useState<any>();
  const [users, setUsers] = useState<any[]>([]);
  const [selectedUsers, setSelectedUsers] = useState<any[]>([]);
  const [lazyParams, setLazyParams] = useState({
    first: 0,
    rows: 100,
    page: 0,
    sortField: null || undefined,
    sortOrder: 1,
    filters: {},
  });

  const [getAllUsersLoading, setAllUsersLoading] = useState<boolean>(false);

  const schema = yup.object({});

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    formState: { errors },
    control,
  } = useForm({
    defaultValues: {
      ...data,
    },
    resolver: yupResolver(schema),
  });

  useEffect(() => {
    getAllUsers();
  }, []);

  const onSubmit = async (data: any) => {
    const selectedUsersIds = selectedUsers.map((user) => {
      return { id: user?.referenceId };
    });

    let newUsers = {
      userIdArray: selectedUsersIds,
    };

    setLoading(true);
    await FolderService.userAddFolder(selectedWorkspaceId, selectedFolderId, newUsers, selectedType)
      .then(async (response) => {
        toast?.current?.show({
          severity: "success",
          summary: t("Successful"),
          detail: t("Users added to workspace successfully"),
          life: 3000,
        });
        getUsers();
        setRefresh(true);

        setValue("selectUsers", []);
        setSelectedUsers([]);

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

  const getAllUsers = async () => {

    setAllUsersLoading(true);
    await WorkspaceUserService.getUsersOfWorkspace(selectedWorkspaceId, {
      page: lazyParams.page + 1,
      limit: lazyParams.rows,
      orderBy: lazyParams.sortOrder === 1 ? "ASC" : "DESC",
      orderByColumn: lazyParams.sortField ? [lazyParams.sortField] : ["name"],
    })
      .then((response) => {

        let filteredUsers = response?.data?.filter((user: any) => user.totalCount == undefined || "");

        console.log(filteredUsers);
        let users = filteredUsers?.map((user: any) => {
          return {
            firstName: user?.properties?.firstName,
            lastName: user?.properties?.lastName,
            id: user?.identity?.low,
            referenceId: user?.properties?.referenceId,
            email: user?.properties?.email,
            username: user?.properties?.username,
          };
        });
        setUsers(users);
        setAllUsersLoading(false);
      })
      .catch((error) => {
        setAllUsersLoading(false);
        toast?.current?.show({
          severity: "error",
          summary: "Error",
          detail: error.response ? error.response.data.message : error.message,
          life: 2000,
        });
      });
  };

  return (
    <div
      style={{
        backgroundColor: "#f8f9fa",
        border: "1px solid #dee2e6",
        borderRadius: "4px",
      }}
      className="field col-12 md:col-12"
    >
      <form onSubmit={handleSubmit(onSubmit)} style={{ width: "100%", overflow: "auto" }}>
        <p>{t("Add New Users")}</p>

        <div style={{ display: "flex", flexDirection: "row" }}>
          <div>
            <Controller
              defaultValue={data?.selectedUsers || []}
              name="selectUsers"
              control={control}
              render={() => (
                <MultiSelect
                  display="chip"
                  optionLabel="username"
                  value={selectedUsers}
                  options={users}
                  onChange={(e) => setSelectedUsers(e.value)}
                  style={{ width: "100%" }}
                  placeholder={t("Select Users")}
                  filter
                />
              )}
            />
            <p style={{ color: "red" }}>{errors.tag?.message}</p>
          </div>
          <div>
            <Button
              type="submit"
              value="Submit"
              icon="pi pi-check"
              label={t("Add")}
              className="p-button-sm"
              style={{ marginLeft: "1rem" }}
              loading={loading}
            />
          </div>
        </div>
      </form>
    </div>
  );
}
