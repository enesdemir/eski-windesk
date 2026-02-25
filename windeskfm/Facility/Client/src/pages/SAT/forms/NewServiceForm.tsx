import React, { useState } from "react";
import { Dialog } from "primereact/dialog";
import { Button } from "primereact/button";
import { useTranslation } from "react-i18next";
import useToast from "../../../hooks/useToast";
import { InputText } from "primereact/inputtext";
import { Controller, useForm } from "react-hook-form";
import * as yup from "yup";
import { yupResolver } from "@hookform/resolvers/yup";
import { Dropdown } from "primereact/dropdown";

import SATService from "../../../services/sat";
import CustomAssetTreeClassification from "../../../components/CustomAssetTreeClassification/CustomAssetTreeClassification";

interface Params {
  serviceDialog: boolean;
  setServiceDialog: any;
  purchasingId: any;
  getMaterials: any;
}

const NewServiceForm = ({
  serviceDialog,
  setServiceDialog,
  purchasingId,
  getMaterials,
}: Params) => {
  const { t } = useTranslation(["common"]);
  const { toast } = useToast();
  const schema = yup.object({
    accountAssignment: yup.string().required(t("This field is required")),
    // quantity: yup.number().required(t("This field is required")),
    preqPrice: yup.number().required(t("This field is required")),
    shortText: yup.string().required(t("This field is required")),
    materialGroup: yup.string().when("accountAssignment", {
      is: (val: any) => val !== "-",
      then: yup.string().required(t("This field is required")),
    }),
    costCenter: yup.string().when("accountAssignment", {
      is: (val: any) => val === "K" || val === "F",
      then: yup.string().required(t("This field is required")),
    }),
    orderId: yup.string().when("accountAssignment", {
      is: (val: any) => val === "F" || val === "Y",
      then: yup.string().required(t("This field is required")),
    }),
  });

  const accountAssignments = [
    { label: t("Service at Cost"), value: "K" },
    { label: t("Domestic Order Service"), value: "F" },
    { label: t("Service to YOY"), value: "Y" },
  ];

  const [selectedAccountAssignment, setSelectedAccountAssignment] = useState("-");
  const [costCenterName, setCostCenterName] = useState("");
  const [materialGroupName, setMaterialGroupName] = useState("");
  const [orderIdName, setOrderIdName] = useState("");
  const {
    register,
    handleSubmit,
    watch,
    reset,
    setValue,
    formState: { errors },
    control,
  } = useForm({
    resolver: yupResolver(schema),
  });

  const onSubmit = (data: any) => {
    console.log(data);
    let newNode: any = {};

    newNode = {
      createMaterialArr: [
        {
          type: "service",
          accountAssignment: data?.accountAssignment,
          // quantity: +data?.quantity,
          quantity: 1,
          preqPrice: +data?.preqPrice,
          shortText: data?.shortText,
        },
      ],
    };

    if (selectedAccountAssignment === "K" || selectedAccountAssignment === "F") {
      newNode.createMaterialArr[0]["costCenter"] = data?.costCenter;
      newNode.createMaterialArr[0]["costCenterName"] = costCenterName;
    }

    if (selectedAccountAssignment !== "-") {
      newNode.createMaterialArr[0]["materialGroup"] = data?.materialGroup;
      newNode.createMaterialArr[0]["materialGroupName"] = materialGroupName;
      newNode.createMaterialArr[0]["serialNo"] = data?.serialNo || "01";
    }

    if (selectedAccountAssignment === "F" || selectedAccountAssignment === "Y") {
      newNode.createMaterialArr[0]["orderId"] = data?.orderId;
      newNode.createMaterialArr[0]["orderIdName"] = orderIdName;
    }

    SATService.createMaterial(newNode, purchasingId)
      .then(async (res) => {
        console.log(res.data);

        toast?.current?.show({
          severity: "success",
          summary: t("Successful"),
          detail: t("Material created successfully"),
          life: 3000,
        });
        setServiceDialog(false);
        getMaterials();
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
    <Dialog
      header={t("New Service")}
      visible={serviceDialog}
      style={{ width: "30vw" }}
      footer={() => {
        return (
          <div>
            <Button
              label={t("Cancel")}
              icon="pi pi-times"
              onClick={() => {
                setServiceDialog(false);
              }}
              className="p-button-text"
            />
            <Button
              label={t("Save")}
              icon="pi pi-check"
              onClick={() => {
                handleSubmit(onSubmit)();
              }}
              autoFocus
            />
          </div>
        );
      }}
      onHide={() => setServiceDialog(false)}
    >
      <form>
        <div className="field">
          <h5 className="required" style={{ marginBottom: "0.5em" }}>
            {t("Account Assignment Type")}
          </h5>
          <Controller
            name="accountAssignment"
            control={control}
            render={({ field }) => (
              <Dropdown
                value={field.value}
                onChange={(e) => {
                  field.onChange(e.value);
                  setSelectedAccountAssignment(e.value);
                }}
                options={accountAssignments}
                virtualScrollerOptions={{ itemSize: 38 }}
                placeholder={t("Select Type")}
                className="w-full"
                emptyMessage={t("No Data Found")}
              />
            )}
          />
          <p style={{ color: "red" }}>{errors.accountAssigment?.message}</p>
        </div>
        <div className="field">
          <h5 className="required" style={{ marginBottom: "0.5em" }}>
            {t("Quantity")}
          </h5>
          <InputText
            autoComplete="off"
            {...register("quantity")}
            style={{ width: "100%" }}
            disabled={true}
            defaultValue={1}
          />
          <p style={{ color: "red" }}>{errors.quantity?.message}</p>
        </div>
        <div className="field">
          <h5 className="required" style={{ marginBottom: "0.5em" }}>
            {t("Price")}
          </h5>
          <InputText
            autoComplete="off"
            {...register("preqPrice")}
            style={{ width: "100%" }}
          />
          <p style={{ color: "red" }}>{errors.preqPrice?.message}</p>
        </div>
        <div className="field">
          <h5 className="required" style={{ marginBottom: "0.5em" }}>
            {t("Short Text")}
          </h5>
          <InputText
            autoComplete="off"
            {...register("shortText")}
            style={{ width: "100%" }}
          />
          <p style={{ color: "red" }}>{errors.shortText?.message}</p>
        </div>
        {selectedAccountAssignment !== "-" && (
          <>
            <div className="field">
              <Controller
                name="materialGroup"
                control={control}
                render={({ field }) => (
                  <CustomAssetTreeClassification
                    fieldLabel={t("Material Group")}
                    name="materialGroup"
                    placeholder="Select Material Group"
                    setClassificationName={(name: any) => {
                      setMaterialGroupName(name);
                    }}
                    setCode={() => {}}
                    control={control}
                    errors={errors}
                    data={field.value}
                    classificationLabel="MaterialGroup"
                  />
                )}
              />
            </div>
            <div className="field">
              <h5 style={{ marginBottom: "0.5em" }}>{t("Serial No")}</h5>
              <InputText
                autoComplete="off"
                {...register("serialNo")}
                style={{ width: "100%" }}
                defaultValue={"01"}
                disabled={true}
              />
              <p style={{ color: "red" }}>{errors.serialNo?.message}</p>
            </div>
            {(selectedAccountAssignment === "K" || selectedAccountAssignment === "F") && (
              <div className="field">
                <Controller
                  name="costCenter"
                  control={control}
                  render={({ field }) => (
                    <CustomAssetTreeClassification
                      fieldLabel={t("Cost Center")}
                      name="costCenter"
                      placeholder="Select Cost Center"
                      setClassificationName={(name: any) => {
                        setCostCenterName(name);
                      }}
                      setCode={() => {}}
                      control={control}
                      errors={errors}
                      data={field.value}
                      classificationLabel="CostCenter"
                    />
                  )}
                />
              </div>
            )}
            {(selectedAccountAssignment === "F" || selectedAccountAssignment === "Y") && (
              <div className="field">
              <Controller
                name="orderId"
                control={control}
                render={({ field }) => (
                  <CustomAssetTreeClassification
                    fieldLabel={t("Order Id")}
                    name="orderId"
                    placeholder="Select Order Id"
                    setClassificationName={(name: any) => {
                      setOrderIdName(name);
                    }}
                    setCode={() => {}}
                    control={control}
                    errors={errors}
                    data={field.value}
                    classificationLabel="Domestıc"
                  />
                )}
              />
            </div>
            )}
          </>
        )}
      </form>
    </Dialog>
  );
};

export default NewServiceForm;
