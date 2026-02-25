import React, { useState, useEffect } from "react";
import { InputText } from "primereact/inputtext";
import { Controller, useForm } from "react-hook-form";
import * as yup from "yup";
import { yupResolver } from "@hookform/resolvers/yup";
import { useTranslation } from "react-i18next";
import { Dropdown } from "primereact/dropdown";

import TypesService from "../../../services/types";
import SATService from "../../../services/sat";
import AssetClassificationsService from "../../../services/assetclassifications";

import CustomAssetTreeClassification from "../../../components/CustomAssetTreeClassification/CustomAssetTreeClassification";
import CustomComponent from "../../../components/CustomComponent/CustomComponent";
import useToast from "../../../hooks/useToast";
import CustomSpare from "../../../components/CustomWintegrationSpare/CustomSpare";

interface Params {
  submitted: boolean;
  setSubmitted: any;
  data: any;
  setData: any;
  purchasingId: any;
  editDia: boolean;
  setEditDia: any;
  addDia?: boolean;
  setAddDia: any;
  getMaterials: any;
  selectedNodeId: string;
  isUpdate: boolean;
  setIsUpdate: any;
  accountAssignments: any;
  selectedAccountAssignment: any;
  setSelectedAccountAssignment: any;
}

const SpareForm = ({
  submitted,
  setSubmitted,
  data,
  setData,
  purchasingId,
  editDia,
  setEditDia,
  addDia,
  setAddDia,
  getMaterials,
  selectedNodeId,
  isUpdate,
  setIsUpdate,
  accountAssignments,
  selectedAccountAssignment,
  setSelectedAccountAssignment,
}: Params) => {
  const { toast } = useToast();
  const { t } = useTranslation(["common"]);
  const [costCenterName, setCostCenterName] = useState("");
  // const [materialGroupName, setMaterialGroupName] = useState("");
  const [orderIdName, setOrderIdName] = useState("");

  const schema = yup.object({
    id: yup.string().required(t("This field is required")),
    accountAssignment: yup.string().required(t("This field is required")),
    quantity: yup.string().required(t("This field is required")),
    preqPrice: yup.string().required(t("This field is required")),
    orderId: yup.string().when("accountAssignment", {
      is: (val: any) => val === "F" || val === "Y",
      then: yup.string().required(t("This field is required")),
    }),
    costCenter: yup.string().when("accountAssignment", {
      is: (val: any) => val === "K" || val === "F",
      then: yup.string().required(t("This field is required")),
    }),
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

  console.log(errors);
  

  const onSubmit = (data: any) => {
    if (editDia === false) {
      let newNode: any = {};

      newNode = {
        createMaterialArr: [
          {
            type: "spare",
            materialId: data?.id,
            accountAssignment: data?.accountAssignment,
            quantity: +data?.quantity,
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
        // newNode.createMaterialArr[0]["materialGroup"] = data?.materialGroup;
        // newNode.createMaterialArr[0]["materialGroupName"] = materialGroupName;
        newNode.createMaterialArr[0]["serialNo"] = data?.serialNo || "01";
      }

      if (selectedAccountAssignment === "F" || selectedAccountAssignment === "Y") {
        newNode.createMaterialArr[0]["orderId"] = data?.orderId;
        newNode.createMaterialArr[0]["orderIdName"] = orderIdName;
      }

      console.log(newNode);

      SATService.createMaterial(newNode, purchasingId)
        .then(async (res) => {
          console.log(res.data);

          toast?.current?.show({
            severity: "success",
            summary: t("Successful"),
            detail: t("Material created successfully"),
            life: 3000,
          });
          setAddDia(false);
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
    } else {
      setEditDia(false);
    }
  };

  useEffect(() => {
    if (submitted) {
      handleSubmit(onSubmit)();
    }
    setSubmitted(false);
  }, [submitted]);

  useEffect(() => {
    data &&
      Object.keys(data).forEach(function (key, index) {
        if (
          key === "createdBy" ||
          key === "manufacturer" ||
          key === "warrantyGuarantorParts" ||
          key === "warrantyGuarantorLabor"
        ) {
          setValue(key, +data[key]);
        } else {
          setValue(key, data[key]);
        }
      });
  }, [data]);

  useEffect(() => {
    if (isUpdate) {
    }
    setIsUpdate(false);
  }, [isUpdate]);

  useEffect(() => {
    reset({
      id: "",
    });
  }, [addDia]);

  return (
    <form>
      <div className="field">
        <div className="field" style={{ width: "100%" }}>
          <CustomSpare
            fieldLabel={t("Spare")}
            name="id"
            placeholder=""
            control={control}
            errors={errors}
            data={data?.id}
            className="required"
          />
        </div>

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
            defaultValue={data?.quantity || ""}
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
            defaultValue={data?.preqPrice || ""}
          />
          <p style={{ color: "red" }}>{errors.preqPrice?.message}</p>
        </div>

        <div className="field">
          <h5 style={{ marginBottom: "0.5em" }}>{t("Short Text")}</h5>
          <InputText
            autoComplete="off"
            {...register("shortText")}
            style={{ width: "100%" }}
            defaultValue={data?.shortText || ""}
          />
          <p style={{ color: "red" }}>{errors.shortText?.message}</p>
        </div>
        {selectedAccountAssignment !== "-" && (
          <>
            {/* <div className="field">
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
            </div> */}
            <div className="field">
              <h5 className="required" style={{ marginBottom: "0.5em" }}>
                {t("Serial No")}
              </h5>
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
      </div>
    </form>
  );
};

export default SpareForm;
