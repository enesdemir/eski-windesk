import { yupResolver } from "@hookform/resolvers/yup";
// import axios from "axios";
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
import CustomFacilityTreeClassification from "../../../components/CustomFacilityTreeClassification/CustomFacilityTreeClassification";
import DocumentUploadComponent from "../../../components/FileUpload/DocumentUpload/DocumentUpload";
import ImageUploadComponent from "../../../components/FileUpload/ImageUpload/ImageUpload";
import useToast from "../../../hooks/useToast";
import ClassificationsService from "../../../services/classifications";
import FacilityStructureService from "../../../services/facilitystructure";
import ZoneService from "../../../services/zone";

interface Params {
  submitted: boolean;
  setSubmitted: any;
  selectedNodeKey: string;
  setSelectedNodeKey: React.Dispatch<React.SetStateAction<string[]>>;
  editDia: boolean;
  getZone: () => void;
  setAddDia: React.Dispatch<React.SetStateAction<boolean>>;
  setEditDia: React.Dispatch<React.SetStateAction<boolean>>;
  isUpdate: boolean;
  setIsUpdate: React.Dispatch<React.SetStateAction<boolean>>;
  zoneData: Node[];
  selectedSpaceKeys: string[];
  setSelectedSpaceKeys: React.Dispatch<React.SetStateAction<string[]>>;
  selectedSpaceNames: string[];
  setSelectedSpaceNames: React.Dispatch<React.SetStateAction<string[]>>;
  nodeType: string | undefined;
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
  Name?: string;
  selectable?: boolean;
  nodeType?: string;
  isBlocked?: boolean;
}

const ZoneForm = ({
  submitted,
  setSubmitted,
  selectedNodeKey,
  setSelectedNodeKey,
  editDia,
  getZone,
  setAddDia,
  setEditDia,
  isUpdate,
  setIsUpdate,
  zoneData,
  selectedSpaceKeys,
  setSelectedSpaceKeys,
  selectedSpaceNames,
  setSelectedSpaceNames,
  nodeType,
}: Params) => {
  // const [classificationCategory, setClassificationCategory] = useState<Node[]>([]);
  // const [classificationSpace, setClassificationSpace] = useState<Node[]>([]);
  // const [classificationStatus, setclassificationStatus] = useState<Node[]>([]);
  const auth = useAppSelector((state) => state.auth);
  const [realm, setRealm] = useState(auth.auth.realm);
  const { toast } = useToast();
  const { t } = useTranslation(["common"]);
  const [codeCategory, setCodeCategory] = useState("");
  // const [selectedKeysName, setSelectedKeysName] = useState<string[]>([]);
  const [uploadFiles, setUploadFiles] = useState<any>({});
  const [deleteFiles, setDeleteFiles] = useState<any[]>([]);
  const [data, setData] = useState<any>();

  const schema = yup.object({
    name: yup.string().required(t("This field is required")).max(50, t("This field accepts max 50 characters")),
    category: yup.string().required(t("This field is required")),
    code: editDia
      ? yup.string().max(50, t("This field accepts max 50 characters"))
      : yup.string().required(t("This field is required")).max(50, t("This field accepts max 50 characters")),
  });

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
    control,
    // reset,
    // formState,
    // formState: { isSubmitSuccessful },
  } = useForm({
    defaultValues: {
      siteName: realm,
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
      i.icon = "pi pi-fw pi-building";
      i.label = i.name || i.Name;
      if (i.nodeType === "Space") {
        i.selectable = true;
      } else {
        i.selectable = false;
      }

      if (i.name === "Zones") {
        i.icon = "pi pi-fw pi-star-fill";
      }
    }
  };

  const fixNodesClassification = (nodes: Node[]) => {
    if (!nodes || nodes.length === 0) {
      return;
    }
    for (let i of nodes) {
      fixNodesClassification(i.children);
      i.label = i.name;
      i.selectable = true;
    }
  };

  const getClassificationSpace = async () => {
    await ClassificationsService.findAllActiveByLabel({
      label: "FacilityZoneTypes",
    })
      .then((res) => {
        let temp = JSON.parse(JSON.stringify([res.data.root.children[0]] || []));
        fixNodesClassification(temp);
        // setClassificationSpace(temp);
      })
      .catch((err) => {
        toast?.current?.show({
          severity: "error",
          summary: t("Error"),
          detail: err.response ? err.response.data.message : err.message,
          life: 2000,
        });
      });
  };

  const getClassificationStatus = async () => {
    await ClassificationsService.findAllActiveByLabel({
      label: "FacilityZoneTypes",
    })
      .then((res) => {
        let temp = JSON.parse(JSON.stringify([res.data.root.children[0]] || []));
        fixNodesClassification(temp);
        temp[0].selectable = false;
        // setclassificationStatus(temp);
      })
      .catch((err) => {
        toast?.current?.show({
          severity: "error",
          summary: t("Error"),
          detail: err.response ? err.response.data.message : err.message,
          life: 2000,
        });
      });
  };

  const getClassificationCategory = async () => {
    await ClassificationsService.findAllActiveByLabel({
      label: "OmniClass34",
    })
      .then((res) => {
        let temp = JSON.parse(JSON.stringify([res.data.root.children[0]] || []));
        fixNodes(temp);
        // setClassificationCategory(temp);
      })
      .catch((err) => {
        toast?.current?.show({
          severity: "error",
          summary: t("Error"),
          detail: err.response ? err.response.data.message : err.message,
          life: 2000,
        });
      });
  };

  useEffect(() => {
    getClassificationCategory();
    getClassificationSpace();
    getClassificationStatus();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (submitted) {
      handleSubmit(onSubmit)();
    }
    setSubmitted(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [submitted]);

  useEffect(() => {
    if (isUpdate) {
      getNodeInfoForUpdate(selectedNodeKey);
    }
    setIsUpdate(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isUpdate]);

  useEffect(() => {
    watch((value, { name, type }) => console.log(value, name, type));
  }, [watch]);

  const getNodeInfoForUpdate = async (selectedNodeKey: string) => {
    await ZoneService.nodeInfo(selectedNodeKey)
      .then(async (res) => {
        await ClassificationsService.findClassificationByCodeAndLanguage(
          "FacilityZoneTypes",
          res.data[0]?._fields[0]?.properties?.category,
        ).then((clsf1) => {
          res.data[0]._fields[0].properties.category = clsf1.data?.key;
          setCodeCategory(clsf1.data?.code);
        });

        setData(res.data[0]._fields[0].properties);
      })
      .catch((err) => {
        toast?.current?.show({
          severity: "error",
          summary: "Error",
          detail: err.response ? err.response.data.message : err.message,
          life: 2000,
        });
      });
  };

  // const UploadAnyFile = (folderName: string, file: any) => {
  //   const url = env.VITE_API_MINIO + "file-upload/single";
  //   const formData = new FormData();

  //   formData.append("file", file);
  //   formData.append("realmName", realm);
  //   formData.append("folderName", folderName);

  //   return axios.post(url, formData);
  // };

  const onSubmit = (data: any) => {
    if (editDia === false) {
      let newNode: any = {};
      newNode = {
        name: data?.name,
        code: data?.code,
        tag: data?.tag,
        description: data?.description,
        category: codeCategory,
        spaceNames: `${selectedSpaceNames.toString().replaceAll(",", ", ")}` || "",
        nodeKeys: selectedSpaceKeys || [],
        credatedBy: data?.credatedBy,
        createdOn: data?.createdOn,
        externalSystem: data?.externalSystem,
        externalObject: data?.externalObject,
        images: data?.images,
        documents: data?.documents,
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

      ZoneService.createZone(formData)
        .then(async (res) => {
          toast?.current?.show({
            severity: "success",
            summary: t("Successful"),
            detail: t("Zone Created"),
            life: 3000,
          });
          // upload files

          // let temp = {} as any;
          // for (let item in uploadFiles) {
          //   temp[item] = [];
          //   for (let file of uploadFiles[item]) {
          //     if (file.isImage) {
          //       let resFile = await UploadAnyFile(
          //         res.data.key + "/" + item,
          //         file.file
          //       );
          //       delete resFile.data.message;
          //       temp[item].push({ ...resFile.data, main: file.main });
          //     } else {
          //       let resFile = await UploadAnyFile(
          //         res.data.key + "/" + item,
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

          // await ZoneService.update(res.data.id, { ...newNode, ...temp });

          // reset({ name: "", code: "", description: "", tag: [], category: "" });

          setSelectedNodeKey([]);
          // setCreateZone({} as Node);
          // setSelectedKeys([]);
          setSelectedSpaceKeys([]);
          setAddDia(false);
          getZone();
          // setSelectedKeysName([]);
          setSelectedSpaceNames([]);
        })
        .catch((err) => {
          toast?.current?.show({
            severity: "error",
            summary: "Error",
            detail: err.response ? err.response.data.message : err.message,
            life: 2000,
          });
        });
    } else {
      let updateNode: any = {};
      FacilityStructureService.nodeInfo(selectedNodeKey, nodeType)
        .then((res) => {
          updateNode = {
            name: data?.name,
            code: data?.code,
            tag: data?.tag,
            description: data?.description,
            // category: codeCategory,
            category: codeCategory,
            // spaceNames: `${selectedSpaceNames.toString().replaceAll(",", ", ")}` || "",
            spaceNames: res.data?.properties?.spaceNames.toString() || "",
            nodeKeys: res.data?.properties?.nodeKeys || [],
            createdBy: res.data?.properties?.createdBy || "",
            createdOn: res.data?.properties?.createdOn || "",
            externalSystem: res.data?.properties?.externalSystem || "",
            externalObject: res.data?.properties?.externalObject || "",
            images: data?.images,
            documents: data?.documents,
          };

          console.log("will be updated node: ", updateNode);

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

          ZoneService.update(res.data.id, formData)
            .then((res) => {
              toast?.current?.show({
                severity: "success",
                summary: t("Successful"),
                detail: t("Contact Updated"),
                life: 3000,
              });
              getZone();
            })
            .catch((err) => {
              toast?.current?.show({
                severity: "error",
                summary: t("Error"),
                detail: err.response ? err.response.data.message : err.message,
                life: 2000,
              });
            });
        })
        .catch((err) => {
          toast?.current?.show({
            severity: "error",
            summary: t("Error"),
            detail: err.response ? err.response.data.message : err.message,
            life: 2000,
          });
        });
      setEditDia(false);
      setCodeCategory("");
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
    <form id="Form">
      <TabView>
        <TabPanel header={t("Form")}>
          <div className="field" id="NameBox">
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

          <div className="field" id="CodeBox">
            <h5 style={{ marginBottom: "0.5em" }} id="CodeTitle">
              {t("Code")}
            </h5>
            <InputText
              id="CodeInputText"
              className="required"
              autoComplete="off"
              {...register("code")}
              style={{ width: "100%" }}
              defaultValue={data?.code || ""}
            />
            <p style={{ color: "red" }} id="CodeErrorMsg">
              {errors.code?.message}
            </p>
          </div>

          <div className="field structureChips" id="TagBox">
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
                    field.onChange({
                      target: { name: "tag", value: e.value },
                    });
                  }}
                  style={{ width: "100%" }}
                />
              )}
            />
          </div>
          <div className="field" id="DescriptionBox">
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
          </div>

          <div className="field" id="CategoryBox">
            <CustomFacilityTreeClassification
              fieldLabel="Category"
              name="category"
              placeholder="Select Category"
              setCode={setCodeCategory}
              control={control}
              errors={errors}
              data={data?.category}
              classificationLabel="FacilityZoneTypes"
              required="required"
            />
          </div>
        </TabPanel>
        <TabPanel header={t("Images")}>
          <div className="formgrid grid" id="ImagesGrid">
            <div className="field col-12" id="ImagesBox">
              <h5 style={{ marginBottom: "0.5em" }} id="ImagesTitle">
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
              <p style={{ color: "red" }} id="DocumentsErrorMsg">
                {errors.documents?.message}
              </p>
            </div>
          </div>
        </TabPanel>
      </TabView>
    </form>
  );
};

export default ZoneForm;
