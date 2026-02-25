import React, { useState, useEffect } from "react";
import { InputText } from "primereact/inputtext";
import { Chips } from "primereact/chips";
import { TabView, TabPanel } from "primereact/tabview";
import { useForm, Controller, set } from "react-hook-form";
import { Button } from "primereact/button";
import { Dialog } from "primereact/dialog";
import { useTranslation } from "react-i18next";
import { yupResolver } from "@hookform/resolvers/yup";
import * as yup from "yup";
import { Dropdown } from "primereact/dropdown";
import { Checkbox } from "primereact/checkbox";
import env from '@env'

import TypesService from "../../../services/types";
import AssetClassificationsService from "../../../services/assetclassifications";
import useToast from "../../../hooks/useToast";
import CustomAssetTreeClassification from "../../../components/CustomAssetTreeClassification/CustomAssetTreeClassification";
import CustomAssetClassification from "../../../components/CustomAssetClassification/CustomAssetClassification";
import CustomContactData from "../../../components/CustomContactData/CustomContactData";
import DocumentUploadComponent from "../../../components/FileUpload/DocumentUpload/DocumentUpload";
import ImageUploadComponent from "../../../components/FileUpload/ImageUpload/ImageUpload";
import IntegrationInformation from "../components/IntegrationInformation";
import { SignumLoading } from "../../../components/SignumComponents";
interface Params {
  submitted: boolean;
  setSubmitted: any;
  selectedNodeKey: string;
  selectedNodeId: string;
  editDia: boolean;
  addDia: boolean;
  getTypes: () => void;
  setAddDia: React.Dispatch<React.SetStateAction<boolean>>;
  setEditDia: React.Dispatch<React.SetStateAction<boolean>>;
  isUpdate: boolean;
  setIsUpdate: React.Dispatch<React.SetStateAction<boolean>>;
  cloneDia?: boolean;
  setCloneDia: React.Dispatch<React.SetStateAction<boolean>>;
}

const TypeForm = ({
  submitted,
  setSubmitted,
  selectedNodeKey,
  selectedNodeId,
  editDia,
  addDia,
  getTypes,
  setAddDia,
  setEditDia,
  isUpdate,
  setIsUpdate,
  cloneDia,
  setCloneDia,
}: Params) => {
  const [deleteFiles, setDeleteFiles] = useState<any[]>([]);
  const [uploadFiles, setUploadFiles] = useState<any>({});
  const { toast } = useToast();
  const { t } = useTranslation(["common"]);
  const [codeCategory, setCodeCategory] = useState("");
  const [codeTypeCategory, setCodeTypeCategory] = useState("");
  const [codeBrandCategory, setCodeBrandCategory] = useState("");
  const [codeAssetType, setCodeAssetType] = useState("");
  const [codeDurationUnit, setCodeDurationUnit] = useState("");
  const [codeWarrantyDurationUnit, setCodeWarrantyCodeDurationUnit] = useState("");
  const [codeMeasurementUnit, setCodeMeasurementUnit] = useState("");
  const [loading, setLoading] = useState(false);

  const [data, setData] = useState<any>();

  const schema = yup.object({
    name: yup.string().max(50, t("This field accepts max 50 characters")),
    description: yup.string().max(256, t("This field accepts max 256 characters")),
    category: yup.string().required(t("This field is required")),
    typeCategory: yup.string().required(t("This field is required")),
    assetType: yup.string().required(t("This field is required")),
    manufacturer: yup.string().required(t("This field is required")),
    brandModel: yup.string().required(t("This field is required")),
    modelNo: yup.string().required(t("This field is required.")).max(50, t("This field accepts max 50 characters")),
    warrantyGuarantorParts: yup.string().required(t("This field is required")),
    warrantyDurationParts: yup
      .number()
      .required(t("This field is required"))
      .min(0, t("This field accepts min 0"))
      .nullable()
      .transform((_, val) => (val !== "" ? Number(val) : null)),
    warrantyGuarantorLabor: yup.string().required(t("This field is required")),
    warrantyDurationLabor: yup
      .number()
      .required(t("This field is required"))
      .min(0, t("This field accepts min 0"))
      .nullable()
      .transform((_, val) => (val !== "" ? Number(val) : null)),
    warrantyDurationUnit: yup.string().required(t("This field is required")),
    measurementUnit: yup.string().required(t("This field is required")),
    replacementCost: yup
      .number()
      .min(0, t("This field accepts min 0"))
      .nullable()
      .transform((_, val) => (val !== "" ? Number(val) : null)),
    expectedLife: yup
      .number()
      .min(0, t("This field accepts min 0"))
      .nullable()
      .transform((_, val) => (val !== "" ? Number(val) : null)),
    durationUnit: yup.string().required(t("This field is required")),
    warranty: yup.string().max(256, t("This field accepts max 256 characters")),
    nominalLength: yup
      .number()
      .required(t("This field is required"))
      .min(0, t("This field accepts min 0"))
      .nullable()
      .transform((_, val) => (val !== "" ? Number(val) : null)),
    nominalWidth: yup
      .number()
      .required(t("This field is required"))
      .min(0, t("This field accepts min 0"))
      .nullable()
      .transform((_, val) => (val !== "" ? Number(val) : null)),
    nominalHeight: yup
      .number()
      .required(t("This field is required"))
      .min(0, t("This field accepts min 0"))
      .nullable()
      .transform((_, val) => (val !== "" ? Number(val) : null)),
    modelReference: yup
      .string()
      .required(t("This field is required"))
      .max(250, t("This field accepts max 250 characters")),
    shape: yup.string().max(256, t("This field accepts max 256 characters")),
    size: yup.string().max(256, t("This field accepts max 256 characters")),
    color: yup.string().max(256, t("This field accepts max 256 characters")),
    finish: yup.string().max(256, t("This field accepts max 256 characters")),
    material: yup.string().max(256, t("This field accepts max 256 characters")),
    constituents: yup.string().max(256, t("This field accepts max 256 characters")),
    features: yup.string().max(256, t("This field accepts max 256 characters")),
    accessibilityPerformance: yup.string().max(256, t("This field accepts max 256 characters")),
    codePerformance: yup.string().max(256, t("This field accepts max 256 characters")),
    sustainabilityPerformance: yup.string().max(256, t("This field accepts max 256 characters")),
    superSet: yup.string().required(t("This field is required")),
    createdBy: yup.string().required(t("This field is required")),
    needsWarehouseApproval: yup.boolean(),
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

  const superSets = ["Component", "Spare", "Resource"];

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
    if (isUpdate || cloneDia) {
      //todo check this
      getNodeInfoForUpdate(selectedNodeId);
    }
    setIsUpdate(false);
  }, [isUpdate, cloneDia]);

  useEffect(() => {
    reset({
      id: "",
      name: "",
      description: "",
      tag: [],
      accessibilityPerformance: "",
      codePerformance: "",
      color: "",
      constituents: "",
      documents: "",
      expectedLife: 0,
      features: "",
      finish: "",
      images: "",
      material: "",
      modelNo: "",
      modelReference: "",
      nominalHeight: 0,
      nominalLength: 0,
      nominalWidth: 0,
      replacementCost: 0,
      shape: "",
      size: "",
      superSet: "",
      sustainabilityPerformance: "",
      warranty: "",
      warrantyDurationLabor: "",
      warrantyDurationParts: "",
      warrantyDurationUnit: "",
      measurementUnit: "",
      warrantyGuarantorLabor: "",
      warrantyGuarantorParts: "",
      createdBy: "",
      category: "",
      typeCategory: "",
      assetType: "",
      manufacturer: "",
      brandModel: "",
      durationUnit: "",
      needsWarehouseApproval: false,
    });
  }, [addDia]);

  const getNodeInfoForUpdate = (selectedNodeId: string) => {
    setLoading(true);
    TypesService.nodeInfoById(selectedNodeId)
      .then(async (res) => {
        let temp: any;
        await AssetClassificationsService.findClassificationByCodeAndLanguage(
          "OmniClass23",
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
        await AssetClassificationsService.findClassificationByCodeAndLanguage(
          "TypeClassification",
          res.data.properties.typeCategory,
        )
          .then((clsf1) => {
            setCodeTypeCategory(res.data.properties.typeCategory);
            res.data.properties.typeCategory = clsf1.data.key;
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
        await AssetClassificationsService.findClassificationByCodeAndLanguage(
          "BrandModel",
          res.data.properties.brandModel,
        )
          .then((clsf1) => {
            // setCodeBrandCategory(res.data.properties.brandCategory);
            setCodeBrandCategory(clsf1.data.code); //brand category code
            res.data.properties.brandModel = clsf1.data.key;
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

        setCodeAssetType(res.data.properties.assetType);
        setCodeDurationUnit(res.data.properties.durationUnit);
        setCodeWarrantyCodeDurationUnit(res.data.properties.warrantyDurationUnit);
        setCodeMeasurementUnit(res.data.properties.measurementUnit);

        setData(temp);

        if (isNaN(temp?.expectedLife)) {
          temp.expectedLife = 0;
        }
        if (isNaN(temp?.replacementCost)) {
          temp.replacementCost = 0;
        }
        if (isNaN(temp?.nominalHeight)) {
          temp.nominalHeight = 0;
        }
        if (isNaN(temp?.nominalWidth)) {
          temp.nominalWidth = 0;
        }
        if (isNaN(temp?.nominalLength)) {
          temp.nominalLength = 0;
        }
        setLoading(false);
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

  const onSubmit = async (data: any) => {
    if (addDia === true) {
      let newNode: any = {};

      newNode = {
        name: data?.name,
        tag: data?.tag,
        description: data?.description,
        category: codeCategory, //Düzeltilecek
        typeCategory: codeTypeCategory,
        assetType: codeAssetType, //codeAssetType, //Düzeltilecek
        manufacturer: data?.manufacturer,
        brandModel: codeBrandCategory,
        modelNo: data?.modelNo,
        warrantyGuarantorParts: data?.warrantyGuarantorParts,
        warrantyDurationParts: Number(data?.warrantyDurationParts),
        warrantyGuarantorLabor: data?.warrantyGuarantorLabor,
        warrantyDurationLabor: Number(data?.warrantyDurationLabor),
        warrantyDurationUnit: codeWarrantyDurationUnit, //duzeltilecek
        measurementUnit: codeMeasurementUnit,
        replacementCost: Number(data?.replacementCost),
        expectedLife: Number(data?.expectedLife),
        durationUnit: codeDurationUnit, //Düzeltilecek
        warranty: data?.warranty,
        nominalLength: Number(data?.nominalLength),
        nominalWidth: Number(data?.nominalWidth),
        nominalHeight: Number(data?.nominalHeight),
        modelReference: data?.modelReference,
        shape: data?.shape,
        size: data?.size,
        color: data?.color,
        finish: data?.finish,
        material: data?.material,
        constituents: data?.constituents,
        features: data?.features,
        accessibilityPerformance: data?.accessibilityPerformance,
        codePerformance: data?.codePerformance,
        sustainabilityPerformance: data?.sustainabilityPerformance,
        superSet: data?.superSet,
        createdBy: data?.createdBy,
        documents: data?.documents || "",
        images: data?.images || "",
        needsWarehouseApproval: data?.needsWarehouseApproval || false,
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

      setLoading(true);
      await TypesService.create(formData)
        .then(async (res) => {
          toast?.current?.show({
            severity: "success",
            summary: t("Successful"),
            detail: t("Type Created"),
            life: 3000,
          });

          setLoading(false);
          // let temp = {} as any;
          // for (let item in uploadFiles) {
          //   temp[item] = [];
          //   for (let file of uploadFiles[item]) {
          //     if (file.isImage) {
          //       let resFile = await UploadAnyFile(res.data.properties.key + "/" + item, file.file);
          //       delete resFile.data.message;
          //       temp[item].push({ ...resFile.data, main: file.main });
          //     } else {
          //       let resFile = await UploadAnyFile(res.data.properties.key + "/" + item, file.file);
          //       delete resFile.data.message;
          //       temp[item].push({ ...resFile.data, type: file.type });
          //     }
          //   }
          // }
          // for (let item in temp) {
          //   temp[item] = JSON.stringify(temp[item]);
          // }
          // if (Object.keys(temp).length > 0) {
          //   await TypesService.update(res.data.properties.id, {
          //     //burasi hatali
          //     ...temp,
          //   })
          //     .then(() => {})
          //     .catch((err) => {
          //       toast?.current?.show({
          //         severity: "error",
          //         summary: t("Error"),
          //         detail: err.response ? err.response.data.message : err.message,
          //         life: 4000,
          //       });
          //     });
          //   setUploadFiles({});
          //   getTypes();
          // }
          setAddDia(false);
          setUploadFiles({});
          getTypes();
        })
        .catch((err) => {
          toast?.current?.show({
            severity: "error",
            summary: t("Error"),
            detail: err.response ? err.response.data.message : err.message,
            life: 3000,
          });
          setLoading(false);
        });
    } else if (cloneDia === true) {
      let clonedNode: any = {};
      clonedNode = {
        name: data?.name,
        tag: data?.tag,
        description: data?.description,
        category: codeCategory,
        typeCategory: codeTypeCategory,
        assetType: codeAssetType,
        manufacturer: data?.manufacturer,
        brandModel: codeBrandCategory,
        modelNo: data?.modelNo,
        warrantyGuarantorParts: data?.warrantyGuarantorParts,
        warrantyDurationParts: Number(data?.warrantyDurationParts),
        warrantyGuarantorLabor: data?.warrantyGuarantorLabor,
        warrantyDurationLabor: Number(data?.warrantyDurationLabor),
        warrantyDurationUnit: codeWarrantyDurationUnit,
        measurementUnit: codeMeasurementUnit,
        replacementCost: Number(data?.replacementCost),
        expectedLife: Number(data?.expectedLife),
        durationUnit: codeDurationUnit,
        warranty: data?.warranty,
        nominalLength: Number(data?.nominalLength),
        nominalWidth: Number(data?.nominalWidth),
        nominalHeight: Number(data?.nominalHeight),
        modelReference: data?.modelReference,
        shape: data?.shape,
        size: data?.size,
        superSet: data?.superSet,
        color: data?.color,
        finish: data?.finish,
        material: data?.material,
        constituents: data?.constituents,
        features: data?.features,
        accessibilityPerformance: data?.accessibilityPerformance,
        codePerformance: data?.codePerformance,
        sustainabilityPerformance: data?.sustainabilityPerformance,
        createdBy: data?.createdBy,
        documents: data?.documents || "",
        images: data?.images || "",
        needsWarehouseApproval: data?.needsWarehouseApproval || false,
      };

      if (uploadFiles["images"]) {
        clonedNode.images = uploadFiles["images"];
      }

      if (uploadFiles["documents"]) {
        clonedNode.documents = uploadFiles["documents"];
      }

      var formData = new FormData();

      for (let label in uploadFiles) {
        for (let item of uploadFiles[label]) {
          if (item.file) {
            formData.append(label, item.file);
          }
        }
      }

      formData.append("parent", JSON.stringify(clonedNode));

      setLoading(true);
      await TypesService.create(formData)
        .then(async (res) => {
          toast?.current?.show({
            severity: "success",
            summary: t("Successful"),
            detail: t("Type Created"),
            life: 3000,
          });
          setLoading(false);
          // upload files
          // let temp = {} as any;
          // for (let item in uploadFiles) {
          //   temp[item] = [];
          //   for (let file of uploadFiles[item]) {
          //     if (file.isImage) {
          //       let resFile = await UploadAnyFile(res.data.properties.key + "/" + item, file.file);
          //       delete resFile.data.message;
          //       temp[item].push({ ...resFile.data, main: file.main });
          //     } else {
          //       let resFile = await UploadAnyFile(res.data.properties.key + "/" + item, file.file);
          //       delete resFile.data.message;
          //       temp[item].push({ ...resFile.data, type: file.type });
          //     }
          //   }
          // }
          // for (let item in temp) {
          //   try {
          //     temp[item] = [...JSON.parse(clonedNode[item]), ...temp[item]];
          //   } catch (error) {
          //     console.log("ERROR", error);
          //   }
          //   temp[item] = JSON.stringify(temp[item]);
          // }

          // // delete files
          // for (let item of deleteFiles) {
          //   let temp = item.image_url.split("/");
          //   let urlIndex = temp.findIndex((item: any) => item === "172.30.99.120:9000");
          //   let temp2 = temp.slice(urlIndex + 1);

          //   await DeleteAnyFile(temp2[0], temp2.slice(1).join("/"));
          // }

          // // update node
          // TypesService.update(selectedNodeId, {
          //   ...clonedNode,
          //   ...temp,
          // });

          setUploadFiles({});
          setDeleteFiles([]);
          setEditDia(false);
          setCloneDia(false);
          getTypes();
        })
        .catch((err) => {
          toast?.current?.show({
            severity: "error",
            summary: t("Error"),
            detail: err.response ? err.response.data.message : err.message,
            life: 3000,
          });
          setLoading(false);
        });
    } else if (editDia === true) {
      let updateNode: any = {};
      updateNode = {
        name: data?.name,
        tag: data?.tag,
        description: data?.description,
        category: codeCategory, //Düzeltilecek
        typeCategory: codeTypeCategory,
        assetType: codeAssetType, //codeAssetType, //Düzeltilecek
        manufacturer: data?.manufacturer,
        brandModel: codeBrandCategory,
        modelNo: data?.modelNo,
        warrantyGuarantorParts: data?.warrantyGuarantorParts,
        warrantyDurationParts: Number(data?.warrantyDurationParts),
        warrantyGuarantorLabor: data?.warrantyGuarantorLabor,
        warrantyDurationLabor: Number(data?.warrantyDurationLabor),
        warrantyDurationUnit: codeWarrantyDurationUnit,
        measurementUnit: codeMeasurementUnit,
        replacementCost: Number(data?.replacementCost),
        expectedLife: Number(data?.expectedLife),
        durationUnit: codeDurationUnit, //Düzeltilecek
        warranty: data?.warranty,
        nominalLength: Number(data?.nominalLength),
        nominalWidth: Number(data?.nominalWidth),
        nominalHeight: Number(data?.nominalHeight),
        modelReference: data?.modelReference,
        shape: data?.shape,
        size: data?.size,
        superSet: data?.superSet,
        color: data?.color,
        finish: data?.finish,
        material: data?.material,
        constituents: data?.constituents,
        features: data?.features,
        accessibilityPerformance: data?.accessibilityPerformance,
        codePerformance: data?.codePerformance,
        sustainabilityPerformance: data?.sustainabilityPerformance,
        createdBy: data?.createdBy,
        documents: data?.documents,
        images: data?.images,
        needsWarehouseApproval: data?.needsWarehouseApproval || false,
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

      setLoading(true);

      // console.log(updateNode, "formDataformDataformData");
      await TypesService.update(selectedNodeId, formData)
        .then(async (res) => {
          // console.log(res, "update res")
          toast?.current?.show({
            severity: "success",
            summary: t("Successful"),
            detail: t("Type Updated"),
            life: 3000,
          });
          setLoading(false);
          // upload files
          // let temp = {} as any;
          // for (let item in uploadFiles) {
          //   temp[item] = [];
          //   for (let file of uploadFiles[item]) {
          //     if (file.isImage) {
          //       let resFile = await UploadAnyFile(res.data.properties.key + "/" + item, file.file);
          //       delete resFile.data.message;
          //       temp[item].push({ ...resFile.data, main: file.main });
          //     } else {
          //       let resFile = await UploadAnyFile(res.data.properties.key + "/" + item, file.file);
          //       delete resFile.data.message;
          //       temp[item].push({ ...resFile.data, type: file.type });
          //     }
          //   }
          // }
          // for (let item in temp) {
          //   try {
          //     temp[item] = [...JSON.parse(updateNode[item]), ...temp[item]];
          //   } catch (error) {
          //     console.log("ERROR", error);
          //   }
          //   temp[item] = JSON.stringify(temp[item]);
          // }

          // // delete files
          // for (let item of deleteFiles) {
          //   let temp = item.image_url.split("/");
          //   let urlIndex = temp.findIndex((item: any) => item === "172.30.99.120:9000");
          //   let temp2 = temp.slice(urlIndex + 1);

          //   await DeleteAnyFile(temp2[0], temp2.slice(1).join("/"));
          // }

          // // update node
          // TypesService.update(selectedNodeId, {
          //   ...updateNode,
          //   ...temp,
          // });

          setUploadFiles({});
          setDeleteFiles([]);
          setEditDia(false);
          getTypes();
        })
        .catch((err) => {
          toast?.current?.show({
            severity: "error",
            summary: t("Error"),
            detail: err.response ? err.response.data.message : err.message,
            life: 3000,
          });
          setLoading(false);
        });
    }
  };

  const renderFooterAdd = () => {
    return (
      <div id="ClientTypeFormFooterAddBox">
        <Button
          label={t("Cancel")}
          icon="pi pi-times"
          id="ClientTypeFormFooterAddCancelBtn"
          onClick={() => {
            setAddDia(false);
          }}
          className="p-button-text"
        />
        <Button
          label={t("Add")}
          icon="pi pi-check"
          id="ClientTypeFormFooterAddBtn"
          onClick={() => {
            setSubmitted(true);
          }}
          autoFocus
          loading={loading}
        />
      </div>
    );
  };

  const renderFooterEdit = () => {
    return (
      <div id="ClientTypeFormFooterEditBox">
        <Button
          label={t("Cancel")}
          icon="pi pi-times"
          id="ClientTypeFormFooterEditCancelBtn"
          onClick={() => {
            setEditDia(false);
          }}
          className="p-button-text"
        />
        <Button
          label={t("Save")}
          icon="pi pi-check"
          id="ClientTypeFormFooterEditSaveBtn"
          onClick={() => setSubmitted(true)}
          autoFocus
          loading={loading}
        />
      </div>
    );
  };

  const renderFooterClone = () => {
    return (
      <div id="ClientTypeFormFooterCloneBox">
        <Button
          label={t("Cancel")}
          icon="pi pi-times"
          id="ClientTypeFormFooterCloneCancelBtn"
          onClick={() => {
            setCloneDia(false);
          }}
          className="p-button-text"
        />
        <Button
          label={t("Create From This Template")}
          icon="pi pi-check"
          id="ClientTypeFormFooterCloneCreateBtn"
          onClick={() => {
            setSubmitted(true);
          }}
          autoFocus
          loading={loading}
        />
      </div>
    );
  };

  // if (editDia && !data) {
  //   return (
  //     <div className="form-spinner">
  //       <ProgressSpinner />
  //     </div>
  //   )
  // }

  return (
    <form id="ClientTypeForm">
      <Dialog
        header={editDia ? t("Edit Item") : addDia ? t("Add Item") : t("Clone Item")}
        visible={editDia || addDia || cloneDia}
        style={{ width: "80vw" }}
        // footer={editDia ? renderFooterEdit : addDia && renderFooterAdd}
        footer={editDia ? renderFooterEdit : addDia ? renderFooterAdd : cloneDia ? renderFooterClone : null}
        onHide={() => {
          // editDia ? setEditDia(false) : addDia && setAddDia(false);
          if (editDia) setEditDia(false);
          else if (addDia) setAddDia(false);
          else if (cloneDia) setCloneDia(false);
        }}
      >
        {loading ? (
          <SignumLoading />
        ) : (
          <TabView renderActiveOnly={false}>
            <TabPanel header={t("Form")}>
              <div className="formgrid grid" id="ClientTypeFormGrid">
                <div className="field col-12 md:col-3" id="ClientTypeFormNameBox">
                  <h5 style={{ marginBottom: "0.5em" }} id="ClientTypeFormNameTitle">
                    {t("Name")}
                  </h5>
                  <InputText
                    id="ClientTypeFormNameInputText"
                    autoComplete="off"
                    {...register("name")}
                    style={{ width: "100%" }}
                    defaultValue={data?.name || ""}
                  />
                  <p style={{ color: "red" }} id="ClientTypeFormNameErrorMsg">
                    {errors.name?.message}
                  </p>
                </div>

                <div className="field col-12 md:col-3 structureChips" id="ClientTypeFormTagBox">
                  <h5 style={{ marginBottom: "0.5em" }} id="ClientTypeFormTagTitle">
                    {t("Tag")}
                  </h5>
                  <Controller
                    defaultValue={data?.tag || []}
                    name="tag"
                    control={control}
                    render={({ field }) => (
                      <Chips
                        value={field.value}
                        onChange={(e) => {
                          field.onChange(e.value);
                        }}
                        style={{ width: "100%" }}
                        placeholder={t("Press Enter to add tag")}
                        id="ClientTypeFormTagChips"
                      />
                    )}
                  />
                  <p style={{ color: "red" }}>{errors.tag?.message}</p>
                </div>
                <div className="field col-12 md:col-3" id="ClientTypeFormCategoryBox">
                  <CustomAssetTreeClassification
                    fieldLabel="Category"
                    name="category"
                    placeholder="Select Category"
                    setCode={setCodeCategory}
                    control={control}
                    errors={errors}
                    data={data?.category}
                    classificationLabel="OmniClass23"
                    required="required"
                  />
                </div>

                <div className="field col-12 md:col-3" id="ClientTypeFormTypeCategoryBox">
                  <CustomAssetTreeClassification
                    fieldLabel={t("Type Category")}
                    name="typeCategory"
                    placeholder={t("Select Type Category")}
                    setCode={setCodeTypeCategory}
                    control={control}
                    errors={errors}
                    data={data?.typeCategory}
                    classificationLabel="TypeClassification"
                    required="required"
                  />
                </div>
                <div className="field col-12 md:col-3" id="ClientTypeFormSuperSetBox">
                  <h5 style={{ marginBottom: "0.5em" }} id="ClientTypeFormSuperSetTitle">
                    {t("Super Set")}
                  </h5>
                  <Controller
                    defaultValue={data?.superSet || ""}
                    name="superSet"
                    control={control}
                    render={({ field }) => (
                      <Dropdown
                        value={field.value || ""}
                        className="required"
                        onChange={(e) => {
                          field.onChange(e.value);
                        }}
                        options={superSets}
                        optionLabel=""
                        style={{ width: "100%" }}
                        placeholder={t("Select Super Set")}
                        id="ClientTypeFormSuperSetDropdown"
                        emptyMessage={t("No Data Found")}
                      />
                    )}
                  />

                  <p style={{ color: "red" }} id="ClientTypeFormSuperSetErrorMsg">
                    {errors.superSet?.message}
                  </p>
                </div>

                <div className="field col-12 md:col-3" id="ClientTypeFormDescriptionBox">
                  <h5 style={{ marginBottom: "0.5em" }} id="ClientTypeFormDescriptionTitle">
                    {t("Description")}
                  </h5>
                  <InputText
                    id="ClientTypeFormDescriptionInputText"
                    autoComplete="off"
                    {...register("description")}
                    style={{ width: "100%" }}
                    defaultValue={data?.description || ""}
                  />
                  <p style={{ color: "red" }} id="ClientTypeFormDescriptionErrorMsg">
                    {errors.description?.message}
                  </p>
                </div>

                <div className="field col-12 md:col-3" id="ClientTypeFormAssetTypeBox">
                  <CustomAssetClassification
                    fieldLabel="Asset Type"
                    name="assetType"
                    placeholder="Select Asset Type"
                    setCode={setCodeAssetType}
                    control={control}
                    errors={errors}
                    data={data?.assetType}
                    classificationLabel="AssetType"
                    required="required"
                  />
                </div>

                <div className="field col-12 md:col-3" id="ClientTypeFormNeedsWarehouseApprovalBox">
                  <h5 style={{ marginBottom: "0.5em" }} id="ClientTypeFormNeedsWarehouseApprovalTitle">
                    {t("Needs Warehouse Approval")}
                  </h5>
                  <Controller
                    defaultValue={data?.needsWarehouseApproval || false}
                    name="needsWarehouseApproval"
                    control={control}
                    render={({ field }) => (
                      <div className="flex align-items-center">
                        <Checkbox
                          inputId="needsWarehouseApproval"
                          checked={field.value || false}
                          onChange={(e) => field.onChange(e.checked)}
                        />
                        <label htmlFor="needsWarehouseApproval" className="ml-2">
                          {t("Requires approval for warehouse requests")}
                        </label>
                      </div>
                    )}
                  />
                </div>

                <div className="field col-12 md:col-3" id="ClientTypeFormCreatedByBox">
                  <CustomContactData
                    fieldLabel="Created By"
                    name="createdBy"
                    placeholder="Select Person"
                    control={control}
                    errors={errors}
                    data={data?.createdBy}
                    required="required"
                  />
                </div>

                <div className="field col-12 md:col-3" id="ClientTypeFormManufacturerBox">
                  <CustomContactData
                    fieldLabel="Manufacturer"
                    name="manufacturer"
                    placeholder="Select Manufacturer"
                    control={control}
                    errors={errors}
                    data={data?.manufacturer}
                    required="required"
                  />
                </div>
                <div className="field col-12 md:col-3" id="ClientTypeFormBrandBox">
                  <CustomAssetTreeClassification
                    fieldLabel={t("Brand")}
                    name="brandModel"
                    placeholder="Select Brand"
                    setCode={setCodeBrandCategory}
                    control={control}
                    errors={errors}
                    data={data?.brandModel}
                    classificationLabel="BrandModel"
                    required="required"
                  />
                </div>

                <div className="field col-12 md:col-3" id="ClientTypeFormModelNumberBox">
                  <h5 style={{ marginBottom: "0.5em" }} id="ClientTypeFormModelNumberTitle">
                    {t("Model Number")}
                  </h5>
                  <InputText
                    id="ClientTypeFormModelNumberInputText"
                    className="required"
                    autoComplete="off"
                    {...register("modelNo")}
                    style={{ width: "100%" }}
                    defaultValue={data?.modelNo || ""}
                  />
                  <p style={{ color: "red" }} id="ClientTypeFormModelNumberErrorMsg">
                    {errors.modelNo?.message}
                  </p>
                </div>

                <div className="field col-12 md:col-3" id="ClientTypeFormWarrantyGuarantorPartsBox">
                  <CustomContactData
                    fieldLabel="Warranty Guarantor Parts"
                    name="warrantyGuarantorParts"
                    placeholder={t("Select Warranty Guarantor Parts")}
                    control={control}
                    errors={errors}
                    data={data?.warrantyGuarantorParts}
                    required="required"
                  />
                </div>

                <div className="field col-12 md:col-3" id="ClientTypeFormWarrantyDurationPartsBox">
                  <h5 style={{ marginBottom: "0.5em" }} id="ClientTypeFormWarrantyDurationPartsTitle">
                    {t("Warranty Duration Parts")}
                  </h5>
                  <InputText
                    id="ClientTypeFormWarrantyDurationPartsInputText"
                    className="required"
                    type="number"
                    autoComplete="off"
                    {...register("warrantyDurationParts")}
                    style={{ width: "100%" }}
                    defaultValue={data?.warrantyDurationParts || 0}
                    min={0}
                  />
                  <p style={{ color: "red" }} id="ClientTypeFormWarrantyDurationPartsErrorMsg">
                    {errors.warrantyDurationParts?.message}
                  </p>
                </div>

                <div className="field col-12 md:col-3" id="ClientTypeFormWarrantyGuarantorLabor">
                  <CustomContactData
                    fieldLabel="Warranty Guarantor Labor"
                    name="warrantyGuarantorLabor"
                    placeholder={t("Select Warranty Guarantor Labor")}
                    control={control}
                    errors={errors}
                    data={data?.warrantyGuarantorLabor}
                    required="required"
                  />
                </div>

                <div className="field col-12 md:col-3" id="ClientTypeFormWarrantyDurationLaborBox">
                  <h5 style={{ marginBottom: "0.5em" }} id="ClientTypeFormWarrantyDurationLaborTitle">
                    {t("Warranty Duration Labor")}
                  </h5>
                  <InputText
                    id="ClientTypeFormWarrantyDurationLaborInputText"
                    className="required"
                    type="number"
                    autoComplete="off"
                    {...register("warrantyDurationLabor")}
                    style={{ width: "100%" }}
                    defaultValue={data?.warrantyDurationLabor || 0}
                    min={0}
                  />
                  <p style={{ color: "red" }} id="ClientTypeFormWarrantyDurationLaborErrorMsg">
                    {errors.warrantyDurationLabor?.message}
                  </p>
                </div>

                <div className="field col-12 md:col-3" id="ClientTypeFormSelectWarrantyDurationUnitBox">
                  <CustomAssetClassification
                    fieldLabel="Warranty Duration Unit"
                    name="warrantyDurationUnit"
                    placeholder={t("Select Warranty Duration Unit")}
                    setCode={setCodeWarrantyCodeDurationUnit}
                    control={control}
                    errors={errors}
                    data={data?.warrantyDurationUnit}
                    classificationLabel="DurationUnit"
                    required="required"
                  />
                </div>

                <div className="field col-12 md:col-3" id="ClientTypeFormSelectMeasurementUnitBox">
                  <CustomAssetClassification
                    fieldLabel="Measurement Unit"
                    name="measurementUnit"
                    placeholder={t("Select Measurement Unit")}
                    setCode={setCodeMeasurementUnit}
                    control={control}
                    errors={errors}
                    data={data?.measurementUnit}
                    classificationLabel="MeasurementUnit"
                    required="required"
                  />
                </div>

                <div className="field col-12 md:col-3" id="ClientTypeFormReplacementCostBox">
                  <h5 style={{ marginBottom: "0.5em" }} id="ClientTypeFormReplacementCostTitle">
                    {t("Replacement Cost")}
                  </h5>
                  <InputText
                    id="ClientTypeFormReplacementCostInputText"
                    type="number"
                    min={0}
                    autoComplete="off"
                    {...register("replacementCost")}
                    style={{ width: "100%" }}
                    defaultValue={data?.replacementCost || 0}
                  />
                  <p style={{ color: "red" }} id="ClientTypeFormReplacementCostErrorMsg">
                    {errors.replacementCost?.message}
                  </p>
                </div>

                <div className="field col-12 md:col-3" id="ClientTypeFormExpectedLifeBox">
                  <h5 style={{ marginBottom: "0.5em" }} id="ClientTypeFormExpectedLifeTitle">
                    {t("Expected Life")}
                  </h5>
                  <InputText
                    id="ClientTypeFormExpectedLifeInputText"
                    type="number"
                    min={0}
                    autoComplete="off"
                    {...register("expectedLife")}
                    style={{ width: "100%" }}
                    defaultValue={data?.expectedLife || 0}
                  />
                  <p style={{ color: "red" }} id="ClientTypeFormExpectedLifeErrorMsg">
                    {errors.expectedLife?.message}
                  </p>
                </div>

                <div className="field col-12 md:col-3" id="ClientTypeFormSelectDurationUnitBox">
                  <CustomAssetClassification
                    fieldLabel="Duration Unit"
                    name="durationUnit"
                    placeholder={t("Select Duration Unit")}
                    setCode={setCodeDurationUnit}
                    control={control}
                    errors={errors}
                    data={data?.durationUnit}
                    classificationLabel="DurationUnit"
                    required="required"
                  />
                </div>

                <div className="field col-12 md:col-3" id="ClientTypeFormWarrantyBox">
                  <h5 style={{ marginBottom: "0.5em" }} id="ClientTypeFormTitle">
                    {t("Warranty")}
                  </h5>
                  <InputText
                    id="ClientTypeFormInputText"
                    autoComplete="off"
                    {...register("warranty")}
                    style={{ width: "100%" }}
                    defaultValue={data?.warranty || ""}
                  />
                  <p style={{ color: "red" }} id="ClientTypeFormErrorMsg">
                    {errors.warranty?.message}
                  </p>
                </div>

                <div className="field col-12 md:col-3" id="ClientTypeFormNominalLengthBox">
                  <h5 style={{ marginBottom: "0.5em" }} id="ClientTypeFormNominalLengthTitle">
                    {t("Nominal Length")}
                  </h5>
                  <InputText
                    id="ClientTypeFormNominalLengthInputText"
                    type="number"
                    min={0}
                    autoComplete="off"
                    {...register("nominalLength")}
                    style={{ width: "100%" }}
                    defaultValue={data?.nominalLength || 0}
                  />
                  <p style={{ color: "red" }} id="ClientTypeFormNominalLengthErrorMsg">
                    {errors.nominalLength?.message}
                  </p>
                </div>

                <div className="field col-12 md:col-3" id="ClientTypeFormNominalWidthBox">
                  <h5 style={{ marginBottom: "0.5em" }} id="ClientTypeFormNominalWidthTitle">
                    {t("Nominal Width")}
                  </h5>
                  <InputText
                    id="ClientTypeFormNominalWidthInputText"
                    type="number"
                    min={0}
                    autoComplete="off"
                    {...register("nominalWidth")}
                    style={{ width: "100%" }}
                    defaultValue={data?.nominalWidth || 0}
                  />
                  <p style={{ color: "red" }} id="ClientTypeFormNominalWidthErrorMsg">
                    {errors.nominalWidth?.message}
                  </p>
                </div>

                <div className="field col-12 md:col-3" id="ClientTypeFormNominalHeightBox">
                  <h5 style={{ marginBottom: "0.5em" }} id="ClientTypeFormNominalHeightTitle">
                    {t("Nominal Height")}
                  </h5>
                  <InputText
                    id="ClientTypeFormNominalHeightInputText"
                    type="number"
                    min={0}
                    autoComplete="off"
                    {...register("nominalHeight")}
                    style={{ width: "100%" }}
                    defaultValue={data?.nominalHeight || 0}
                  />
                  <p style={{ color: "red" }} id="ClientTypeFormNominalHeightErrorMsg">
                    {errors.nominalHeight?.message}
                  </p>
                </div>

                <div className="field col-12 md:col-3" id="ClientTypeFormModelReferenceBox">
                  <h5 style={{ marginBottom: "0.5em" }} id="ClientTypeFormModelReferenceTitle">
                    {t("Model Reference")}
                  </h5>
                  <InputText
                    id="ClientTypeFormModelReferenceInputText"
                    className="required"
                    autoComplete="off"
                    {...register("modelReference")}
                    style={{ width: "100%" }}
                    defaultValue={data?.modelReference || ""}
                  />
                  <p style={{ color: "red" }} id="ClientTypeFormModelReferenceErrorMsg">
                    {errors.modelReference?.message}
                  </p>
                </div>

                <div className="field col-12 md:col-3" id="ClientTypeFormShapeBox">
                  <h5 style={{ marginBottom: "0.5em" }} id="ClientTypeFormShapeTitle">
                    {t("Shape")}
                  </h5>
                  <InputText
                    id="ClientTypeFormShapeInputText"
                    autoComplete="off"
                    {...register("shape")}
                    style={{ width: "100%" }}
                    defaultValue={data?.shape || ""}
                  />
                  <p style={{ color: "red" }} id="ClientTypeFormShapeErrorMsg">
                    {errors.shape?.message}
                  </p>
                </div>

                <div className="field col-12 md:col-3" id="ClientTypeFormSizeBox">
                  <h5 style={{ marginBottom: "0.5em" }} id="ClientTypeFormSizeTitle">
                    {t("Size")}
                  </h5>
                  <InputText
                    id="ClientTypeFormSizeInputText"
                    autoComplete="off"
                    {...register("size")}
                    style={{ width: "100%" }}
                    defaultValue={data?.size || ""}
                  />
                  <p style={{ color: "red" }} id="ClientTypeFormSizeErrorMsg">
                    {errors.size?.message}
                  </p>
                </div>

                <div className="field col-12 md:col-3" id="ClientTypeFormColorBox">
                  <h5 style={{ marginBottom: "0.5em" }} id="ClientTypeFormColorTitle">
                    {t("Color")}
                  </h5>
                  <InputText
                    id="ClientTypeFormColorInputText"
                    autoComplete="off"
                    {...register("color")}
                    style={{ width: "100%" }}
                    defaultValue={data?.color || ""}
                  />
                  <p style={{ color: "red" }} id="ClientTypeFormColorErrorMsg">
                    {errors.color?.message}
                  </p>
                </div>

                <div className="field col-12 md:col-3" id="ClientTypeFormFinishBox">
                  <h5 style={{ marginBottom: "0.5em" }} id="ClientTypeFormFinishTitle">
                    {t("Finish")}
                  </h5>
                  <InputText
                    id="ClientTypeFormFinishInputText"
                    autoComplete="off"
                    {...register("finish")}
                    style={{ width: "100%" }}
                    defaultValue={data?.finish || ""}
                  />
                  <p style={{ color: "red" }} id="ClientTypeFormFinishErrorMsg">
                    {errors.finish?.message}
                  </p>
                </div>

                <div className="field col-12 md:col-3" id="ClientTypeFormMaterialBox">
                  <h5 style={{ marginBottom: "0.5em" }} id="ClientTypeFormMaterialTitle">
                    {t("Material")}
                  </h5>
                  <InputText
                    id="ClientTypeFormMaterialInputText"
                    autoComplete="off"
                    {...register("material")}
                    style={{ width: "100%" }}
                    defaultValue={data?.material || ""}
                  />
                  <p style={{ color: "red" }} id="ClientTypeFormMaterialErrorMsg">
                    {errors.material?.message}
                  </p>
                </div>

                <div className="field col-12 md:col-3" id="ClientTypeFormConstituentsBox">
                  <h5 style={{ marginBottom: "0.5em" }} id="ClientTypeFormConstituentsTitle">
                    {t("Constituents")}
                  </h5>
                  <InputText
                    id="ClientTypeFormConstituentsInputText"
                    autoComplete="off"
                    {...register("constituents")}
                    style={{ width: "100%" }}
                    defaultValue={data?.constituents || ""}
                  />
                  <p style={{ color: "red" }} id="ClientTypeFormConstituentsErrorMsg">
                    {errors.constituents?.message}
                  </p>
                </div>

                <div className="field col-12 md:col-3" id="ClientTypeFormFeaturesBox">
                  <h5 style={{ marginBottom: "0.5em" }} id="ClientTypeFormFeaturesTitle">
                    {t("Features")}
                  </h5>
                  <InputText
                    id="ClientTypeFormFeaturesInputText"
                    autoComplete="off"
                    {...register("features")}
                    style={{ width: "100%" }}
                    defaultValue={data?.features || ""}
                  />
                  <p style={{ color: "red" }} id="ClientTypeFormFeaturesErrorMsg">
                    {errors.features?.message}
                  </p>
                </div>

                <div className="field col-12 md:col-3" id="ClientTypeFormAccessibilityPerformanceBox">
                  <h5 style={{ marginBottom: "0.5em" }} id="ClientTypeFormAccessibilityPerformanceTitle">
                    {t("Accessibility Performance")}
                  </h5>
                  <InputText
                    id="ClientTypeFormAccessibilityPerformanceInputText"
                    autoComplete="off"
                    {...register("accessibilityPerformance")}
                    style={{ width: "100%" }}
                    defaultValue={data?.accessibilityPerformance || ""}
                  />
                  <p style={{ color: "red" }} id="ClientTypeFormAccessibilityPerformanceErrorMsg">
                    {errors.accessibilityPerformance?.message}
                  </p>
                </div>

                <div className="field col-12 md:col-3" id="ClientTypeFormCodePerformanceBox">
                  <h5 style={{ marginBottom: "0.5em" }} id="ClientTypeFormCodePerformanceTitle">
                    {t("Code Performance")}
                  </h5>
                  <InputText
                    id="ClientTypeFormCodePerformanceInputText"
                    autoComplete="off"
                    {...register("codePerformance")}
                    style={{ width: "100%" }}
                    defaultValue={data?.codePerformance || ""}
                  />
                  <p style={{ color: "red" }} id="ClientTypeFormCodePerformanceErrorMsg">
                    {errors.codePerformance?.message}
                  </p>
                </div>

                <div className="field col-12 md:col-3" id="ClientTypeFormSustainabilityPerformanceBox">
                  <h5 style={{ marginBottom: "0.5em" }} id="ClientTypeFormSustainabilityPerformanceTitle">
                    {t("Sustainability Performance")}
                  </h5>
                  <InputText
                    id="ClientTypeFormSustainabilityPerformanceInputText"
                    autoComplete="off"
                    {...register("sustainabilityPerformance")}
                    style={{ width: "100%" }}
                    defaultValue={data?.sustainabilityPerformance || ""}
                  />
                  <p style={{ color: "red" }} id="ClientTypeFormSustainabilityPerformanceErrorMsg">
                    {errors.sustainabilityPerformance?.message}
                  </p>
                </div>
              </div>
            </TabPanel>
            <TabPanel header={t("Images")}>
              <div className="formgrid grid" id="ImagesGrid" itemID="ClientTypeFormImagesGrid">
                <div className="field col-12" id="ClientTypeFormImagesBox">
                  <h5 style={{ marginBottom: "0.5em" }} id="ClientTypeFormImagesTitle">
                    {t("Images")}
                  </h5>
                  {/* {console.log(data, "data")} */}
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
                  <p style={{ color: "red" }} id="ClientTypeFormImagesErrorMsg">
                    {errors.images?.message}
                  </p>
                </div>
              </div>
            </TabPanel>
            <TabPanel header={t("Documents")}>
              <div className="formgrid grid" id="ClientTypeFormDocumentsGrid">
                <div className="field col-12" id="ClientTypeFormDocumentsBox">
                  <h5 style={{ marginBottom: "0.5em" }} id="ClientTypeFormDocumentsTitle">
                    {t("Documents")}
                  </h5>
                  <Controller
                    name="documents"
                    defaultValue={data?.documents || []}
                    control={control}
                    render={({ field }) => (
                      <DocumentUploadComponent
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
                  <p style={{ color: "red" }} id="ClientTypeFormDocumentsErrorMsg">
                    {errors.documents?.message}
                  </p>
                </div>
              </div>
            </TabPanel>
            {env.VITE_API_SHOW_TYPE_INTEGRATION_INFORMATION && editDia && data?.externalNode && (
              <TabPanel header={t("Integration Info")}>
                <IntegrationInformation typeId={data.id} />
              </TabPanel>
            )}
          </TabView>
        )}
      </Dialog>
    </form>
  );
};

export default TypeForm;
