import { yupResolver } from "@hookform/resolvers/yup";
import { InputText } from "primereact/inputtext";
import { ProgressSpinner } from "primereact/progressspinner";
import React, { useEffect, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";
import * as yup from "yup";

import { useAppSelector } from "@/app/hook";
import { SignumGeneralDialog } from "@components/SignumComponents";
import useToast from "@hooks/useToast";
import AdminService, { ContainerType, OperationalType } from "@/services/admin";
import {
  useFolderGroupsLazyQuery,
  useProjectGroupsLazyQuery,
} from "@/graphql/queries/workorder/workSpaceGroups.queries.general.hooks";
import WorkspaceGroupsService from "@/services/workspaceGroups";
import { FolderGroupsQuery, ProjectGroupsQuery, WorkSpaceGroupsQuery } from "@/graphql/types/workorder.generalTypes";

interface Params {
  editableId: number | undefined | null;
  selectedWorkspaceId: string;
  selectedFolderProjectId: string;
  selectedType: string;
  handleFormClose?: () => void;
  handleFormSubmit?: () => void;
}

export const FolderProjectGroupForm = ({
  editableId,
  selectedWorkspaceId,
  selectedFolderProjectId,
  selectedType,
  handleFormClose,
  handleFormSubmit,
}: Params) => {
  const { toast } = useToast();
  const { t } = useTranslation(["common"]);
  const [data, setData] = useState<WorkSpaceGroupsQuery["workSpaces"][0]["usingWorkspaceAsUserGroupUserGroups"][0]>();
  const language = useAppSelector((state) => state.language.language);
  const [loadingRest, setLoadingRest] = useState(false);

  const isEdit = editableId === undefined || editableId === null ? false : true;

  const schema = yup.object({
    name: yup.string().required(t("This field is required")).max(50, t("This field accepts max 50 characters")),
  });

  const [fetchFolderGroups, { loading: folderGroupsLoading }] = useFolderGroupsLazyQuery({
    variables: {
      where: {
        isDeleted: false,
        id: +selectedFolderProjectId,
      },
      usingFolderAsUserGroupUserGroupsWhere2: {
        isDeleted: false,
        id: editableId !== undefined && editableId !== null ? +editableId : undefined,
      },
    },
  });

  const [fetchProjectGroups, { loading: projectGroupsLoaidng }] = useProjectGroupsLazyQuery({
    variables: {
      where: {
        isDeleted: false,
        id: +selectedFolderProjectId,
      },
      usingProjectAsUserGroupUserGroupsWhere2: {
        isDeleted: false,
        id: editableId !== undefined && editableId !== null ? +editableId : undefined,
      },
    },
  });

  useEffect(() => {
    if (editableId !== undefined && editableId !== null) {
      selectedType === ContainerType.Folder
        ? fetchFolderGroups().then((res) => {
            let folderGroup: FolderGroupsQuery["folders"][0]["usingFolderAsUserGroupUserGroups"][0] =
              res?.data?.folders?.[0]?.usingFolderAsUserGroupUserGroups?.[0] ??
              ({} as FolderGroupsQuery["folders"][0]["usingFolderAsUserGroupUserGroups"][0]);
            Object.keys(folderGroup).forEach(function (key, index) {
              setValue(key as keyof typeof folderGroup, folderGroup[key as keyof typeof folderGroup]);
            });
          })
        : fetchProjectGroups().then((res) => {
            let projectGroup: ProjectGroupsQuery["projects"][0]["usingProjectAsUserGroupUserGroups"][0] =
              res?.data?.projects?.[0]?.usingProjectAsUserGroupUserGroups?.[0] ??
              ({} as ProjectGroupsQuery["projects"][0]["usingProjectAsUserGroupUserGroups"][0]);
            Object.keys(projectGroup).forEach(function (key, index) {
              setValue(key as keyof typeof projectGroup, projectGroup[key as keyof typeof projectGroup]);
            });
          });
    }
  }, [editableId]);

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
    control,
    reset,
  } = useForm({
    defaultValues: {
      ...data,
    },
    resolver: yupResolver(schema),
  });

  useEffect(() => {
    if (isEdit === false) {
      reset({
        name: "",
      });
    }
  }, [isEdit]);

  const onSubmit = async (data: any) => {
    if (isEdit === false) {
      let params: any = {
        containerId: +selectedFolderProjectId,
        containerType:
          selectedType === ContainerType.Folder
            ? ContainerType.Folder
            : selectedType === ContainerType.Project
              ? ContainerType.Project
              : null,
        operationalType: OperationalType.OperationalGroup,
        groups: [
          {
            name: data?.name,
            path: "",
          },
        ],
      };
      setLoadingRest(true);
      await AdminService.createGroupForWorkspace(params)
        .then(async (response) => {
          handleFormSubmit && handleFormSubmit();
          handleFormClose && handleFormClose();
          setLoadingRest(false);
          toast?.current?.show({
            severity: "success",
            summary: t("Successful"),
            detail: `${t("Group")} "` + params?.groups?.[0]?.name + `" ${t("Created Successfully")}`,
            life: 3000,
          });
        })
        .catch((error) => {
          toast?.current?.show({
            severity: "error",
            summary: t("Error"),
            detail: error.response ? error.response.data.message : error.message,
            life: 3000,
          });
          setLoadingRest(false);
        });
    } else {
      let updateNode: any = {};
      updateNode = {
        name: data?.name,
      };
      setLoadingRest(true);
      await WorkspaceGroupsService.groupUpdate(data?.referenceId, updateNode)
        .then(async (res) => {
          handleFormSubmit && handleFormSubmit();
          handleFormClose && handleFormClose();
          setLoadingRest(false);
          toast?.current?.show({
            severity: "success",
            summary: t("Successful"),
            detail: t("Group Updated"),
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
          setLoadingRest(false);
        });
    }
  };

  return (
    <form id="WorkspaceGroupForm">
      <SignumGeneralDialog
        title={isEdit === false ? t("Create New Group") : isEdit === true ? t("Edit Group") : ""}
        show={true}
        handleFormClose={handleFormClose}
        dialogStyle={{ width: "30vw" }}
        handleSubmit={() => {
          handleSubmit(onSubmit)();
        }}
        submitButtonLoading={folderGroupsLoading || projectGroupsLoaidng || loadingRest}
      >
        {folderGroupsLoading || projectGroupsLoaidng || loadingRest ? (
          <div className="form-spinner h-auto">
            <ProgressSpinner />
          </div>
        ) : (
          <div className="formgrid grid" id="ClientComponentFormGrid">
            <div className="field col-12 md:col-12" id="ClientComponentFormNameBox">
              <h5
                className="text-sm font-medium line-height-1"
                style={{ marginBottom: "0.5em" }}
                id="WorkspaceGroupFormNameLabel"
              >
                {t("Name")}
              </h5>
              <InputText
                className="required"
                id="ClientComponentFormNameInputText"
                autoComplete="off"
                {...register("name")}
                style={{ width: "100%" }}
              />
              <p style={{ color: "red" }} id="WorkspaceGroupFormNameErrorMsg">
                {errors.name?.message}
              </p>
            </div>
          </div>
        )}
      </SignumGeneralDialog>
    </form>
  );
};
