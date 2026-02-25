import React, { useState, useEffect } from "react";
import { InputText } from "primereact/inputtext";
import { Chips } from "primereact/chips";
import { TabView, TabPanel } from "primereact/tabview";
import { useForm, Controller } from "react-hook-form";
import { Button } from "primereact/button";
import { Dialog } from "primereact/dialog";
import { useTranslation } from "react-i18next";
import { yupResolver } from "@hookform/resolvers/yup";
import * as yup from "yup";

import ServicesService from "../../../services/services";
import AssetClassificationsService from "../../../services/assetclassifications";
import useToast from "../../../hooks/useToast";
import CustomAssetTreeClassification from "../../../components/CustomAssetTreeClassification/CustomAssetTreeClassification";
import CustomAssetClassification from "../../../components/CustomAssetClassification/CustomAssetClassification";
import DocumentUploadComponent from "../../../components/FileUpload/DocumentUpload/DocumentUpload";
import ImageUploadComponent from "../../../components/FileUpload/ImageUpload/ImageUpload";

interface Params {
  submitted: boolean;
  setSubmitted: any;
  selectedNodeKey: string;
  selectedNodeId: string;
  editDia: boolean;
  addDia: boolean;
  getServices: () => void;
  setAddDia: React.Dispatch<React.SetStateAction<boolean>>;
  setEditDia: React.Dispatch<React.SetStateAction<boolean>>;
  isUpdate: boolean;
  setIsUpdate: React.Dispatch<React.SetStateAction<boolean>>;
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

const ServicesForm = ({
  submitted,
  setSubmitted,
  selectedNodeKey,
  selectedNodeId,
  editDia,
  addDia,
  getServices,
  setAddDia,
  setEditDia,
  isUpdate,
  setIsUpdate,
}: Params) => {
  const [deleteFiles, setDeleteFiles] = useState<any[]>([]);
  const [uploadFiles, setUploadFiles] = useState<any>({});
  const { toast } = useToast();
  const { t } = useTranslation(["common"]);
  const [codeCategory, setCodeCategory] = useState("");
  const [codeMeasurementUnit, setCodeMeasurementUnit] = useState("");
  const [codeMaterialGroup, setCodeMaterialGroup] = useState("");
  const [codePurchasingGroup, setCodePurchasingGroup] = useState("");
  const [codeServiceType, setCodeServiceType] = useState("");

  const [data, setData] = useState<any>();

  const schema = yup.object({
    name: yup.string().required(t("This field is required")),
    category: yup.string().required(t("This field is required")),
    serviceType: yup.string().required(t("This field is required")),
    purchaseGroupCode: yup.string().required(t("This field is required")),
    unit: yup.string().required(t("This field is required")),
    materialGroupCode: yup.string().required(t("This field is required")),
  });

  const {
    register,
    handleSubmit,
    // watch,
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

  // const fixNodes = (nodes: Node[]) => {
  //   if (!nodes || nodes.length === 0) {
  //     return;
  //   }
  //   for (let i of nodes) {
  //     fixNodes(i.children);
  //     i.label = i.name || i.email;
  //   }
  // };

  useEffect(() => {
    if (submitted) {
      handleSubmit(onSubmit)();
    }
    setSubmitted(false);
  }, [submitted]);

  useEffect(() => {
    data &&
      Object.keys(data).forEach(function (key, index) {
        setValue(key, data[key]);
      });
  }, [data]);

  useEffect(() => {
    if (isUpdate) {
      getNodeInfoForUpdate(selectedNodeId);
    }
    setIsUpdate(false);
  }, [isUpdate]);

  useEffect(() => {
    reset({
      name: "",
      tag: "",
      description: "",
      category: "",
      unit: "",
      serviceType: "",
      purchaseGroupCode: "",
      materialGroupCode: "",
      documents: "",
      images: "",
    });
  }, [addDia]);

  const getNodeInfoForUpdate = (selectedNodeId: string) => {
    ServicesService.nodeInfoById(selectedNodeId)
      .then(async (res) => {
        console.log(res);
        let temp: any;
        await AssetClassificationsService.findClassificationByCodeAndLanguage(
          "ServiceCategories",
          res.data.properties.category,
        )
          .then((clsf1) => {
            setCodeCategory(res.data.properties.category);
            res.data.properties.category = clsf1.data.key;
            temp = res.data.properties;
          })
          .catch((err) => {
            toast?.current?.show({
              severity: "error",
              summary: t("Error"),
              detail: err.response ? err.response.data.message : err.message,
              life: 3000,
            });
          });

        setCodePurchasingGroup(res.data.properties.purchaseGroupCode);
        setCodeServiceType(res.data.properties.serviceType);
        setCodeMaterialGroup(res.data.properties.materialGroupCode);
        setCodeMeasurementUnit(res.data.properties.unit);

        setData(temp);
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

  const onSubmit = (data: any) => {
    if (addDia === true) {
      let newNode: any = {};

      newNode = {
        name: data?.name,
        tag: data?.tag,
        description: data?.description,
        category: codeCategory, //Düzeltilecek
        unit: codeMeasurementUnit,
        serviceType: codeServiceType,
        purchaseGroupCode: codePurchasingGroup,
        materialGroupCode: codeMaterialGroup,
        documents: data?.documents,
        images: data?.images,
      };

      if (uploadFiles["images"]) {
        newNode.images = uploadFiles["images"];
      }

      if (uploadFiles["documents"]) {
        newNode.documents = uploadFiles["documents"];
      }

      var formData = new FormData();

      for (let label in uploadFiles) {
        for (let item of uploadFiles[label]) {
          if (item.file) {
            formData.append(label, item.file);
          }
        }
      }

      formData.append("parent", JSON.stringify(newNode));

      ServicesService.create(formData)
        .then(async (res) => {
          toast?.current?.show({
            severity: "success",
            summary: t("Successful"),
            detail: t("Service Created"),
            life: 3000,
          });
          //   let temp = {} as any;
          //   for (let item in uploadFiles) {
          //     temp[item] = [];
          //     for (let file of uploadFiles[item]) {
          //       if (file.isImage) {
          //         let resFile = await UploadAnyFile(res.data.properties.key + "/" + item, file.file);
          //         delete resFile.data.message;
          //         temp[item].push({ ...resFile.data, main: file.main });
          //       } else {
          //         let resFile = await UploadAnyFile(res.data.properties.key + "/" + item, file.file);
          //         delete resFile.data.message;
          //         temp[item].push({ ...resFile.data, type: file.type });
          //       }
          //     }
          //   }
          //   for (let item in temp) {
          //     temp[item] = JSON.stringify(temp[item]);
          //   }
          //   if (Object.keys(temp).length > 0) {
          //     await ServicesService.update(res.data.properties.id, {
          //       //burasi hatali
          //       ...temp,
          //     })
          //       .then(() => {})
          //       .catch((err) => {
          //         toast?.current?.show({
          //           severity: "error",
          //           summary: t("Error"),
          //           detail: err.response ? err.response.data.message : err.message,
          //           life: 4000,
          //         });
          //       });
          // setUploadFiles({});
          // getServices();
          //   }
          setUploadFiles({});
          getServices();
        })
        .catch((err) => {
          toast?.current?.show({
            severity: "error",
            summary: t("Error"),
            detail: err.response ? err.response.data.message : err.message,
            life: 3000,
          });
        });

      setAddDia(false);
      setUploadFiles({});
      getServices();
    } else if (editDia === true) {
      let updateNode: any = {};
      updateNode = {
        name: data?.name,
        tag: data?.tag,
        description: data?.description,
        category: codeCategory, //Düzeltilecek
        unit: codeMeasurementUnit,
        serviceType: codeServiceType,
        purchaseGroupCode: codePurchasingGroup,
        materialGroupCode: codeMaterialGroup,
        documents: data?.documents,
        images: data?.images,
      };
      if (uploadFiles["images"]) {
        updateNode.newImages = uploadFiles["images"];
      }

      if (uploadFiles["documents"]) {
        updateNode.newDocuments = uploadFiles["documents"];
      }

      updateNode.deleteFiles = deleteFiles;

      var formData = new FormData();

      for (let label in uploadFiles) {
        for (let item of uploadFiles[label]) {
          if (item.file) {
            formData.append(label, item.file);
          }
        }
      }

      formData.append("parent", JSON.stringify(updateNode));

      ServicesService.update(selectedNodeId, formData)
        .then(async (res) => {
          toast?.current?.show({
            severity: "success",
            summary: t("Successful"),
            detail: t("Type Updated"),
            life: 3000,
          });
          // upload files
        //   let temp = {} as any;
        //   for (let item in uploadFiles) {
        //     temp[item] = [];
        //     for (let file of uploadFiles[item]) {
        //       if (file.isImage) {
        //         let resFile = await UploadAnyFile(res.data.properties.key + "/" + item, file.file);
        //         delete resFile.data.message;
        //         temp[item].push({ ...resFile.data, main: file.main });
        //       } else {
        //         let resFile = await UploadAnyFile(res.data.properties.key + "/" + item, file.file);
        //         delete resFile.data.message;
        //         temp[item].push({ ...resFile.data, type: file.type });
        //       }
        //     }
        //   }
        //   for (let item in temp) {
        //     try {
        //       temp[item] = [...JSON.parse(updateNode[item]), ...temp[item]];
        //     } catch (error) {
        //       console.log("ERROR", error);
        //     }
        //     temp[item] = JSON.stringify(temp[item]);
        //   }

        //   // delete files
        //   for (let item of deleteFiles) {
        //     let temp = item.image_url.split("/");
        //     let urlIndex = temp.findIndex((item: any) => item === "172.30.99.120:9000");
        //     let temp2 = temp.slice(urlIndex + 1);

        //     await DeleteAnyFile(temp2[0], temp2.slice(1).join("/"));
        //   }

        //   // update node
        //   ServicesService.update(selectedNodeId, {
        //     ...updateNode,
        //     ...temp,
        //   });

          setUploadFiles({});
          setDeleteFiles([]);
          getServices();
        })
        .catch((err) => {
          toast?.current?.show({
            severity: "error",
            summary: t("Error"),
            detail: err.response ? err.response.data.message : err.message,
            life: 3000,
          });
        });
      setUploadFiles({});
      setDeleteFiles([]);
      setEditDia(false);
    }
  };

  const renderFooterAdd = () => {
    return (
      <div id="ClientServicesFormFooterAddBox">
        <Button
        id="ClientServicesFormFooterAddCancelBtn"
          label={t("Cancel")}
          icon="pi pi-times"
          onClick={() => {
            setAddDia(false);
          }}
          className="p-button-text"
        />
        <Button
        id="ClientServicesFormFooterAddBtn"
          label={t("Add")}
          icon="pi pi-check"
          onClick={() => {
            setSubmitted(true);
          }}
          autoFocus
        />
      </div>
    );
  };

  const renderFooterEdit = () => {
    return (
      <div id="ClientServicesFormFooterEditBox">
        <Button
        id="ClientServicesFormFooterEditCancelBtn"
          label={t("Cancel")}
          icon="pi pi-times"
          onClick={() => {
            setEditDia(false);
          }}
          className="p-button-text"
        />
        <Button id="ClientServicesFormFooterEditSaveBtn" label={t("Save")} icon="pi pi-check" onClick={() => setSubmitted(true)} autoFocus />
      </div>
    );
  };

  return (
    <form id="ClientServicesForm">
      <Dialog
        header={editDia ? t("Edit Item") : addDia && t("Add Item")}
        visible={editDia ? editDia : addDia && addDia}
        style={{ width: "50vw" }}
        footer={editDia ? renderFooterEdit : addDia && renderFooterAdd}
        onHide={() => {
          editDia ? setEditDia(false) : addDia && setAddDia(false);
        }}
      >
        <TabView renderActiveOnly={false}>
          <TabPanel header={t("Form")}>
            <div className="formgrid grid" id="ClientServicesFormGrid">
              <div className="field col-12 md:col-6" id="ClientServicesFormServiceDescriptionBox">
                <h5 className="required" style={{ marginBottom: "0.5em" }} id="ClientServicesFormServiceDescriptionTitle">
                  {t("Service Description")}
                </h5>
                <InputText
                id="ClientServicesFormServiceDescriptionInputText"
                  className="required"
                  autoComplete="off"
                  {...register("name")}
                  style={{ width: "100%" }}
                  defaultValue={data?.name || ""}
                />
                <p style={{ color: "red" }} id="ClientServicesFormServiceDescriptionErrorMsg">{errors.name?.message}</p>
              </div>

              <div className="field col-12 md:col-6 structureChips" id="ClientServicesFormTagBox">
                <h5 style={{ marginBottom: "0.5em" }} id="ClientServicesFormTagTitle">{t("Tag")}</h5>
                <Controller
                  defaultValue={data?.tag || []}
                  name="tag"
                  control={control}
                  render={({ field }) => (
                    <Chips
                    id="ClientServicesFormTagChips"
                      value={field.value}
                      onChange={(e) => {
                        field.onChange(e.value);
                      }}
                      style={{ width: "100%" }}
                      placeholder={t("Press Enter to add tag")}
                    />
                  )}
                />
                <p style={{ color: "red" }} id="ClientServicesFormTagErrorMsg">{errors.tag?.message}</p>
              </div>
              <div className="field col-12 md:col-6" id="ClientServicesFormSelectCategoryBox">
                <CustomAssetTreeClassification
                  fieldLabel="Category"
                  name="category"
                  placeholder={t("Select Category")}
                  setCode={setCodeCategory}
                  control={control}
                  errors={errors}
                  data={data?.category}
                  classificationLabel="ServiceCategories"
                  required="required"
                />
              </div>

              <div className="field col-12 md:col-6" id="ClientServicesFormDescriptionBox">
                <h5 style={{ marginBottom: "0.5em" }} id="ClientServicesFormDescriptionTitle">{t("Description")}</h5>
                <InputText
                id="ClientServicesFormDescriptionInputText"
                  autoComplete="off"
                  {...register("description")}
                  style={{ width: "100%" }}
                  defaultValue={data?.description || ""}
                />
              </div>

              <div className="field col-12 md:col-6" id="ClientServicesFormPurchasingGroupBox">
                <CustomAssetClassification
                  fieldLabel="Purchasing Group"
                  name="purchaseGroupCode"
                  placeholder={t("Select Purchasing Group")}
                  setCode={setCodePurchasingGroup}
                  control={control}
                  errors={errors}
                  data={data?.purchaseGroupCode}
                  classificationLabel="PurchasingGroup"
                  required="required"
                />
              </div>
              {/* <div className="field col-12 md:col-3" id="ClientServicesFormServiceTypeBox">
                <CustomAssetClassification
                  fieldLabel="Service Type"
                  name="serviceType"
                  placeholder={t("Select Service Type")}
                  setCode={setCodeServiceType}
                  control={control}
                  errors={errors}
                  data={data?.serviceType}
                  classificationLabel="ServiceTypes"
                  className="required"
                />
              </div> */}

              <div className="field col-12 md:col-6" id="ClientServicesFormMeasurementUnitBox">
                <CustomAssetClassification
                  fieldLabel="Measurement Unit"
                  name="unit"
                  placeholder={t("Select Measurement Unit")}
                  setCode={setCodeMeasurementUnit}
                  control={control}
                  errors={errors}
                  data={data?.unit}
                  classificationLabel="MeasurementUnit"
                  required="required"
                />
              </div>
              {/* <div className="field col-12 md:col-3" id="ClientServicesFormMaterialGroupBox">
                <CustomAssetClassification
                  fieldLabel="Material Group"
                  name="materialGroupCode"
                  placeholder={t("Select Material Group")}
                  setCode={setCodeMaterialGroup}
                  control={control}
                  errors={errors}
                  data={data?.materialGroupCode}
                  classificationLabel="MaterialGroup"
                  className="required"
                />
              </div> */}
            </div>
          </TabPanel>
          <TabPanel header={t("Images")}>
            <div className="formgrid grid" id="ClientServicesFormImagesGrid">
              <div className="field col-12" id="ClientServicesFormImagesBox">
                <h5 style={{ marginBottom: "0.5em" }} id="ClientServicesFormImagesTitle">
                  {t("Images")}
                </h5>
                <Controller
                  name="images"
                  defaultValue={data?.images || []}
                  control={control}
                  render={({ field }) => (
                    <ImageUploadComponent
                      confirmDia={true}
                      label={"images"}
                      value={field.value}
                      onChange={(e: any) => {
                        field.onChange(e);
                      }}
                      deleteFiles={deleteFiles}
                      setDeleteFiles={setDeleteFiles}
                      uploadFiles={uploadFiles}
                      setUploadFiles={setUploadFiles}
                    />
                  )}
                />
                <p style={{ color: "red" }} id="ClientServicesFormImagesErrorMsg">
                  {errors.images?.message}
                </p>
              </div>
            </div>
          </TabPanel>
          <TabPanel header={t("Documents")}>
            <div className="formgrid grid" id="ClientServicesFormDocumentsGrid">
              <div className="field col-12" id="ClientServicesFormDocumentsBox">
                <h5 style={{ marginBottom: "0.5em" }} id="ClientServicesFormDocumentsTitle">
                  {t("Documents")}
                </h5>
                <Controller
                  name="documents"
                  defaultValue={data?.documents || []}
                  control={control}
                  render={({ field }) => (
                    <DocumentUploadComponent
                      confirmDia={true}
                      label={"documents"}
                      value={field.value}
                      onChange={(e: any) => {
                        field.onChange(e);
                      }}
                      deleteFiles={deleteFiles}
                      setDeleteFiles={setDeleteFiles}
                      uploadFiles={uploadFiles}
                      setUploadFiles={setUploadFiles}
                      typeStatus={true}
                    />
                  )}
                />
                <p style={{ color: "red" }} id="ClientServicesFormDocumentsErrorMsg">
                  {errors.documents?.message}
                </p>
              </div>
            </div>
          </TabPanel>
        </TabView>
      </Dialog>
    </form>
  );
};

export default ServicesForm;
