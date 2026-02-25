import { yupResolver } from "@hookform/resolvers/yup";
import axios from "axios";
import { Chips } from "primereact/chips";
import { InputText } from "primereact/inputtext";
import { ProgressSpinner } from "primereact/progressspinner";
import { TabPanel, TabView } from "primereact/tabview";
import React, { useEffect, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";
import * as yup from "yup";
import env from "@env";

import CustomAssetTreeClassification from "../../../components/CustomAssetTreeClassification/CustomAssetTreeClassification";
import CustomContactData from "../../../components/CustomContactData/CustomContactData";
import DocumentUploadComponent from "../../../components/FileUpload/DocumentUpload/DocumentUpload";
import ImageUploadComponent from "../../../components/FileUpload/ImageUpload/ImageUpload";
import useToast from "../../../hooks/useToast";
import AssetClassificationsService from "../../../services/assetclassifications";
import ContactService from "../../../services/contact";
import SystemService from "../../../services/systems";

interface Params {
  submitted: boolean;
  setSubmitted: any;
  selectedNodeKey: string;
  selectedNodeId: string;
  editDia: boolean;
  getSystems: () => void;
  setAddDia: React.Dispatch<React.SetStateAction<boolean>>;
  setEditDia: React.Dispatch<React.SetStateAction<boolean>>;
  isUpdate: boolean;
  setIsUpdate: React.Dispatch<React.SetStateAction<boolean>>;
  setExpandedKeys: React.Dispatch<React.SetStateAction<any>>;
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

const SystemForm = ({
  submitted,
  setSubmitted,
  selectedNodeKey,
  selectedNodeId,
  editDia,
  getSystems,
  setAddDia,
  setEditDia,
  isUpdate,
  setIsUpdate,
  setExpandedKeys,
}: Params) => {
  const [classificationCategory, setClassificationCategory] = useState<Node[]>([]);
  const [contact, setContact] = useState<any>([]);
  const [deleteFiles, setDeleteFiles] = useState<any[]>([]);
  const [uploadFiles, setUploadFiles] = useState<any>({});
  const { toast } = useToast();
  const { t } = useTranslation(["common"]);
  const [codeCategory, setCodeCategory] = useState("");

  const [data, setData] = useState<any>();

  const schema = yup.object({
    name: yup.string().required(t("This field is required")).max(50, t("This field accepts max 50 characters")),
    category: yup.string().required(t("This field is required")),
    createdBy: yup.string().required(t("This field is required")),
  });

  const {
    register,
    handleSubmit,
    // watch,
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
      i.label = i.name;
    }
  };

  // const fixNodesSpaces = (nodes: Node[]) => {
  //   if (!nodes || nodes.length === 0) {
  //     return;
  //   }
  //   for (let i of nodes) {
  //     fixNodesSpaces(i.children);
  //     i.label = i.name;
  //     if (i.nodeType === "Space") {
  //       i.selectable = true;
  //     } else {
  //       i.selectable = false;
  //     }
  //   }
  // };

  const getClassificationCategory = async () => {
    await AssetClassificationsService.findAllActiveByLabel({
      label: "OmniClass21",
    }).then((res) => {
      console.log(res.data);

      let temp = JSON.parse(JSON.stringify([res.data.root] || []));
      fixNodes(temp);
      setClassificationCategory(temp);
    });
  };

  // const getSpaces = () => {
  //   FacilityStructureService.findAll()
  //     .then((res) => {
  //       if (!res.data.root.children) {
  //         let temp = JSON.parse(
  //           JSON.stringify([res.data.root.properties] || [])
  //         );
  //         fixNodesSpaces(temp);
  //         setSpaces(temp);
  //       } else if (res.data.root.children) {
  //         let temp = JSON.parse(JSON.stringify([res.data.root] || []));
  //         fixNodesSpaces(temp);
  //         setSpaces(temp);
  //       }
  //     })
  // };

  const getContact = async () => {
    ContactService.findAll({ page: 1, limit: 10 }).then((res) => {
      let temp = res.data.children.map((child: any) => ({
        email: child.email,
        key: child.key,
      }));
      setContact(temp);
    });
  };

  useEffect(() => {
    getClassificationCategory();
    getContact();
    // getSpaces();
  }, []);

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

  // const getNodeInfoForUpdate = (selectedNodeKey: string) => {
  //   SystemService.nodeInfo(selectedNodeKey)
  //     .then(async (res) => {
  //       console.log(res.data);

  //       let temp = {};
  //       await AssetClassificationsService.findClassificationByCodeAndLanguage("OmniClass21", res.data.properties.category).then(clsf1 => {
  //         setCodeCategory(res.data.properties.category);
  //         res.data.properties.category = clsf1.data.key
  //         temp = res.data.properties;
  //       })
  //         .catch((err) => {
  //           setData(res.data.properties);
  //         })
  //       await ContactService.nodeInfo(res.data.properties.createdBy).then(clsf2 => {
  //         let temp = {
  //           email: clsf2.data.properties.email,
  //           key: clsf2.data.properties.key
  //         }
  //         setContact((prev: any) => [...prev, temp])
  //       })
  //         .catch((err) => {
  //         })
  //       setData(temp);
  //     })
  //     .catch((err) => {
  //       toast?.current?.show({
  //         severity: "error",
  //         summary: t("Error"),
  //         detail: err.response ? err.response.data.message : err.message,
  //         life: 4000,
  //       });
  //     });
  // };

  const getNodeInfoForUpdate = (selectedNodeId: string) => {
    SystemService.nodeInfo(selectedNodeId)
      .then(async (res) => {
        let temp = {};
        await AssetClassificationsService.findClassificationByCodeAndLanguage(
          "OmniClass21",
          res.data.properties.category,
        )
          .then((clsf1) => {
            setCodeCategory(res.data.properties.category);
            res.data.properties.category = clsf1.data.key;
            temp = res.data.properties;
          })
          .catch((err) => {
            setData(res.data.properties);
          });
        await ContactService.nodeInfo(res.data.properties.createdBy)
          .then((clsf2) => {
            let temp = {
              email: clsf2.data.properties.email,
              key: clsf2.data.properties.key,
            };
            setContact((prev: any) => [...prev, temp]);
          })
          .catch((err) => {});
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

  const handleKeyDownContact = async (e: any) => {
    if (e.key === "Enter") {
      e.preventDefault();
      let _searchKey = await e.target.value;
      ContactService.findSearchByColumn({
        page: 1,
        limit: 10,
        orderBy: "ASC",
        orderByColumn: "email",
        searchColumn: "email",
        searchString: _searchKey,
        searchType: "CONTAINS",
      })
        .then((response) => {
          setContact(
            response.data.children.map((child: any) => ({
              email: child.email,
              key: child.key,
            })),
          );

          _searchKey = "";
        })
        .catch((err) => {
          toast?.current?.show({
            severity: "error",
            summary: "Error",
            detail: err.response ? err.response.data.message : err.message,
            life: 2000,
          });
        });
    }
  };

  // const handleChangeContact = (e: any) => {
  //   if (e.target.value === "") {
  //     getContact();
  //   }
  // };

  // const filterTemplate = (event: any, options: any) => {
  //   return (
  //     <span className="p-input-icon-left" id="ClientSystemFormSearchBoxSpan" style={{ width: "100%" }}>
  //       <i className="pi pi-search" id="ClientSystemFormSearchBoxInput" />
  //       <InputText
  //       id="ClientSystemFormSearchBoxInputText"
  //         style={{ width: "100%" }}
  //         onKeyDown={handleKeyDownContact}
  //         onChange={handleChangeContact}
  //         placeholder={t("Search")}
  //       />
  //     </span>
  //   );
  // };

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
        parentId: selectedNodeId,
        systemsDto: {
          name: data?.name,
          category: codeCategory,
          tag: data?.tag,
          description: data?.description,
          createdBy: data?.createdBy,
          images: data?.images,
          documents: data?.documents,
        },
      };
      console.log(newNode);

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

      SystemService.createNewSystem(formData)
        .then(async (res) => {
          console.log(res.data);

          toast?.current?.show({
            severity: "success",
            summary: t("Successful"),
            detail: t("System Created"),
            life: 3000,
          });
          console.log(res.data);
          setExpandedKeys((prev: any) => {
            let _expandedKeys = { ...prev };
            if (!_expandedKeys[selectedNodeKey]) {
              _expandedKeys[selectedNodeKey] = true;
            }
            return _expandedKeys;
          });
          // let newForm: any = {};
          // newForm = {
          //     referenceKey: formTypeId,
          // };
          // StructureWinformService.createForm(res.data.properties.key, newForm)
          //     .then((res) => {
          //     })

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

          // // let updatedNode=newNode.

          // await SystemService.update(res.data.properties.id, {
          //   ...newNode.systemsDto,
          //   ...temp,
          // });
          setUploadFiles({});
          getSystems();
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
      setAddDia(false);
    } else {
      let updateNode: any = {};
      updateNode = {
        name: data?.name,
        category: codeCategory,
        tag: data?.tag,
        description: data?.description,
        createdBy: data?.createdBy,
        images: data?.images,
        documents: data?.documents,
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

      SystemService.update(selectedNodeId, formData)
        .then(async (res) => {
          toast?.current?.show({
            severity: "success",
            summary: t("Successful"),
            detail: t("System Updated"),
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
          //   let urlIndex = temp.findIndex(
          //     (item: any) => item === "172.30.99.120:9000"
          //   );
          //   let temp2 = temp.slice(urlIndex + 1);

          //   await DeleteAnyFile(temp2[0], temp2.slice(1).join("/"));
          // }

          // // update node
          // SystemService.update(selectedNodeId, {
          //   ...updateNode,
          //   ...temp,
          // });

          setUploadFiles({});
          setDeleteFiles([]);
          getSystems();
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

  if (editDia && !data) {
    return (
      <div className="form-spinner">
        <ProgressSpinner />
      </div>
    );
  }

  return (
    <form id="ClientSystemForm">
      <TabView>
        <TabPanel header={t("Form")}>
          <div className="formgrid grid" id="ClientSystemFormGrid">
            <div className="field col-12 md:col-12" id="ClientSystemFormNameBox">
              <h5 style={{ marginBottom: "0.5em" }} id="ClientSystemFormNameTitle">
                {t("Name")}
              </h5>
              <InputText
                id="ClientSystemFormNameInputText"
                className="required"
                autoComplete="off"
                {...register("name")}
                style={{ width: "100%" }}
                defaultValue={data?.name || ""}
              />
              <p style={{ color: "red" }} id="ClientSystemFormNameErrorMsg">
                {errors.name?.message}
              </p>
            </div>

            {/* <div className="field col-12 md:col-12">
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
                      AssetClassificationsService.nodeInfo(e.value as string, ["OmniClass21"])
                        .then((res) => {
                          console.log(res.data);

                          field.onChange(e.value)
                          setCodeCategory(res.data.properties.code || "");
                        })
                    }}
                    filter
                    placeholder=""
                    style={{ width: "100%" }}
                  />
                )}
              />
              <p style={{ color: "red" }}>{errors.category?.message}</p>
            </div> */}

            <div className="field col-12 md:col-12">
              <CustomAssetTreeClassification
                fieldLabel="Category"
                name="category"
                placeholder="Select Category"
                setCode={setCodeCategory}
                control={control}
                errors={errors}
                data={data?.category}
                classificationLabel="OmniClass21"
                required="required"
              />
            </div>

            <div className="field col-12 md:col-12 structureChips" id="ClientSystemFormTagBox">
              <h5 style={{ marginBottom: "0.5em" }} id="ClientSystemFormTagTitle">
                {t("Tag")}
              </h5>
              <Controller
                defaultValue={data?.tag || []}
                name="tag"
                control={control}
                render={({ field }) => (
                  <Chips
                    id="ClientSystemFormTagChips"
                    value={field.value}
                    onChange={(e) => {
                      field.onChange(e.value);
                    }}
                    style={{ width: "100%" }}
                    placeholder={t("Press Enter to add tag")}
                  />
                )}
              />
              <p style={{ color: "red" }} id="ClientSystemFormTagErrorMsg">
                {errors.tag?.message}
              </p>
            </div>

            <div className="field col-12 md:col-12" id="ClientSystemFormDescriptionBox">
              <h5 style={{ marginBottom: "0.5em" }} id="ClientSystemFormDescriptionTitle">
                {t("Description")}
              </h5>
              <InputText
                id="ClientSystemFormDescriptionInputText"
                autoComplete="off"
                {...register("description")}
                style={{ width: "100%" }}
                defaultValue={data?.description || ""}
              />
              <p style={{ color: "red" }} id="ClientSystemFormDescriptionErrorMsg">
                {errors.description?.message}
              </p>
            </div>

            {/* <div className="field col-12 md:col-12">
              <h5 className="required" style={{ marginBottom: "0.5em" }}>{t("Created By Table")}</h5>
              <Controller
                defaultValue={data?.createdBy || ""}
                name="createdBy"
                control={control}
                render={({ field }) => (
                  <Dropdown
                    value={field.value}
                    options={contact}
                    optionLabel="email"
                    optionValue="key"
                    onChange={(e) => {
                      field.onChange(e.value)
                      // getContactData();
                    }}
                    filter
                    filterTemplate={filterTemplate}
                    placeholder=""
                    style={{ width: "100%" }}
                  />
                )}
              />
              <p style={{ color: "red" }}>{errors.createdBy?.message}</p>
            </div> */}

            <div className="field col-12 md:col-12" id="ClientSystemFormCreatedByBox">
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
          </div>
        </TabPanel>
        <TabPanel header={t("Images")}>
          <div className="formgrid grid" id="ClientSystemFormImagesGrid">
            <div className="field col-12" id="ClientSystemFormImagesBox">
              <h5 style={{ marginBottom: "0.5em" }} id="ClientSystemFormImagesTitle">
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
              <p style={{ color: "red" }} id="ClientSystemFormImagesErrorMsg">
                {errors.images?.message}
              </p>
            </div>
          </div>
        </TabPanel>
        <TabPanel header={t("Documents")}>
          <div className="formgrid grid" id="ClientSystemFormDocumentsGrid">
            <div className="field col-12" id="ClientSystemFormDocumentsBox">
              <h5 style={{ marginBottom: "0.5em" }} id="ClientSystemFormDocumentsTitle">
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
              <p style={{ color: "red" }} id="ClientSystemFormDocumentsErrorMsg">
                {errors.documents?.message}
              </p>
            </div>
          </div>
        </TabPanel>
      </TabView>
    </form>
  );
};

export default SystemForm;
