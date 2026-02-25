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
import { useNavigate, useParams } from "react-router-dom";
import * as yup from "yup";
import env from '@env'

import CustomFacilityTreeClassification from "../../../components/CustomFacilityTreeClassification/CustomFacilityTreeClassification";
import ImageUploadComponent from "../../../components/FileUpload/ImageUpload/ImageUpload";
import useToast from "../../../hooks/useToast";
import ClassificationsService from "../../../services/classifications";
import FacilityStructureService from "../../../services/facilitystructure";
import JointSpaceService from "../../../services/jointSpace";
let language = localStorage.getItem("i18nextLng")?.toString();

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

interface FormNode {
  code: string;
  name: string;
  tag: string[];
  key: string;
  hasParent?: boolean;
  hasType?: boolean;
  isActive?: boolean;
  isDeleted?: boolean;
  label: string;
  children: FormNode[];
  _type?: string;
  formTypeId?: string;
  selectable?: boolean;
  _id: {
    low: string;
    high: string;
  };
  self_id: {
    low: string;
    high: string;
  };
  labelclass: string;
  icon?: string;
}

interface Params {
  submitted: boolean;
  setSubmitted: any;
  selectedNodeKey: string;
  selectedNodeKeys: string;
  setSelectedNodeKeys: React.Dispatch<React.SetStateAction<string[]>>;
  selectedSpaceKeys: string[];
  selectedKeysName: string[];
  editDia: boolean;
  getJointSpace: () => void;
  setAddDia: React.Dispatch<React.SetStateAction<boolean>>;
  setEditDia: React.Dispatch<React.SetStateAction<boolean>>;
  setSelectedSpaceKeys: React.Dispatch<React.SetStateAction<string[]>>;
  setSelectedKeysName: React.Dispatch<React.SetStateAction<string[]>>;
  setSelectedNodeKey: React.Dispatch<React.SetStateAction<string[]>>;
  isUpdate: boolean;
  setIsUpdate: React.Dispatch<React.SetStateAction<boolean>>;
  jointSpaceData: Node[];
  nodeType: string | undefined;
  loading: boolean;
  setLoading: React.Dispatch<React.SetStateAction<boolean>>;
}

const JointSpaceForm = ({
  submitted,
  setSubmitted,
  selectedNodeKey,
  selectedNodeKeys,
  setSelectedNodeKeys,
  selectedSpaceKeys,
  selectedKeysName,
  setSelectedKeysName,
  editDia,
  getJointSpace,
  setSelectedNodeKey,
  setAddDia,
  setEditDia,
  setSelectedSpaceKeys,
  isUpdate,
  setIsUpdate,
  jointSpaceData,
  nodeType,
  loading,
  setLoading,
}: Params) => {
  const [data, setData] = useState<any>();
  const [classificationSpace, setClassificationSpace] = useState<Node[]>([]);
  const [classificationUsage, setClassificationUsage] = useState<Node[]>([]);
  const [classificationStatus, setclassificationStatus] = useState<Node[]>([]);
  const [codeCategory, setCodeCategory] = useState("");
  const [codeUsage, setCodeUsage] = useState("");
  const [codeStatus, setCodeStatus] = useState("");
  const [formTypeId, setFormTypeId] = useState<any>(undefined);
  const [labels, setLabels] = useState<string[]>([]);
  const [isActive, setIsActive] = useState<boolean>(true);
  const { toast } = useToast();
  const [deleteFiles, setDeleteFiles] = useState<any[]>([]);
  const [uploadFiles, setUploadFiles] = useState<any>({});
  const { t } = useTranslation(["common"]);

  const schema = yup.object({
    name: yup.string().required(t("This field is required")).max(50, t("This field accepts max 50 characters")),
    code: editDia
      ? yup.string().max(50, t("This field accepts max 50 characters"))
      : yup.string().required(t("This field is required")).max(50, t("This field accepts max 50 characters")),
    architecturalCode: yup.string().max(50, t("This field accepts max 50 characters")),
    architecturalName: yup.string().max(50, t("This field accepts max 50 characters")),
    operatorCode: yup.string().max(50, t("This field accepts max 50 characters")),
    operatorName: yup.string().max(50, t("This field accepts max 50 characters")),
    description: yup.string().max(255, t("This field accepts max 255 characters")),
    roomTag: yup.array().max(50, t("This field accepts max 50 characters")),
    category: yup.string().required(t("This field is required")),
    usage: yup.string().required(t("This field is required")),
    status: yup.string().required(t("This field is required")),
    usableHeight: yup
      .number()
      .typeError(t("Usable Height must be a number"))
      .nullable()
      .moreThan(-1, t("This field accepts min 0"))
      .transform((_, val) => (val !== "" ? Number(val) : null)),
    grossArea: yup
      .number()
      .typeError(t("Gross Area must be a number"))
      .nullable()
      .moreThan(-1, t("This field accepts min 0"))
      .transform((_, val) => (val !== "" ? Number(val) : null)),
    netArea: yup
      .number()
      .typeError(t("Net Area must be a number"))
      .nullable()
      .moreThan(-1, t("This field accepts min 0"))
      .transform((_, val) => (val !== "" ? Number(val) : null)),
  });

  const {
    register,
    handleSubmit,
    // watch,
    reset,
    formState: { errors },
    control,
  } = useForm({
    defaultValues: {
      ...data,
      jointStartDate: editDia ? data?.jointStartDate : new Date(),
      jointEndDate: editDia ? data?.jointEndDate : "",
    },
    resolver: yupResolver(schema),
  });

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
      label: "OmniClass13",
    }).then((res) => {
      let temp = JSON.parse(JSON.stringify([res.data.root.children[0]] || []));
      fixNodesClassification(temp);
      setClassificationSpace(temp);
    });
  };

  const getClassificationUsage = async () => {
    await ClassificationsService.findAllActiveByLabel({
      label: "SpaceUsageType",
    }).then((res) => {
      let temp = JSON.parse(JSON.stringify([res.data.root.children[0]] || []));
      fixNodesClassification(temp);
      setClassificationUsage(temp);
    });
  };

  const getClassificationStatus = async () => {
    await ClassificationsService.findAllActiveByLabel({
      label: "FacilityStatus",
    }).then((res) => {
      let temp = JSON.parse(JSON.stringify([res.data.root.children[0]] || []));
      fixNodesClassification(temp);
      setclassificationStatus(temp);
    });
  };

  useEffect(() => {
    getClassificationSpace();
    getClassificationStatus();
    getClassificationUsage();
  }, []);

  useEffect(() => {
    if (submitted) {
      handleSubmit(onSubmit)();
    }
    setSubmitted(false);
  }, [submitted]);

  useEffect(() => {
    if (isUpdate) {
      getNodeInfoAndEdit(selectedNodeKey);
    }
    setIsUpdate(false);
  }, [isUpdate]);

  const getNodeInfoAndEdit = async (selectedNodeKey: string) => {
    await JointSpaceService.nodeInfo(selectedNodeKey)
      .then(async (res) => {
        await ClassificationsService.findClassificationByCodeAndLanguage(
          "OmniClass13",
          res.data[0]?._fields[0]?.properties?.category,
        ).then((clsf1) => {
          res.data[0]._fields[0].properties.category = clsf1.data?.key;
          setCodeCategory(clsf1.data?.code);
        });

        await ClassificationsService.findClassificationByCodeAndLanguage(
          "FacilityStatus",
          res.data[0]?._fields[0]?.properties?.status,
        ).then((clsf1) => {
          res.data[0]._fields[0].properties.status = clsf1.data?.key;
          setCodeStatus(clsf1.data?.code);
        });

        await ClassificationsService.findClassificationByCodeAndLanguage(
          "SpaceUsageType",
          res.data[0]?._fields[0]?.properties?.usage,
        )
          .then((clsf1) => {
            res.data[0]._fields[0].properties.usage = clsf1.data?.key;
            setCodeUsage(clsf1.data?.code);
          })
          .catch((err) => {
            console.log("errrrr", err);
          });

        setData(res.data[0]?._fields[0]?.properties);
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

  const onSubmit = (data: any) => {
    if (editDia === false) {
      let newNode: any = {};
      newNode = {
        architecturalName: data?.architecturalName,
        architecturalCode: data?.architecturalCode,
        name: data?.name, //selectedKeysName.toString().replaceAll(",", "-"),
        code: data?.code,
        // operatorName: data?.operatorName,
        // operatorCode: data?.operatorCode,
        tag: data?.tag,
        category: codeCategory,
        usage: codeUsage,
        status: codeStatus,
        description: data?.description,
        roomTag: data?.roomTag || [],
        usableHeight: data?.usableHeight || [],
        grossArea: data?.grossArea || [],
        netArea: data?.netArea || [],
        jointStartDate: data?.jointStartDate,
        jointEndDate: data?.jointEndDate,
        nodeKeys: selectedSpaceKeys || [],
        images: data?.images,
      };

      if (uploadFiles["images"]) {
        newNode.images = uploadFiles["images"];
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
      JointSpaceService.createJointSpace(formData)
        .then(async (res) => {
          toast?.current?.show({
            severity: "success",
            summary: t("Successful"),
            detail: t("Joint Space Created"),
            life: 3000,
          });

          setUploadFiles({});
          setSelectedSpaceKeys([]);
          setSelectedKeysName([]);
          setSelectedNodeKey([]);
          setSelectedNodeKeys([]);
          setAddDia(false);
          getJointSpace();
          setLoading(false);
        })
        .catch((err) => {
          toast?.current?.show({
            severity: "error",
            summary: t("Error"),
            detail: err.response ? err.response.data.message : err.message,
            life: 3000,
          });
          setUploadFiles({});
        });
    } else {
      let updateNode: any = {};
      FacilityStructureService.nodeInfo(selectedNodeKey, nodeType)
        .then((res) => {
          if (labels.length > 0) {
            updateNode = {
              architecturalName: data?.properties?.architecturalName,
              architecturalCode: data?.properties?.architecturalCode,
              name: data?.properties?.name, //selectedKeysName.toString().replaceAll(",", "-"),
              code: res.data?.properties?.code,
              // operatorName: data?.properties?.operatorName,
              // operatorCode: data?.properties?.operatorCode,
              tag: data?.properties?.tag,
              category: codeCategory,
              usage: codeUsage,
              status: codeStatus,
              description: data?.properties?.description,
              roomTag: data?.properties?.roomTag || [],
              usableHeight: data?.properties?.usableHeight || [],
              grossArea: data?.properties?.grossArea || [],
              netArea: data?.properties?.netArea || [],
              jointStartDate: data?.properties?.jointStartDate,
              jointEndDate: data?.properties?.jointEndDate || "",
              nodeKeys: res.data?.properties?.nodeKeys || [],
              labels: [labels[0]],
              formTypeId: formTypeId,
              isActive: isActive,
            };
          } else {
            updateNode = {
              architecturalName: data?.architecturalName,
              architecturalCode: data?.architecturalCode,
              name: data?.name, //selectedKeysName.toString().replaceAll(",", "-"),
              code: res.data?.properties?.code,
              operatorName: data?.operatorName,
              operatorCode: data?.operatorCode,
              tag: data?.tag,
              category: codeCategory,
              usage: codeUsage,
              status: codeStatus,
              description: data?.description,
              roomTag: data?.roomTag || [],
              usableHeight: data?.usableHeight || [],
              grossArea: data?.grossArea || [],
              netArea: data?.netArea || [],
              jointStartDate: data?.jointStartDate,
              jointEndDate: data?.jointEndDate || "",
              nodeKeys: res.data?.properties?.nodeKeys || [],
              formTypeId: formTypeId,
              isActive: isActive,
              images: data?.images,
            };
          }

          if (uploadFiles["images"]) {
            updateNode.newImages = uploadFiles["images"];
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
          JointSpaceService.update(res.data.id, formData)
            .then((res) => {
              toast?.current?.show({
                severity: "success",
                summary: t("Successful"),
                detail: t("Joint Space Updated"),
                life: 3000,
              });
              getJointSpace();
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
        })
        .catch((err) => {
          toast?.current?.show({
            severity: "error",
            summary: t("Error"),
            detail: err.response ? err.response.data.message : err.message,
            life: 3000,
          });
        });
      setEditDia(false);

      reset({
        name: "",
        code: "",
        architecturalCode: "",
        architecturalName: "",
        operatorName: "",
        operatorCode: "",
        tag: "",
        category: "",
        usage: "",
        status: "",
        description: "",
        roomTag: "",
        usableHeight: "",
        grossArea: "",
        netArea: "",
        jointStartDate: new Date(),
        jointEndDate: "",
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

  console.log(data, "data");
  return (
    <form id="Form">
      <TabView>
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

            <div className="field col-12 md:col-6" id="CodeBox">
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

            <div className="field col-12 md:col-6" id="ArchitecturalNameBox">
              <h5 style={{ marginBottom: "0.5em" }} id="ArchitecturalNameTitle">
                {t("Architectural Name")}
              </h5>
              <InputText
                id="ArchitecturalNameInputText"
                autoComplete="off"
                {...register("architecturalName")}
                style={{ width: "100%" }}
                defaultValue={data?.architecturalName || ""}
              />
              <p style={{ color: "red" }} id="ArchitecturalNameErrorMsg">
                {errors.architecturalName?.message}
              </p>
            </div>

            <div className="field col-12 md:col-6" id="ArchitecturalCodeBox">
              <h5 style={{ marginBottom: "0.5em" }} id="ArchitecturalCodeTitle">
                {t("Architectural Code")}
              </h5>
              <InputText
                id="ArchitecturalCodeInputText"
                autoComplete="off"
                {...register("architecturalCode")}
                style={{ width: "100%" }}
                defaultValue={data?.architecturalCode || ""}
              />
              <p style={{ color: "red" }} id="ArchitecturalCodeErrorMsg">
                {errors.architecturalCode?.message}
              </p>
            </div>

            {/* <div className="field col-12 md:col-3">
              <h5 style={{ marginBottom: "0.5em" }}>{t("Operator Name")}</h5>
              <InputText
                autoComplete="off"
                {...register("operatorName")}
                style={{ width: "100%" }}
                defaultValue={data?.operatorName || ""}
              />
              <p style={{ color: "red" }}>{errors.operatorName?.message}</p>
            </div>

            <div className="field col-12 md:col-3">
              <h5 style={{ marginBottom: "0.5em" }}>{t("Operator Code")}</h5>
              <InputText
                autoComplete="off"
                {...register("operatorCode")}
                style={{ width: "100%" }}
                defaultValue={data?.operatorCode || ""}
              />
              <p style={{ color: "red" }}>{errors.operatorCode?.message}</p>
            </div> */}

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
                  />
                )}
              />
              <p style={{ color: "red" }} id="TagErrorMsg">
                {errors.tag?.message}
              </p>
            </div>

            <div className="field col-12 md:col-6" id="CategoryBox">
              <CustomFacilityTreeClassification
                fieldLabel="Category"
                name="category"
                placeholder="Select Category"
                setCode={setCodeCategory}
                control={control}
                errors={errors}
                data={data?.category}
                classificationLabel="OmniClass13"
                required="required"
              />
            </div>

            <div className="field col-12 md:col-6" id="UsageBox">
              <CustomFacilityTreeClassification
                fieldLabel="Usage"
                name="usage"
                placeholder="Select Usage"
                setCode={setCodeUsage}
                control={control}
                errors={errors}
                data={data?.usage}
                classificationLabel="SpaceUsageType"
                required="required"
              />
            </div>

            <div className="field col-12 md:col-6" id="StatusBox">
              <CustomFacilityTreeClassification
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

            <div className="field col-12 md:col-6 structureChips" id="RoomTagBox">
              <h5 style={{ marginBottom: "0.5em" }} id="RoomTagTitle">
                {t("Room Tag")}
              </h5>
              <Controller
                defaultValue={data?.roomTag || []}
                name="roomTag"
                control={control}
                render={({ field }) => (
                  <Chips
                    id="RoomTagChips"
                    value={field.value}
                    onChange={(e) => {
                      field.onChange(e.value);
                    }}
                    style={{ width: "100%" }}
                  />
                )}
              />
              <p style={{ color: "red" }} id="RoomTagErrorMsg">
                {errors.roomTag?.message}
              </p>
            </div>

            <div className="field col-12 md:col-6" id="UsableHeightBox">
              <h5 style={{ marginBottom: "0.5em" }} id="UsableHeightTitle">
                {t("Usable Height")}
              </h5>
              <InputText
                id="UsableHeightInputText"
                autoComplete="off"
                {...register("usableHeight")}
                style={{ width: "100%" }}
                defaultValue={data?.usableHeight || ""}
              />
              <p style={{ color: "red" }} id="UsableHeightErrorMsg">
                {errors.usableHeight?.message}
              </p>
            </div>

            <div className="field col-12 md:col-6" id="GrossAreaBox">
              <h5 style={{ marginBottom: "0.5em" }} id="GrossAreaTitle">
                {t("Gross Area")}
              </h5>
              <InputText
                id="GrossAreaInputText"
                autoComplete="off"
                {...register("grossArea")}
                style={{ width: "100%" }}
                defaultValue={data?.grossArea || ""}
              />
              <p style={{ color: "red" }} id="GrossAreaErrorMsg">
                {errors.grossArea?.message}
              </p>
            </div>

            <div className="field col-12 md:col-6" id="NetAreaBox">
              <h5 style={{ marginBottom: "0.5em" }} id="NetAreaTitle">
                {t("Net Area")}
              </h5>
              <InputText
                id="NetAreaInputText"
                autoComplete="off"
                {...register("netArea")}
                style={{ width: "100%" }}
                defaultValue={data?.netArea || ""}
              />
              <p style={{ color: "red" }} id="NetAreaErrorMsg">
                {errors.netArea?.message}
              </p>
            </div>

            <div className="field col-12 md:col-6" id="JointStartDateBox">
              <h5 style={{ marginBottom: "0.5em" }} id="JointStartDateTitle">
                {t("Joint Start Date")}
              </h5>
              <Controller
                defaultValue={new Date(data?.jointStartDate) || ""}
                name="jointStartDate"
                control={control}
                render={({ field }) => (
                  <Calendar
                    id="JointStartDateCalendar"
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
              <p style={{ color: "red" }} id="JointStartDateErrorMsg">
                {errors.jointStartDate?.message}
              </p>
            </div>

            <div className="field col-12 md:col-6" id="JointEndDateBox">
              <h5 style={{ marginBottom: "0.5em" }} id="JointStartDateTitle">
                {t("Joint End Date")}
              </h5>
              <Controller
                defaultValue={data?.jointEndDate ? new Date(data?.jointEndDate) : ""}
                name="jointEndDate"
                control={control}
                render={({ field }) => (
                  <Calendar
                    id="JointStartDateCalendar"
                    dateFormat="dd/mm/yy"
                    value={field.value}
                    showIcon
                    locale={language}
                    style={{ width: "100%" }}
                    onChange={(e) => {
                      field.onChange(e.value);
                    }}
                  />
                )}
              />
              <p style={{ color: "red" }} id="JointStartDateErrorMsg">
                {errors.jointEndDate?.message}
              </p>
            </div>
          </div>
        </TabPanel>
        <TabPanel header={t("Images")}>
          <div className="formgrid grid" id="FormGrid">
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
      </TabView>
    </form>
  );
};

export default JointSpaceForm;
