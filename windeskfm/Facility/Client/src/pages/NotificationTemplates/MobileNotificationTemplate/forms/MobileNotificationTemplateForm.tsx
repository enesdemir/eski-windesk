import { yupResolver } from "@hookform/resolvers/yup";
import moment from "moment";
import { Calendar } from "primereact/calendar";
import { InputText } from "primereact/inputtext";
import { InputTextarea } from "primereact/inputtextarea";
import { ProgressSpinner } from "primereact/progressspinner";
import { SelectButton } from "primereact/selectbutton";
import { TabPanel, TabView } from "primereact/tabview";
import React, { useEffect, useState } from "react";
import { Controller, set, useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";
import * as yup from "yup";

import { useAppSelector } from "@/app/hook";
import { SignumGeneralDialog } from "@components/SignumComponents";
import {
  useAddIntegrationToAnnouncementMutation,
  useUpdateAnnouncementMutation,
} from "@graphql/mutations/announcement/announcement.mutation.hooks";
import useToast from "@hooks/useToast";

import AnnouncementService from "@services/announcement";
import { useMobileNotificationTemplatesLazyQuery } from "@/graphql/queries/notification/mobilNotificationTemplate.queries.general.hooks";
import {
  useCreateMobileNotificationTemplateMutation,
  useUpdateMobileNotificationTemplateMutation,
} from "@/graphql/mutations/notification/notification.muations.hooks";
import { MobileNotificationTemplatesQuery } from "@/graphql/types/notification.generalTypes";

// Template keys from TaskNotificationPayload
const TASK_TEMPLATE_KEYS = [
  "task_code",
  "task_state",
  "task_description",
  "task_category",
  "task_category_protocol",
  "correction_period",
  "root_cause",
  "root_cause_description",
  "requested_by",
  "requested_date",
  "response_period",
  "completed_date",
  "completed_by",
  "appointment_date",
  "performance_parameter",
];

interface Params {
  editableKey: string | undefined | null;
  handleFormClose?: () => void;
  handleFormSubmit?: () => void;
}
const MobileNotificationTemplateForm = ({ editableKey, handleFormClose, handleFormSubmit }: Params) => {
  const { toast } = useToast();
  const { t } = useTranslation(["common"]);
  const [data, setData] = useState<any>();
  const [files, setFiles] = useState<any[]>([]);
  const [selectedStatus, setSelectedStatus] = useState(true);
  const language = useAppSelector((state) => state.language.language);
  const auth = useAppSelector((state) => state.auth);
  const isEdit = editableKey === undefined || editableKey === null ? false : true;

  const schema = yup.object({
    name: yup.string().required(t("This field is required")).max(50, t("This field accepts max 50 characters")),
    title: yup.string().required(t("This field is required")).max(50, t("This field accepts max 50 characters")),
    description: yup
      .string()
      .required(t("This field is required"))
      .max(256, t("This field accepts max 256 characters")),
  });

  const [fetchData, { loading }] = useMobileNotificationTemplatesLazyQuery({
    notifyOnNetworkStatusChange: true,
    variables: {
      where: {
        realm_EQ: auth.auth.realm,
      },
      parentOfMobileNotificationTemplateWhere2: {
        key_EQ: editableKey !== undefined && editableKey !== null ? editableKey : undefined,
        isDeleted_EQ: false,
      },
      parentOfMobileNotificationTemplateConnectionWhere2: {
        node: {
          isDeleted_EQ: false,
        },
      },
    },
  });

  useEffect(() => {
    if (editableKey !== undefined && editableKey !== null) {
      fetchData().then((res) => {
        let template: MobileNotificationTemplatesQuery["mobileNotificationTemplateMains"][0]["parentOfMobileNotificationTemplate"][0] =
          res?.data?.mobileNotificationTemplateMains[0].parentOfMobileNotificationTemplate[0] ?? {};
        Object.keys(template).forEach(function (key, index) {
          setValue(key as keyof typeof template, template[key as keyof typeof template]);
        });
      });
    }
  }, [editableKey]);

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

  const [
    createMobileNotificationTemplateMutation,
    { loading: createMobileNotificationTemplateLoading, error: createMobileNotificationTemplateError },
  ] = useCreateMobileNotificationTemplateMutation();

  const [
    updateMobileNotificationTemplateMutation,
    { loading: updateMobileNotificationTemplateLoading, error: updateMobileNotificationTemplateError },
  ] = useUpdateMobileNotificationTemplateMutation();

  useEffect(() => {
    if (isEdit === false) {
      reset({
        title: "",
        description: "",
        startDate: "",
        endDate: "",
      });
      setSelectedStatus(true);
    }
  }, [isEdit]);

  const onSubmit = async (data: any) => {
    if (isEdit === false) {
      let newTemplate: any = {};
      newTemplate = {
        input: {
          name: data?.name,
          title: data?.title,
          description: data?.description,
        },
      };

      createMobileNotificationTemplateMutation({ variables: newTemplate })
        .then((res) => {
          handleFormSubmit && handleFormSubmit();
          handleFormClose && handleFormClose();
          toast?.current?.show({
            severity: "success",
            summary: t("Successful"),
            // detail: t("Announcement Created"),
            detail: t("Mobile Notification Template Created"),
            life: 3000,
          });
          if (res?.errors) {
            throw res.errors;
          }
        })
        .catch((error) => {
          toast?.current?.show({
            severity: "error",
            summary: t("Error"),
            detail: error.response ? error.response.data.message : error.message,
          });
        });
    } else {
      let updateTemplate: any = {};

      updateTemplate = {
        input: {
          key: editableKey,
          title: data?.title,
          description: data?.description,
        },
      };

      updateMobileNotificationTemplateMutation({ variables: updateTemplate })
        .then((res) => {
          handleFormSubmit && handleFormSubmit();
          handleFormClose && handleFormClose();
          toast?.current?.show({
            severity: "success",
            summary: t("Successful"),
            detail: t("Mobile Notification Template Updated"),
            life: 3000,
          });
          if (res?.errors) {
            throw res.errors;
          }
        })
        .catch((error) => {
          toast?.current?.show({
            severity: "error",
            summary: t("Error"),
            detail: error.response ? error.response.data.message : error.message,
          });
        });
    }
  };

  return (
    <form id="ClientComponentForm">
      <SignumGeneralDialog
        title={
          isEdit === false
            ? t("Add Mobile Notification Template")
            : isEdit === true
              ? t("Edit Mobile Notification Template")
              : ""
        }
        show={true}
        handleFormClose={handleFormClose}
        dialogStyle={{ width: "70vw" }}
        handleSubmit={() => {
          handleSubmit(onSubmit)();
        }}
        submitButtonLoading={createMobileNotificationTemplateLoading || updateMobileNotificationTemplateLoading}
        dialogIdentifier={editableKey || ""} //dialogIdentifier is aim to get the id to write the url
      >
        <TabView renderActiveOnly={false}>
          <TabPanel header={t("Form")}>
            {loading || createMobileNotificationTemplateLoading || updateMobileNotificationTemplateLoading ? (
              <div className="form-spinner h-auto">
                <ProgressSpinner />
              </div>
            ) : (
              <div className="formgrid grid" style={{ display: "flex", gap: "2rem" }}>
                <div style={{ flex: "1" }} id="ClientComponentFormGrid">
                  <div className="field col-12 md:col-12" id="ClientComponentFormNameBox">
                    <h5
                      className="text-sm font-medium line-height-1"
                      style={{ marginBottom: "0.5em" }}
                      id="ClientComponentFormNameName"
                    >
                      {t("Template Name")}
                    </h5>
                    <InputText
                      className="required"
                      id="ClientComponentFormNameInputText"
                      autoComplete="off"
                      {...register("name")}
                      style={{ width: "100%" }}
                      defaultValue={data?.name || ""}
                      disabled={isEdit}
                    />
                    <p style={{ color: "red" }} id="ClientComponentFormNameErrorMsg">
                      {errors.name?.message}
                    </p>
                  </div>
                  <div className="field col-12 md:col-12" id="ClientComponentFormNameBox">
                    <h5
                      className="text-sm font-medium line-height-1"
                      style={{ marginBottom: "0.5em" }}
                      id="ClientComponentFormNameTitle"
                    >
                      {t("Title")}
                    </h5>
                    <InputText
                      className="required"
                      id="ClientComponentFormNameInputText"
                      autoComplete="off"
                      {...register("title")}
                      style={{ width: "100%" }}
                      defaultValue={data?.title || ""}
                    />
                    <p style={{ color: "red" }} id="ClientComponentFormNameErrorMsg">
                      {errors.title?.message}
                    </p>
                  </div>

                  <div className="field col-12 md:col-12" id="ClientComponentFormDescriptionBox">
                    <h5
                      className="text-sm font-medium line-height-1"
                      style={{ marginBottom: "0.5em" }}
                      id="ClientComponentFormDescriptionTitle"
                    >
                      {t("Description")}
                    </h5>
                    <InputTextarea
                      id="ClientComponentFormDescriptionInputText"
                      className="required"
                      autoComplete="off"
                      {...register("description")}
                      style={{ width: "100%" }}
                      defaultValue={data?.description || ""}
                      rows={7}
                    />
                    <p style={{ color: "red" }} id="ClientComponentFormDescriptionErrorMsg">
                      {errors.description?.message}
                    </p>
                  </div>
                </div>
                <div
                  style={{
                    flex: "0 0 300px",
                    borderLeft: "1px solid #dee2e6",
                    paddingLeft: "1.5rem",
                  }}
                >
                  <h5
                    className="text-sm font-medium line-height-1"
                    style={{ marginBottom: "1em", fontWeight: "600" }}
                  >
                    {t("Template Keys")}
                  </h5>
                  <div
                    style={{
                      backgroundColor: "#f8f9fa",
                      padding: "1rem",
                      borderRadius: "4px",
                      maxHeight: "400px",
                      overflowY: "auto",
                    }}
                  >
                    {TASK_TEMPLATE_KEYS.map((key) => (
                      <div
                        key={key}
                        style={{
                          marginBottom: "0.5rem",
                          padding: "0.5rem",
                          backgroundColor: "#fff",
                          borderRadius: "4px",
                          cursor: "pointer",
                          fontFamily: "monospace",
                          fontSize: "0.875rem",
                        }}
                        onClick={() => {
                          const templateKey = `{{task.${key}}}`;
                          navigator.clipboard.writeText(templateKey);
                          toast?.current?.show({
                            severity: "info",
                            summary: t("Copied"),
                            detail: `${templateKey} ${t("copied to clipboard")}`,
                            life: 2000,
                          });
                        }}
                        title={t("Click to copy")}
                      >
                        {`{{task.${key}}}`}
                      </div>
                    ))}
                  </div>
                  <p style={{ fontSize: "0.75rem", color: "#6c757d", marginTop: "0.5rem" }}>
                    {t("Click on any key to copy")}
                  </p>
                </div>
              </div>
            )}
          </TabPanel>
        </TabView>
      </SignumGeneralDialog>
    </form>
  );
};

export default MobileNotificationTemplateForm;
