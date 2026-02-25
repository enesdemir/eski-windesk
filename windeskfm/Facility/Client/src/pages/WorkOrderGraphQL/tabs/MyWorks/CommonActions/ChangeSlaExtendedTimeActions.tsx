import React, { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { SignumSlidingDialog } from "@/components/SignumComponents";
import { SignumLoading } from "@/components/SignumComponents";
import useToast from "@/hooks/useToast";
import { InputText } from "primereact/inputtext";

import * as yup from "yup";
import { yupResolver } from "@hookform/resolvers/yup";
import { useForm } from "react-hook-form";
import { useUpdateTaskSubSlaDeliveredTimeMutation } from "@/graphql/mutations/workorder/updateTaskForGeneralProperty.mutation.hooks";
import { useTaskAndCurrentStateQuery } from "@/graphql/queries/workorder/workOrderTaskDetail.queries.general.hooks";
import "../../../styles/Detail.css";

interface Params {
  show: boolean;
  setShow: React.Dispatch<React.SetStateAction<boolean>>;
  task: any;
  setShouldRefetch?: React.Dispatch<React.SetStateAction<boolean>>;
  handleRefresh?: () => void;
}

export const ChangeSlaExtendedTimeActions = ({
  show,
  setShow,
  task,
  setShouldRefetch,
  handleRefresh,
}: Params) => {
  const { toast } = useToast();
  const { t } = useTranslation(["common"]);
  const [buttonDisabled, setButtonDisabled] = useState<boolean>(false);

  const schema = yup.object({
    day: yup
      .number()
      .required(t("This field is required"))
      .max(365, t("This field accepts max 365"))
      .typeError(t("This field must be a number")),
    hour: yup
      .number()
      .required(t("This field is required"))
      .max(23, t("This field accepts max 23"))
      .typeError(t("This field must be a number")),
    minute: yup
      .number()
      .required(t("This field is required"))
      .max(59, t("This field accepts max 59"))
      .typeError(t("This field must be a number")),
  });

  const {
    register,
    handleSubmit,
    formState: { errors },
    control,
    setValue,
    reset,
  } = useForm({
    resolver: yupResolver(schema),
  });

  const {
    data: tasksubSlaExtendedTimeInfoData,
    loading: tasksubSlaExtendedTimeInfoLoading,
    error: tasksubSlaExtendedTimeInfoError,
    refetch: tasksubSlaExtendedTimeRefetch,
  } = useTaskAndCurrentStateQuery({
    variables: {
      where: {
        id: +task?.id,
        isDeleted: false,
        isCanceled: false,
      },
      workSpaceCurrrentStateConnectionWhere2: {
        node: { isDeleted: false, isCanceled: false, isSubSlaTimeExtentionState: true },
        edge: { isDeleted: false, isCanceled: false, hasDone: true, hasAssignedToUser: true, hasApproved: false },
      },
    },
  });

  const [updateTaskSubSlaDeliveredTimeMutation, { data: taskUpdateData, loading: taskUpdateLoading }] =
    useUpdateTaskSubSlaDeliveredTimeMutation();

  const onSubmit = async (data: any) => {
    console.log("-------------------------------------data---------------------", data);
    console.log("-------------------------------------task---------------------", task);
    const params = {
      taskId: task?.id?.toString(),
      stateId:
        tasksubSlaExtendedTimeInfoData?.taskGenerals?.[0]?.workSpaceCurrrentStateConnection?.edges?.[0]?.node?.id?.toString() ||
        "",
      deliveredTime:
        String(data.day).padStart(3, "0") +
        ":" +
        String(data.hour).padStart(2, "0") +
        ":" +
        String(data.minute).padStart(2, "0"),
    };

    updateTaskSubSlaDeliveredTimeMutation({
      variables: {
        updateTaskInput: params,
      },
    })
      .then((res) => {
        toast?.current?.show({
          severity: "success",
          summary: t("Successful"),
          detail: t("Sla extended time changed successfully"),
          life: 3000,
        });
        setShow(false);
        setShouldRefetch && setShouldRefetch(true);
        handleRefresh && handleRefresh();
      })
      .catch((err) => {
        toast?.current?.show({
          severity: "error",
          summary: t("Error"),
          detail: err.response ? err.response.data.message : err.message,
          life: 3000,
        });
        setShouldRefetch && setShouldRefetch(true);
      });
  };

  return tasksubSlaExtendedTimeInfoData?.taskGenerals?.[0]?.workSpaceCurrrentStateConnection?.edges?.[0]?.node
    ?.isSubSlaTimeExtentionState ? (
    <SignumSlidingDialog
      show={show}
      setShow={setShow}
      title={t("Change Sla Extended Time")}
      dialogStyle={{ width: "30vw" }}
      handleSubmit={() => {
        handleSubmit(onSubmit)();
      }}
      submitButtonLoading={taskUpdateLoading}
      submitButtonDisabled={buttonDisabled}
      modal={false}
    >
      <>
        <div className="formgrid grid" id="ClientComponentFormGrid">
          <div className="field col-12 md:col-4">
            <h5 className="field-title" style={{ marginBottom: "0.5em" }}>
              {t("Time-Day")}
            </h5>
            <div className="p-inputgroup ">
              <InputText
                className="integrated-input"
                autoComplete="off"
                {...register("day")}
                type="number"
                min={0}
                max={365}
                defaultValue={0}
                style={{ width: "100%" }}
              />
              <span className="p-inputgroup-addon"> {t("Day")} </span>
            </div>

            <p style={{ color: "red" }}>{errors.day?.message}</p>
          </div>

          <div className="field col-12 md:col-4">
            <h5 className="field-title" style={{ marginBottom: "0.5em" }}>
              {t("Time-Hour")}
            </h5>
            <div className="p-inputgroup ">
              <InputText
                className="integrated-input"
                autoComplete="off"
                {...register("hour")}
                type="number"
                min={0}
                max={23}
                defaultValue={0}
                style={{ width: "100%" }}
              />
              <span className="p-inputgroup-addon"> {t("Hour")} </span>
            </div>

            <p style={{ color: "red" }}>{errors.hour?.message}</p>
          </div>

          <div className="field col-12 md:col-4">
            <h5 className="field-title" style={{ marginBottom: "0.5em" }}>
              {t("Time-Minute")}
            </h5>
            <div className="p-inputgroup ">
              <InputText
                className="integrated-input"
                autoComplete="off"
                {...register("minute")}
                type="number"
                min={0}
                max={59}
                defaultValue={0}
                style={{ width: "100%" }}
              />
              <span className="p-inputgroup-addon">{t("Minute")}</span>
            </div>

            <p style={{ color: "red" }}>{errors.minute?.message}</p>
          </div>
        </div>
      </>
    </SignumSlidingDialog>
  ) : null;
};
