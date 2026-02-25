import { yupResolver } from "@hookform/resolvers/yup";
import moment from "moment-timezone";
import { InputText } from "primereact/inputtext";
import { ProgressSpinner } from "primereact/progressspinner";
import React, { useEffect, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";
import * as yup from "yup";

import { useAppSelector } from "@/app/hook";
import { SignumGeneralDialog } from "@components/SignumComponents";
import useToast from "@hooks/useToast";
import { Dropdown } from "primereact/dropdown";
import CustomGeneralWorkflow from "../../forms/CustomGeneralWorkflow/CustomGeneralWorkflow";
import { Chips } from "primereact/chips";
import { useWorkSpacesByUserIdLazyQuery } from "@/graphql/queries/workorder/workSpaces.queries.general.hooks";
import { useUpdateWorkSpacesMutation } from "@/graphql/mutations/workorder/workspace.mutation.general.hooks";
import WorkSpaceService from "@/services/workspace";
import { Customers } from "@/Enums/Common/common.enum";
import env from "@env";

interface Params {
  editableId: number | undefined | null;
  handleFormClose?: () => void;
  handleFormSubmit?: () => void;
}

interface WorkflowNode {
  id: number;
}

const WSForm = ({ editableId, handleFormClose, handleFormSubmit }: Params) => {
  const { toast } = useToast();
  const { t } = useTranslation(["common"]);
  const [data, setData] = useState<any>();
  const [selectedWorkflows, setSelectedWorkflows] = useState<WorkflowNode[]>([]);
  const [loading, setLoading] = useState(false);
  const language = useAppSelector((state) => state.language.language);
  const auth = useAppSelector((state) => state.auth);

  const isEdit = editableId === undefined || editableId === null ? false : true;
  const customerCode = env.VITE_API_CUSTOMER_CODE;
  // const workspaceCategory = [
  //   { name: t("Help Desk"), code: "HELP_DESK" },
  //   { name: t("Maintenance"), code: "MAINTENANCE" },
  //   { name: t("Support"), code: "SUPPORT" },
  //   { name: t("End User"), code: "END_USER" },
  // ];


  const workspaceCategory = [
    { name: t("Healthcare Facility"), code: "HEALTHCARE_FACILITY" },
    { name: t("Campus"), code: "CAMPUS" },
    { name: t("WorkPlace"), code: "WORKPLACE" },
    { name: t("Residantal Site"), code: "RESIDANTAL_SITE" },
  ];

  const timeZoneDatas = moment.tz.names();

  const schema = yup.object({
    name: yup.string().required(t("This field is required")).max(100, t("This field accepts max 100 characters")),
    category: yup.string().required(t("This field is required")),
    // timezone: isEdit ? yup.string() : yup.string().required(t("This field is required")),
    timezone: yup.string().required(t("This field is required")),
  });

  const [fetchData, { loading: lazyLoading }] = useWorkSpacesByUserIdLazyQuery({
    notifyOnNetworkStatusChange: true,
    variables: {
      where: {
        isDeleted: false,
      },
      workSpacesWhere2: {
        isDeleted: false,
        id: editableId !== undefined && editableId !== null ? +editableId : undefined,
      },
      workflowsConnectionWhere2: {
        edge: {
          isDeleted: false,
        },
        node: {
          isDeleted: false,
        },
      },
      parentOfWorkFlowsConnectionWhere2: {
        edge: {
          isDeleted: false,
        },
        node: {
          isDeleted: false,
        },
      },
    },
  });

  const [updateWorkSpacesMutation, { loading: updateLoading }] = useUpdateWorkSpacesMutation();

  const [fetchAllWorkspacesForDuplicateCheck] = useWorkSpacesByUserIdLazyQuery({
    variables: {
      where: {
        isDeleted: false,
      },
      workSpacesWhere2: {
        isDeleted: false,
      },
      workflowsConnectionWhere2: {
        edge: {
          isDeleted: false,
        },
        node: {
          isDeleted: false,
        },
      },
      parentOfWorkFlowsConnectionWhere2: {
        edge: {
          isDeleted: false,
        },
        node: {
          isDeleted: false,
        },
      },
    },
  });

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
    if (editableId === undefined || editableId === null) return;

    const variables = {
      workSpacesWhere2: {
        isDeleted: false,
        id: +editableId,
      },
      where: { isDeleted: false },
      workflowsConnectionWhere2: {},
      parentOfWorkFlowsConnectionWhere2: {},
    };

    fetchData({ variables, fetchPolicy: "network-only" }).then((res) => {
      const workSpacesList = res?.data?.workSpaces;
      if (!workSpacesList?.length) return;

      const result: any = workSpacesList.map((workspace: any) => ({
        name: workspace.name,
        category: workspace.category,
        tag: workspace.tag ?? [],
        timezone: workspace.timezone,
      }));

      const workSpace = result?.[0];
      if (workSpace) {
        Object.keys(workSpace).forEach((key) => setValue(key, workSpace[key]));
      }
    });
  }, [editableId, setValue]);

  useEffect(() => {
    if (isEdit === false) {
      reset({
        name: "",
        category: "",
        tag: "",
        timezone: "",
      });
      setSelectedWorkflows([]);
    }
  }, [isEdit]);

  const TAG_MAX_LENGTH = 30;
  const TAG_MAX_COUNT = 5;
  const normalizeTags = (tags: any) =>
    (Array.isArray(tags) ? tags : tags ? [tags] : [])
      .filter((t: string) => typeof t === "string" && t.length <= TAG_MAX_LENGTH)
      .slice(0, TAG_MAX_COUNT);

  const onSubmit = async (data: any) => {
    if (isEdit === false) {
      const normalizedName = (data?.name || "").trim().toLowerCase();
      const category = data?.category;

      if (normalizedName && category) {
        const duplicateCheckRes = await fetchAllWorkspacesForDuplicateCheck();
        const existingWorkspaces = duplicateCheckRes?.data?.workSpaces ?? [];
        const isDuplicate = existingWorkspaces.some(
          (ws: any) =>
            (ws.name || "").trim().toLowerCase() === normalizedName && ws.category === category
        );

        if (isDuplicate) {
          toast.current?.show({
            severity: "error",
            summary: t("Error"),
            detail: t("A workspace with the same name already exists in this category"),
            life: 3000,
          });
          return;
        }
      }

      let newWorkSpace: any = {};
      newWorkSpace = {
        name: data?.name,
        nodeType: "ProjectType0",
        category: data?.category,
        workflows: selectedWorkflows,
        tag: normalizeTags(data?.tag),
        timezone: data?.timezone,
      };

      setLoading(true);
      await WorkSpaceService.createWorkSpace(newWorkSpace)
        .then(async (res) => {
          let params = {
            userIdArray: [
              {
                id: auth.auth.id,
              },
            ],
          };
          await WorkSpaceService.addUserToWorkSpace(res.data.id, params as any)
            .then((res) => {
              handleFormSubmit && handleFormSubmit();
              handleFormClose && handleFormClose();
              setLoading(false);
            })
            .catch((err) => {
              toast.current?.show({
                severity: "error",
                summary: t("Error"),
                detail: err.response ? err.response.data.message : err.message,
                life: 3000,
              });
            });

          toast.current?.show({
            severity: "success",
            summary: t("Successful"),
            detail: t("Work Space Created"),
            life: 3000,
          });

          setLoading(false);
        })
        .catch((err) => {
          toast.current?.show({
            severity: "error",
            summary: t("Error"),
            detail: err.response ? err.response.data.message : err.message,
            life: 3000,
          });
          setLoading(false);
        });
    } else {
      const normalizedName = (data?.name || "").trim().toLowerCase();
      const category = data?.category;

      if (normalizedName && category && editableId != null) {
        const duplicateCheckRes = await fetchAllWorkspacesForDuplicateCheck();
        const existingWorkspaces = duplicateCheckRes?.data?.workSpaces ?? [];
        const isDuplicate = existingWorkspaces.some(
          (ws: any) =>
            (ws.name || "").trim().toLowerCase() === normalizedName &&
            ws.category === category &&
            +ws.id !== +editableId
        );

        if (isDuplicate) {
          toast.current?.show({
            severity: "error",
            summary: t("Error"),
            detail: t("A workspace with the same name already exists in this category"),
            life: 3000,
          });
          return;
        }
      }

      if (editableId == null) return;

      setLoading(true);
      const updatePayload: Record<string, unknown> = {};
      if (data?.name !== undefined) updatePayload.name = data.name;
      if (data?.category !== undefined) updatePayload.category = data.category;
      // if (data?.timezone !== undefined) updatePayload.timezone = data.timezone;
      if (data?.tag !== undefined) updatePayload.tag = normalizeTags(data.tag);

      updateWorkSpacesMutation({
        variables: {
          where: { id: editableId },
          update: updatePayload,
        },
      })
        .then(() => {
          toast.current?.show({
            severity: "success",
            summary: t("Successful"),
            detail: customerCode === Customers.EmlakYonetim ? t("Site Updated") : t("Workspace Updated"),
            life: 3000,
          });
          handleFormSubmit?.();
          handleFormClose?.();
        })
        .catch((err: any) => {
          const message = err?.graphQLErrors?.[0]?.message ?? err?.response?.data?.message ?? err?.message;
          toast.current?.show({
            severity: "error",
            summary: t("Error"),
            detail: message,
            life: 3000,
          });
        })
        .finally(() => {
          setLoading(false);
        });
    }
  };

  return (
    <form id="ClientComponentForm">
      <SignumGeneralDialog
        title={isEdit === false ? customerCode === Customers.EmlakYonetim ? t("Add Site") : t("Add Workspace") : isEdit === true ? customerCode === Customers.EmlakYonetim ? t("Edit Site") : t("Edit Workspace") : ""}
        show={true}
        handleFormClose={handleFormClose}
        dialogStyle={{ width: "30vw" }}
        handleSubmit={() => {
          handleSubmit(onSubmit)();
        }}
        submitButtonLoading={loading || updateLoading}
      >
        {(loading || updateLoading) ? (
          <div className="form-spinner h-auto">
            <ProgressSpinner />
          </div>
        ) : (
          <div className="formgrid grid mt-4" id="ClientComponentFormGrid">
            <div className="field col-12 md:col-12">
              <h5 className="required" style={{ marginBottom: "0.5em" }}>
                {t("Category")}
              </h5>
              <Controller
                defaultValue={data?.category || ""}
                name="category"
                control={control}
                render={({ field }) => (
                  <div>
                    <Dropdown
                      value={field.value}
                      className="required"
                      options={workspaceCategory}
                      optionLabel="name"
                      optionValue="code"
                      onChange={(e) => {
                        field.onChange(e.value);
                      }}
                      placeholder={t("Select Category")}
                      style={{ width: "100%" }}
                      showClear
                      emptyMessage={t("No Data Found")}
                    />
                  </div>
                )}
              />
              <p style={{ color: "red" }}>{errors.category?.message}</p>
            </div>

            <div className="field col-12 md:col-12">
              <h5 className="required" style={{ marginBottom: "0.5em" }}>
                {t("Name")}
              </h5>
              <InputText
                className="required"
                autoComplete="off"
                {...register("name")}
                style={{ width: "100%" }}
                defaultValue={data?.name || ""}
              />
              <p style={{ color: "red" }}>{errors.name?.message}</p>
            </div>

            {!isEdit && (
              <div className="field col-12 md:col-12">
                <CustomGeneralWorkflow
                  fieldLabel={t("Workflows")}
                  name="workflows"
                  placeholder={t("Select Workflow")}
                  control={control}
                  errors={errors}
                  data={data?.workflows}
                  isDisabled={false}
                  selectedWorkflows={selectedWorkflows}
                  setSelectedWorkflows={setSelectedWorkflows}
                />
              </div>
            )}

            <div className="field col-12 md:col-12 structureChips">
              <h5 style={{ marginBottom: "0.5em" }}>{t("Tag")}</h5>
              <Controller
                defaultValue={data?.tag || []}
                name="tag"
                control={control}
                render={({ field }) => (
                  <Chips
                    value={field.value}
                    max={TAG_MAX_COUNT}
                    onChange={(e) => {
                      const values = e.value ?? [];
                      const stringsInValue = values.filter((v): v is string => typeof v === "string");
                      const validLengthStrings = stringsInValue.filter((v) => v.length <= TAG_MAX_LENGTH);

                      if (validLengthStrings.length < stringsInValue.length) {
                        toast.current?.show({
                          severity: "warn",
                          summary: t("Warning"),
                          detail: t("Tag cannot exceed 30 characters"),
                          life: 3000,
                        });
                      }

                      const finalValues = validLengthStrings.slice(0, TAG_MAX_COUNT);
                      if (validLengthStrings.length > finalValues.length) {
                        toast.current?.show({
                          severity: "warn",
                          summary: t("Warning"),
                          detail: t("You can add at most 5 tags"),
                          life: 3000,
                        });
                      }

                      field.onChange(finalValues);
                    }}
                    style={{ width: "100%" }}
                    placeholder={t("Press Enter to add tag")}
                  />
                )}
              />
              <p className="text-color-secondary text-sm mt-1">
                {t("Max 30 characters per tag")}, {t("maximum 5 tags")}
              </p>
              <p style={{ color: "red" }}>{errors.tag?.message}</p>
            </div>

            {/* CMMS-2855: Time Zone - commented out on Edit Workspace, shown only on Add (!isEdit) below
            <div className="field col-12 md:col-12">
              <h5 className="required" style={{ marginBottom: "0.5em" }}>{t("Time Zone")}</h5>
              <Controller defaultValue={data?.timezone || ""} name="timezone" control={control}
                render={({ field }) => (
                  <div>
                    <Dropdown value={field.value} className="required" options={timeZoneDatas}
                      onChange={(e) => field.onChange(e.value)} placeholder={t("Select Timezone")}
                      style={{ width: "100%" }} showClear emptyMessage={t("No Data Found")} />
                  </div>
                )} />
              <p style={{ color: "red" }}>{errors.timezone?.message}</p>
            </div>
            */}
            {!isEdit && (
              <div className="field col-12 md:col-12">
                <h5 className="required" style={{ marginBottom: "0.5em" }}>
                  {t("Time Zone")}
                </h5>
                <Controller
                  defaultValue={data?.timezone || ""}
                  name="timezone"
                  control={control}
                  render={({ field }) => (
                    <div>
                      <Dropdown
                        value={field.value}
                        className="required"
                        options={timeZoneDatas}
                        onChange={(e) => {
                          field.onChange(e.value);
                        }}
                        placeholder={t("Select Timezone")}
                        style={{ width: "100%" }}
                        showClear
                        emptyMessage={t("No Data Found")}
                      />
                    </div>
                  )}
                />
                <p style={{ color: "red" }}>{errors.timezone?.message}</p>
              </div>
            )}
          </div>
        )}
      </SignumGeneralDialog>
    </form>
  );
};

export default WSForm;
