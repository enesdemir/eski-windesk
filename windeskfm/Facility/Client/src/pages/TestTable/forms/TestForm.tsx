import { yupResolver } from "@hookform/resolvers/yup";
import moment from "moment";
import { Calendar } from "primereact/calendar";
import { InputText } from "primereact/inputtext";
import { InputTextarea } from "primereact/inputtextarea";
import { ProgressSpinner } from "primereact/progressspinner";
import { SelectButton } from "primereact/selectbutton";
import { TabPanel, TabView } from "primereact/tabview";
import React, { useEffect, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";
import * as yup from "yup";

import { useAppSelector } from "@/app/hook";
import CustomAnnouncementIntegrations from "@components/CustomAnnouncementIntegrations/CustomAnnouncementIntegrations";
import { SignumGeneralDialog } from "@components/SignumComponents";
import {
  useAddIntegrationToAnnouncementMutation,
  useCreateAnnouncementMutation,
  useUpdateAnnouncementMutation,
} from "@graphql/mutations/announcement/announcement.mutation.hooks";
import useToast from "@hooks/useToast";
import { useAnnouncementsLazyQuery } from "@graphql/queries/announcement/announcement.queries.general.hooks";
import { AnnouncementsQuery } from "@graphql/types/announcement.generalTypes";

interface Params {
  editableId: number | undefined | null;
  handleFormClose?: () => void;
  handleFormSubmit?: () => void;
}

const TestForm = ({ editableId, handleFormClose, handleFormSubmit }: Params) => {
  const { toast } = useToast();
  const { t } = useTranslation(["common"]);
  const [data, setData] = useState<AnnouncementsQuery["announcements"][0]>();
  const [selectedStatus, setSelectedStatus] = useState(true);
  const language = useAppSelector((state) => state.language.language);

  const isEdit = editableId === undefined || editableId === null ? false : true;

  const today = new Date();

  const statusTypes = [
    { name: t("Active"), value: true },
    { name: t("Passive"), value: false },
  ];

  const schema = yup.object({
    title: yup.string().required(t("This field is required")).max(50, t("This field accepts max 50 characters")),
    description: yup
      .string()
      .required(t("This field is required"))
      .max(256, t("This field accepts max 256 characters")),
    startDate: yup.string().required(t("This field is required")),
    endDate: yup.string().required(t("This field is required")),
  });

  const [fetchData, { loading }] = useAnnouncementsLazyQuery({
    notifyOnNetworkStatusChange: true,
    variables: {
      where: {
        isDeleted: false,
        id: editableId !== undefined && editableId !== null ? +editableId : undefined,
      },
    },
  });

  useEffect(() => {
    if (editableId !== undefined && editableId !== null) {
      fetchData().then((res) => {
        let announcement: AnnouncementsQuery["announcements"][0] = res?.data?.announcements[0] ?? {};
        Object.keys(announcement).forEach(function (key, index) {
          if (key === "startDate" || key === "endDate") {
            setValue(key, new Date(announcement[key]));
          } else if (key === "announcementStatus") {
            setSelectedStatus(announcement[key] === "1" ? true : false);
          } else {
            setValue(key as keyof typeof announcement, announcement[key as keyof typeof announcement]);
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
    defaultValues: {
      ...data,
    },
    resolver: yupResolver(schema),
  });

  const [createAnnouncementMutation, { loading: createAnnouncementLoading, error: createAnnouncementError }] =
    useCreateAnnouncementMutation();

  const [updateAnnouncementMutation, { loading: updateAnnouncementLoading, error: updateAnnouncementError }] =
    useUpdateAnnouncementMutation();

  const [
    addIntegrationToAnnouncementMutation,
    { loading: addIntegrationToAnnouncementLoading, error: addIntegrationToAnnouncementError },
  ] = useAddIntegrationToAnnouncementMutation();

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
      let newAnnouncement: any = {};
      newAnnouncement = {
        createAnnouncementInput: {
          title: data?.title,
          description: data?.description,
          // startDate: new Date(data?.startDate).toISOString(),
          // endDate: new Date(data?.endDate).toISOString(),
          startDate: moment(new Date(data?.startDate)).toISOString(true),
          endDate: moment(new Date(data?.endDate)).toISOString(true),
          announcementStatus: selectedStatus === true ? "1" : "0",
        },
      };

      createAnnouncementMutation({ variables: newAnnouncement })
        .then((res) => {
          if (data?.integrationIDs?.length > 0) {
            let stringIntegrationIDs = data?.integrationIDs.map(String);
            let newIntegration: any = {};
            newIntegration = {
              addIntegrationToAnnouncementInput: {
                integrationIDs: stringIntegrationIDs,
                id: res?.data?.createAnnouncement?.[0]?.id?.toString() ?? "",
              },
            };
            addIntegrationToAnnouncementMutation({ variables: newIntegration })
              .then((res) => {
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

          handleFormSubmit && handleFormSubmit();
          handleFormClose && handleFormClose();
          toast?.current?.show({
            severity: "success",
            summary: t("Successful"),
            detail: t("Announcement Created"),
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
      let updateAnnouncement: any = {};

      updateAnnouncement = {
        updateAnnouncementInput: {
          id: editableId !== undefined && editableId !== null ? editableId.toString() : undefined,
          payload: {
            title: data?.title,
            description: data?.description,
            // startDate: new Date(data?.startDate).toISOString(),
            // endDate: new Date(data?.endDate).toISOString(),
            startDate: moment(new Date(data?.startDate)).toISOString(true),
            endDate: moment(new Date(data?.endDate)).toISOString(true),
            updateAnnouncementTypeEnum: "UPDATE",
            announcementStatus: selectedStatus === true ? "1" : "0",
          },
        },
      };

      updateAnnouncementMutation({ variables: updateAnnouncement })
        .then((res) => {
          handleFormSubmit && handleFormSubmit();
          handleFormClose && handleFormClose();
          toast?.current?.show({
            severity: "success",
            summary: t("Successful"),
            detail: t("Announcement Updated"),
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
        title={isEdit === false ? t("Add Announcement") : isEdit === true ? t("Edit Announcement") : ""}
        show={true}
        handleFormClose={handleFormClose}
        dialogStyle={{ width: "30vw" }}
        handleSubmit={() => {
          handleSubmit(onSubmit)();
        }}
        submitButtonLoading={createAnnouncementLoading || updateAnnouncementLoading}
      >
        <TabView renderActiveOnly={false}>
          <TabPanel header={t("Form")}>
            {loading || createAnnouncementLoading || updateAnnouncementLoading ? (
              <div className="form-spinner h-auto">
                <ProgressSpinner />
              </div>
            ) : (
              <div className="formgrid grid" id="ClientComponentFormGrid">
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
                    rows={4}
                  />
                  <p style={{ color: "red" }} id="ClientComponentFormDescriptionErrorMsg">
                    {errors.description?.message}
                  </p>
                </div>

                <div className="field col-12 md:col-12" id="ClientComponentFormInstallationDateBox">
                  <h5
                    className="text-sm font-medium line-height-1"
                    style={{ marginBottom: "0.5em" }}
                    id="ClientComponentFormInstallationDateTitle"
                  >
                    {t("Start Date")}
                  </h5>
                  <Controller
                    name="startDate"
                    control={control}
                    render={({ field }) => (
                      <Calendar
                        dateFormat="dd/mm/yy"
                        inputClassName="integrated-input required"
                        value={field.value}
                        showIcon
                        style={{ width: "100%" }}
                        minDate={today}
                        showTime
                        showButtonBar
                        locale={language}
                        hideOnDateTimeSelect={true}
                        onChange={(e) => {
                          field.onChange(e.value);
                        }}
                      />
                    )}
                  />
                  <p style={{ color: "red" }} id="ClientComponentFormInstallationDateErrorMsg">
                    {errors.startDate?.message}
                  </p>
                </div>

                <div className="field col-12 md:col-12" id="ClientComponentFormWarrantyStartDateBox">
                  <h5
                    className="text-sm font-medium line-height-1"
                    style={{ marginBottom: "0.5em" }}
                    id="ClientComponentFormWarrantyStartDateTitle"
                  >
                    {t("End Date")}
                  </h5>
                  <Controller
                    name="endDate"
                    control={control}
                    render={({ field }) => (
                      <Calendar
                        dateFormat="dd/mm/yy"
                        inputClassName="integrated-input required"
                        value={field.value}
                        showIcon
                        style={{ width: "100%" }}
                        minDate={today}
                        showTime
                        showButtonBar
                        locale={language}
                        hideOnDateTimeSelect={true}
                        onChange={(e) => {
                          field.onChange(e.value);
                        }}
                      />
                    )}
                  />
                  <p style={{ color: "red" }} id="ClientComponentFormWarrantyStartDateErrorMsg">
                    {errors.endDate?.message}
                  </p>
                </div>
                {isEdit === false ? (
                  <div className="field col-12 md:col-12">
                    <CustomAnnouncementIntegrations
                      fieldLabel={t("Integration Service")}
                      name="integrationIDs"
                      placeholder={t("Select Integration")}
                      control={control}
                      errors={errors}
                      className="text-sm font-medium line-height-1"
                    />
                  </div>
                ) : null}
                <div className="field col-12 md:col-12">
                  <SelectButton
                    className="signum-select-button-status"
                    optionLabel="name"
                    value={selectedStatus}
                    onChange={(e) => setSelectedStatus(e.value)}
                    options={statusTypes}
                    unselectable={false}
                  />
                </div>
              </div>
            )}
          </TabPanel>
        </TabView>
      </SignumGeneralDialog>
    </form>
  );
};

export default TestForm;
