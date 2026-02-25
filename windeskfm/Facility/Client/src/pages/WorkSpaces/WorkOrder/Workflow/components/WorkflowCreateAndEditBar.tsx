import { yupResolver } from "@hookform/resolvers/yup";
import { Button } from "primereact/button";
import { Dropdown } from "primereact/dropdown";
import { InputText } from "primereact/inputtext";
import { useEffect, useMemo } from "react";
import { Controller, useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { useParams } from "react-router-dom";
import * as yup from "yup";

import { useAppSelector } from "../../../../../app/hook";
import { useCreateWorkFlowMutation } from "../../../../../graphql/mutations/workorder/workflow.mutations.hooks";
import {
  useQueryQuery,
  useWorkFlowsInRootQuery,
} from "../../../../../graphql/queries/workorder/workflow.queries.general.hooks";
import useToast from "../../../../../hooks/useToast";
import WorkflowService from "../../../../../services/workflow";
import { dataURLFileLoader } from "@cyntler/react-doc-viewer";
import workSpaceService from "../../../../../services/workspace";

export enum FormType {
  Create = "Create",
  Edit = "Edit",
}

interface Params {
  getWorkflows: () => void;
  formType?: FormType.Create | FormType.Edit;
  workflowData?: any;
  loading: boolean;
  setLoading: React.Dispatch<React.SetStateAction<boolean>>;
  setVisible?: (visible: boolean) => void;
  selectedWorkspaceKey: string;
}
export const WorkflowCreateAndEditBar = ({
  getWorkflows,
  formType = FormType.Create,
  workflowData,
  loading,
  setLoading,
  setVisible,
  selectedWorkspaceKey,
}: Params) => {
  const { t } = useTranslation(["common"]);
  const { toast } = useToast();
  const params = useParams();
  const language = useAppSelector((state) => state.language.language);
  const auth = useAppSelector((state) => state.auth);

  const workspaceId = params.id || "";

  const {
    data: getTemplatesData,
    // loading: getTemplatesLoading,
    // error: getTemplatesError,
    refetch: refetchTemplates,
  } = useQueryQuery({
    variables: {
      where: {
        realm: auth.auth.realm,
      },

      parentOfWorkSpacesWhere2: {
        key: selectedWorkspaceKey,
      },

      workflowTaskTypeTaskTypesWhere2: {
        language: language,
      },
    },
  });

  const {
    data: getWorkFlowsInRootData,
    // loading: getTemplatesLoading,
    // error: getTemplatesError,
    refetch: refetchWorkFlowsInRoot,
  } = useWorkFlowsInRootQuery({
    variables: {
      where: {
        realm: auth.auth.realm,
        isDeleted: false,
        isCanceled: false,
      },
      parentOfWorkFlowsConnectionWhere2: {
        edge: {
          isCanceled: false,
          isDeleted: false,
        },
        node: {
          isCanceled: false,
          isDeleted: false,
          NOT: {
            code: "Base1",
          },
        },
      },
    },
  });

  const setTemplatesInRoot = () => {
    let setWorkFlowsInRootDataOthetThangetTemplatesData =
      getWorkFlowsInRootData?.workFlowMains?.[0]?.parentOfWorkFlowsConnection?.edges.map((inroot) => {
        let control = 0;
        getTemplatesData?.workSpaceMains?.[0]?.parentOfWorkSpaces?.[0]?.workflows?.[0]?.parentOfWorkFlows?.map(
          (inws) => {
            if (inroot?.node?.referenceId === inws?.referenceId) {
              control = 1;
            }
          },
        );
        if (control == 0) {
          return { id: inroot?.node?.id, name: inroot?.node?.name };
        }
      });
    setWorkFlowsInRootDataOthetThangetTemplatesData = setWorkFlowsInRootDataOthetThangetTemplatesData?.filter(
      (item: any) => item !== undefined,
    );
    return setWorkFlowsInRootDataOthetThangetTemplatesData;
  };

  const [
    createWorkFlowMutation,
    {
      // data: createWorkflowData,
      loading: createWorkflowLoading,
      // error: createWorkflowError
    },
  ] = useCreateWorkFlowMutation({
    variables: {
      createWorkFlowInput: {
        name: "",
        taskTypeCode: "",
        workSpaceId: "",
        default: false,
        description: "",
        tag: [],
      },
    },
  });

  useEffect(() => {
    setLoading(createWorkflowLoading);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [createWorkflowLoading]);

  function removeDuplicates(array: { code: string; name: string }[]): { code: string; name: string }[] {
    const uniqueArray: { code: string; name: string }[] = [];
    const seen: { [key: string]: boolean } = {};

    for (const item of array) {
      // Convert the object to a string to check for uniqueness
      const itemString = JSON.stringify(item);

      if (!seen[itemString]) {
        seen[itemString] = true;
        uniqueArray?.push(item);
      }
    }

    return uniqueArray;
  }

  const setTemplates = (data: any) => {
    let templates = data?.workSpaceMains[0]?.parentOfWorkSpaces[0]?.workflows[0]?.parentOfWorkFlows?.map(
      (item: any, key: any) => {
        return {
          code: item?.taskType[0]?.code,
          name: item?.taskType[0]?.name,
        };
      },
    );

    const uniqueArray = templates ? removeDuplicates(templates) : [];

    const filteredUniqueArray = uniqueArray.filter((item) => item.code !== "Base001");

    return filteredUniqueArray;
  };

  const templatesData = useMemo(() => {
    return setTemplates(getTemplatesData);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [getTemplatesData]);

  const templatesDataInRoot = useMemo(() => {
    return setTemplatesInRoot();
  }, [getWorkFlowsInRootData, getTemplatesData]);

  const schema = yup.object({
    name: yup.string().required(t("Name is required")).max(50, t("Workflow name max length is 50 characters")),
    template: yup.string().required(t("Template is required")),
  });

  const schemaInRoot = yup.object({
    template: yup.string().required(t("Template is required")),
  });

  const {
    register,
    handleSubmit,
    // watch,
    // reset,
    setValue,
    formState: { errors },
    control,
  } = useForm({
    defaultValues: {
      name: "",
      template: "",
    },
    resolver: yupResolver(schema),
  });

  const {
    register: registerInRoot,
    handleSubmit: handleSubmitInRoot,
    // watch,
    // reset,
    setValue: setValueInRoot,
    formState: { errors: errorsInRoot },
    control: controlInRoot,
  } = useForm({
    defaultValues: {
      name: "",
      template: "",
    },
    resolver: yupResolver(schemaInRoot),
  });

  const onSubmit = async (data: any) => {
    if (formType === "Create") {
      let newNode: any = {};
      newNode = {
        createWorkFlowInput: {
          name: data?.name,
          taskTypeCode: data?.template,
          workSpaceId: workspaceId,
          default: false,
          description: "",
          tag: [],
        },
      };
      console.log(newNode);
      createWorkFlowMutation({ variables: newNode })
        .then((res: any) => {
          toast?.current?.show({
            severity: "success",
            summary: t("Successful"),
            detail: `${t("Group")} "` + newNode?.createWorkFlowInput?.name + `" ${t("created successfully")}`,
            life: 3000,
          });
          setValue("name", "");
          setValue("template", "");
          getWorkflows();
          setLoading(false);
        })
        .catch((error: any) => {
          toast?.current?.show({
            severity: "error",
            summary: t("Error"),
            detail: error.response ? error.response.data.message : error.message,
          });
        });
    } else if (formType === "Edit") {
      let updatedWorkflow = {
        name: data?.name,
      };

      setLoading(true);
      await WorkflowService.updateWorkflow(workspaceId.toString(), workflowData.id.toString(), updatedWorkflow)
        .then((res) => {
          toast?.current?.show({
            severity: "success",
            summary: t("Successful"),
            detail: `${t("Workflow")} "` + updatedWorkflow?.name + `" ${t("updated successfully")}`,
            life: 3000,
          });
          getWorkflows();
          setVisible?.(false);
          setLoading(false);
        })
        .catch((error) => {
          toast?.current?.show({
            severity: "error",
            summary: t("Error"),
            detail: error.response ? error.response.data.message : error.message,
            life: 2000,
          });
          setLoading(false);
        });
    }
  };

  const onSubmitInRoot = async (data: any) => {
    console.log("dataInRoot", data);
    console.log("formType", formType);
    console.log("workspaceId", workspaceId);

    if (formType === "Create") {
      setLoading(true);
      try {
        await workSpaceService.addWorkFlowToWorkSpace({
          workSpaceId: workspaceId.toString(),
          workFlowId: data?.template?.toString(),
        });
        toast?.current?.show({
          severity: "success",
          summary: t("Successful"),
          detail: `${t("Workflow")} added to workspace ${t("successfully")}`,
          life: 3000,
        });
        getWorkflows();
        await Promise.all([refetchTemplates(), refetchWorkFlowsInRoot()]);
        setVisible?.(false);
        setLoading(false);
      } catch (error: any) {
        toast?.current?.show({
          severity: "error",
          summary: t("Error"),
          detail: error.response ? error.response.data.message : error.message,
          life: 2000,
        });
        setLoading(false);
      }
    }
  };

  if (formType === "Edit" && workflowData) {
    setValue("name", workflowData?.name);
  }

  return (
    <div
      style={{
        // backgroundColor: "#f8f9fa",
        border: "1px solid #dee2e6",
        borderRadius: "4px",
        padding: "1rem",
      }}
      className="field col-12 md:col-12"
    >
      {/* İki formu yan yana saran flex container */}
      <div
        style={{
          display: "flex",
          gap: "1rem",
          alignItems: "flex-start",
          flexWrap: "wrap", // dar ekranda alta düşsün
        }}
      >
        {/* Form 1 */}
        <form
          onSubmit={handleSubmit(onSubmit, (err) => {
            const message = err.name?.message || err.template?.message;
            if (message) {
              toast?.current?.show({
                severity: "error",
                summary: t("Error"),
                detail: message,
                life: 3000,
              });
            }
          })}
          style={{
            flex: 1,
            minWidth: 0, // taşmayı önler
            width: "100%",
            overflow: "auto",
          }}
        >
          {formType === "Create" && <p>{t("Create New Workflow")}</p>}
          <div style={{ display: "flex", alignItems: "flex-start" }}>
            <div>
              <InputText
                autoComplete="off"
                {...register("name")}
                style={{ width: "100%" }}
                placeholder={t("Workflow Name")}
              />
            </div>

            <div>
              <Controller
                defaultValue={""}
                name={"template"}
                control={control}
                render={({ field }) => {
                  return (
                    <Dropdown
                      id={field.name}
                      value={field.value}
                      className="ml-2"
                      optionLabel="name"
                      optionValue="code"
                      placeholder={t("Select a Template")}
                      options={templatesData}
                      focusInputRef={field.ref}
                      onChange={(e) => {
                        field.onChange(e.value);
                      }}
                      emptyMessage={t("No Data Found")}
                    />
                  );
                }}
              />
              <p style={{ color: "red" }}>{errors.template?.message}</p>
            </div>

            <div>
              <Button
                type="submit"
                value="Submit"
                label={formType === FormType.Create ? t("Create") : t("Save")}
                className=""
                style={{ marginLeft: "1rem" }}
                loading={createWorkflowLoading}
              />
            </div>
          </div>
        </form>

        {/* Form 2 */}
        <form
          onSubmit={handleSubmitInRoot(onSubmitInRoot)}
          style={{
            flex: 1,
            minWidth: 0, // taşmayı önler
            width: "100%",
            overflow: "auto",
          }}
        >
          {formType === "Create" && <p>{t("Add New Workflow To Workspace")}</p>}
          <div style={{ display: "flex", alignItems: "flex-start" }}>
            <div>
              <Controller
                defaultValue={""}
                name={"template"} // Not: Aynı RHF instance'ında aynı isim çakışabilir, gerekirse değiştir.
                control={controlInRoot}
                render={({ field }) => {
                  return (
                    <Dropdown
                      id={field.name}
                      value={field.value}
                      className="ml-2"
                      optionLabel="name"
                      optionValue="id"
                      placeholder={t("Select a Template")}
                      options={templatesDataInRoot}
                      focusInputRef={field.ref}
                      onChange={(e) => {
                        field.onChange(e.value);
                      }}
                      emptyMessage={t("No Data Found")}
                    />
                  );
                }}
              />
              <p style={{ color: "red" }}>{errorsInRoot.template?.message}</p>
            </div>

            <div>
              <Button
                type="submit"
                value="Submit"
                label={formType === FormType.Create ? t("Add") : t("Save")}
                className=""
                style={{ marginLeft: "1rem" }}
                loading={createWorkflowLoading}
              />
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};
