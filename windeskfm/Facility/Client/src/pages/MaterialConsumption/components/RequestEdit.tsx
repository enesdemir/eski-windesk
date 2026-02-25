import React, { useEffect } from "react";
import { InputText } from "primereact/inputtext";
import { TabView, TabPanel } from "primereact/tabview";
import { Dropdown } from "primereact/dropdown";
import { useForm, Controller } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as yup from "yup";
import { useTranslation } from "react-i18next";
import { Button } from "primereact/button";

import useToast from "../../../hooks/useToast";
import ConsumptionService from "../../../services/consumption";
interface Params {
  requestData: any;
  getRequest: () => void;
  requestId: string;
}

const RequestEdit = ({ requestData, getRequest,requestId }: Params) => {
  const { toast } = useToast();
  const { t } = useTranslation(["common"]);

  const consumptionReasons = [
    {
      label: t("Work Order"),
      value: "Work Order",
    },
  ];
  const schema = yup.object({
    consumptionReason: yup.string().required(t("This field is required")),
    workOrderNo: yup.string().required(t("This field is required")),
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
      ...requestData,
    },
    resolver: yupResolver(schema),
  });

  useEffect(() => {
    requestData &&
      Object.keys(requestData).forEach(function (key, index) {
        if (key === "requesting") {
          setValue(key, +requestData[key]);
        } else if (key === "orderTime") {
          setValue(key, new Date(requestData[key]));
        } else {
          setValue(key, requestData[key]);
        }
      });
  }, [requestData]);

  const onSubmit = (data: any) => {
    
    let updateNode: any = {};
    updateNode = {
      consumptionReason: data?.consumptionReason,
      workOrderNo: data?.workOrderNo,
    };
    console.log("update node", updateNode);
    ConsumptionService.updateHeader(requestId, updateNode)
      .then((res) => {
        console.log("res", res);
        getRequest()
        toast?.current?.show({
          severity: "success",
          summary: t("Successful"),
          detail: t("Request updated successfully"),
          life: 3000,
        });
      })
      .catch((err) => {
        toast?.current?.show({
          severity: "error",
          summary: t("Error"),
          detail: err.response ? err.response.data.message : err.message,
          life: 3000,
        });
      });
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <TabView>
        <TabPanel header={t("Request Information")}>
          <div className="grid">
            <div className="col-5 flex">
              <div className="field" style={{ width: "100%" }}>
                <div className="field">
                  <h5 className="required" style={{ marginBottom: "0.5em" }}>
                    {t("Consumption Reason")}
                  </h5>
                  <Controller
                    defaultValue={requestData?.consumptionReason || ""}
                    name="consumptionReason"
                    control={control}
                    render={({ field }) => (
                      <div>
                        <Dropdown
                          value={field.value}
                          options={consumptionReasons}
                          onChange={(e) => {
                            field.onChange(e.value);
                            // setCode(e.value);
                          }}
                          placeholder={t("Select Reason")}
                          style={{ width: "100%" }}
                          disabled={requestData.status !== "New" ? true : false}
                          emptyMessage={t("No Data Found")}

                        />
                      </div>
                    )}
                  />
                  <p style={{ color: "red" }}>{errors.consumptionReason?.message}</p>
                </div>

                <div className="field">
                  <h5 style={{ marginBottom: "0.5em" }}>{t("Work Order No")}</h5>
                  <InputText
                    autoComplete="off"
                    {...register("workOrderNo")}
                    style={{ width: "100%" }}
                    defaultValue={requestData?.workOrderNo || ""}
                    disabled={requestData.status !== "New" ? true : false}
                  />
                  <p style={{ color: "red" }}>{errors.workOrderNo?.message}</p>
                </div>
              </div>
            </div>

            <div className="col-5 flex align-content-end flex-column">
              <div className="field">
                <h5 style={{ marginBottom: "0.5em" }}>{t("Status")}</h5>
                <InputText
                  autoComplete="off"
                  {...register("status")}
                  style={{ width: "100%" }}
                  defaultValue={requestData?.status || ""}
                  disabled
                />
                <p style={{ color: "red" }}>{errors.status?.message}</p>
              </div>

              <div className="field">
                <h5 style={{ marginBottom: "0.5em" }}>{t("Document Number")}</h5>
                <InputText
                  autoComplete="off"
                  {...register("documentNo")}
                  style={{ width: "100%" }}
                  defaultValue={requestData?.documentNo || ""}
                  disabled
                />
                <p style={{ color: "red" }}>{errors.documentNo?.message}</p>
              </div>

              {requestData && (
                <div className=" flex align-content-end flex-column">
                  <Button
                    className="p-button-primary"
                    label={t("Save")}
                    style={{ width: "45%", alignSelf: "flex-end" }}
                    disabled={requestData.status !== "New" ? true : false}
                  />
                </div>
              )}
            </div>
          </div>
        </TabPanel>
      </TabView>
    </form>
  );
};

export default RequestEdit;
