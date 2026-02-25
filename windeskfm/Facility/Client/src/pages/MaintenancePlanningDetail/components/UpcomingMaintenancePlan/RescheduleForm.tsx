import { yupResolver } from "@hookform/resolvers/yup";
import moment from "moment";
import { Calendar } from "primereact/calendar";
import { InputText } from "primereact/inputtext";
import { ProgressSpinner } from "primereact/progressspinner";
import { TabPanel, TabView } from "primereact/tabview";
import React, { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";
import * as yup from "yup";

import { useAppSelector } from "../../../../app/hook";
import { SignumGeneralDialog } from "../../../../components/SignumComponents";
import { useRescheduleMaintenanceTaskMutation } from "../../../../graphql/mutations/workorder/maintenanceTaskSchedule.mutation.hooks";
import useToast from "../../../../hooks/useToast";
import { convertToUTCWithoutMutatingHours } from "../../../../utils/timezone.utils";

interface Params {
  showRecheduleForm: boolean;
  setShowRecheduleForm: React.Dispatch<React.SetStateAction<boolean>>;
  selectedUpcomingTask: any;
  upcomingPlanRefetch: any;
}

const RescheduleForm = ({
  showRecheduleForm,
  setShowRecheduleForm,
  selectedUpcomingTask,
  upcomingPlanRefetch,
}: Params) => {
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();
  const { t } = useTranslation(["common"]);
  const [data, setData] = useState<any>();
  const language = useAppSelector((state) => state.language.language);
  const today = new Date();

  const schema = yup.object({
    newPlannedStartDate: yup.string().required(t("This field is required")),
  });

  const {
    register,
    handleSubmit,
    // setValue,
    formState: { errors },
    control,
    // reset,
  } = useForm({
    defaultValues: {
      ...data,
    },
    resolver: yupResolver(schema),
  });
  const defaultWorkSpace = useAppSelector((state) => state.defaultWorkSpace.items);

  const [rescheduleMaintenanceTaskMutation, { loading: createAnnouncementLoading, error: createAnnouncementError }] =
    useRescheduleMaintenanceTaskMutation();

  // useEffect(() => {
  //   data &&
  //     Object.keys(data).forEach(function (key, index) {
  //       if (key === "startDate" || key === "endDate") {
  //         setValue(key, new Date(data[key]));
  //       } else if (key === "announcementStatus") {
  //         setSelectedStatus(data[key] === "1" ? true : false);
  //       } else {
  //         setValue(key, data[key]);
  //       }
  //     });
  // }, [data]);

  // useEffect(() => {

  //     reset({
  //       title: "",
  //       description: "",
  //       startDate: "",
  //       endDate: "",
  //     });

  // }, []);

  const onSubmit = async (data: any) => {
    let newReschedulue: any = {};
    newReschedulue = {
      rescheduleMaintenanceTaskInputs: {
        schedulerId: selectedUpcomingTask?.schedulerId,
        // dateTime: new Date(data?.newPlannedStartDate).toISOString(),
        // dateTime: new Date(data?.newPlannedStartDate).toISOString(),
        dateTime: convertToUTCWithoutMutatingHours(new Date(data?.newPlannedStartDate)),
        timezone: defaultWorkSpace.timezone,
      },
    };
    console.log("newReschedulue", newReschedulue);

    setLoading(true);
    rescheduleMaintenanceTaskMutation({ variables: newReschedulue })
      .then((res) => {
        setLoading(false);
        setShowRecheduleForm(false);
        upcomingPlanRefetch();
        toast?.current?.show({
          severity: "success",
          summary: t("Successful"),
          detail: t("Maintenance Task Rescheduled"),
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
        setLoading(false);
      });
  };

  return (
    <form id="ClientComponentForm">
      <SignumGeneralDialog
        title={t("Rescheduling Form")}
        show={showRecheduleForm}
        setShow={setShowRecheduleForm}
        dialogStyle={{ width: "30vw" }}
        handleSubmit={() => {
          handleSubmit(onSubmit)();
        }}
      >
        <TabView renderActiveOnly={false}>
          <TabPanel header={t("Form")}>
            {loading === false ? (
              <div className="formgrid grid" id="ClientComponentFormGrid">
                <div className="field col-12 md:col-12" id="ClientComponentFormNameBox">
                  <h5
                    className="text-sm font-medium line-height-1"
                    style={{ marginBottom: "0.5em" }}
                    id="ClientComponentFormNameTitle"
                  >
                    {t("Current Planned Start Date")}
                  </h5>
                  <InputText
                    id="ClientComponentFormNameInputText"
                    autoComplete="off"
                    {...register("title")}
                    style={{ width: "100%" }}
                    value={selectedUpcomingTask?.dateTime}
                    disabled
                  />
                  <p style={{ color: "red" }} id="ClientComponentFormNameErrorMsg">
                    {errors.title?.message}
                  </p>
                </div>

                <div className="field col-12 md:col-12" id="ClientComponentFormWarrantyStartDateBox">
                  <h5
                    className="text-sm font-medium line-height-1"
                    style={{ marginBottom: "0.5em" }}
                    id="ClientComponentFormWarrantyStartDateTitle"
                  >
                    {t("New Planned Start Date")}
                  </h5>
                  <Controller
                    name="newPlannedStartDate"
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
                    {errors.newPlannedStartDate?.message}
                  </p>
                </div>
              </div>
            ) : (
              <div className="form-spinner h-auto">
                <ProgressSpinner />
              </div>
            )}
          </TabPanel>
        </TabView>
      </SignumGeneralDialog>
    </form>
  );
};

export default RescheduleForm;
