import { yupResolver } from "@hookform/resolvers/yup";
import { Button } from "primereact/button";
import { Chips } from "primereact/chips";
import { Dialog } from "primereact/dialog";
import { InputText } from "primereact/inputtext";
import { TabPanel, TabView } from "primereact/tabview";
import React, { useEffect, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";
import * as yup from "yup";

import CustomAssetClassification from "@/components/CustomAssetClassification/CustomAssetClassification";
import DocumentUploadComponent from "@/components/FileUpload/DocumentUpload/DocumentUpload";
import ImageUploadComponent from "@/components/FileUpload/ImageUpload/ImageUpload";
import { useUpdateSpareMutation } from "@/graphql/mutations/asset/spare.mutation.hooks";
import useToast from "@/hooks/useToast";
import { useAssetSparesQuery } from "@/graphql/queries/asset/spare.queries.general.hooks";
import FileUploadService from "@/services/fileUpload";
import { SignumLoading } from "@/components/SignumComponents";

interface Params {
  selectedNodeId: string;
  editDia: boolean;
  // getSpares: () => void;
  setEditDia: React.Dispatch<React.SetStateAction<boolean>>;
  selectedUpdateData: any;
  sparesDataRefetch: any;
}

const UpdateSpareForm = ({
  selectedNodeId,
  editDia,
  // getSpares,
  setEditDia,
  selectedUpdateData,
  sparesDataRefetch,
}: Params) => {
  const [deleteImageFiles, setDeleteImageFiles] = useState<any[]>([]);
  const [deleteDocumentFiles, setDeleteDocumentFiles] = useState<any[]>([]);
  const [uploadFiles, setUploadFiles] = useState<any>({});
  const { toast } = useToast();
  const { t } = useTranslation(["common"]);
  const [codeCategory, setCodeCategory] = useState("");

  const {
    data: selectedDSpareData,
    loading: selectedSpareLoading,
    error,
    refetch: selectedDSpareDataRefetch,
  } = useAssetSparesQuery({
    variables: {
      where: {
        isDeleted: false,
        id: Number(selectedNodeId),
      },
      documentsWhere2: {
        isDeleted: false,
      },
      imagesWhere2: {
        isDeleted: false,
      },
    },
  });

  const [data, setData] = useState<any>();

  useEffect(() => {
    if (!selectedSpareLoading && selectedDSpareData) {
      setData({
        ...selectedUpdateData,
        images: selectedDSpareData?.assetSpares[0]?.images,
        documents: selectedDSpareData?.assetSpares[0]?.documents,
        labels: selectedDSpareData?.assetSpares[0]?.labels,
      });
    }
  }, [selectedSpareLoading, selectedDSpareData]);

  const schema = yup.object({
    name: yup.string().max(50, t("This field accepts max 50 characters")).required(t("This field is required")),
    category: yup.string().required(t("This field is required")),
    description: yup.string().max(250, t("This field accepts max 250 characters")),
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

  const [
    updateSpareMutation,
    {
      loading: updateCheckListLoading,
      // error: updateCheckListError
    },
  ] = useUpdateSpareMutation({
    variables: {
      updateSpareInput: {
        id: null,
        name: null,
        category: null,
        setNumber: null,
        partNumber: null,
        description: null,
        tag: null,
        tagNumber: null,
        documents: null,
        images: null,
      },
    },
  });

  useEffect(() => {
    reset({
      name: "",
      category: "",
      description: "",
      tag: "",
      tagNumber: "",
      setNumber: "",
      partNumber: "",
      images: "",
      documents: "",
      id: "",
    });
  }, [editDia]);

  useEffect(() => {
    data &&
      Object.keys(data).forEach(function (key, index) {
        if (key === "category") {
          setValue(key, data[key].code);
        } else {
          setValue(key, data[key]);
        }
      });
  }, [data]);

  const onSubmit = (data: any) => {
    let updateNode: any = {};

    updateNode = {
      updateSpareInput: {
        id: selectedNodeId,
        name: data?.name,
        category: codeCategory,
        description: data?.description,
        tag: data?.tag,
        tagNumber: data?.tagNumber,
        setNumber: data?.setNumber,
        partNumber: data?.partNumber,
        // images: data?.images,
        // documents: data?.documents,
      },
    };

    updateSpareMutation({ variables: updateNode })
      .then((res) => {
        const filesInput = {
          id: data?.id,
          labels: data?.labels,
          key: data?.key,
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
              selectedDSpareDataRefetch();
              // getSpares();
              sparesDataRefetch();
            })
            .catch((err) => {
              toast?.current?.show({
                severity: "error",
                summary: t("Error"),
                detail: err.response ? err.response.data.message : err.message,
                life: 3000,
              });
            });
        }
        let formattedDeleteIdLabel: any = [];
        if (deleteImageFiles.length > 0) {
          deleteImageFiles.map((item: any) => {
            let singleDeleteImageFile = {
              id: item.id.toString(),
              labels: ["Image"],
            };
            formattedDeleteIdLabel.push(singleDeleteImageFile);
          });
        }

        if (deleteDocumentFiles.length > 0) {
          deleteDocumentFiles.map((item: any) => {
            let singleDeleteDocumentFile = {
              id: item.id.toString(),
              labels: ["Document"],
            };
            formattedDeleteIdLabel.push(singleDeleteDocumentFile);
          });
        }

        let mainNodeData: any = [
          {
            id: selectedNodeId.toString(),
            labels: ["Spare"],
          },
        ];

        let fileUploadData = {
          idLabel: formattedDeleteIdLabel,
          mainNode: mainNodeData,
        };

        if (deleteImageFiles.length > 0 || (deleteDocumentFiles.length > 0 && fileUploadData)) {
          FileUploadService.deleteFiles(fileUploadData)
            .then(async (res) => {
              selectedDSpareDataRefetch();
              // getSpares();
              sparesDataRefetch();
            })
            .catch((err) => {
              toast?.current?.show({
                severity: "error",
                summary: t("Error"),
                detail: err.response ? err.response.data.message : err.message,
                life: 3000,
              });
            });
        }

        if (res?.errors) {
          throw res.errors;
        }
        toast?.current?.show({
          severity: "success",
          summary: t("Successful"),
          detail: t("Spare Updated"),
          life: 3000,
        });
        // getSpares();
        setUploadFiles({});
        setDeleteImageFiles([]);
        setDeleteDocumentFiles([]);
        setEditDia(false);
        sparesDataRefetch();
      })
      .catch((error) => {
        toast?.current?.show({
          severity: "error",
          summary: t("Error"),
          detail: error.response ? error.response.data.message : error.message,
        });
      });
  };

  const renderFooterEdit = () => {
    return (
      <div id="ClientSpareFormFooterEditBox">
        <Button
          id="ClientSpareFormFooterEditCancelBtn"
          label={t("Cancel")}
          icon="pi pi-times"
          onClick={() => {
            setEditDia(false);
            reset({
              name: "",
              category: "",
              description: "",
              tag: "",
              tagNumber: "",
              setNumber: "",
              partNumber: "",
              images: "",
              documents: "",
              id: "",
            });
          }}
          className="p-button-text"
        />
        <Button
          id="ClientSpareFormFooterEditSaveBtn"
          label={t("Save")}
          icon="pi pi-check"
          onClick={() => {
            handleSubmit(onSubmit)();
            //setSubmitted(true);
          }}
          loading={updateCheckListLoading ? true : false}
          autoFocus
        />
      </div>
    );
  };

  return (
    <form id="ClientSpareForm">
      <Dialog
        header={t("Edit Item")}
        visible={editDia}
        style={{ width: "50vw", minWidth: "33rem", minHeight: "35rem" }}
        footer={renderFooterEdit}
        onHide={() => {
          setEditDia(false);
        }}
      >
        {selectedSpareLoading ? (
          <SignumLoading />
        ) : (
          <TabView>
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
                    defaultValue={selectedDSpareData?.assetSpares?.[0]?.name || ""}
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
                  {console.log(data?.category, "data category")}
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

                {/* <div className="field col-12 md:col-4" id="ClientSpareFormSuppliersBox">
                <CustomContactData
                  fieldLabel="Suppliers"
                  name="supplier"
                  placeholder={t("Select Person")}
                  control={control}
                  errors={errors}
                  data={data?.supplier}
                  className="required"
                />
              </div> */}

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

                {/* <div className="field col-12 md:col-3" id="ClientSpareFormLocationBox">
                <h5 className="required" style={{ marginBottom: "0.5em" }} id="ClientSpareFormLocationTitle">
                  {t("Location")}
                </h5>
                <Controller
                  defaultValue={data?.spaceKey || ""}
                  name="spaceKey"
                  control={control}
                  render={({ field }) => (
                    <TreeSelect
                      value={field.value}
                      options={spaces}
                      onNodeExpand={loadOnExpand}
                      expandedKeys={expandedKeys}
                      onToggle={(e) => {
                        setExpandedKeys(e.value);
                      }}
                      onNodeSelect={(e: any) => {
                        setSpaceType(e.node.nodeType);
                        setSelectedSpaceId(e.node.id);
                      }}
                      onChange={(e) => {
                        field.onChange(e.value);
                      }}
                      filter
                      placeholder=""
                      style={{ width: "100%" }}
                    />
                  )}
                />
                <p style={{ color: "red" }} id="ClientSpareFormLocationErrorMssg">{errors.spaceKey?.message}</p>
              </div> */}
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
                    defaultValue={selectedDSpareData?.assetSpares[0]?.images || []}
                    control={control}
                    render={({ field }) => (
                      <ImageUploadComponent
                        confirmDia={true}
                        label={"images"}
                        value={field.value}
                        onChange={(e: any) => {
                          field.onChange(e);
                        }}
                        deleteFiles={deleteImageFiles}
                        setDeleteFiles={setDeleteImageFiles}
                        uploadFiles={uploadFiles}
                        setUploadFiles={setUploadFiles}
                        deleteToastShow={true}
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
                    defaultValue={selectedDSpareData?.assetSpares[0]?.documents || []}
                    control={control}
                    render={({ field }) => (
                      <DocumentUploadComponent
                        confirmDia={true}
                        label={"documents"}
                        value={field.value}
                        onChange={(e: any) => {
                          field.onChange(e);
                        }}
                        deleteFiles={deleteDocumentFiles}
                        setDeleteFiles={setDeleteDocumentFiles}
                        uploadFiles={uploadFiles}
                        setUploadFiles={setUploadFiles}
                        typeStatus={false}
                        deleteToastShow={true}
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
        )}
      </Dialog>
    </form>
  );
};

export default UpdateSpareForm;
