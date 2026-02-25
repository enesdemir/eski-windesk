import React, { useState, useEffect } from "react";
import { InputText } from "primereact/inputtext";
import { TabView, TabPanel } from 'primereact/tabview';
import { Divider } from 'primereact/divider';
import { Dropdown } from "primereact/dropdown";
import { ProgressSpinner } from "primereact/progressspinner";
import { useForm, Controller } from "react-hook-form";
import { yupResolver } from '@hookform/resolvers/yup';
import { Calendar } from "primereact/calendar";
import * as yup from "yup";
import { useTranslation } from "react-i18next";
import { Button } from "primereact/button";
import { Dialog } from "primereact/dialog";

import TypesService from "../../../services/types";
import SAPService from "../../../services/sat";
import useToast from "../../../hooks/useToast";
import CustomContactData from "../../../components/CustomContactData/CustomContactData";
const language = localStorage.getItem("i18nextLng")?.toString();


interface Params {
  addDia: boolean | undefined;
  setAddDia: React.Dispatch<React.SetStateAction<boolean>>;
  setShowPurchasingForm: React.Dispatch<React.SetStateAction<boolean>>;
  setpurchasingId: any;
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

const PurchasingForm = ({
  addDia,
  setAddDia,
  setShowPurchasingForm,
  setpurchasingId,
  setActiveIndex
}: Params) => {


  const { toast } = useToast()
  const { t } = useTranslation(["common"]);
  const [submitted, setSubmitted] = useState(false);

  const tempRequestType = [
    { label: t("Project"), value: 'Project' },
    { label: t("Company Usage"), value: 'Company Usage' },
    { label: t("Other"), value: 'Other' },
    { label: t("Urgent"), value: 'Urgent' },
  ]


  const [data, setData] = useState<any>();

  const schema = yup.object({
    topic: yup.string().required(t("This field is required")),
    orderType: yup.string().required(t("This field is required")),
    // orderTime: yup.string().required(t("This area is required.")),
  });

  const { register, handleSubmit, watch, reset, setValue, formState: { errors }, control } = useForm({
    defaultValues: {
      ...data
    },
    resolver: yupResolver(schema)
  });

  useEffect(() => {
    console.log(submitted);
    
    if (submitted) {
      handleSubmit(onSubmit)();
    }
    setSubmitted(false);

  }, [submitted]);


  const onSubmit = (data: any) => {

      let newNode: any = {};

      newNode = {
        topic: data?.topic,
        orderType: data?.orderType,
        requesting: data?.requesting,
        orderTime: data?.orderTime,
        description: data?.description,
        status: "yeni",
        approving: "grup1",
      };

      console.log(newNode);

      SAPService.createPurchasing(newNode)
        .then(async (res) => {
          console.log(res.data);

          toast?.current?.show({
            severity: "success",
            summary: t("Successful"),
            detail: t("SAT created successfully"),
            life: 3000,
          });
          setpurchasingId(res.data.identity.low);
          setActiveIndex(1);
          setShowPurchasingForm(false);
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

  const renderFooterAdd = () => {
    return (
      <div>
        <Button
          label={t("Cancel")}
          icon="pi pi-times"
          onClick={() => {
            setAddDia(false);
            setShowPurchasingForm(false);
            setActiveIndex(0);
          }}
          className="p-button-text"
        />
        <Button
          label={t("Add")}
          icon="pi pi-check"
          onClick={() => {
            setSubmitted(true)
            setShowPurchasingForm(false);
          }
          }
          autoFocus
        />
      </div>
    );
  };

  return (
    <form>
      <Dialog
        header={t("Add Item")}
        visible={addDia}
        style={{ width: "30vw" }}
        footer={renderFooterAdd}
        onHide={() => {
          setShowPurchasingForm(false);
          setActiveIndex(0);
        }}
      >
        <TabView>
          <TabPanel header={t("Order Information")}>

            <div className="field">

              <div className="field">
                <h5 className="required" style={{ marginBottom: "0.5em" }}>{t("Topic")}</h5>
                <InputText
                  autoComplete="off"
                  {...register("topic")}
                  style={{ width: '100%' }}
                  defaultValue={data?.topic || ""}
                />
                <p style={{ color: "red" }}>{errors.topic?.message}</p>
              </div>

              <div className="field">
                <h5 className="required" style={{ marginBottom: "0.5em" }}>{t("Order Type")}</h5>
                <Controller
                  defaultValue={data?.orderType || ""}
                  name="orderType"
                  control={control}
                  render={({ field }) => (
                    <div>
                      <Dropdown
                        value={field.value}
                        options={tempRequestType}
                        onChange={(e) => {
                          field.onChange(e.value);
                        }}
                        placeholder={t("Select Type")}
                        style={{ width: "100%" }}
                        emptyMessage={t("No Data Found")}
                      />
                    </div>
                  )}
                />
                <p style={{ color: "red" }}>{errors.orderType?.message}</p>
              </div>

              <div className="field" style={{ width: '100%' }}>
                <h5 className="required" style={{ marginBottom: "0.5em" }}>{t("Order Date")}</h5>
                <Controller
                  defaultValue={new Date(data?.orderDate || Date.now())}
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
                  style={{ width: '100%' }}
                  defaultValue={data?.description || ""}
                />
                <p style={{ color: "red" }}>{errors.description?.message}</p>
              </div>

            </div>


            {/* <div className="col-1">
                <Divider layout="vertical">
                </Divider>
              </div>

              <div className="col-3 flex align-content-end flex-column">

                <div className="field">
                  <h5 style={{ marginBottom: "0.5em" }}>{t("Durumu")}</h5>
                  <InputText
                    autoComplete="off"
                    {...register("status")}
                    style={{ width: '150%' }}
                    defaultValue={"yeni" || ""}
                    disabled
                  />
                  <p style={{ color: "red" }}>{errors.status?.message}</p>
                </div>


                <div className="field">
                  <h5 style={{ marginBottom: "0.5em" }}>{t("Belge Numarası")}</h5>
                  <InputText
                    autoComplete="off"
                    {...register("documentNo")}
                    style={{ width: '150%' }}
                    defaultValue={data?.documentNo || ""}
                    disabled
                  />
                  <p style={{ color: "red" }}>{errors.documentNo?.message}</p>
                </div>

              </div> */}



          </TabPanel>

        </TabView>

      </Dialog>
    </form>
  );
};

export default PurchasingForm;