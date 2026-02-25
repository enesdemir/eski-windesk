import React, { useState } from "react";
import { InputText } from "primereact/inputtext";
import { useForm, Controller } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as yup from "yup";
import { useTranslation } from "react-i18next";
import { Button } from "primereact/button";
import { Dialog } from "primereact/dialog";

import useToast from "../../../hooks/useToast";
import { Dropdown } from "primereact/dropdown";
import ConsumptionService from "../../../services/consumption";

interface Params {
  showRequestForm: boolean;
  setShowRequestForm: any;
  getRequests: () => void;
}

const RequestCreateDialog = ({ showRequestForm, setShowRequestForm, getRequests }: Params) => {
  const { toast } = useToast();
  const { t } = useTranslation(["common"]);
  const [loading, setLoading] = useState<boolean>(false);

  const schema = yup.object({
    consumptionReason: yup.string().required(t("This area is required")),
    workOrderNo: yup.string().required(t("This area is required")),
  });

  const {
    register,
    handleSubmit,
    reset,
    // setValue,
    formState: { errors },
    control,
  } = useForm({
    resolver: yupResolver(schema),
  });

  const consumptionReasons = [
    {
      label: t("Work Order"),
      value: "Work Order",
    },
  ];

  const onSubmit = (data: any) => {
    setLoading(true);
    ConsumptionService.createHeader(data)
      .then((res) => {
        console.log(res);
        reset({
          consumptionReason: "",
          workOrderNo: "",
        });
        getRequests();
        setShowRequestForm(false);
        setLoading(false);
        toast?.current?.show({
          severity: "success",
          summary: t("Successful"),
          detail: t("Request Created"),
        });
      })
      .catch((err) => {
        console.log(err);
        setLoading(false);
        toast?.current?.show({
          severity: "error",
          summary: t("Error"),
          detail: t("Request Not Created"),
        });
      });
  };

  const renderFooterNewRequest = () => {
    return (
      <div>
        <Button
          label={t("Cancel")}
          icon="pi pi-times"
          onClick={() => {
            setShowRequestForm(false);
          }}
          className="p-button-text"
        />
        <Button
          label={t("Save")}
          loading={loading}
          icon="pi pi-check"
          onClick={() => handleSubmit(onSubmit)()}
          autoFocus
        />
      </div>
    );
  };

  return (
    <form>
      <Dialog
        header={t("Consumption Request Form")}
        visible={showRequestForm}
        style={{ width: "50%" }}
        footer={renderFooterNewRequest}
        onHide={() => {
          setShowRequestForm(false);
          reset({
            orderType: "",
            description: "",
          });
        }}
        blockScroll
      >
        <div className="field">
          <div className="field" style={{ width: "100%" }}>
            <h5 className="required" style={{ marginBottom: "0.5em" }}>
              {t("Consumption Reason")}
            </h5>
            <Controller
              name="consumptionReason"
              control={control}
              render={({ field }) => (
                <Dropdown
                  value={field.value || ""}
                  onChange={(e) => {
                    field.onChange(e.value);
                  }}
                  options={consumptionReasons}
                  style={{ width: "100%" }}
                  placeholder={t("Select from list")}
                  emptyMessage={t("No Data Found")}
                />
              )}
            />

            <p style={{ color: "red" }}>{errors.consumptionReason?.message}</p>
          </div>

          <div className="field" style={{ width: "100%" }}>
            <h5 className="required" style={{ marginBottom: "0.5em" }}>
              {t("Work Order No")}
            </h5>
            <InputText autoComplete="off" {...register("workOrderNo")} style={{ width: "100%" }} />
            <p style={{ color: "red" }}>{errors.workOrderNo?.message}</p>
          </div>
        </div>
      </Dialog>
    </form>
  );
};

export default RequestCreateDialog;
