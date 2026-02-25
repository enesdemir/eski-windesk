import React, { useState, useEffect } from "react";
import { InputText } from "primereact/inputtext";
import { TabView, TabPanel } from "primereact/tabview";
import { Divider } from "primereact/divider";
import { Dropdown } from "primereact/dropdown";
import { useForm, Controller } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import { Calendar } from "primereact/calendar";
import * as yup from "yup";
import { useTranslation } from "react-i18next";
import { Button } from "primereact/button";
import { Dialog } from "primereact/dialog";

import TypesService from "../../../services/types";
import SAPService from "../../../services/sat";
import AssetClassificationsService from "../../../services/assetclassifications";
import useToast from "../../../hooks/useToast";
import CustomContactData from "../../../components/CustomContactData/CustomContactData";
import useEnterNextInput from "../../../hooks/useEnterNextInput";
const language = localStorage.getItem("i18nextLng")?.toString();
interface Params {
  purchasingData: any;
  purchasingId: string | undefined;
  purchasingEdit: boolean | undefined;
  setActiveIndex: any;
}

interface Node {
  cantDeleted: boolean;
  children: Node[];
  description: string;
  isActive: boolean;
  isDeleted: boolean;
  key: string;
  name: string;
  realm: string;
  tag: string[];
  formTypeId?: string;
  _id: {
    low: string;
    high: string;
  };
  icon?: string;
  label?: string;
  labels?: string[]; // for form type
  parentId?: string;
  className?: string;
  email?: string;
}

const PurchasingFormEdit = ({
  purchasingData,
  purchasingId,
  purchasingEdit,
  setActiveIndex,
}: Params) => {
  const { toast } = useToast();
  const { t } = useTranslation(["common"]);


  const tempRequestType = [
    { name: t("Project"), code: '001' },
    { name: t("Company Usage"), code: '002' },
    { name: t("Other"), code: '003' },
    { name: t("Urgent"), code: '004' },
  ]


  const [data, setData] = useState<any>(purchasingData);

  useEnterNextInput()

  const schema = yup.object({
    topic: yup.string().required(t("This area is required.")),
    orderType: yup.string().required(t("This area is required.")),
    requesting: yup.string().required(t("This area is required.")),
    orderTime: yup.string().required(t("This area is required.")),
  });

  const {
    register,
    handleSubmit,
    watch,
    reset,
    setValue,
    formState: { errors },
    control,
  } = useForm({
    defaultValues: {
      ...data,
    },
    resolver: yupResolver(schema),
  });

  const fixNodes = (nodes: Node[]) => {
    if (!nodes || nodes.length === 0) {
      return;
    }
    for (let i of nodes) {
      fixNodes(i.children);
      i.label = i.name || i.email;
    }
  };

  useEffect(() => {
    purchasingData &&
      Object.keys(purchasingData).forEach(function (key, index) {
        if (key === "requesting") {
          setValue(key, +purchasingData[key]);
        } else if (key === "orderTime") {
          setValue(key, new Date(purchasingData[key]));
        } else {
          setValue(key, purchasingData[key]);
        }
      });
  }, [purchasingData]);

  const onSubmit = (data: any) => {
    let updateNode: any = {};
    updateNode = {
      topic: data?.topic,
      orderType: data?.orderType,
      requesting: data?.requesting,
      orderTime: data?.orderTime ? data?.orderTime : " ",
      description: data?.description,
      status: "yeni",
      approving: "grup1",
    };

    console.log(updateNode);

    SAPService.updatePurchasing(purchasingId, updateNode)
      .then((res) => {
        toast?.current?.show({
          severity: "success",
          summary: t("Successful"),
          detail: t("SAT güncellendi"),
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
    <form
      onSubmit={(e) => {
        e.preventDefault();
        console.log("onSubmit");
      }}
    >
      <TabView>
        <TabPanel header={t("Request Information")}>
          <div className="grid">
            <div className="col-5 flex">
              <div className="field" style={{ width: "100%" }}>
                <div className="field">
                  <h5 className="required" style={{ marginBottom: "0.5em" }}>
                    {t("Topic")}
                  </h5>
                  <InputText
                    autoComplete="off"
                    {...register("topic")}
                    style={{ width: "100%" }}
                    defaultValue={data?.topic || ""}
                    disabled={purchasingData.status === "New" ? false : true}
                  />
                  <p style={{ color: "red" }}>{errors.topic?.message}</p>
                </div>

                <div className="field">
                  <h5 className="required" style={{ marginBottom: "0.5em" }}>
                    {t("Order Type")}
                  </h5>
                  <Controller
                    defaultValue={data?.orderType || ""}
                    name="orderType"
                    control={control}
                    render={({ field }) => (
                      <div>
                        <Dropdown
                          value={field.value}
                          options={tempRequestType}
                          optionLabel="name"
                          optionValue="name"
                          onChange={(e) => {
                            field.onChange(e.value);
                            // setCode(e.value);
                          }}
                          placeholder={t("Select Type")}
                          style={{ width: "100%" }}
                          disabled={
                            purchasingData.status === "New" ? false : true
                          }
                          emptyMessage={t("No Data Found")}
                        />
                      </div>
                    )}
                  />
                  <p style={{ color: "red" }}>{errors.orderType?.message}</p>
                </div>

                <div className="field">
                  <h5 style={{ marginBottom: "0.5em" }}>{t("Order Owner")}</h5>
                  <InputText
                    autoComplete="off"
                    {...register("requesterName")}
                    style={{ width: "100%" }}
                    defaultValue={data?.requesterName || ""}
                    disabled
                  />
                  <p style={{ color: "red" }}>
                    {errors.requesterName?.message}
                  </p>
                </div>

                <div className="field" style={{ width: "100%" }}>
                  <h5 className="required" style={{ marginBottom: "0.5em" }}>
                    {t("Order Date")}
                  </h5>
                  <Controller
                    defaultValue={data ? new Date(data?.orderTime) : new Date()}
                    name="orderTime"
                    control={control}
                    render={({ field }) => (
                      <Calendar
                        dateFormat="dd/mm/yy"
                        value={field.value}
                        locale={language}
                        showIcon
                        style={{ width: "100%" }}
                        onChange={(e) => {
                          field.onChange(e.value);
                        }}
                        disabled={
                          purchasingData.status === "New" ? false : true
                        }
                      />
                    )}
                  />
                  <p style={{ color: "red" }}>{errors.orderTime?.message}</p>
                </div>

                <div className="field">
                  <h5 style={{ marginBottom: "0.5em" }}>{t("Description")}</h5>
                  <InputText
                    autoComplete="off"
                    {...register("description")}
                    style={{ width: "100%" }}
                    defaultValue={data?.description || ""}
                    disabled={purchasingData.status === "New" ? false : true}
                  />
                  <p style={{ color: "red" }}>{errors.description?.message}</p>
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
                  defaultValue={data?.status || ""}
                  disabled
                />
                <p style={{ color: "red" }}>{errors.status?.message}</p>
              </div>

              <div className="field">
                <h5 style={{ marginBottom: "0.5em" }}>
                  {t("Document Number")}
                </h5>
                <InputText
                  autoComplete="off"
                  {...register("documentNo")}
                  style={{ width: "100%" }}
                  defaultValue={data?.documentNo || ""}
                  disabled
                />
                <p style={{ color: "red" }}>{errors.documentNo?.message}</p>
              </div>

              <div className="field">
                <h5 style={{ marginBottom: "0.5em" }}>
                  {t("Et Number")}
                </h5>
                <InputText
                  autoComplete="off"
                  {...register("etNumber")}
                  style={{ width: "100%" }}
                  defaultValue={data?.etNumber || ""}
                  disabled
                />
                <p style={{ color: "red" }}>{errors.etNumber?.message}</p>
              </div>

              <input
                type="submit"
                style={{
                  visibility: "hidden",
                  height: 0,
                  width: 0,
                  position: "absolute",
                }}
              />
              {purchasingEdit === true ? (
                <div className="mt-4">
                  <Button
                    className="p-button-primary"
                    label={t("Save Information")}
                    onClick={handleSubmit(onSubmit)}
                    style={{ width: "45%" }}
                    disabled={purchasingData.status === "New" ? false : true}
                  />
                </div>
              ) : (
                <div></div>
              )}
            </div>
          </div>
        </TabPanel>
      </TabView>
    </form>
  );
};

export default PurchasingFormEdit;
