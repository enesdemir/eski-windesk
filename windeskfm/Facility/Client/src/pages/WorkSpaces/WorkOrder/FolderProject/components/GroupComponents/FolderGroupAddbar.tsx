import { yupResolver } from "@hookform/resolvers/yup";
import { t } from "i18next";
import { Button } from "primereact/button";
import { InputText } from "primereact/inputtext";
import React, { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import * as yup from "yup";

import useToast from "../../../../../../hooks/useToast";
import FolderService from "../../../../../../services/folder";
import WorkspaceGroupsService from "../../../../../../services/workspaceGroups";

interface Params {
  setGroupsData: React.Dispatch<React.SetStateAction<any>>;
  getGroups: () => void;
  selectedWorkspaceId: any;
  selectedFolderId: any;
  selectedType?: any;
}

export function FolderGroupAddbar({
  setGroupsData,
  getGroups,
  selectedWorkspaceId,
  selectedFolderId,
  selectedType,
}: Params) {
  const [lazyParams, setLazyParams] = useState({
    first: 0,
    rows: 10,
    page: 0,
    sortField: null || undefined,
    sortOrder: 1,
    filters: {},
  });
  const { toast } = useToast();
  const [formData, setFormData] = useState<any>();
  const [createGroupLoading, setCreateGroupLoading] = useState<boolean>(false);

  const schema = yup.object({
    name: yup.string().required("Name is required"),
  });

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm({
    defaultValues: {
      ...formData,
    },
    resolver: yupResolver(schema),
  });

  const handleAdd = async (newGroup: { name: any }) => {
    setCreateGroupLoading(true);
    await FolderService.createGroup(selectedWorkspaceId, selectedFolderId, newGroup, selectedType)
      .then(async (response) => {
        toast?.current?.show({
          severity: "success",
          summary: t("Successful"),
          detail: `${t("Group")} "` + newGroup?.name + `" ${t("created successfully")}`,
          life: 3000,
        });

        setValue("name", "");
        setValue("roles", "");
        getGroups();
        setCreateGroupLoading(false);
      })
      .catch((error) => {
        toast?.current?.show({
          severity: "error",
          summary: t("Error"),
          detail: error.response ? error.response.data.message : error.message,
          life: 2000,
        });
        setCreateGroupLoading(false);
      });
  };

  const onSubmit = (data: any) => {
    let newGroup = {
      name: data?.name,
    };
    handleAdd(newGroup);
    setLazyParams({
      first: 0,
      rows: 10,
      page: 0,
      sortField: null || undefined,
      sortOrder: 1,
      filters: {},
    });
  };

  return (
    <div
      style={{
        border: "1px solid #dee2e6",
        borderRadius: "4px",
      }}
      className="field col-12 md:col-12"
    >
      <form onSubmit={handleSubmit(onSubmit)} style={{ width: "100%", overflow: "auto" }}>
        <p>{t("Create New Group")}</p>
        <div style={{ display: "flex" }}>
          <div>
            <InputText
              autoComplete="off"
              {...register("name")}
              style={{ width: "100%" }}
              defaultValue={formData?.name || ""}
              placeholder={t("Group Name")}
            />
            <p style={{ color: "red" }}>{errors.name?.message}</p>
          </div>
          <div>
            <Button
              type="submit"
              value="Submit"
              icon="pi pi-check"
              label={t("Create")}
              className="p-button-sm"
              style={{ marginLeft: "1rem" }}
              loading={createGroupLoading}
            />
          </div>
        </div>
      </form>
    </div>
  );
}
