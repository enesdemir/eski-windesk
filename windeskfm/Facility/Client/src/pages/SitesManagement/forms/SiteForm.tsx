import { yupResolver } from "@hookform/resolvers/yup";
import moment from "moment-timezone";
import { InputText } from "primereact/inputtext";
import { ProgressSpinner } from "primereact/progressspinner";
import { useEffect, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";
import * as yup from "yup";

import { useAppSelector } from "@/app/hook";
import { SignumGeneralDialog } from "@components/SignumComponents";
import useToast from "@hooks/useToast";
import { Dropdown } from "primereact/dropdown";
import { Chips } from "primereact/chips";
import { useWorkSpacesByUserIdLazyQuery } from "@/graphql/queries/workorder/workSpaces.queries.general.hooks";
import WorkSpaceService from "@/services/workspace";
import env from "@env";
import {
  useCreateSitesMutation,
  useUpdateSitesMutation,
} from "@/graphql/mutations/site/addSite.mutation.general.hooks";
import { useUpdateWorkSpacesMutation } from "@/graphql/mutations/workorder/workspace.mutation.general.hooks";
import CustomGeneralWorkflow from "@/pages/WorkSpaces/forms/CustomGeneralWorkflow/CustomGeneralWorkflow";
import { useSiteListQuery } from "@/graphql/queries/site/siteList.queries.general.hooks";
import { SortDirection } from "@/Enums/Common/common.enum";
import { useCreateSiteMutation } from "@/graphql/mutations/site/createSite.mutation.hooks";

interface Params {
  editableId: number | undefined | null;
  handleFormClose?: () => void;
  handleFormSubmit?: () => void;
}

const SiteForm = ({ editableId, handleFormClose, handleFormSubmit }: Params) => {
  const { toast } = useToast();
  const { t } = useTranslation(["common"]);
  const [data, setData] = useState<any>();
  const [selectedWorkflows, setSelectedWorkflows] = useState<Node[]>([]);
  const [loading, setLoading] = useState(false);
  const language = useAppSelector((state) => state.language.language);
  const auth = useAppSelector((state) => state.auth);

  const [createSitesMutation, { data: siteData, loading: createSiteLoading, error }] = useCreateSitesMutation();

  const [
    createSiteMutation,
    { data: createSiteMutationData, loading: createSiteMutationLoading, error: createSiteMutationError },
  ] = useCreateSiteMutation();

  const isEdit = editableId === undefined || editableId === null ? false : true;
  const customerCode = env.VITE_API_CUSTOMER_CODE;
  // const workspaceCategory = [
  //   { name: t("Help Desk"), code: "HELP_DESK" },
  //   { name: t("Maintenance"), code: "MAINTENANCE" },
  //   { name: t("Support"), code: "SUPPORT" },
  //   { name: t("End User"), code: "END_USER" },
  // ];

  // const workspaceCategory = [
  //   { name: t("Site"), code: "HEALTHCARE_FACILITY" },
  //   { name: t("Campus"), code: "CAMPUS" },
  //   { name: t("WorkPlace"), code: "WORKPLACE" },
  //   { name: t("Residantal Site"), code: "RESIDANTAL_SITE" },
  // ];

  const workspaceCategory = [
    { name: t("Site"), code: "SITE" },
    { name: t("Campus"), code: "CAMPUS" },
    { name: t("WorkPlace"), code: "WORKPLACE" },
    { name: t("Other"), code: "OTHER" },
  ];

  const timeZoneDatas = moment.tz.names();

  const schema = yup.object({
    name: yup.string().required(t("This field is required")).max(100, t("This field accepts max 100 characters")),
    category: yup.string().required(t("This field is required")),
    timezone: yup.string().required(t("This field is required")),
  });

  const [updateWorkSpacesMutation, { loading: updateLoading }] = useUpdateWorkSpacesMutation();
  const [updateSitesMutation, { data: updateSiteData, loading: updateSiteLoading, error: updateSiteError }] =
    useUpdateSitesMutation();
  const {
    data: lastSiteData,
    loading: lastSiteLoading,
    error: lastSiteError,
  } = useSiteListQuery({
    variables: {
      options: {
        limit: 1,
        sort: [
          {
            createdAt: SortDirection.Desc,
          },
        ],
      },
    },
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

  useEffect(() => {
    if (editableId !== undefined && editableId !== null) {
      fetchData()
        .then((res) => {
          setData(res?.data?.workSpaces[0]);
          const result: any = res?.data?.workSpaces.map((workspace: any) => {
            const workflows: any = [];

            if (workspace?.workflowsConnection && workspace?.workflowsConnection?.edges) {
              workspace?.workflowsConnection?.edges?.forEach((edge: any) => {
                if (
                  edge?.node &&
                  edge?.node?.parentOfWorkFlowsConnection &&
                  edge?.node?.parentOfWorkFlowsConnection?.edges
                ) {
                  edge?.node?.parentOfWorkFlowsConnection?.edges?.forEach((parentEdge: any) => {
                    if (parentEdge?.node && parentEdge?.node?.id !== undefined) {
                      workflows.push(parentEdge.node.id);
                    }
                  });
                }
              });
            }

            return {
              name: workspace.name,
              category: workspace.category,
              tag: workspace.tag,
              timezone: workspace.timezone,
              workflows: workflows,
            };
          });

          let workSpace = result[0];
          Object.keys(workSpace).forEach(function (key, index) {
            setValue(key, workSpace[key]);
          });
        })
        .then(() => {
          setLoading(false);
        });
    }
    //setLoading(false);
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
        category: "",
        tag: "",
        timezone: "Europe/Istanbul",
      });
      setSelectedWorkflows([]);
    }
  }, [isEdit]);

  const onSubmit = async (data: any) => {
    if (isEdit === false) {
      let newWorkSpace: any = {};
      newWorkSpace = {
        name: data?.name,
        nodeType: "ProjectType0",
        category: data?.category,
        workflows: selectedWorkflows,
        tag: data?.tag === "" ? [] : data?.tag,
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
          if (res?.data?.id) {
            createSiteMutation({
              variables: {
                input: {
                  name: res?.data.properties?.name,
                  referenceId: res?.data?.id.toString(),
                  canDelete: res?.data?.properties?.canDelete,
                  isDeleted: res?.data?.properties?.isDeleted,
                },
              },
            });
          }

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
      setLoading(true);

      await updateSitesMutation({
        variables: {
          where: {
            workSpace_SINGLE: { referenceId: String(editableId) },
          },
          update: {
            name: data?.name,
          },
        },
      });
      await updateWorkSpacesMutation({
        variables: {
          where: {
            id: editableId,
          },
          update: {
            name: data?.name,
            category: data?.category,
            timezone: data?.timezone,
            //workflows: data?.workflows,

            tag: data?.tag,
          },
        },
      })
        .then((response) => {
          handleFormSubmit && handleFormSubmit();
          handleFormClose && handleFormClose();
          toast?.current?.show({
            severity: "success",
            summary: t("Successful"),
            detail: t("Workspace Updated"),
            life: 3000,
          });
          //setLoading(false);
        })
        .catch((err) => {
          toast?.current?.show({
            severity: "error",
            summary: t("Error"),
            detail: err.response ? err.response.data.message : err.message,
            life: 3000,
          });
          //setLoading(false);
        });

      //setLoading(false);
    }
  };

  return (
    <form id="ClientComponentForm">
      <SignumGeneralDialog
        title={isEdit === false ? t("Add Site") : isEdit === true ? t("Edit Site") : ""}
        show={true}
        handleFormClose={handleFormClose}
        handleSubmit={() => {
          handleSubmit(onSubmit)();
        }}
        submitButtonLoading={loading}
      >
        {loading ? (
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
                    onChange={(e) => {
                      field.onChange(e.value);
                    }}
                    style={{ width: "100%" }}
                    placeholder={t("Press Enter to add tag")}
                  />
                )}
              />
              <p style={{ color: "red" }}>{errors.tag?.message}</p>
            </div>

            <div className="field col-12 md:col-12">
              <h5 className="required" style={{ marginBottom: "0.5em" }}>
                {t("Time Zone")}
              </h5>
              <Controller
                defaultValue={data?.timezone || "Europe/Istanbul"}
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
          </div>
        )}
      </SignumGeneralDialog>
    </form>
  );
};

export default SiteForm;
