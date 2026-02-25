import { yupResolver } from "@hookform/resolvers/yup";
import { Button } from "primereact/button";
import { MultiSelect } from "primereact/multiselect";
import { ProgressSpinner } from "primereact/progressspinner";
import React, { useEffect, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";
import * as yup from "yup";

import useToast from "../../../../../hooks/useToast";
import FolderService from "../../../../../services/folder";

interface Params {
  selectedGroupId: string;
  selectedGroup: any;
  getGroups: () => void;
  addUsersDia: boolean;
  setAddUsersDia: React.Dispatch<React.SetStateAction<boolean>>;
  getGroupUsers: () => void;
  selectedWorkspaceId?: any;
  selectedFolderId?: any;
  selectedType: string;
}

interface Node {
  cantDeleted: boolean;
  children: Node[];
  description: string;
  isActive: boolean;
  isDeleted: boolean;
  name: string;
}

export const FolderGroupUserForm = ({
  addUsersDia,
  setAddUsersDia,
  selectedGroup,
  getGroupUsers,
  selectedWorkspaceId,
  selectedFolderId,
  selectedType,
}: Params) => {
  const { toast } = useToast();
  const { t } = useTranslation(["common"]);
  const [data, setData] = useState<any>();
  const [lazyParams, setLazyParams] = useState({
    first: 0,
    rows: 10,
    page: 0,
    sortField: null || undefined,
    sortOrder: 1,
    filters: {},
  });
  const [users, setUsers] = useState<any[]>([]);
  const [selectedUsers, setSelectedUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [getAllUsersLoading, setGetAllUsersLoading] = useState<boolean>(false);

  const schema = yup.object({});

  const {
    // register,
    // handleSubmit,
    // reset,
    // setValue,
    formState: { errors },
    control,
  } = useForm({
    defaultValues: {
      ...data,
    },
    resolver: yupResolver(schema),
  });

  useEffect(() => {
    if (addUsersDia === true) {
      getGroupUsers();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [addUsersDia]);

  useEffect(() => {
    getUsers();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const onSubmit = (data: any) => {
    setLoading(true);

    const selectedUsersIds = selectedUsers.map((user) => {
      return { id: user?.referenceId };
    });
    let newUsers = {
      userIdArray: selectedUsersIds,
    };
    FolderService.userAssignGroup(selectedGroup?.id, selectedFolderId, selectedWorkspaceId, newUsers, selectedType)
      .then(async (res) => {
        toast?.current?.show({
          severity: "success",
          summary: t("Successful"),
          detail: t("User added to group successfully"),
          life: 3000,
        });
        getGroupUsers();
        setLoading(false);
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
    setSelectedUsers([]);
  };

  const renderFooterAddUsers = () => {
    return (
      <div
        style={{
          flexDirection: "row",
          marginLeft: "auto",
          marginRight: "1rem",
        }}
      >
        <Button
          label={t("Cancel")}
          icon="pi pi-times"
          onClick={() => {
            setAddUsersDia(false);
          }}
          className="p-button-text"
        />
        <Button label={loading ? "Adding..." : t("Add Selected Users")} icon="pi pi-check" onClick={onSubmit} autoFocus>
          {loading ? <ProgressSpinner style={{ maxWidth: "2rem", maxHeight: "2rem" }} /> : null}
        </Button>
      </div>
    );
  };

  const getUsers = () => {
    setGetAllUsersLoading(true);
    FolderService.getFolderUsers(
      selectedWorkspaceId,
      selectedFolderId,
      {
        page: lazyParams.page + 1,
        limit: lazyParams.rows,
        orderBy: lazyParams.sortOrder === 1 ? "ASC" : "DESC",
        orderByColumn: lazyParams.sortField ? [lazyParams.sortField] : ["name"],
      },
      selectedType,
    )
      .then((response) => {
        let filteredUsers = response?.data?.filter((user: any) => user?.totalCount === undefined || "");

        let users = filteredUsers?.map((user: any) => {
          return {
            ...user?.properties,
            id: user?.identity?.low,
          };
        });
        setUsers(users);
        setGetAllUsersLoading(false);
      })
      .catch((error) => {
        toast?.current?.show({
          severity: "error",
          summary: "Error",
          detail: error.response ? error.response.data.message : error.message,
          life: 2000,
        });
        setGetAllUsersLoading(false);
      });
  };

  return (
    <div className="formgrid grid">
      {getAllUsersLoading ? (
        <ProgressSpinner style={{ width: "5vh", height: "5vh" }} animationDuration=".5s" />
      ) : (
        <div className="field col-12 md:col-12">
          {selectedUsers.length > 0 ? <h5 style={{ marginBottom: "0.5em" }}>{t("Selected Users")}</h5> : null}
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
              />
            )}
          />
          <p style={{ color: "red" }}>{errors.tag?.message}</p>
        </div>
      )}

      {renderFooterAddUsers()}
    </div>
  );
};
