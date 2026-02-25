import React, { useState, useEffect } from "react";
import { InputText } from "primereact/inputtext";
import { TabView, TabPanel } from "primereact/tabview";
import { Dropdown } from "primereact/dropdown";
import { useForm, Controller } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as yup from "yup";
import { useTranslation } from "react-i18next";
import { Button } from "primereact/button";
import useToast from "../../../hooks/useToast";
import BlockService from "../../../services/block";

const tempRequestType = [
  { name: "Proje", code: "001" },
  { name: "İç Kullanım", code: "002" },
  { name: "Diğer", code: "003" },
  { name: "Acil", code: "004" },
];

interface Params {
  requestData: any;
  purchasingId: string | undefined;
  purchasingEdit: boolean | undefined;
  setActiveIndex: any;
  materialStatus: string;
  setMaterialStatus: React.Dispatch<React.SetStateAction<any>>;
}

// interface Node {
//   cantDeleted: boolean;
//   children: Node[];
//   description: string;
//   isActive: boolean;
//   isDeleted: boolean;
//   key: string;
//   name: string;
//   realm: string;
//   tag: string[];
//   formTypeId?: string;
//   _id: {
//     low: string;
//     high: string;
//   };
//   icon?: string;
//   label?: string;
//   labels?: string[]; // for form type
//   parentId?: string;
//   className?: string;
//   email?: string;
// }

export const RequestFormEdit = ({
  requestData,
  purchasingId,
  purchasingEdit,
  setActiveIndex,
  materialStatus,
  setMaterialStatus
}: Params) => {

  const { toast } = useToast();
  const { t } = useTranslation(["common"]);
  // const [codeCategory, setCodeCategory] = useState("");
  // const [codeTypeCategory, setCodeTypeCategory] = useState("");
  // const [codeBrandCategory, setCodeBrandCategory] = useState("");
  // const [codeAssetType, setCodeAssetType] = useState("");
  // const [codeDurationUnit, setCodeDurationUnit] = useState("");
  // const [codeWarrantyDurationUnit, setCodeWarrantyCodeDurationUnit] =
  //   useState("");

  const [data, setData] = useState<any>(requestData);
  const schema = yup.object({
    orderType: yup.string().required(t("This field is required")),
  });

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
    control,
  } = useForm({
    defaultValues: {
      ...data,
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

  console.log(requestData);
  


  useEffect(() => {
    setValue("status", materialStatus);
  }, [materialStatus])

  // const getNodeInfoForUpdate = (selectedNodeId: string) => {
  //   TypesService.nodeInfoById(selectedNodeId)
  //     .then(async (res) => {
  //       let temp = {};
  //       await AssetClassificationsService.findClassificationByCodeAndLanguage(
  //         "OmniClass23",
  //         res.data.properties.category
  //       )
  //         .then((clsf1) => {
  //           setCodeCategory(res.data.properties.category);
  //           res.data.properties.category = clsf1.data.key;
  //           temp = res.data.properties;
  //         })
  //         .catch((err) => {
  //           toast?.current?.show({
  //             severity: "error",
  //             summary: t("Error"),
  //             detail: err.response ? err.response.data.message : err.message,
  //             life: 3000,
  //           });
  //         });
  //       await AssetClassificationsService.findClassificationByCodeAndLanguage(
  //         "TypeClassification",
  //         res.data.properties.typeCategory
  //       )
  //         .then((clsf1) => {
  //           setCodeTypeCategory(res.data.properties.typeCategory);
  //           res.data.properties.typeCategory = clsf1.data.key;
  //           temp = res.data.properties;
  //         })
  //         .catch((err) => {
  //           toast?.current?.show({
  //             severity: "error",
  //             summary: t("Error"),
  //             detail: err.response ? err.response.data.message : err.message,
  //             life: 3000,
  //           });
  //         });
  //       await AssetClassificationsService.findClassificationByCodeAndLanguage(
  //         "BrandModel",
  //         res.data.properties.brandModel
  //       )
  //         .then((clsf1) => {
  //           setCodeBrandCategory(res.data.properties.brandCategory);
  //           res.data.properties.brandModel = clsf1.data.key;
  //           temp = res.data.properties;
  //         })
  //         .catch((err) => {
  //           toast?.current?.show({
  //             severity: "error",
  //             summary: t("Error"),
  //             detail: err.response ? err.response.data.message : err.message,
  //             life: 3000,
  //           });
  //         });

  //       setCodeAssetType(res.data.properties.assetType);
  //       setCodeDurationUnit(res.data.properties.durationUnit);
  //       setCodeWarrantyCodeDurationUnit(
  //         res.data.properties.warrantyDurationUnit
  //       );

  //       setData(temp);
  //     })
  //     .catch((err) => {
  //       toast?.current?.show({
  //         severity: "error",
  //         summary: t("Error"),
  //         detail: err.response ? err.response.data.message : err.message,
  //         life: 3000,
  //       });
  //     });
  // };

  
  const onSubmit = (data: any) => {
    let updateNode: any = {};
    updateNode = {
      orderType: data?.orderType,
      description: data?.description,
    };

    console.log("update node", updateNode);

    BlockService.updateRequest(purchasingId, updateNode)
      .then((res) => {
        console.log("res", res);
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

    // setEditDia(false);
  };

  const renderFooterEdit = () => {
    // return (
    //   <div>
    //     <Button
    //       label={t("Cancel")}
    //       icon="pi pi-times"
    //       onClick={() => {
    //         setEditDia(false);
    //       }}
    //       className="p-button-text"
    //     />
    //     <Button
    //       label={t("Save")}
    //       icon="pi pi-check"
    //       onClick={() => setSubmitted(true)}
    //       autoFocus
    //     />
    //   </div>
    // );
  };

  return (
    <form>
      <TabView>
        <TabPanel header={t("Request Information")}>
          <div className="grid">
            <div className="col-5 flex">
              <div className="field" style={{ width: "100%" }}>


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
                          disabled={materialStatus !== "New" ? true : false}
                          emptyMessage={t("No Data Found")}
                        />
                      </div>
                    )}
                  />
                  <p style={{ color: "red" }}>{errors.orderType?.message}</p>
                </div>



                <div className="field">
                  <h5 style={{ marginBottom: "0.5em" }}>{t("Description")}</h5>
                  <InputText
                    autoComplete="off"
                    {...register("description")}
                    style={{ width: "100%" }}
                    defaultValue={data?.description || ""}
                    disabled={materialStatus !== "New" ? true : false}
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
                  // defaultValue={data?.status || ""}
                  defaultValue={materialStatus}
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

              {purchasingEdit === true ? (
                <div className=" flex align-content-end flex-column">
                  <Button
                    className="p-button-primary"
                    label={t("Save")}
                    onClick={handleSubmit(onSubmit)}
                    style={{ width: "45%", alignSelf: 'flex-end' }}
                    disabled={materialStatus !== "New" ? true : false}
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

