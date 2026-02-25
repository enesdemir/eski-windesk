import { yupResolver } from "@hookform/resolvers/yup";
import { Button } from "primereact/button";
import { Calendar } from "primereact/calendar";
import { Chips } from "primereact/chips";
import { InputText } from "primereact/inputtext";
import { ProgressSpinner } from "primereact/progressspinner";
import { TabPanel, TabView } from "primereact/tabview";
import React, { useEffect, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";
import * as yup from "yup";

import CustomAssetClassification from "@/components/CustomAssetClassification/CustomAssetClassification";
import CustomContactData from "@/components/CustomContactData/CustomContactData";
import CustomType from "@/components/CustomType/CustomType";
import DocumentUploadComponent from "@/components/FileUpload/DocumentUpload/DocumentUpload";
import ImageUploadComponent from "@/components/FileUpload/ImageUpload/ImageUpload";
import useToast from "@/hooks/useToast";
import ComponentService from "@/services/components";
import FacilityStructureService from "@/services/facilitystructure";
import TypesService from "@/services/types";
import { SignumGeneralDialog } from "@/components/SignumComponents";
import CustomTaskLocation from "@/pages/WorkSpaces/WorkOrder/Task/components/CustomFields/CustomTaskLocation/CustomTaskLocation";
import { InputSwitch } from "primereact/inputswitch";
import config from "@/config";
import { useFeatureFlag } from "@signumtte/feature-flag-react-sdk";
let language = localStorage.getItem("i18nextLng")?.toString();

interface Params {
  submitted: boolean;
  setSubmitted: any;
  selectedNodeKey: string;
  selectedNodeId: string;
  addDia: boolean;
  editDia: boolean;
  setAddDia: React.Dispatch<React.SetStateAction<boolean>>;
  setEditDia: React.Dispatch<React.SetStateAction<boolean>>;
  //  getComponents: () => void;
  AssetsRefetch: () => void;
  isUpdate: boolean;
  setIsUpdate: React.Dispatch<React.SetStateAction<boolean>>;
  selectedNodeIdForURL: string;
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
  selectable?: boolean;
  nodeType?: string;
}

const ComponentForm = ({
  submitted,
  setSubmitted,
  selectedNodeKey,
  selectedNodeId,
  editDia,
  addDia,
  setEditDia,
  setAddDia,
  //  getComponents,
  AssetsRefetch,
  isUpdate,
  setIsUpdate,
  selectedNodeIdForURL,
}: Params) => {

  const assetTagNumberMandatory = useFeatureFlag("asset_tag_number_mandatory");
  const [deleteFiles, setDeleteFiles] = useState<any[]>([]);
  const [uploadFiles, setUploadFiles] = useState<any>({});
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();
  const { t } = useTranslation(["common"]);
  const [codeWarrantyDurationUnit, setCodeWarrantyCodeDurationUnit] = useState("");
  const [selectedTypeData, setSelectedTypeData] = useState<any>({
    warrantyGuarantorParts: "",
    warrantyGuarantorLabor: "",
    warrantyDurationParts: "",
    warrantyDurationLabor: "",
    warrantyDurationUnit: "",
  });
  const [data, setData] = useState<any>();
  const [selectedSpace, setSelectedSpace] = useState({ id: "", labels: [], code: "" });

  const schema = yup.object({
    name: editDia ? yup.string().required(t("This field is required")) : yup.string().max(100, t("This field accepts max 100 characters")),
    description: yup
      .string()
      .required(t("This field is required"))
      .max(256, t("This field accepts max 256 characters")),
    type: yup.string().required(t("This field is required")),
    requestedSpaces: yup.string().required(t("This field is required")),
    serialNo: yup.string().max(256, t("This field accepts max 256 characters")),
    tagNumber: yup.string().when([], {
      is: () => assetTagNumberMandatory === true,
      then: schema =>
        schema
          .required(t("This field is required"))
          .max(256, t("This field accepts max 256 characters")),
      otherwise: schema =>
        schema.max(256, t("This field accepts max 256 characters")),
    }),

    assetIdentifier: yup.string().max(100, t("This field accepts max 100 characters")),
    createdBy: yup.string().required(t("This field is required")),
    entegrasyonID: yup.string().max(100, t("This field accepts max 100 characters")),
  });

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
    control,
    reset,
  } = useForm({
    defaultValues: {
      ...data,
    },
    resolver: yupResolver(schema),
  });

  useEffect(() => {
    reset({
      name: "",
      type: "",
      structureType: "",
      structure: {},
      tag: [],
      description: "",
      createdBy: "",
      serialNo: "",
      installationDate: "",
      warrantyStartDate: "",
      tagNumber: "",
      barCode: "",
      assetIdentifier: "",
      images: [],
      documents: [],
      parentId: "",
      requestedSpaces: "",
      isDesigoComponent: false,
    });
    setSelectedSpace({ id: "", labels: [], code: "" });
    setSelectedTypeData({
      warrantyGuarantorParts: "",
      warrantyGuarantorLabor: "",
      warrantyDurationParts: "",
      warrantyDurationLabor: "",
      warrantyDurationUnit: "",
    });
  }, [addDia, editDia]);

  useEffect(() => {
    if (submitted) {
      handleSubmit(onSubmit)();
    }
    setSubmitted(false);
  }, [submitted]);

  useEffect(() => {
    if (isUpdate) {
      // getNodeInfoForUpdate(selectedNodeKey);
      getNodeInfoForUpdate(selectedNodeId);
    }
    setIsUpdate(false);
  }, [isUpdate]);

  useEffect(() => {
    if (data) {
      Object.keys(data).forEach(function (key) {
        if (key === "createdBy") {
          setValue(key, +data[key]);
        } else if (key === "structure") {
          setSelectedSpace({
            id: data[key].identifier,
            labels: data[key].label,
            code: data[key].code,
          });
          let nodeParameters: any = {};
          nodeParameters = {
            label: data[key].label,
            identifier: data[key].identifier,
          };
          getLocations(nodeParameters);
        } else {
          setValue(key, data[key]);
        }
      });
    }
  }, [data]);

  const getLocations = async (nodeParameters: any) => {
    await FacilityStructureService.nodeInfoById(nodeParameters)
      .then((res) => {
        setValue("requestedSpaces", res?.data?.properties?.key);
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

  const getNodeInfoForUpdate = (selectedNodeId: string) => {
    setLoading(true);
    ComponentService.nodeInfo(selectedNodeId)
      .then(async (res) => {
        let temp = {};

        await TypesService.nodeInfoById(res.data.properties.type as string).then((res) => {
          setSelectedTypeData({
            warrantyGuarantorParts: res.data.properties.warrantyGuarantorParts,
            warrantyGuarantorLabor: res.data.properties.warrantyGuarantorLabor,
            warrantyDurationParts: res.data.properties.warrantyDurationParts,
            warrantyDurationLabor: res.data.properties.warrantyDurationLabor,
            warrantyDurationUnit: res.data.properties.warrantyDurationUnit,
          });
        });

        temp = res.data.properties;
        setData(temp);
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
    if (editDia === false) {
      let newNode: any = {};

      newNode = {
        name: data?.name,
        type: data?.type,
        structureType: "Structure",
        structure: {
          id: selectedSpace.id.toString(),
          label: selectedSpace.labels,
          code: selectedSpace.code
        },
        tag: data?.tag,
        description: data?.description,
        createdBy: data?.createdBy,
        serialNo: data?.serialNo,
        installationDate: data?.installationDate,
        warrantyStartDate: data?.warrantyStartDate,
        tagNumber: data?.tagNumber,
        assetIdentifier: data?.assetIdentifier,
        warrantyGuarantorParts: selectedTypeData?.warrantyGuarantorParts,
        warrantyDurationParts: selectedTypeData?.warrantyDurationParts,
        warrantyGuarantorLabor: selectedTypeData?.warrantyGuarantorLabor,
        warrantyDurationLabor: selectedTypeData?.warrantyDurationLabor,
        warrantyDurationUnit: selectedTypeData?.warrantyDurationUnit,
        images: data?.images || "",
        documents: data?.documents || "",
        parentId: data?.type || "",
        isDesigoComponent: data?.isDesigoComponent || false,
        entegrasyonID : data?.entegrasyonID,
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
      await ComponentService.create(formData)
        .then(async (res) => {
          toast?.current?.show({
            severity: "success",
            summary: t("Successful"),
            detail: t("Component Created"),
            life: 3000,
          });
          setLoading(false);
          setUploadFiles({});
          setAddDia(false);
          //   getComponents();
          AssetsRefetch();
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
    } else {
      let updateNode: any = {};
      updateNode = {
        name: data?.name,
        type: data?.type,
        structureType: "Structure",
        structure: {
          id: selectedSpace.id.toString(),
          label: selectedSpace.labels,
          code: selectedSpace.code
        },
        tag: data?.tag,
        description: data?.description,
        createdBy: data?.createdBy,
        serialNo: data?.serialNo,
        installationDate: data?.installationDate,
        warrantyStartDate: data?.warrantyStartDate,
        tagNumber: data?.tagNumber,
        assetIdentifier: data?.assetIdentifier,
        warrantyGuarantorParts: selectedTypeData?.warrantyGuarantorParts,
        warrantyDurationParts: selectedTypeData?.warrantyDurationParts,
        warrantyGuarantorLabor: selectedTypeData?.warrantyGuarantorLabor,
        warrantyDurationLabor: selectedTypeData?.warrantyDurationLabor,
        warrantyDurationUnit: selectedTypeData?.warrantyDurationUnit,
        images: data?.images,
        documents: data?.documents,
        parentId: data?.type || "",
        isDesigoComponent: data?.isDesigoComponent || false,
        entegrasyonID :  data?.entegrasyonID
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
      await ComponentService.update(selectedNodeId, formData)
        .then(async (res) => {
          toast?.current?.show({
            severity: "success",
            summary: t("Successful"),
            detail: t("Component Updated"),
            life: 3000,
          });
          setLoading(false);
          setUploadFiles({});
          setEditDia(false);
          setDeleteFiles([]);
          //   getComponents();
          AssetsRefetch();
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
      <div id="ClientComponentFormFooterAddBox">
        <Button
          id="ClientComponentFormFooterAddCancelBtn"
          label={t("Cancel")}
          icon="pi pi-times"
          onClick={() => {
            setAddDia(false);
          }}
          className="p-button-text"
        />
        <Button
          id="ClientComponentFormFooterAddBtn"
          label={t("Add")}
          icon="pi pi-check"
          onClick={() => setSubmitted(true)}
          autoFocus
          loading={loading}
        />
      </div>
    );
  };

  const renderFooterEdit = () => {
    return (
      <div id="ClientComponentFormFooterEditBox">
        <Button
          id="ClientComponentFormFooterEditCancelBtn"
          label={t("Cancel")}
          icon="pi pi-times"
          onClick={() => {
            setEditDia(false);
            reset({
              name: "",
              type: "",
              structureType: "",
              structure: {},
              tag: [],
              description: "",
              createdBy: "",
              serialNo: "",
              installationDate: "",
              warrantyStartDate: "",
              tagNumber: "",
              barCode: "",
              assetIdentifier: "",
              images: "",
              documents: "",
              parentId: "",
              requestedSpaces: "",
            });
            setSelectedSpace({ id: "", labels: [], code: "" });
            setSelectedTypeData({
              warrantyGuarantorParts: "",
              warrantyGuarantorLabor: "",
              warrantyDurationParts: "",
              warrantyDurationLabor: "",
              warrantyDurationUnit: "",
            });
          }}
          className="p-button-text"
        />
        <Button
          label={t("Save")}
          icon="pi pi-check"
          id="ClientComponentFormFooterEditSaveBtn"
          onClick={() => setSubmitted(true)}
          autoFocus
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
    <form id="ClientComponentForm">
      <SignumGeneralDialog
        title={editDia ? t("Edit Item") : addDia && t("Add Item")}
        show={editDia ? editDia : addDia && addDia}
        dialogStyle={{ width: "80vw" }}
        //footer={editDia ? renderFooterEdit : addDia && renderFooterAdd}
        onHide={() => {
          editDia ? setEditDia(false) : addDia && setAddDia(false);
        }}
        dialogIdentifier={editDia ? selectedNodeId : ""}
        handleSubmit={() => {
          handleSubmit(onSubmit)();
        }}
      >
        <TabView renderActiveOnly={false}>
          <TabPanel header={t("Form")}>
            {loading === false ? (
              <div className="formgrid grid" id="ClientComponentFormGrid">
                <div className="field col-12 md:col-4" id="ClientComponentFormNameBox">
                  <h5 style={{ marginBottom: "0.5em" }} id="ClientComponentFormNameTitle">
                    {t("Component Code")}
                  </h5>
                  <InputText
                    id="ClientComponentFormNameInputText"
                    autoComplete="off"
                    className={editDia ? "required" : ""}
                    {...register("name")}
                    style={{ width: "100%" }}
                    defaultValue={data?.name || ""}
                  />
                  <p style={{ color: "red" }} id="ClientComponentFormNameErrorMsg">
                    {errors.name?.message}
                  </p>
                </div>

                <div className="field col-12 md:col-8" id="ClientComponentFormDescriptionBox">
                  <h5 style={{ marginBottom: "0.5em" }} id="ClientComponentFormDescriptionTitle">
                    {t("Component Name")}
                  </h5>
                  <InputText
                    id="ClientComponentFormDescriptionInputText"
                    className="required"
                    autoComplete="off"
                    {...register("description")}
                    style={{ width: "100%" }}
                    defaultValue={data?.description || ""}
                  />
                  <p style={{ color: "red" }} id="ClientComponentFormDescriptionErrorMsg">
                    {errors.description?.message}
                  </p>
                </div>

                <div className="field col-12 md:col-4" id="ClientComponentFormTypesBox">
                  <CustomType
                    fieldLabel="Types"
                    name="type"
                    placeholder={t("Select Type")}
                    control={control}
                    errors={errors}
                    data={data?.type}
                    setSelectedTypeData={setSelectedTypeData}
                    className="required"
                    superSet={"Component"}
                    required="required"
                  />
                </div>

                <div className="col-12 md:col-4" style={{ marginBottom: "0.5em" }}>
                  <CustomTaskLocation
                    fieldLabel={t("Space")}
                    name="requestedSpaces"
                    control={control}
                    errors={errors}
                    data={selectedSpace}
                    setSelectedSpace={setSelectedSpace}
                    className="font-medium"
                    onlySpace={true}
                    required={"required"}
                  />
                </div>

                <div className="field col-12 md:col-4 structureChips" id="ClientComponentFormTagBox">
                  <h5 style={{ marginBottom: "0.5em" }} id="ClientComponentFormTagTitle">
                    {t("Tag")}
                  </h5>
                  <Controller
                    defaultValue={data?.tag || []}
                    name="tag"
                    control={control}
                    render={({ field }) => (
                      <Chips
                        id="ClientComponentFormTagChips"
                        value={field.value}
                        onChange={(e) => {
                          field.onChange(e.value);
                        }}
                        style={{ width: "100%" }}
                        placeholder={t("Press Enter to add tag")}
                      />
                    )}
                  />
                  <p style={{ color: "red" }} id="ClientComponentFormTagErrorMsg">
                    {errors.tag?.message}
                  </p>
                </div>

                {/* <div className="field col-12 md:col-4" id="ClientComponentFormBarcodeBox">
                  <h5 style={{ marginBottom: "0.5em" }} id="ClientComponentFormBarcodeTitle">{t("Barcode")}</h5>
                  <InputText
                  id="ClientComponentFormBarcodeInputText"
                    autoComplete="off"
                    {...register("barCode")}
                    style={{ width: "100%" }}
                    defaultValue={data?.barCode || ""}
                  />
                  <p style={{ color: "red" }} id="ClientComponentFormBarcodeErrorMsg">{errors.barCode?.message}</p>
                </div> */}

                <div className="field col-12 md:col-4" id="ClientComponentFormCreatedByBox">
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

                <div className="field col-12 md:col-4" id="ClientComponentFormSerialNoBox">
                  <h5 style={{ marginBottom: "0.5em" }} id="ClientComponentFormSerialNoTitle">
                    {t("Serial No")}
                  </h5>
                  <InputText
                    id="ClientComponentFormSerialNoInputText"
                    autoComplete="off"
                    {...register("serialNo")}
                    style={{ width: "100%" }}
                    defaultValue={data?.serialNo || ""}
                  />
                  <p style={{ color: "red" }} id="ClientComponentFormSerialNoErrorMsg">
                    {errors.serialNo?.message}
                  </p>
                </div>

                <div className="field col-12 md:col-4" id="ClientComponentFormInstallationDateBox">
                  <h5 style={{ marginBottom: "0.5em" }} id="ClientComponentFormInstallationDateTitle">
                    {t("Installation Date")}
                  </h5>
                  <Controller
                    defaultValue={data ? new Date(data?.installationDate) : ""}
                    name="installationDate"
                    control={control}
                    render={({ field }) => (
                      <Calendar
                        dateFormat="dd/mm/yy"
                        locale={language}
                        value={new Date(field.value)}
                        showIcon
                        style={{ width: "100%" }}
                        onChange={(e) => {
                          field.onChange(e.value);
                        }}
                      />
                    )}
                  />
                  <p style={{ color: "red" }} id="ClientComponentFormInstallationDateErrorMsg">
                    {errors.installationDate?.message}
                  </p>
                </div>

                <div className="field col-12 md:col-4" id="ClientComponentFormWarrantyStartDateBox">
                  <h5 style={{ marginBottom: "0.5em" }} id="ClientComponentFormWarrantyStartDateTitle">
                    {t("Warranty Start Date")}
                  </h5>
                  <Controller
                    defaultValue={data ? new Date(data?.warrantyStartDate) : ""}
                    name="warrantyStartDate"
                    control={control}
                    render={({ field }) => (
                      <Calendar
                        dateFormat="dd/mm/yy"
                        value={new Date(field.value)}
                        showIcon
                        locale={language}
                        style={{ width: "100%" }}
                        onChange={(e) => {
                          field.onChange(e.value);
                        }}
                      />
                    )}
                  />
                  <p style={{ color: "red" }} id="ClientComponentFormWarrantyStartDateErrorMsg">
                    {errors.warrantyStartDate?.message}
                  </p>
                </div>

                <div className="field col-12 md:col-4" id="ClientComponentFormTagNumberBox">
                  <h5 style={{ marginBottom: "0.5em" }} id="ClientComponentFormTagNumberTitle">
                    {t("Tag Number")}

                  </h5>
                  <InputText
                    id="ClientComponentFormTagNumberInputText"
                    className={assetTagNumberMandatory ? "required" : ""}
                    autoComplete="off"
                    {...register("tagNumber", {
                    })}
                    style={{ width: "100%" }}
                    defaultValue={data?.tagNumber || ""}
                  />
                  <p style={{ color: "red" }} id="ClientComponentFormTagNumberErrorMsg">
                    {errors.tagNumber?.message}
                  </p>
                </div>

                <div className="field col-12 md:col-4" id="ClientComponentFormEntegrasyonIDBox">
                  <h5 style={{ marginBottom: "0.5em" }} id="ClientComponentFormEntegrasyonIDTitle">
                    {t("Entegrasyon ID")}

                  </h5>
                  <InputText
                    id="ClientComponentFormEntegrasyonIDInputText"
                    //   className={assetTagNumberMandatory ? "required" : ""}
                    autoComplete="off"
                    {...register("entegrasyonID", {
                    })}
                    style={{ width: "100%" }}
                    defaultValue={data?.entegrasyonID || ""}
                  />
                  <p style={{ color: "red" }} id="ClientComponentFormEntegrasyonIDErrorMsg">
                    {errors.entegrasyonID?.message}
                  </p>
                </div>

                <div className="field col-12 md:col-4" id="ClientComponentFormAssetIdentifierBox">
                  <h5 style={{ marginBottom: "0.5em" }} id="ClientComponentFormAssetIdentifierTitle">
                    {t("Asset Identifier")}
                  </h5>
                  <InputText
                    id="ClientComponentFormAssetIdentifierInputText"
                    autoComplete="off"
                    {...register("assetIdentifier")}
                    style={{ width: "100%" }}
                    defaultValue={data?.assetIdentifier || ""}
                  />
                  <p style={{ color: "red" }} id="ClientComponentFormAssetIdentifierErrorMsg">
                    {errors.assetIdentifier?.message}
                  </p>
                </div>

                <div className="field col-12 md:col-4" id="ClientComponentFormWarrantyGuarantorPartsBox">
                  <CustomContactData
                    fieldLabel="Warranty Guarantor Parts"
                    name="warrantyGuarantorParts"
                    placeholder="Select Warranty Guarantor Parts"
                    control={control}
                    errors={errors}
                    data={selectedTypeData?.warrantyGuarantorParts}
                    isTypeExtended={true}
                    isDisabled={true}
                  />
                </div>

                <div className="field col-12 md:col-4" id="ClientComponentFormWarrantyDurationPartsBox">
                  <h5 style={{ marginBottom: "0.5em" }} id="ClientComponentFormWarrantyDurationPartsTitle">
                    {t("Warranty Duration Parts")}
                  </h5>
                  <InputText
                    id="ClientComponentFormWarrantyDurationPartsInputText"
                    autoComplete="off"
                    {...register("warrantyDurationParts")}
                    style={{ width: "100%" }}
                    value={selectedTypeData?.warrantyDurationParts}
                    disabled={true}
                  />
                  <p style={{ color: "red" }} id="ClientComponentFormWarrantyDurationPartsErrorMsg">
                    {errors.warrantyDurationParts?.message}
                  </p>
                </div>

                <div className="field col-12 md:col-4" id="ClientComponentFormWarrantyGuarantorLaborBox">
                  <CustomContactData
                    fieldLabel="Warranty Guarantor Labor"
                    name="warrantyGuarantorLabor"
                    placeholder="Select Warranty Guarantor Labor"
                    control={control}
                    errors={errors}
                    data={selectedTypeData?.warrantyGuarantorLabor}
                    isTypeExtended={true}
                    isDisabled={true}
                  />
                </div>

                <div className="field col-12 md:col-4" id="ClientComponentFormWarrantyDurationLaborBox">
                  <h5 style={{ marginBottom: "0.5em" }} id="ClientComponentFormWarrantyDurationLaborTitle">
                    {t("Warranty Duration Labor")}
                  </h5>
                  <InputText
                    id="ClientComponentFormWarrantyDurationLaborInputText"
                    type="number"
                    autoComplete="off"
                    {...register("warrantyDurationLabor")}
                    style={{ width: "100%" }}
                    value={selectedTypeData?.warrantyDurationLabor || 0}
                    disabled={true}
                  />
                  <p style={{ color: "red" }} id="ClientComponentFormWarrantyDurationLaborErrorMsg">
                    {errors.warrantyDurationLabor?.message}
                  </p>
                </div>

                <div className="field col-12 md:col-4" id="ClientComponentFormWarrantyDurationUnitBox">
                  <CustomAssetClassification
                    fieldLabel="Warranty Duration Unit"
                    name="warrantyDurationUnit"
                    placeholder="Select Warranty Duration Unit"
                    setCode={setCodeWarrantyCodeDurationUnit}
                    control={control}
                    errors={errors}
                    data={selectedTypeData?.warrantyDurationUnit}
                    classificationLabel="DurationUnit"
                    isTypeExtended={true}
                    isDisabled={true}
                  />
                </div>
                {/* is desigo component */}
                {config.VITE_API_CUSTOMER_CODE === "IFM" && <div className="field col-12 md:col-4" id="ClientComponentFormIsDesigoComponentBox">
                  {editDia === false ? <>
                    <h5 style={{ marginBottom: "0.5em" }} id="ClientComponentFormIsDesigoComponentTitle">
                      {t("BMS")}
                    </h5>

                    <Controller
                      name="isDesigoComponent"
                      control={control}
                      defaultValue={data?.isDesigoComponent || false}
                      render={({ field }) => (
                        <InputSwitch
                          id="ClientComponentFormIsDesigoComponentInputSwitch"
                          checked={field.value}
                          onChange={(e) => field.onChange(e.value)}
                        />
                      )}
                    />
                    <p style={{ color: "red" }} id="ClientComponentFormIsDesigoComponentErrorMsg">
                      {errors.isDesigoComponent?.message}
                    </p>
                  </> : data?.isDesigoComponent &&
                  <div className="flex align-items-center justify-content-center h-full mt-4 w-full">
                    <h5 style={{ color: "red" }}>
                      {t("WARNING: This component has BMS integration.")}
                    </h5></div>}
                </div>}

                <div
                  className="field col-12 md:col-4"
                  style={{
                    height: "auto",
                    maxWidth: 128,
                    width: "100%",
                  }}
                >
                  <img src={`data:image/jpeg;base64,${data?.barCode}`} alt="" id="ClientComponentFormBarcode" />
                </div>
              </div>
            ) : (
              <div className="form-spinner h-auto">
                <ProgressSpinner />
              </div>
            )}
          </TabPanel>
          <TabPanel header={t("Images")}>
            <div className="formgrid grid" id="ClientComponentFormImagesGrid">
              <div className="field col-12" id="ClientComponentFormImagesBox">
                <h5 style={{ marginBottom: "0.5em" }} id="ClientComponentFormImagesTitle">
                  {t("Images")}
                </h5>
                <Controller
                  name="images"
                  defaultValue={data?.images || []}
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
                <p style={{ color: "red" }} id="ClientComponentFormImagesErrorMsg">
                  {errors.images?.message}
                </p>
              </div>
            </div>
          </TabPanel>
          <TabPanel header={t("Documents")}>
            <div className="formgrid grid" id="ClientComponentFormDocumentsGrid">
              <div className="field col-12" id="ClientComponentFormDocumentsBox">
                <h5 style={{ marginBottom: "0.5em" }} id="ClientComponentFormDocumentsTitle">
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
                <p style={{ color: "red" }} id="ClientComponentFormDocumentsErrorMsg">
                  {errors.documents?.message}
                </p>
              </div>
            </div>
          </TabPanel>
        </TabView>
      </SignumGeneralDialog>
    </form>
  );
};

export default ComponentForm;
