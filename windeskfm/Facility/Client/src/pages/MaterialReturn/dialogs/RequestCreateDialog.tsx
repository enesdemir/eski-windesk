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
import ReturnService from "../../../services/return";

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
    returnReason: yup.string().required(t("This area is required")),
    description: yup.string().required(t("This area is required")),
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

  const returnReasons = [
    {
      label: t("Work Order"),
      value: "Work Order",
    },
  ];

  const onSubmit = (data: any) => {
    console.log(data);
    setLoading(true);
    ReturnService.createHeader(data)
      .then((res) => {
        console.log(res);
        reset({
          returnReason: "",
          description: "",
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
        header={t("Return Request Form")}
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
              {t("Return Reason")}
            </h5>
            <Controller
              name="returnReason"
              control={control}
              render={({ field }) => (
                <Dropdown
                  value={field.value || ""}
                  onChange={(e) => {
                    field.onChange(e.value);
                  }}
                  options={returnReasons}
                  style={{ width: "100%" }}
                  placeholder={t("Select from list")}
                  emptyMessage={t("No Data Found")}
                />
              )}
            />

            <p style={{ color: "red" }}>{errors.returnReason?.message}</p>
          </div>

          <div className="field" style={{ width: "100%" }}>
            <h5 className="required" style={{ marginBottom: "0.5em" }}>
              {t("Description")}
            </h5>
            <InputText autoComplete="off" {...register("description")} style={{ width: "100%" }} />
            <p style={{ color: "red" }}>{errors.description?.message}</p>
          </div>
        </div>
      </Dialog>
    </form>
  );
};

export default RequestCreateDialog;
