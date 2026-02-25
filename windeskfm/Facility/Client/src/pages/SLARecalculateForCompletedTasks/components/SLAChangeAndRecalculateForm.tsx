import { yupResolver } from "@hookform/resolvers/yup";
import { ProgressSpinner } from "primereact/progressspinner";
import React, { useState } from "react";
import { Controller, set, useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";
import * as yup from "yup";

import { useAppSelector } from "@/app/hook";
import { SignumGeneralDialog } from "@components/SignumComponents";
import useToast from "@hooks/useToast";
import CustomSLAByWorkflow from "@/components/CustomSLAByWorkflow/CustomSLAByWorkflow";
import TaskService from "@/services/tasks";

interface Params {
  selectedTaskData?: any;
  handleFormClose?: () => void;
  handleFormSubmit?: () => void;
  taskType?: string;
}

const SLAChangeAndRecalculateForm = ({ selectedTaskData, handleFormClose, handleFormSubmit, taskType }: Params) => {
  const { toast } = useToast();
  const { t } = useTranslation(["common"]);
  const [data, setData] = useState<any>();
  const language = useAppSelector((state) => state.language.language);
  const [slaRecalculateLoading, setSlaRecalculateLoading] = useState(false);

  const schema = yup.object({
    slaId: yup.string().required(t("This field is required")),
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
    const taskId = selectedTaskData?.id?.toString() ?? "";
    const calculateParameter = data?.slaId

    setSlaRecalculateLoading(true);

    await TaskService.recalculateSLAForCompletedTask(taskId, calculateParameter)
      .then(async (res) => {
        toast?.current?.show({
          severity: "success",
          summary: t("Successful"),
          detail: t("SLA recalculated successfully"),
          life: 3000,
        });
        handleFormSubmit && handleFormSubmit();
        handleFormClose && handleFormClose();
      })
      .catch((err) => {
        toast?.current?.show({
          severity: "error",
          summary: t("Error"),
          detail: err.response ? err.response.data.message : err.message,
          life: 3000,
        });
      })
      .finally(() => {
        setSlaRecalculateLoading(false);
      });
  };

  return (
    <>
      <form id="ClientComponentForm">
        <SignumGeneralDialog
          title={t("SLA Change and Recalculate") + " - " + selectedTaskData?.taskCode}
          show={true}
          handleFormClose={handleFormClose}
          dialogStyle={{ width: "40vw" }}
          handleSubmit={() => {
            handleSubmit(onSubmit)();
          }}
          submitButtonLoading={slaRecalculateLoading}
        >
          {slaRecalculateLoading ? (
            <div className="form-spinner h-auto">
              <ProgressSpinner />
            </div>
          ) : (
            <div className="formgrid grid" id="ClientComponentFormGrid">
              <div className="field col-12 md:col-12">
                <CustomSLAByWorkflow
                  fieldLabel="SLA"
                  name="slaId"
                  placeholder={t("Select SLA")}
                  control={control}
                  errors={errors}
                  isDisabled={false}
                  className="text-sm font-medium line-height-1"
                  taskType={taskType}
                  slaFilter={selectedTaskData?.sla?.id}
                  required="required"
                />
              </div>
            </div>
          )}
        </SignumGeneralDialog>
      </form>
    </>
  );
};

export default SLAChangeAndRecalculateForm;
