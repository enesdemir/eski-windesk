import { yupResolver } from "@hookform/resolvers/yup";
import { Button } from "primereact/button";
import { Chips } from "primereact/chips";
import { Dialog } from "primereact/dialog";
import { Dropdown } from "primereact/dropdown";
import { InputText } from "primereact/inputtext";
import { TabPanel, TabView } from "primereact/tabview";
import React, { useEffect, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";
import * as yup from "yup";

import CustomAssetClassification from "@/components/CustomAssetClassification/CustomAssetClassification";
import CustomContactData from "@/components/CustomContactData/CustomContactData";
import CustomType from "@/components/CustomType/CustomType";
import CustomWarehouse from "@/components/CustomWarehouse/CustomWarehouse";
import DocumentUploadComponent from "@/components/FileUpload/DocumentUpload/DocumentUpload";
import ImageUploadComponent from "@/components/FileUpload/ImageUpload/ImageUpload";
import { useCreateSpareMutation } from "@/graphql/mutations/asset/spare.mutation.hooks";
import useToast from "@/hooks/useToast";
import FileUploadService from "@/services/fileUpload";
import CustomWarehouseLocation from "@/components/CustomWarehouseLocation/CustomWarehouseLocation";

interface Params {
  addDia: boolean;
  setAddDia: React.Dispatch<React.SetStateAction<boolean>>;
  sparesDataRefetch: () => void;
}

const CreateSpareForm = ({ addDia, setAddDia, sparesDataRefetch }: Params) => {
  const [deleteFiles, setDeleteFiles] = useState<any[]>([]);
  const [uploadFiles, setUploadFiles] = useState<any>({});
  const [selectedLocationType, setSelectedLocationType] = useState("");
  const [selectedStructure, setSelectedStructure] = useState("");
  const [selectedStructureLabel, setSelectedStructureLabel] = useState([]);
  const { toast } = useToast();
  const { t } = useTranslation(["common"]);
  const [codeCategory, setCodeCategory] = useState("");

  const [data, setData] = useState<any>();

  const locationTypes = [
    { name: "Warehouse", code: "warehouse" },
    { name: "Structure", code: "structure" },
  ];

  const schema = yup.object({
    name: yup.string().max(50, t("This field accepts max 50 characters")).required(t("This field is required")),
    category: yup.string().required(t("This field is required")),
    type: yup.string().required(t("This field is required")),
    description: yup.string().max(250, t("This field accepts max 250 characters")),
    count: yup
      .number()
      .required(t("This field is required"))
      .min(1, t("This field accepts min 1"))
      .required(t("This field is required"))
      .transform((_, val) => (val !== "" ? Number(val) : null))
      .typeError(t("This field must be a number")),
    supplier: yup.string().required(t("This field is required")),
    // locationType: yup.string().required(t("This field is required")),
    // warehouse: yup
    //   .string()
    //   .when("locationType", { is: "warehouse", then: yup.string().required(t("This field is required")) }),
    // location: yup
    //   .string()
    //   .when("locationType", { is: "structure", then: yup.string().required(t("This field is required")) }),
    location: yup.string().required(t("This field is required")),
  });

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
    control,
  } = useForm({
    defaultValues: {
      ...data,
    },
    resolver: yupResolver(schema),
  });

  const [createSpareMutation, { loading: spareLoading, error: spareError }] = useCreateSpareMutation();

  useEffect(() => {
    reset({
      name: "",
      category: "",
      supplier: "",
      description: "",
      tag: "",
      tagNumber: "",
      setNumber: "",
      partNumber: "",
      count: 1,
      images: "",
      documents: "",
      parentId: "",
      structure: {
        id: "",
        label: "",
      },
      externalNode: "",
    });
  }, [addDia]);

  const onSubmit = async (data: any) => {
    let newNode: any = {};

    newNode = {
      createSpareInput: {
        name: data?.name,
        structure: {
          id: selectedStructure,
          label: selectedStructureLabel,
        },
        // (selectedLocationType === "structure" && {
        //   id: selectedStructure,
        //   label: selectedStructureLabel,
        // }) ||
        // (selectedLocationType === "warehouse" && {
        //   id: data?.warehouse.toString(),
        //   label: ["WareHouse"],
        // }),
        category: codeCategory,
        supplier: data?.supplier.toString(),
        description: data?.description,
        tag: data?.tag,
        tagNumber: data?.tagNumber,
        setNumber: data?.setNumber,
        partNumber: data?.partNumber,
        count: data.count,
        images: data?.images,
        documents: data?.documents,
        parentId: data?.type || "",
        externalNode: true,
      },
    };

    createSpareMutation({ variables: newNode })
      .then((res) => {
        const filesInput = {
          id: res?.data?.createSpare?.id,
          labels: res?.data?.createSpare?.labels,
          key: res?.data?.createSpare?.spareProperties?.key,
        };
        const formData: any = new FormData();

        if (uploadFiles?.images) {
          for (let i = 0; i < uploadFiles?.images?.length; i++) {
            formData.append("documents", uploadFiles.images[i].file);
            formData.append("imageMains", JSON.stringify({ main: `${uploadFiles.images[i].main}` }));
          }
        }

        if (uploadFiles?.documents) {
          for (let i = 0; i < uploadFiles?.documents?.length; i++) {
            formData.append("documents", uploadFiles.documents[i].file);
          }
          formData.append("imageMains", JSON.stringify({ main: "false" }));
        }

        formData.append("body", JSON.stringify(filesInput));

        if (uploadFiles?.images?.length > 0 || uploadFiles?.documents?.length > 0) {
          FileUploadService.addFiles(formData)
            .then(async (res) => {
              console.log(res, "res");
            })
            .catch((err) => {
              console.log(err, "err");

              toast?.current?.show({
                severity: "error",
                summary: t("Error"),
                detail: err.response ? err.response.data.message : err.message,
                life: 3000,
              });
            });
        }

        setAddDia(false);
        sparesDataRefetch();

        toast?.current?.show({
          severity: "success",
          summary: t("Successful"),
          detail: t("Spare Created"),
          life: 3000,
        });
      })
      .catch((error) => {
        toast?.current?.show({
          severity: "error",
          summary: t("Error"),
          detail: error.response ? error.response.data.message : error.message,
        });
      });

    setUploadFiles({});
  };

  const renderFooterAdd = () => {
    return (
      <div id="ClientSpareFormFooterAddBox">
        <Button
          id="ClientSpareFormFooterAddCancelBtn"
          label={t("Cancel")}
          icon="pi pi-times"
          onClick={() => {
            setAddDia(false);
          }}
          className="p-button-text"
        />
        <Button
          id="ClientSpareFormFooterAddBtn"
          label={t("Add")}
          icon="pi pi-check"
          onClick={() => {
            handleSubmit(onSubmit)();
          }}
          loading={spareLoading ? true : false}
          autoFocus
        />
      </div>
    );
  };

  const handleKeyDown = async (e: any) => {
    if (e.key === "-" || e.keyCode === 189) {
      e.preventDefault(); // Tuşa basımı engelle
    }
  };

  return (
    <form id="ClientSpareForm">
      <Dialog
        header={t("Add Item")}
        visible={addDia}
        style={{ width: "50vw", minWidth: "33rem", minHeight: "35rem" }}
        footer={renderFooterAdd}
        onHide={() => {
          setAddDia(false);
          setSelectedLocationType("");
        }}
      >
        <TabView renderActiveOnly={false}>
          <TabPanel header={t("Form")}>
            <div className="formgrid grid" id="ClientSpareFormGrid">
              <div className="field col-12 md:col-4" id="ClientSpareFormSpareNameBox">
                <h5
                  className="text-sm font-medium line-height-1"
                  style={{ marginBottom: "0.5em" }}
                  id="ClientSpareFormSpareNameTitle"
                >
                  {t("Spare Name")}
                </h5>
                <InputText
                  id="ClientSpareFormSpareNameInputText"
                  className="required"
                  autoComplete="off"
                  {...register("name")}
                  style={{ width: "100%" }}
                  defaultValue={data?.name || ""}
                />
                <p style={{ color: "red" }} id="ClientSpareFormSpareNameErrorMsg">
                  {errors.name?.message}
                </p>
              </div>

              <div className="field col-12 md:col-4 structureChips" id="ClientSpareFormTagBox">
                <h5
                  className="text-sm font-medium line-height-1"
                  style={{ marginBottom: "0.5em" }}
                  id="ClientSpareFormTagTitle"
                >
                  {t("Tag")}
                </h5>
                <Controller
                  defaultValue={data?.tag || []}
                  name="tag"
                  control={control}
                  render={({ field }) => (
                    <Chips
                      id="ClientSpareFormTagChips"
                      value={field.value}
                      onChange={(e) => {
                        field.onChange(e.value);
                      }}
                      style={{ width: "100%" }}
                    />
                  )}
                />
                <p style={{ color: "red" }} id="ClientSpareFormTagErorMsg">
                  {errors.tag?.message}
                </p>
              </div>
              <div className="field col-12 md:col-4" id="ClientSpareFormTagNumberBox">
                <h5
                  className="text-sm font-medium line-height-1"
                  style={{ marginBottom: "0.5em" }}
                  id="ClientSpareFormTagNumberTitle"
                >
                  {t("Tag Number")}
                </h5>
                <InputText
                  id="ClientSpareFormTagNumberInputText"
                  autoComplete="off"
                  {...register("tagNumber")}
                  style={{ width: "100%" }}
                  defaultValue={data?.tagNumber || ""}
                />
                <p style={{ color: "red" }} id="ClientSpareFormTagNumberErrorMsg">
                  {errors.tagNumber?.message}
                </p>
              </div>
              <div className="field col-12 md:col-4" id="ClientSpareFormSpareCategoryBox">
                <CustomAssetClassification
                  fieldLabel="Spare Category"
                  name="category"
                  placeholder={t("Select Category")}
                  setCode={setCodeCategory}
                  control={control}
                  errors={errors}
                  data={data?.category}
                  classificationLabel="SpareType"
                  required="required"
                  className="text-sm font-medium line-height-1"
                />
              </div>

              <div className="field col-12 md:col-4" id="ClientSpareFormSelectTypeBox">
                <CustomType
                  fieldLabel="Types"
                  name="type"
                  placeholder={t("Select Type")}
                  control={control}
                  errors={errors}
                  data={data?.type}
                  superSet={"Spare"}
                  decision={false}
                  required="required"
                  className="text-sm font-medium line-height-1"
                />
              </div>

              <div className="field col-12 md:col-4" id="ClientSpareFormDescriptionBox">
                <h5
                  className="text-sm font-medium line-height-1"
                  style={{ marginBottom: "0.5em" }}
                  id="ClientSpareFormDescriptionTitle"
                >
                  {t("Description")}
                </h5>
                <InputText
                  id="ClientSpareFormDescriptionInputText"
                  autoComplete="off"
                  {...register("description")}
                  style={{ width: "100%" }}
                  defaultValue={data?.description || ""}
                />
                <p style={{ color: "red" }} id="ClientSpareFormDescriptionErrorMsg">
                  {errors.description?.message}
                </p>
              </div>

              <div className="field col-12 md:col-4" id="ClientSpareFormSuppliersBox">
                <CustomContactData
                  fieldLabel="Suppliers"
                  name="supplier"
                  placeholder={t("Select Person")}
                  control={control}
                  errors={errors}
                  data={data?.supplier}
                  required="required"
                  className="text-sm font-medium line-height-1"
                />
              </div>

              <div className="field col-12 md:col-4" id="ClientSpareFormSpareAmountBox">
                <h5
                  className="text-sm font-medium line-height-1"
                  style={{ marginBottom: "0.5em" }}
                  id="ClientSpareFormSpareAmountTitle"
                >
                  {t("Spare Amount")}
                </h5>
                <InputText
                  id="ClientSpareFormSpareAmountInputText"
                  className="required"
                  type="number"
                  keyfilter="int"
                  autoComplete="off"
                  {...register("count")}
                  style={{ width: "100%" }}
                  defaultValue={data?.count || 1}
                  min={1}
                  onKeyDown={handleKeyDown}
                />
                <p style={{ color: "red" }} id="ClientSpareFormSpareAmountErrorMsg">
                  {errors.count?.message}
                </p>
              </div>

              <div className="field col-12 md:col-4" id="ClientSpareFormSparePartNumberBox">
                <h5
                  className="text-sm font-medium line-height-1"
                  style={{ marginBottom: "0.5em" }}
                  id="ClientSpareFormSparePartNumberTitle"
                >
                  {t("Spare Part Number")}
                </h5>
                <InputText
                  id="ClientSpareFormSparePartNumberInputText"
                  autoComplete="off"
                  {...register("partNumber")}
                  style={{ width: "100%" }}
                  defaultValue={data?.partNumber || ""}
                />
                <p style={{ color: "red" }} id="ClientSpareFormSparePartNumberErrorMsg">
                  {errors.size?.message}
                </p>
              </div>

              <div className="field col-12 md:col-4" id="ClientSpareFormSpareSetNumberBox">
                <h5
                  className="text-sm font-medium line-height-1"
                  style={{ marginBottom: "0.5em" }}
                  id="ClientSpareFormSpareSetNumberTitle"
                >
                  {t("Spare Set Number")}
                </h5>
                <InputText
                  id="ClientSpareFormSpareSetNumberInputText"
                  autoComplete="off"
                  {...register("setNumber")}
                  style={{ width: "100%" }}
                  defaultValue={data?.setNumber || ""}
                />
                <p style={{ color: "red" }} id="ClientSpareFormSpareSetNumberErrorMsg">
                  {errors.size?.message}
                </p>
              </div>

              {/* <div className="field col-12 md:col-4">
                <h5 className="text-sm font-medium line-height-1" style={{ marginBottom: "0.5em" }}>
                  {t("Location Type")}
                </h5>
                <Controller
                  name="locationType"
                  control={control}
                  render={({ field }) => (
                    <Dropdown
                      value={field.value}
                      className="required"
                      onChange={(e) => {
                        field.onChange(e.value);
                        setSelectedLocationType(e.value);
                      }}
                      options={locationTypes}
                      optionLabel="name"
                      optionValue="code"
                      placeholder={t("Select Location Type")}
                      style={{ width: "100%" }}
                      emptyMessage={t("No Data Found")}
                    />
                  )}
                />
                <p style={{ color: "red" }}>{errors.locationType?.message}</p>
              </div> */}

              {/* {selectedLocationType === "warehouse" && (
                <div className="field col-12 md:col-4">
                  <CustomWarehouse
                    fieldLabel={t("Warehouse")}
                    name="warehouse"
                    placeholder={t("Select Warehouse")}
                    control={control}
                    errors={errors}
                    data={data?.warehouse}
                    required="required"
                    className="text-sm font-medium line-height-1"
                  />
                </div>
              )} */}

              {/* {selectedLocationType === "structure" && ( */}
              <div className="field col-12 md:col-4" id="SpaceBox">
                <CustomWarehouseLocation
                  fieldLabel={t("Structure")}
                  name="location"
                  placeholder={t("Select Location")}
                  control={control}
                  errors={errors}
                  setSelectedSpace={setSelectedStructure}
                  setSelectedStructureLabel={setSelectedStructureLabel}
                  required="required"
                  className="text-sm font-medium line-height-1"
                />
              </div>
            </div>
          </TabPanel>
          <TabPanel header={t("Images")}>
            <div className="formgrid grid" id="ClientSpareFormImagesGrid">
              <div className="field col-12" id="ClientSpareFormImagesBox">
                <h5 style={{ marginBottom: "0.5em" }} id="ClientSpareFormImagesTitle">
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
                <p style={{ color: "red" }} id="ClientSpareFormImagesErrorMsg">
                  {errors.images?.message}
                </p>
              </div>
            </div>
          </TabPanel>
          <TabPanel header={t("Documents")}>
            <div className="formgrid grid" id="ClientSpareFormDocumentsGrid">
              <div className="field col-12" id="ClientSpareFormDocumentsBox">
                <h5 style={{ marginBottom: "0.5em" }} id="ClientSpareFormDocumentsTitle">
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
                      typeStatus={false}
                    />
                  )}
                />
                <p style={{ color: "red" }} id="ClientSpareFormDocumentsErrorMsg">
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

export default CreateSpareForm;
