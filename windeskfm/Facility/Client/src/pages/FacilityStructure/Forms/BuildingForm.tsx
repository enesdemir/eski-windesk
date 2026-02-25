import { yupResolver } from "@hookform/resolvers/yup";
import axios from "axios";
import { Calendar } from "primereact/calendar";
import { Chips } from "primereact/chips";
import { InputText } from "primereact/inputtext";
import { ProgressSpinner } from "primereact/progressspinner";
import { TabPanel, TabView } from "primereact/tabview";
import React, { useEffect, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";
import * as yup from "yup";
import env from '@env'

import { useAppSelector } from "../../../app/hook";
import CustomFacilityClassification from "../../../components/CustomFacilityClassification/CustomFacilityClassification";
import CustomFacilityTreeClassification from "../../../components/CustomFacilityTreeClassification/CustomFacilityTreeClassification";
import useToast from "../../../hooks/useToast";
import { Node } from "../../../interfaces/node";
import ClassificationsService from "../../../services/classifications";
import FacilityStructureService from "../../../services/facilitystructure";
import DocumentUploadComponent from "./FileUpload/DocumentUpload/DocumentUpload";
import ImageUploadComponent from "./FileUpload/ImageUpload/ImageUpload";

interface Params {
  selectedFacilityType: string | undefined;
  submitted: boolean;
  setSubmitted: any;
  selectedNodeKey: string;
  editDia: boolean;
  getFacilityStructure: any;
  setAddDia: React.Dispatch<React.SetStateAction<boolean>>;
  setEditDia: React.Dispatch<React.SetStateAction<boolean>>;
  isUpdate: boolean;
  setIsUpdate: React.Dispatch<React.SetStateAction<boolean>>;
  setSelectedFacilityType: React.Dispatch<React.SetStateAction<string | undefined>>;
  setLoading: React.Dispatch<React.SetStateAction<boolean>>;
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
// }

const BuildingForm = ({
  selectedFacilityType,
  submitted,
  setSubmitted,
  selectedNodeKey,
  editDia,
  getFacilityStructure,
  setAddDia,
  setEditDia,
  isUpdate,
  setIsUpdate,
  setSelectedFacilityType,
  setLoading
}: Params) => {
  const [classificationCategory, setClassificationCategory] = useState<Node[]>([]);
  const [classificationStatus, setclassificationStatus] = useState<Node[]>([]);
  const auth = useAppSelector((state) => state.auth);
  const [realm, setRealm] = useState(auth.auth.realm);
  const [deleteFiles, setDeleteFiles] = useState<any[]>([]);
  const [uploadFiles, setUploadFiles] = useState<any>({});
  const { toast } = useToast();
  const { t } = useTranslation(["common"]);
  const [codeCategory, setCodeCategory] = useState("");
  const [codeStatus, setCodeStatus] = useState("");

  const [data, setData] = useState<any>();
  const [language, setLanguage] = useState(localStorage.getItem("i18nextLng")?.toString());

  const schema = yup.object({
    name: yup.string().required(t("This field is required")).max(50, t("This field accepts max 50 characters")),
    category: yup.string().required(t("This field is required")),
    status: yup.string().required(t("This field is required")),
    projectDescription: yup.string().max(255, t("This field accepts max 255 characters")),
    siteDescription: yup.string().max(255, t("This field accepts max 255 characters")),
    phase: yup.string().max(255, t("This field accepts max 255 characters")),
    projectName: yup.string().max(50, t("This field accepts max 50 characters")),
    siteName: yup.string().max(50, t("This field accepts max 50 characters")),
    areaMeasurement: yup
      .number()
      .min(0, t("This field accepts min 0"))
      .nullable()
      .transform((_, val) => (val !== "" ? Number(val) : null)),
  });

  const {
    register,
    handleSubmit,
    formState: { errors },
    control,
  } = useForm({
    defaultValues: {
      siteName: realm,
      ...data,
    },
    resolver: yupResolver(schema),
  });

  // const buildingStructures = ["Building-Floor-Block", "Building-Block-Floor", "Building-Floor"];

  const fixNodes = (nodes: Node[]) => {
    if (!nodes || nodes.length === 0) {
      return;
    }
    for (let i of nodes) {
      fixNodes(i.children);
      i.label = i.name;
    }
  };

  const getClassificationCategory = async () => {
    await ClassificationsService.findAllActiveByLabel({
      label: "OmniClass11",
    }).then((res) => {
      let temp = JSON.parse(JSON.stringify(res.data.root.children[0].children || []));
      fixNodes(temp);
      setClassificationCategory(temp);
    });
  };

  const getClassificationStatus = async () => {
    await ClassificationsService.findAllActiveByLabel({
      label: "FacilityStatus",
    }).then((res) => {
      let temp = JSON.parse(JSON.stringify([res.data.root.children[0]] || []));
      fixNodes(temp);
      temp[0].selectable = false;
      setclassificationStatus(temp);
    });
  };

  useEffect(() => {
    getClassificationCategory();
    getClassificationStatus();
  }, []);

  useEffect(() => {
    if (submitted) {
      handleSubmit(onSubmit)();
    }
    setSubmitted(false);
  }, [submitted]);

  useEffect(() => {
    if (isUpdate) {
      getNodeInfoForUpdate(selectedNodeKey, [selectedFacilityType]);
    }
    setIsUpdate(false);
  }, [isUpdate]);

  const getNodeInfoForUpdate = (selectedNodeKey: string, selectedFacilityType: (string | undefined)[]) => {
    FacilityStructureService.nodeInfo(selectedNodeKey, selectedFacilityType)
      .then(async (res) => {
        let temp = {};
        await ClassificationsService.findClassificationByCodeAndLanguage("OmniClass11", res.data.properties.category)
          .then((clsf1) => {
            setCodeCategory(res.data.properties.category);
            res.data.properties.category = clsf1.data.key;
            temp = res.data.properties;
            // setData(res.data.properties);
          })
          .catch((err) => {
            setData(res.data.properties);
          });

        await ClassificationsService.findClassificationByCodeAndLanguage("FacilityStatus", res.data.properties.status)
          .then(async (clsf2) => {
            setCodeStatus(res.data.properties.status);
            res.data.properties.status = await clsf2.data.key;
            temp = res.data.properties;
            // setData(res.data.properties);
          })
          .catch((err) => {
            setData(res.data.properties);
          });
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

  // const UploadAnyFile = (folderName: string, file: any) => {
  //   const url = env.VITE_API_MINIO + "file-upload/single";
  //   const formData = new FormData();

  //   formData.append("file", file);
  //   formData.append("realmName", env.VITE_API_KEYCLOAK_REALM);

  //   formData.append("folderName", folderName);
  //   return axios.post(url, formData);
  // };

  // const DeleteAnyFile = (realmName: string, fileName: string) => {
  //   const url = env.VITE_API_MINIO + "file-upload/removeOne";

  //   return axios.delete(url, { data: { fileName, realmName } });
  // };

  const onSubmit = (data: any) => {
    if (editDia === false) {
      let newNode: any = {};

      newNode = {
        name: data?.name,
        category: codeCategory,
        areaMeasurement: data?.areaMeasurement,
        address: data?.address,
        buildingStructure: data?.buildingStructure,
        images: data?.images,
        status: codeStatus,
        owner: data?.owner,
        operator: data?.operator,
        contractor: data?.contractor,
        handoverDate: data?.handoverDate,
        operationStartDate: data?.operationStartDate,
        warrantyExpireDate: data?.warrantyExpireDate,
        documents: data?.documents,
        tag: data?.tag,
        description: data?.description,
        projectName: data?.projectName,
        nodeType: selectedFacilityType,
        phase: data?.phase,
        linearUnit: data?.linearUnit,
        areaUnit: data?.areaUnit,
        volumeUnit: data?.volumeUnit,
        currencyUnit: data?.currencyUnit,
        projectDescription: data?.projectDescription,
        siteDescription: data?.siteDescription,
        siteName: data?.siteName,
        isBMS: env.VITE_API_CUSTOMER_CODE === "IFM"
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
      FacilityStructureService.createStructure(selectedNodeKey, formData)
        // FacilityStructureService.createStructure(selectedNodeKey, newNode)
        .then(async (res) => {
          toast?.current?.show({
            severity: "success",
            summary: t("Successful"),
            detail: t("Building Created"),
            life: 3000,
          });
          // let newForm: any = {};
          // newForm = {
          //     referenceKey: formTypeId,
          // };
          // StructureWinformService.createForm(res.data.properties.key, newForm)
          //     .then((res) => {
          //     })

          // // upload files
          // let temp = {} as any;
          // for (let item in uploadFiles) {
          //   temp[item] = [];
          //   for (let file of uploadFiles[item]) {
          //     if (file.isImage) {
          //       let resFile = await UploadAnyFile(
          //         res.data.properties.key + "/" + item,
          //         file.file
          //       );
          //       delete resFile.data.message;
          //       temp[item].push({ ...resFile.data, main: file.main });
          //     } else {
          //       let resFile = await UploadAnyFile(
          //         res.data.properties.key + "/" + item,
          //         file.file
          //       );
          //       delete resFile.data.message;
          //       temp[item].push({ ...resFile.data, type: file.type });
          //     }
          //   }
          // }
          // for (let item in temp) {
          //   temp[item] = JSON.stringify(temp[item]);
          // }
          // FacilityStructureService.update(res.data.properties.key, {
          //   ...newNode,
          //   ...temp,
          // }, selectedFacilityType);

          setUploadFiles({});

          getFacilityStructure();
          setLoading(false);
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

      setAddDia(false);
      setSelectedFacilityType(undefined);
      setUploadFiles({});
    } else {
      let updateNode: any = {};
      updateNode = {
        name: data?.name,
        category: codeCategory,
        areaMeasurement: data?.areaMeasurement,
        address: data?.address,
        buildingStructure: data?.buildingStructure,
        images: data?.images,
        status: codeStatus,
        owner: data?.owner,
        operator: data?.operator,
        contractor: data?.contractor,
        handoverDate: data?.handoverDate,
        operationStartDate: data?.operationStartDate,
        warrantyExpireDate: data?.warrantyExpireDate,
        documents: data?.documents,
        tag: data?.tag,
        description: data?.description,
        projectName: data?.projectName,
        nodeType: selectedFacilityType,
        phase: data?.phase,
        linearUnit: data?.linearUnit,
        areaUnit: data?.areaUnit,
        volumeUnit: data?.volumeUnit,
        currencyUnit: data?.currencyUnit,
        projectDescription: data?.projectDescription,
        siteDescription: data?.siteDescription,
        siteName: data?.siteName,
        isBMS: env.VITE_API_CUSTOMER_CODE === "IFM"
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
      FacilityStructureService.update(selectedNodeKey, formData, selectedFacilityType)
        .then(async (res) => {
          toast?.current?.show({
            severity: "success",
            summary: t("Successful"),
            detail: t("Building Updated"),
            life: 3000,
          });
          // upload files
          // let temp = {} as any;
          // for (let item in uploadFiles) {
          //   temp[item] = [];
          //   for (let file of uploadFiles[item]) {
          //     if (file.isImage) {
          //       let resFile = await UploadAnyFile(
          //         res.data.properties.key + "/" + item,
          //         file.file
          //       );
          //       delete resFile.data.message;
          //       temp[item].push({ ...resFile.data, main: file.main });
          //     } else {
          //       let resFile = await UploadAnyFile(
          //         res.data.properties.key + "/" + item,
          //         file.file
          //       );
          //       delete resFile.data.message;
          //       temp[item].push({ ...resFile.data, type: file.type });
          //     }
          //   }
          // }
          // for (let item in temp) {
          //   try {
          //     temp[item] = [...JSON.parse(updateNode[item]), ...temp[item]];
          //   } catch (err) { }
          //   temp[item] = JSON.stringify(temp[item]);
          // }

          // // delete files

          // for (let item of deleteFiles) {
          //   let temp = item.image_url.split("/");
          //   // let urlIndex = temp.findIndex(
          //   //   (item: any) => item === "172.30.99.120:9000"
          //   // );
          //   let urlIndex = temp.findIndex((item: any) => item === "ifm")
          //   let temp2 = temp.slice(urlIndex + 1);

          //   await DeleteAnyFile("ifm", temp2.join("/"))
          //   // await DeleteAnyFile(temp2[0], temp2.slice(1).join("/"));
          // }

          // // update node
          // FacilityStructureService.update(res.data.properties.key, {
          //   ...updateNode,
          //   ...temp,
          // }, selectedFacilityType);
          setEditDia(false);
          getFacilityStructure();
          setUploadFiles({});
          setDeleteFiles([]);
          setLoading(false);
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

  if (editDia && !data) {
    return (
      <div className="form-spinner" id="SpinnerBox">
        <ProgressSpinner />
      </div>
    );
  }

  return (
    <form id="Form">
      <TabView renderActiveOnly={false}>
        <TabPanel header={t("Form")}>
          <div className="formgrid grid" id="FormGrid">
            <div className="field col-12 md:col-6" id="NameBox">
              <h5 style={{ marginBottom: "0.5em" }} id="NameTitle">
                {t("Name")}
              </h5>
              <InputText
                id="NameInputText"
                className="required"
                autoComplete="off"
                {...register("name")}
                style={{ width: "100%" }}
                defaultValue={data?.name || ""}
              />
              <p style={{ color: "red" }} id="NameErrorMsg">
                {errors.name?.message}
              </p>
            </div>

            <div className="field col-12 md:col-6 structureChips" id="TagBox">
              <h5 style={{ marginBottom: "0.5em" }} id="TagTitle">
                {t("Tag")}
              </h5>
              <Controller
                defaultValue={data?.tag || []}
                name="tag"
                control={control}
                render={({ field }) => (
                  <Chips
                    id="TagChips"
                    value={field.value}
                    onChange={(e) => {
                      field.onChange(e.value);
                    }}
                    style={{ width: "100%" }}
                    placeholder={t("Press Enter to add tag")}
                  />
                )}
              />
              <p style={{ color: "red" }} id="TagErrorMsg">
                {errors.tag?.message}
              </p>
            </div>

            {/* <div className="field col-12 md:col-6">
              <h5 className="required" style={{ marginBottom: "0.5em" }}>{t("Category")}</h5>
              <Controller
                defaultValue={data?.category || ""}
                name="category"
                control={control}
                render={({ field }) => (
                  <TreeSelect
                    value={field.value}
                    options={classificationCategory}
                    onChange={(e) => {
                      ClassificationsService.nodeInfo(e.value as string,["OmniClass11"])
                        .then((res) => {
                          field.onChange(e.value)
                          setCodeCategory(res.data.properties.code || "");
                        })
                    }}
                    filter
                    placeholder="Select Type"
                    style={{ width: "100%" }}
                  />
                )}
              />
              <p style={{ color: "red" }}>{errors.category?.message}</p>
            </div> */}

            <div className="field col-12 md:col-6" id="CategoryBox">
              <CustomFacilityTreeClassification
                fieldLabel="Category"
                name="category"
                placeholder="Select Category"
                setCode={setCodeCategory}
                control={control}
                errors={errors}
                data={data?.category}
                classificationLabel="OmniClass11"
                required="required"
              />
            </div>

            <div className="field col-12 md:col-6" id="DescriptionBox">
              <h5 style={{ marginBottom: "0.5em" }} id="DescriptionTitle">
                {t("Description")}
              </h5>
              <InputText
                id="DescriptionInputText"
                autoComplete="off"
                {...register("description")}
                style={{ width: "100%" }}
                defaultValue={data?.description || ""}
              />
              <p style={{ color: "red" }} id="DescriptionErrorMsg">
                {errors.description?.message}
              </p>
            </div>

            {/* <div className="field col-12 md:col-3">
              <h5 className="required" style={{ marginBottom: "0.5em" }}>{t("Status")}</h5>
              <Controller
                defaultValue={data?.status || ""}
                name="status"
                control={control}
                render={({ field }) => (
                  <TreeSelect
                    value={field.value}
                    options={classificationStatus}
                    onChange={(e) => {
                      ClassificationsService.nodeInfo(e.value as string)
                        .then((res) => {
                          field.onChange(e.value)
                          setCodeStatus(res.data.properties.code || "");
                        })
                    }}
                    filter
                    placeholder="Select Type"
                    style={{ width: "100%" }}
                  />
                )}
              />
              <p style={{ color: "red" }}>{errors.status?.message}</p>
            </div> */}

            <div className="field col-12 md:col-3" id="StatusBox">
              <CustomFacilityClassification
                fieldLabel="Status"
                name="status"
                placeholder="Select Status"
                setCode={setCodeStatus}
                control={control}
                errors={errors}
                data={data?.status}
                classificationLabel="FacilityStatus"
                required="required"
              />
            </div>

            <div className="field col-12 md:col-3" id="OwnerBox">
              <h5 style={{ marginBottom: "0.5em" }} id="OwnerTitle">
                {t("Owner")}
              </h5>
              <InputText
                id="OwnerInputText"
                autoComplete="off"
                {...register("owner")}
                style={{ width: "100%" }}
                defaultValue={data?.owner || ""}
              />
              <p style={{ color: "red" }} id="OwnerErrorMsg">
                {errors.owner?.message}
              </p>
            </div>

            <div className="field col-12 md:col-3" id="OperatorBox">
              <h5 style={{ marginBottom: "0.5em" }} id="OperatorTitle">
                {t("Operator")}
              </h5>
              <InputText
                id="OperatorInputText"
                autoComplete="off"
                {...register("operator")}
                style={{ width: "100%" }}
                defaultValue={data?.operator || ""}
              />
              <p style={{ color: "red" }} id="OperatorErrorMsg">
                {errors.owner?.message}
              </p>
            </div>

            <div className="field col-12 md:col-3" id="ContractorBox">
              <h5 style={{ marginBottom: "0.5em" }} id="ContractorTitle">
                {t("Contractor")}
              </h5>
              <InputText
                id="ContractorInputText"
                autoComplete="off"
                {...register("contractor")}
                style={{ width: "100%" }}
                defaultValue={data?.contractor}
              />
              <p style={{ color: "red" }} id="ContractorErrorMsg">
                {errors.contractor?.message}
              </p>
            </div>

            <div className="field col-12 md:col-3" id="AreaMeasurementBox">
              <h5 style={{ marginBottom: "0.5em" }} id="AreaMeasurementTitle">
                {t("Area Measurement")}
              </h5>
              <InputText
                id="AreaMeasurementInputText"
                autoComplete="off"
                {...register("areaMeasurement")}
                style={{ width: "100%" }}
                defaultValue={data?.areaMeasurement}
                min={0}
                type="number"
              />
              <p style={{ color: "red" }} id="AreaMeasurementErrorMsg">
                {errors.areaMeasurement?.message}
              </p>
            </div>

            <div className="field col-12 md:col-3" id="HandoverDateBox">
              <h5 style={{ marginBottom: "0.5em" }} id="HandoverDateTitle">
                {t("Handover Date")}
              </h5>
              <Controller
                defaultValue={new Date(data?.handoverDate)}
                name="handoverDate"
                control={control}
                render={({ field }) => (
                  <Calendar
                    id="HandoverDateCalendar"
                    dateFormat="dd/mm/yy"
                    locale={language}
                    value={field.value}
                    showIcon
                    style={{ width: "100%" }}
                    onChange={(e) => {
                      field.onChange(e.value);
                    }}
                  />
                )}
              />
              <p style={{ color: "red" }} id="HandoverDateErrorMsg">
                {errors.handoverDate?.message}
              </p>
            </div>

            <div className="field col-12 md:col-3" id="OperationStartDateBox">
              <h5 style={{ marginBottom: "0.5em" }} id="OperationStartDateTitle">
                {t("Operation Start Date")}
              </h5>
              <Controller
                defaultValue={new Date(data?.operationStartDate)}
                name="operationStartDate"
                control={control}
                render={({ field }) => (
                  <Calendar
                    id="OperationStartDateCalendar"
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
              <p style={{ color: "red" }} id="OperationStartDateErrorMsg">
                {errors.operationStartDate?.message}
              </p>
            </div>

            <div className="field col-12 md:col-3" id="WarrantyExpireDateBox">
              <h5 style={{ marginBottom: "0.5em" }} id="WarrantyExpireDateTitle">
                {t("Warranty Expire Date")}
              </h5>
              <Controller
                defaultValue={new Date(data?.warrantyExpireDate)}
                name="warrantyExpireDate"
                control={control}
                render={({ field }) => (
                  <Calendar
                    id="WarrantyExpireDateCalendar"
                    dateFormat="dd/mm/yy"
                    locale={language}
                    value={field.value}
                    showIcon
                    style={{ width: "100%" }}
                    onChange={(e) => {
                      field.onChange(e.value);
                    }}
                  />
                )}
              />
              <p style={{ color: "red" }} id="WarrantyExpireDateErrorMsg">
                {errors.warrantyExpireDate?.message}
              </p>
            </div>

            <div className="field col-12 md:col-6" id="ProjectDescriptionBox">
              <h5 style={{ marginBottom: "0.5em" }} id="ProjectDescriptionTitle">
                {t("Project Description")}
              </h5>
              <InputText
                id="ProjectDescriptionInputText"
                autoComplete="off"
                {...register("projectDescription")}
                style={{ width: "100%" }}
                defaultValue={data?.projectDescription || ""}
              />
              <p style={{ color: "red" }} id="ProjectDescriptionErrorMsg">
                {errors.projectDescription?.message}
              </p>
            </div>

            <div className="field col-12 md:col-6" id="SiteDescriptionBox">
              <h5 style={{ marginBottom: "0.5em" }} id="SiteDescriptionTitle">
                {t("Site Description")}
              </h5>
              <InputText
                id="SiteDescriptionInputText"
                autoComplete="off"
                {...register("siteDescription")}
                style={{ width: "100%" }}
                defaultValue={data?.siteDescription || ""}
              />
              <p style={{ color: "red" }} id="SiteDescriptionErrorMsg">
                {errors.siteDescription?.message}
              </p>
            </div>

            <div className="field col-12 md:col-6" id="PhaseBox">
              <h5 style={{ marginBottom: "0.5em" }} id="PhaseTitle">
                {t("Phase")}
              </h5>
              <InputText
                id="PhaseInputText"
                autoComplete="off"
                {...register("phase")}
                style={{ width: "100%" }}
                defaultValue={data?.phase || ""}
              />
              <p style={{ color: "red" }} id="PhaseErrorMsg">
                {errors.phase?.message}
              </p>
            </div>

            {/* <div className="field col-12 md:col-3">
              <h5 style={{ marginBottom: "0.5em" }}>Linear Units</h5>
              <Controller
                defaultValue={data?.linearUnit || []}
                name="linearUnit"
                control={control}
                render={({ field }) => (
                  <TreeSelect
                    value={field.value}
                    options={classificationCategory}
                    onChange={(e) => {
                      ClassificationsService.nodeInfo(e.value as string)
                        .then((res) => {
                          field.onChange(e.value)
                          setCodeLinearUnit(res.data.properties.code || "");
                        })
                    }}
                    filter
                    placeholder="Select"
                    style={{ width: "100%" }}
                  />
                )}
              />
              <p style={{ color: "red" }}>{errors.linearUnit?.message}</p>
            </div>

            <div className="field col-12 md:col-3">
              <h5 style={{ marginBottom: "0.5em" }}>Area Units</h5>
              <Controller
                defaultValue={data?.areaUnit || []}
                name="areaUnit"
                control={control}
                render={({ field }) => (
                  <TreeSelect
                    value={field.value}
                    options={classificationCategory}
                    onChange={(e) => {
                      ClassificationsService.nodeInfo(e.value as string)
                        .then((res) => {
                          field.onChange(e.value)
                          setCodeAreaUnit(res.data.properties.code || "");
                        })
                    }}
                    filter
                    placeholder="Select"
                    style={{ width: "100%" }}
                  />
                )}
              />
              <p style={{ color: "red" }}>{errors.areaUnit?.message}</p>
            </div>

            <div className="field col-12 md:col-3">
              <h5 style={{ marginBottom: "0.5em" }}>Volume Units</h5>
              <Controller
                defaultValue={data?.volumeUnit || []}
                name="volumeUnit"
                control={control}
                render={({ field }) => (
                  <TreeSelect
                    value={field.value}
                    options={classificationCategory}
                    onChange={(e) => {
                      ClassificationsService.nodeInfo(e.value as string)
                        .then((res) => {
                          field.onChange(e.value)
                          setCodeVolumeUnit(res.data.properties.code || "");
                        })
                    }}
                    filter
                    placeholder="Select"
                    style={{ width: "100%" }}
                  />
                )}
              />
              <p style={{ color: "red" }}>{errors.volumeUnit?.message}</p>
            </div>

            <div className="field col-12 md:col-3">
              <h5 style={{ marginBottom: "0.5em" }}>Currency Unit</h5>
              <Controller
                defaultValue={data?.currencyUnit || []}
                name="currencyUnit"
                control={control}
                render={({ field }) => (
                  <TreeSelect
                    value={field.value}
                    options={classificationCategory}
                    onChange={(e) => {
                      ClassificationsService.nodeInfo(e.value as string)
                        .then((res) => {
                          field.onChange(e.value)
                          setCodeCurrencyUnit(res.data.properties.code || "");
                        })
                    }}
                    filter
                    placeholder="Select"
                    style={{ width: "100%" }}
                  />
                )}
              />
              <p style={{ color: "red" }}>{errors.currencyUnit?.message}</p>
            </div> */}

            <div className="field col-12 md:col-6" id="AddressBox">
              <h5 style={{ marginBottom: "0.5em" }} id="AddressTitle">
                {t("Address")}
              </h5>
              <InputText
                id="AddressInputText"
                autoComplete="off"
                {...register("address")}
                style={{ width: "100%" }}
                defaultValue={data?.address || ""}
              />
              <p style={{ color: "red" }} id="AddressErrorMsg">
                {errors.address?.message}
              </p>
            </div>

            <div className="field col-12 md:col-6" id="ProjectNameBox">
              <h5 style={{ marginBottom: "0.5em" }} id="ProjectNameTitle">
                {t("Project Name")}
              </h5>
              <InputText
                id="ProjectNameInputText"
                autoComplete="off"
                {...register("projectName")}
                style={{ width: "100%" }}
                defaultValue={data?.projectName || ""}
              />
              <p style={{ color: "red" }} id="ProjectNameErrorMsg">
                {errors.projectName?.message}
              </p>
            </div>

            <div className="field col-12 md:col-6" id="SiteNameBox">
              <h5 style={{ marginBottom: "0.5em" }} id="SiteNameTitle">
                {t("Site Name")}
              </h5>
              <InputText
                id="SiteNameInputText"
                autoComplete="off"
                {...register("siteName")}
                style={{ width: "100%" }}
                defaultValue={data?.siteName || ""}
                disabled
              />
              <p style={{ color: "red" }} id="SiteNameErrorMsg">
                {errors.siteName?.message}
              </p>
            </div>
          </div>
        </TabPanel>
        <TabPanel header={t("Images")}>
          <div className="formgrid grid" id="ImagesGrid">
            <div className="field col-12" id="ImagesBox">
              <h5 style={{ marginBottom: "0.5em" }} id="ImagesTitle">
                {t("Images")}
              </h5>
              <Controller
                defaultValue={data?.images || []}
                name="images"
                control={control}
                render={({ field }) => (
                  <ImageUploadComponent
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
              <p style={{ color: "red" }} id="ImagesErrorMsg">
                {errors.images?.message}
              </p>
            </div>
          </div>
        </TabPanel>
        <TabPanel header={t("Documents")}>
          <div className="formgrid grid" id="DocumentsGrid">
            <div className="field col-12" id="DocumentsBox">
              <h5 style={{ marginBottom: "0.5em" }} id="DocumentsTitle">
                {t("Documents")}
              </h5>
              <Controller
                defaultValue={data?.documents || []}
                name="documents"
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
                  />
                )}
              />
              <p style={{ color: "red" }} id="DocumentsError">
                {errors.documents?.message}
              </p>
            </div>
          </div>
        </TabPanel>
      </TabView>
    </form>
  );
};

export default BuildingForm;
