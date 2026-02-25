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
  handleFilterSaveFormClose?: () => void;
  handleFormSubmit?: () => void;
}

const FilterSaveForm = ({ editableId, handleFilterSaveFormClose, handleFormSubmit }: Params) => {
  const { toast } = useToast();
  const { t } = useTranslation(["common"]);
  const [data, setData] = useState<any>();
  const [selectedStatus, setSelectedStatus] = useState(true);
  const language = useAppSelector((state) => state.language.language);

  const isEdit = editableId === undefined || editableId === null ? false : true;


  const schema = yup.object({
    filterName: yup.string().required(t("This field is required")).max(50, t("This field accepts max 50 characters"))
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
        filterName: ""
      });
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
          handleFilterSaveFormClose && handleFilterSaveFormClose();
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
          handleFilterSaveFormClose && handleFilterSaveFormClose();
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
        handleFormClose={handleFilterSaveFormClose}
        dialogStyle={{ width: "30vw" }}
        handleSubmit={() => {
          handleSubmit(onSubmit)();
        }}
        submitButtonLoading={createAnnouncementLoading || updateAnnouncementLoading}
      >
        <div className="formgrid grid" id="ClientComponentFormGrid">
          <div className="field col-12 md:col-12" id="ClientComponentFormNameBox">
            <h5
              className="text-sm font-medium line-height-1"
              style={{ marginBottom: "0.5em" }}
              id="ClientComponentFormNameTitle"
            >
              {t("Filter Name")}
            </h5>
            <InputText
              className="required"
              id="ClientComponentFormNameInputText"
              autoComplete="off"
              {...register("filterName")}
              style={{ width: "100%" }}
              defaultValue={data?.filterName || ""}
            />
            <p style={{ color: "red" }} id="ClientComponentFormNameErrorMsg">
              {errors.filterName?.message}
            </p>
          </div>
        </div>
      </SignumGeneralDialog>
    </form>
  );
};

export default FilterSaveForm;
