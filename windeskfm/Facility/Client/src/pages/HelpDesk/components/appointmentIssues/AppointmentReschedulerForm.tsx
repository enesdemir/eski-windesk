import { yupResolver } from "@hookform/resolvers/yup";
import { ProgressSpinner } from "primereact/progressspinner";
import { Calendar } from "primereact/calendar";
import React, { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";
import * as yup from "yup";
import moment from "moment";

import { useAppSelector } from "@/app/hook";
import { SignumGeneralDialog } from "@components/SignumComponents";
import useToast from "@hooks/useToast";
import TaskService from "@/services/tasks";

import { ChangeJobInput, ProcessTypeEnum } from "@/graphql/types/workorder.types.d";
import { ProcessSource } from "@/Enums/Call/call.enum";

interface CurrentCall {
  uid: string;
  code: string;
  status: string;
  channel: string;
  resultCode: string;
}

interface Params {
  selectedTaskData?: any;
  handleFormClose?: () => void;
  handleFormSubmit?: () => void;
  setIssuePreData?: React.Dispatch<React.SetStateAction<any>>;
  processSource?: string;
  phoneCallData?: any;
  requestedBy?: string;
  createCallAndConnectToAppointmentTask?: (taskData: any) => Promise<any>;
  currentCall?: CurrentCall;
}

const AppointmentReschedulerForm = ({
  selectedTaskData,
  handleFormClose,
  handleFormSubmit,
  setIssuePreData,
  processSource,
  phoneCallData,
  requestedBy,
  createCallAndConnectToAppointmentTask,
  currentCall
}: Params) => {
  const { toast } = useToast();
  const { t } = useTranslation(["common"]);
  const [data, setData] = useState<any>();
  const language = useAppSelector((state) => state.language.language);
  const [loading, setLoading] = useState(false);
  const today = new Date();

  const schema = yup.object({
    appointmentDate: yup.string().required(t("This field is required")),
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

  const onSubmit = async (data: any) => {
    const convertedDate = data?.appointmentDate
      ? (() => {
          const date = new Date(data.appointmentDate);
          date.setSeconds(0, 0);
          return date.toISOString();
        })()
      : null;

    setLoading(true);

    try {
      let callId = selectedTaskData?.callConnections?.[0]?.uid;

      if (processSource === ProcessSource.CALL_CENTER && !currentCall?.uid) {
        const newCallData = await createCallAndConnectToAppointmentTask?.(selectedTaskData);
        if (newCallData?.uid) {
          callId = newCallData.uid;
        }
      } else if (currentCall?.uid) {
        callId = currentCall.uid;
      }

      const appointmentTaskParams: ChangeJobInput = {
        callId: callId,
        date: convertedDate,
        processType: ProcessTypeEnum.ChangeDate,
        jobId: selectedTaskData?.jobId,
        taskCode: selectedTaskData?.taskCode,
        processSource: processSource,
      };

      await TaskService.updateAppointmentTask(appointmentTaskParams);

      toast?.current?.show({
        severity: "success",
        summary: t("Success"),
        detail: t("Appointment rescheduled successfully"),
        life: 3000,
      });

      // Update the appointment date in issuePreData
      setIssuePreData &&
        setIssuePreData((prevData: any) => {
          if (Array.isArray(prevData)) {
            return prevData.map((item: any) => {
              if (item.taskCode === selectedTaskData?.taskCode) {
                return {
                  ...item,
                  appointmentDate: data?.appointmentDate
                    ? moment(data.appointmentDate).format("DD.MM.YYYY HH:mm")
                    : data?.appointmentDate,
                };
              }
              return item;
            });
          }
          return prevData;
        });

      handleFormSubmit && handleFormSubmit();
    } catch (err: any) {
      toast?.current?.show({
        severity: "error",
        summary: t("Error"),
        detail: err.response ? err.response.data.message : err.message,
        life: 3000,
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <form id="ClientComponentForm">
        <SignumGeneralDialog
          title={t("Issue Appointment Reschedule") + " - " + selectedTaskData?.taskCode}
          show={true}
          handleFormClose={handleFormClose}
          dialogStyle={{ width: "40vw" }}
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
            <div className="field col-12 md:col-12">
              <h5 className="text-sm font-medium line-height-1" style={{ marginBottom: "0.5em" }}>
                {t("Appointment Date")}
              </h5>
              <Controller
                name="appointmentDate"
                control={control}
                render={({ field }) => (
                  <Calendar
                    dateFormat="dd/mm/yy"
                    inputClassName="integrated-input"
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
              <p style={{ color: "red" }}>{errors.appointmentDate?.message}</p>
            </div>
          )}
        </SignumGeneralDialog>
      </form>
    </>
  );
};

export default AppointmentReschedulerForm;
