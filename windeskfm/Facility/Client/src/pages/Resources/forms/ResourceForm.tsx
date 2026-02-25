import { yupResolver } from "@hookform/resolvers/yup";
import { StdioNull } from "child_process";
import { Button } from "primereact/button";
import { Chips } from "primereact/chips";
import { Dialog } from "primereact/dialog";
import { Dropdown } from "primereact/dropdown";
import { InputText } from "primereact/inputtext";
import { TabPanel, TabView } from "primereact/tabview";
import { TreeSelect } from "primereact/treeselect";
import React, { useEffect, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";
import * as yup from "yup";

import CustomAssetTreeClassification from "../../../components/CustomAssetTreeClassification/CustomAssetTreeClassification";
import CustomContactData from "../../../components/CustomContactData/CustomContactData";
import CustomLocation from "../../../components/CustomLocation/CustomLocation";
import CustomType from "../../../components/CustomType/CustomType";
import CustomWarehouse from "../../../components/CustomWarehouse/CustomWarehouse";
import DocumentUploadComponent from "../../../components/FileUpload/DocumentUpload/DocumentUpload";
import ImageUploadComponent from "../../../components/FileUpload/ImageUpload/ImageUpload";
import { SignumGeneralDialog } from "../../../components/SignumComponents";
import useToast from "../../../hooks/useToast";
import AssetClassificationsService from "../../../services/assetclassifications";
import FacilityStructureService from "../../../services/facilitystructure";
import FacilityStructureLazyService from "../../../services/facilitystructurelazy";
import JointSpaceServices from "../../../services/jointSpaces";
import ResourceService from "../../../services/resources";

interface Params {
  submitted: boolean;
  setSubmitted: any;
  selectedNodeKey: string;
  selectedNodeId: string;
  selectedNode: any;
  editDia: boolean;
  addDia: boolean;
  getResources: () => void;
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
  // parentId?: string;
  className?: string;
  email?: string;
  selectable?: boolean;
  nodeType?: string;
}
const ResourceForm = ({
  submitted,
  setSubmitted,
  selectedNodeKey, //todo remove selectedNodeKey cause it is not used
  selectedNodeId,
  editDia,
  addDia,
  getResources,
  setAddDia,
  setEditDia,
  isUpdate,
  setIsUpdate,
  selectedNode,
}: Params) => {
  const [deleteFiles, setDeleteFiles] = useState<any[]>([]);
  const [uploadFiles, setUploadFiles] = useState<any>({});
  const { toast } = useToast();
  const { t } = useTranslation(["common"]);
  const [selectedLocationType, setSelectedLocationType] = useState(null);
  const [selectedStructureLabel, setSelectedStructureLabel] = useState([]);
  const [codeResourceCategory, setCodeResourceCategory] = useState("");

  const [expandedKeys, setExpandedKeys] = useState({});
  const [resourceCreateLoading, setResourceCreateLoading] = useState(false);
  const [resourceEditLoading, setResourceEditLoading] = useState(false);
  const locationTypes = [
    { name: "Warehouse", code: "warehouse" },
    { name: "Structure", code: "structure" },
  ];
  const [selectedTypeData, setSelectedTypeData] = useState<any>({
    warrantyGuarantorParts: "",
    warrantyGuarantorLabor: "",
    warrantyDurationParts: "",
    warrantyDurationLabor: "",
    warrantyDurationUnit: "",
  });
  const [spaces, setSpaces] = useState<any>([]);
  const [selectedNodeStructre, setSelectedNodeStructre] = useState({
    key: "",
    label: [""],
    name: "",
    identifier: 0,
  });
  const [selectedStructure, setSelectedStructure] = useState<any>();
  const [selectedSpaceId, setSelectedSpaceId] = useState("");
  const [spaceType, setSpaceType] = useState<any>("");

  const [data, setData] = useState<any>();

  const schemaFields: any = {
    name: yup.string().required(t("This field is required")).max(50, t("This field accepts max 50 characters")),
    category: yup
      .mixed()
      .required(t("This field is required"))
      .test("category-required", t("This field is required"), (value) => {
        return value !== null && value !== undefined && value !== "";
      }),
    structure: yup
      .mixed()
      .required(t("This field is required"))
      .test("structure-required", t("This field is required"), (value) => {
        return value !== null && value !== undefined && value !== "";
      }),
  };

  // type ve supplier sadece addDia true olduğunda zorunlu
  if (addDia) {
    schemaFields.type = yup.string().required(t("This field is required"));
    schemaFields.supplier = yup.string().required(t("This field is required"));
    schemaFields.count = yup
      .number()
      .transform((value, originalValue) => {
        return originalValue === "" || originalValue === null || originalValue === undefined ? undefined : value;
      })
      .nullable()
      .required(t("This field is required"))
      .min(1, t("Count cannot be less than 1"))
      .positive();
  } else {
    schemaFields.count = yup
      .number()
      .transform((value, originalValue) => {
        return originalValue === "" || originalValue === null || originalValue === undefined ? undefined : value;
      })
      .nullable();
  }

  const schema = yup.object().shape(schemaFields);

  // const nameSchema = yup.object({})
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

  const fixNodes = (nodes: Node[]) => {
    if (!nodes || nodes.length === 0) {
      return;
    }
    for (let i of nodes) {
      fixNodes(i.children);

      i.label = i.name || i.email;
    }
  };

  useEffect(() => {
    getSpaces();
  }, []);

  // Removed useEffect for submitted - form now uses native onSubmit handler

  useEffect(() => {
    data &&
      Object.keys(data).forEach(function (key, index) {
        if (key === "createdBy") {
          setValue(key, +data[key]);
        } else if (key === "structure") {
          setValue("structure", data[key]?.key); //todo check the stability of this line
          setSelectedNodeStructre(data[key]); //? check if it is needed or it can be done setValue instead
        } else {
          setValue(key, data[key]);
        }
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
      id: "", //todo check according to resoruces
      name: "",
      tag: [],
      category: "",
      description: "",
      // location: "",
      count: 1,
      documents: [],
      images: [],
      // parentId: "",
      // type: "",
      structure: null,
      structureType: "",
    });
    setSelectedLocationType(null);

    setSelectedTypeData({
      warrantyGuarantorParts: "",
      warrantyGuarantorLabor: "",
      warrantyDurationParts: "",
      warrantyDurationLabor: "",
      warrantyDurationUnit: "",
    });
  }, [addDia, editDia]);

  const getNodeInfoForUpdate = async (selectedNodeId: string) => {
    ResourceService.nodeInfoById(selectedNodeId)
      .then(async (res) => {
        let temp: any;
        await AssetClassificationsService.findClassificationByCodeAndLanguage(
          "ResourceType",
          res.data.properties.category,
        )
          .then((clsf1) => {
            setCodeResourceCategory(res.data.properties.category);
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

        let nodeLabels = [res.data.properties.structure.label[0]];
        await FacilityStructureLazyService.loadStructurePathWithJointSpacesById(
          res.data.properties.structure.identifier,
          "JointSpace",
          nodeLabels,
        ).then((res3) => {
          setSelectedSpaceId(res.data.properties.structure.identifier);
          setSpaceType(res.data.properties.structure.label[0]);
          if (res3.data) {
            let temp = JSON.parse(JSON.stringify([res3.data] || []));
            fixNodesSpaces(temp);
            setSpaces(temp);
            setExpandedKeys(res3.data.selectedPath);
          }
        });

        let nodeParameters: any = {};
        nodeParameters = {
          label: [res.data.properties.structure.label[0]],
          identifier: res.data.properties.structure.identifier,
        };

        await FacilityStructureService.nodeInfoById(nodeParameters).then((res4) => {
          res.data.properties.spaceKey = res4.data.properties.key;
          temp = res.data.properties;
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

  const onSubmit = (data: any) => {
    if (editDia === false) {
      let newNode: any = {};

      newNode = {
        name: data?.name,
        tag: data?.tag,
        tagNumber: data?.tagNumber,
        category: codeResourceCategory,
        type: data?.type,
        description: data?.description,
        supplier: data?.supplier,
        count: Number(data?.count) || 1,
        resourceNumber: data?.resourceNumber,
        setNumber: data?.setNumber,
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
        documents: data?.documents,
        images: data?.images,
        structureType: "Structure",
        //structure: { id: selectedSpaceId.toString(), label: [spaceType] },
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
      setResourceCreateLoading(true);
      ResourceService.createResource(formData)
        .then(async (res) => {
          toast?.current?.show({
            severity: "success",
            summary: t("Successful"),
            detail: t("Resource Created"),
            life: 3000,
          });

          setUploadFiles({});
          getResources();
          setResourceCreateLoading(false);
        })
        .catch((err) => {
          toast?.current?.show({
            severity: "error",
            summary: t("Error"),
            detail: err.response ? err.response.data.message : err.message,
            life: 3000,
          });
          setResourceCreateLoading(false);
        });

      setAddDia(false);
      setUploadFiles({});
    } else {
      let updateNode: any = {};

      updateNode = {
        name: data?.name,
        tag: data?.tag,
        category: codeResourceCategory,
        description: data?.description,
        count: Number(data?.count) || 1,
        documents: data?.documents,
        images: data?.images,
        // structureType: selectedNode?.nodeType,
        structureType: "Structure",
        structure: { id: selectedSpaceId.toString(), label: [spaceType] },
      };

      if (uploadFiles["images"]) {
        updateNode.newImages = uploadFiles["images"];
      }

      if (uploadFiles["documents"]) {
        updateNode.newDocuments = uploadFiles["documents"];
      }

      updateNode.deleteFiles = deleteFiles;

      formData = new FormData();

      for (let label in uploadFiles) {
        for (let item of uploadFiles[label]) {
          if (item.file) {
            formData.append(label, item.file);
          }
        }
      }

      formData.append("parent", JSON.stringify(updateNode));

      setResourceEditLoading(true);
      ResourceService.update(selectedNodeId, formData)
        .then(async (res) => {
          toast?.current?.show({
            severity: "success",
            summary: t("Successful"),
            detail: t("Resource Updated"),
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
          //   } catch (error) {
          //     console.log("ERROR", error);
          //   }
          //   temp[item] = JSON.stringify(temp[item]);
          // }

          // // delete files
          // for (let item of deleteFiles) {
          //   let temp = item.image_url.split("/");
          //   let urlIndex = temp.findIndex(
          //     (item: any) => item === "172.30.99.120:9000"
          //   );
          //   let temp2 = temp.slice(urlIndex + 1);

          //   await DeleteAnyFile(temp2[0], temp2.slice(1).join("/"));
          // }

          // // update node
          // ResourceService.update(selectedNodeId, {
          //   ...updateNode,
          //   ...temp,
          // });

          setUploadFiles({});
          setDeleteFiles([]);
          getResources();
          setResourceEditLoading(false);
        })
        .catch((err) => {
          toast?.current?.show({
            severity: "error",
            summary: t("Error"),
            detail: err.response ? err.response.data.message : err.message,
            life: 3000,
          });
          setResourceEditLoading(false);
        });
      setUploadFiles({});
      setDeleteFiles([]);
      setEditDia(false);
    }
  };

  const renderFooterAdd = () => {
    return (
      <div id="ClientResourceFormFooterAddBox">
        <Button
          id="ClientResourceFormFooterAddCancelBtn"
          label={t("Cancel")}
          icon="pi pi-times"
          onClick={() => {
            setAddDia(false);
          }}
          className="p-button-text"
        />
        <Button
          id="ClientResourceFormFooterAddBtn"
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
      <div id="ClientResourceFormFooterEditBox">
        <Button
          id="ClientResourceFormFooterEditCancelBtn"
          label={t("Cancel")}
          icon="pi pi-times"
          onClick={() => {
            setEditDia(false);
          }}
          className="p-button-text"
        />
        <Button
          id="ClientResourceFormFooterEditSaveBtn"
          label={t("Save")}
          icon="pi pi-check"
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

  const getSpaces = () => {
    FacilityStructureLazyService.findAll().then((res) => {
      let temp = JSON.parse(JSON.stringify(res.data.children || []));
      fixNodesSpaces(temp);

      setSpaces(temp);
    });
  };

  const fixNodesSpaces = (nodes: Node[]) => {
    if (!nodes || nodes.length === 0) {
      return;
    }
    for (let i of nodes) {
      fixNodesSpaces(i.children);
      i.label = i.name;
    }
  };

  const loadOnExpand = async (event: any) => {
    let nodeParametersJs = {
      key: event.node.key,
      leafType: "Space",
      rootLabels: [event.node.nodeType],
    };

    setSpaces([...spaces]);

    await JointSpaceServices.findByKeyAndLeaf(nodeParametersJs)
      .then((res) => {
        if (!res.data.children) {
          // setData([res.data] || []);
          // let temp = JSON.parse(
          //   JSON.stringify([res.data] || [])
          // );
          // fixNodes(temp);
          // setData(temp);
          return;
        } else if (res.data.children) {
          setData([res.data] || []);
          let temp = JSON.parse(JSON.stringify([res.data] || []));
          fixNodes(temp);
          setData(temp);

          event.node.children = res.data.children.map((child: any) => {
            return {
              ...child,
              id: child.id,
              leaf: child.leaf,
              label: child.name,
              selectable: child.nodeType === "JointSpaces" ? false : true,
            };
          });
          setSpaces([...spaces]);
        }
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

  const handleKeyDown = async (e: any) => {
    if (e.key === "-" || e.keyCode === 189) {
      e.preventDefault(); // Tuşa basımı engelle
    }
  };

  return (
    <form id="ClientResourceForm" onSubmit={handleSubmit(onSubmit)}>
      <SignumGeneralDialog
        title={editDia ? t("Edit Item") : addDia && t("Add Item")}
        show={editDia ? editDia : addDia && addDia}
        setShow={editDia ? setEditDia : setAddDia}
        dialogStyle={{ width: "50vw" }}
        //footer={editDia ? renderFooterEdit : addDia && renderFooterAdd}
        handleSubmit={() => {
          const formElement = document.getElementById("ClientResourceForm") as HTMLFormElement;
          if (formElement) {
            formElement.requestSubmit();
          }
        }}
        onHide={() => {
          editDia ? setEditDia(false) : addDia && setAddDia(false);
          reset();
        }}
        submitButtonLoading={editDia ? resourceEditLoading : resourceCreateLoading}
      >
        <TabView>
          <TabPanel header={t("Form")}>
            <div className="formgrid grid" id="ClientResourceFormGrid">
              {/* -------------------------------------------------------------1 line of the resource add */}
              {/* Resource Name */}
              <div className="field col-12 md:col-4" id="ClientResourceFormNameBox">
                <h5 className="required" style={{ marginBottom: "0.5em" }} id="ClientResourceFormNameTitle">
                  {t("Resource Name")}
                </h5>
                <InputText
                  className="required"
                  id="ClientResourceFormNameInputText"
                  autoComplete="off"
                  {...register("name")}
                  style={{ width: "100%" }}
                  defaultValue={data?.name || ""}
                />
                <p style={{ color: "red" }} id="ClientResourceFormNameErrorMsg">
                  {errors.name?.message}
                </p>
              </div>

              {/* Resource Tag */}
              <div className="field col-12 md:col-4 structureChips" id="ClientResourceFormTagBox">
                <h5 style={{ marginBottom: "0.5em" }} id="ClientResourceFormTagTitle">
                  {t("Tag")}
                </h5>
                <Controller
                  defaultValue={data?.tag || []}
                  name="tag"
                  control={control}
                  render={({ field }) => (
                    <Chips
                      id="ClientResourceFormTagChips"
                      value={field.value}
                      onChange={(e) => {
                        field.onChange(e.value);
                      }}
                      style={{ width: "100%" }}
                    />
                  )}
                />
                <p style={{ color: "red" }} id="ClientResourceFormTagErrorMsg">
                  {errors.tag?.message}
                </p>
              </div>
              {/* Resource Tag Number*/}
              <div className="field col-12 md:col-4 structureChips" id="ClientResourceFormTagBox">
                <h5 style={{ marginBottom: "0.5em" }} id="ClientResourceFormTagTitle">
                  {t("Tag Number")}
                </h5>
                <Controller
                  defaultValue={data?.tagNumber || []}
                  name="tagNumber"
                  control={control}
                  render={({ field }) => (
                    <Chips
                      id="ClientResourceFormTagChips"
                      value={field.value}
                      onChange={(e) => {
                        field.onChange(e.value);
                      }}
                      style={{ width: "100%" }}
                    />
                  )}
                />
                <p style={{ color: "red" }} id="ClientResourceFormTagErrorMsg">
                  {errors.tagNumber?.message}
                </p>
              </div>
              {/* -------------------------------------------------------------2 line of the resource add */}

              {/* Resource Category*/}
              <div className="field col-12 md:col-4" id="ClientResourceFormCategoryBox">
                <CustomAssetTreeClassification
                  fieldLabel="Resource Category"
                  name="category"
                  placeholder="Select Category"
                  setCode={setCodeResourceCategory}
                  control={control}
                  errors={errors}
                  data={data?.category}
                  classificationLabel="ResourceType"
                  required="required"
                />
              </div>

              {/* Resource Types*/}
              {addDia && (
                <div className="field col-12 md:col-4" id="ClientResourceFormSelectTypeBox">
                  <CustomType
                    fieldLabel="Types"
                    name="type"
                    placeholder={t("Select Type")}
                    control={control}
                    errors={errors}
                    data={data?.type}
                    superSet={"Resource"}
                    decision={false}
                    required="required"
                  />
                </div>
              )}

              {/* Resource Description*/}
              <div className="field col-12 md:col-4" id="ClientResourceFormDescriptionBox">
                <h5 style={{ marginBottom: "0.5em" }} id="ClientResourceFormDescriptionTitle">
                  {t("Description")}
                </h5>
                <InputText
                  id="ClientResourceFormDescriptionInputText"
                  autoComplete="off"
                  {...register("description")}
                  style={{ width: "100%" }}
                  defaultValue={data?.description || ""}
                />
                <p style={{ color: "red" }} id="ClientResourceFormDescriptionErrorMsg">
                  {errors.description?.message}
                </p>
              </div>

              {/* -------------------------------------------------------------3 line of the resource add */}

              {/* Resource Supplier*/}
              {addDia && (
                <div className="field col-12 md:col-4" id="ClientResourceFormSuppliersBox">
                  <CustomContactData
                    fieldLabel="Suppliers"
                    name="supplier"
                    placeholder={t("Select Person")}
                    control={control}
                    errors={errors}
                    data={data?.supplier}
                    required="required"
                  />
                </div>
              )}

              {/* Resource Amount*/}
              {addDia && (
                <div className="field col-12 md:col-4" id="ClientResourceFormAmountBox">
                  <h5 style={{ marginBottom: "0.5em" }} id="ClientResourceFormAmountTitle">
                    {t("Amount")}
                  </h5>
                  <InputText
                    id="ClientResourceFormAmountInputText"
                    type="number"
                    keyfilter="int"
                    autoComplete="off"
                    {...register("count")}
                    style={{ width: "100%" }}
                    defaultValue={data?.count || 1}
                    min={1}
                    onEmptied={() => {
                      setValue("count", 1);
                    }}
                    onKeyDown={handleKeyDown}
                  />
                  <p style={{ color: "red" }} id="ClientResourceFormAmountErrorMsg">
                    {errors.count?.message}
                  </p>
                </div>
              )}

              {/* Resource Number */}
              <div className="field col-12 md:col-4" id="ClientResourceFormResourceNumberBox">
                <h5 style={{ marginBottom: "0.5em" }} id="ClientResourceFormResourceNumberTitle">
                  {t("Resource Number")}
                </h5>
                <InputText
                  id="ClientResourceFormResourceNumberInputText"
                  autoComplete="off"
                  {...register("resourceNumber")}
                  style={{ width: "100%" }}
                  defaultValue={data?.partNumber || ""}
                />
                <p style={{ color: "red" }} id="ClientResourceFormResourceNumberErrorMsg">
                  {errors.size?.message}
                </p>
              </div>
              {/* -------------------------------------------------------------4 line of the resource add */}

              {/* Resource Set Numer */}
              <div className="field col-12 md:col-4" id="ClientResourceFormResourceSetNumberBox">
                <h5 style={{ marginBottom: "0.5em" }} id="ClientResourceFormResourceSetNumberTitle">
                  {t("Resource Set Number")}
                </h5>
                <InputText
                  id="ClientResourceFormResourceSetNumberInputText"
                  autoComplete="off"
                  {...register("setNumber")}
                  style={{ width: "100%" }}
                  defaultValue={data?.setNumber || ""}
                />
                <p style={{ color: "red" }} id="ClientResourceFormResourceSetNumberErrorMsg">
                  {errors.size?.message}
                </p>
              </div>

              {/* Resource Location */}
              {/* {addDia && (
                <div className="field col-12 md:col-4">
                  <h5 style={{ marginBottom: "0.5em" }}>{t("Location Type")}</h5>
                  <Controller
                    name="locationType"
                    control={control}
                    render={({ field }) => (
                      <Dropdown
                        value={selectedLocationType}
                        onChange={(e) => {
                          field.onChange(e.value); // Update form value
                          setSelectedLocationType(e.value); // Update local state
                        }}
                        options={locationTypes}
                        optionLabel="name"
                        optionValue="code"
                        placeholder={t("Select Location Type")}
                        style={{ width: "100%" }}
                        className="required"
                        emptyMessage={t("No Data Found")}
                      />
                    )}
                  />
                  <p style={{ color: "red" }}>{errors.locationType?.message}</p>
                </div>
              )} */}

              {/* {selectedLocationType === "warehouse" && addDia && (
                <div className="field col-12 md:col-4">
                  <CustomWarehouse
                    fieldLabel={t("Warehouse")}
                    name="warehouse"
                    placeholder={t("Select Warehouse")}
                    control={control}
                    errors={errors}
                    data={data?.warehouse}
                    className=""
                  />
                </div>
              )} */}

              {/* {selectedLocationType === "structure" && addDia && ( */}
              <div className="field col-12  md:col-4" id="SpaceBox">
                <CustomLocation
                  fieldLabel={t("Structure")}
                  name="structure"
                  placeholder={t("Select Structure")}
                  control={control}
                  errors={errors}
                  required="required"
                  setSelectedSpace={setSelectedStructure}
                  setSelectedStructureLabel={setSelectedStructureLabel}
                  onlySpace={true}
                />
              </div>
              {/* )} */}
            </div>
          </TabPanel>
          <TabPanel header={t("Images")}>
            <div className="formgrid grid" id="ClientResourceFormImagesGrid">
              <div className="field col-12" id="ClientResourceFormImagesBox">
                <h5 style={{ marginBottom: "0.5em" }} id="ClientResourceFormImagesTitle">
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
                <p style={{ color: "red" }} id="ClientResourceFormImagesErrorMsg">
                  {errors.images?.message}
                </p>
              </div>
            </div>
          </TabPanel>
          <TabPanel header={t("Documents")}>
            <div className="formgrid grid" id="ClientResourceFormDocumentsGrid">
              <div className="field col-12" id="ClientResourceFormDocumentsBox">
                <h5 style={{ marginBottom: "0.5em" }} id="ClientResourceFormDocumentsTitle">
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
                <p style={{ color: "red" }} id="ClientResourceFormDocumentsErrorMsg">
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

export default ResourceForm;
