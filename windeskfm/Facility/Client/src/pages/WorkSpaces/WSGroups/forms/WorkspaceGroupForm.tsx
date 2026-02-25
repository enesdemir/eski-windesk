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
import { useWorkSpacesGroupsWithRelationsLazyQuery } from "@/graphql/queries/workorder/workSpaceGroups.queries.general.hooks";
import WorkspaceGroupsService from "@/services/workspaceGroups";
import { WorkSpaceGroupsQuery, WorkSpacesGroupsWithRelationsQuery } from "@/graphql/types/workorder.generalTypes";
import { Checkbox, Tooltip } from "@mui/material";
import CustomRequestType from "@/components/RequestTypes/RequestTypes";
import CustomRequestTypeByWorkspace from "@/components/RequestTypes/WorkSpaceRequestTypes";
import { IssueRequestType } from "@/Enums/Workorder/workorder.enum";

interface Params {
  editableId: number | undefined | null;
  selectedWorkspaceId: string;
  handleFormClose?: () => void;
  handleFormSubmit?: () => void;
}

export const WorkspaceGroupForm = ({ editableId, selectedWorkspaceId, handleFormClose, handleFormSubmit }: Params) => {
  const { toast } = useToast();
  const { t } = useTranslation(["common"]);
  //const [data, setData] = useState<WorkSpacesGroupsWithRelationsQuery["workSpaces"][0]["usingWorkspaceAsUserGroupUserGroupsConnection"]["edges"][0]["node"]>();

  const language = useAppSelector((state) => state.language.language);
  const [loadingRest, setLoadingRest] = useState(false);

  const [isDefault, setIsDefault] = useState(false);

  const isEdit = editableId === undefined || editableId === null ? false : true;

  const schema = yup.object({
    name: yup.string().required(t("This field is required")).max(50, t("This field accepts max 50 characters")),
    email: yup
      .string()
      .transform((value) => (value === "" ? null : value))
      .email("Geçerli bir email giriniz")
      .nullable()
      .notRequired(),
    requestType: yup.string().required(t("This field is required")),
  });

  const [fetchData, { loading }] = useWorkSpacesGroupsWithRelationsLazyQuery({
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
          id: editableId !== undefined && editableId !== null ? +editableId : undefined,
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
    },
  });

  useEffect(() => {
    if (editableId !== undefined && editableId !== null) {
      fetchData().then((res) => {
        let workspaceGroup: WorkSpacesGroupsWithRelationsQuery["workSpaces"][0]["usingWorkspaceAsUserGroupUserGroupsConnection"]["edges"][0]["node"] =
          res?.data?.workSpaces?.[0]?.usingWorkspaceAsUserGroupUserGroupsConnection?.edges?.[0]?.node ??
          ({} as WorkSpacesGroupsWithRelationsQuery["workSpaces"][0]["usingWorkspaceAsUserGroupUserGroupsConnection"]["edges"][0]["node"]);
        Object.keys(workspaceGroup).forEach(function (key, index) {
          console.log("key: ", key, " value: ", workspaceGroup[key as keyof typeof workspaceGroup]);
          if (key === "issueRequestTypeConnection") {
            setValue("requestType", workspaceGroup.issueRequestTypeConnection?.edges?.[0]?.node?.code);
          } else {
            setValue(key as keyof typeof workspaceGroup, workspaceGroup[key as keyof typeof workspaceGroup]);
          }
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
    // defaultValues: {
    //   ...data, requestType
    // },
    resolver: yupResolver(schema),
  });

  useEffect(() => {
    if (isEdit === false) {
      reset({
        name: "",
        email: "",
        isDefault: false,
        requestType: "",
      });
    }
  }, [isEdit]);

  const onSubmit = async (data: any) => {
    if (isEdit === false) {
      let params: any = {
        containerId: +selectedWorkspaceId,
        containerType: ContainerType.WorkSpace,
        operationalType: OperationalType.OperationalGroup,
        groups: [
          {
            name: data?.name,
            path: "",
            isDefault: data?.isDefault,
            email: data?.email,
            requestType: data?.requestType,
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
        email: data?.email,
        requestType: data?.requestType,
        isDefault: data?.isDefault,
      };
      setLoadingRest(true);
      await WorkspaceGroupsService.groupUpdate(data?.referenceId, updateNode)
        .then(async (res) => {
          setTimeout(() => {
            handleFormSubmit && handleFormSubmit();
          }, 1000);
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
        submitButtonLoading={loading || loadingRest}
      >
        {loading || loadingRest ? (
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
                {t("Group Name")}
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

            <div className="field col-12 md:col-12" id="ClientComponentFormEmailBox">
              <h5
                className="text-sm font-medium line-height-1"
                style={{ marginBottom: "0.5em" }}
                id="WorkspaceGroupFormEmailLabel"
              >
                {t("Group Email")}
              </h5>
              <InputText
                id="ClientComponentFormEmailInputText"
                autoComplete="off"
                {...register("email")}
                style={{ width: "100%" }}
              />
              <p style={{ color: "red" }} id="WorkspaceGroupFormEmailErrorMsg">
                {errors.email?.message}
              </p>
            </div>

            <div className="field col-12 ">
              <Tooltip placement="bottom-start" title={t("Default group checkbox decription")}>
                <span>{t("Default group for new user")}</span>
              </Tooltip>
              <Controller
                name="isDefault"
                control={control}
                render={({ field }) => (
                  <>
                    <label htmlFor={field.name}></label>
                    <Checkbox
                      id={field.name}
                      checked={field.value || isDefault}
                      inputRef={field.ref}
                      onChange={(e: any) => {
                        field.onChange(e.target.checked);
                        setIsDefault(e.target.checked);
                      }}
                    />
                  </>
                )}
              />
              <p style={{ color: "red" }}>{errors.isDefault?.message}</p>
            </div>

            <div className="field col-12 md:col-6">
              <CustomRequestTypeByWorkspace
                workSpaceId={selectedWorkspaceId}
                language={language}
                fieldLabel="Request Type Relation"
                name="requestType"
                placeholder={t("Select")}
                control={control}
                errors={errors}
                isDisabled={false}
                className="text-sm font-medium line-height-1"
                required="required"
              />
            </div>
          </div>
        )}
      </SignumGeneralDialog>
    </form>
  );
};
