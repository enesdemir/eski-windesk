import { yupResolver } from "@hookform/resolvers/yup";
import { Chips } from "primereact/chips";
import { InputText } from "primereact/inputtext";
import { ProgressSpinner } from "primereact/progressspinner";
import { TabPanel, TabView } from "primereact/tabview";
import React, { useEffect, useState } from "react";
import { Controller, useForm, useFieldArray } from "react-hook-form";
import { useTranslation } from "react-i18next";
import * as yup from "yup";
import { RadioButton } from "primereact/radiobutton";
import { useAppSelector } from "../../../app/hook";
import CustomFacilityClassification from "../../../components/CustomFacilityClassification/CustomFacilityClassification";
import CustomFacilityTreeClassification from "../../../components/CustomFacilityTreeClassification/CustomFacilityTreeClassification";
import useToast from "../../../hooks/useToast";
import ClassificationsService from "../../../services/classifications";
import FacilityStructureService from "../../../services/facilitystructure";
import ImageUploadComponent from "./FileUpload/ImageUpload/ImageUpload";
import env from "@env";
import { Button } from "primereact/button";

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

interface Node {
  cantDeleted: boolean;
  children: Node[];
  description: string;
  phoneNumbers: string[];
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
}

const SpaceForm = ({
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
  setLoading,
}: Params) => {
  const [codeCategory, setCodeCategory] = useState("");
  const [codeStatus, setCodeStatus] = useState("");
  const [codeSpacePriority, setCodeSpacePriority] = useState("");
  const [canRent, setCanRent] = useState(false);
  const [deleteFiles, setDeleteFiles] = useState<any[]>([]);
  const [uploadFiles, setUploadFiles] = useState<any>({});
  const { toast } = useToast();
  const [data, setData] = useState<any>();
  const { t } = useTranslation(["common"]);

  const canRentArr: any = [
    { name: t("Yes"), key: "1", val: true },
    { name: t("No"), key: "0", val: false },
  ];

  const schema = yup.object({
    name: yup.string().required(t("This field is required")).max(50, t("This field accepts max 50 characters")),
    code: yup.string().required(t("This field is required")).max(50, t("This field accepts max 50 characters")),
    architecturalCode: yup.string().max(50, t("This field accepts max 50 characters")),
    architecturalName: yup.string().max(50, t("This field accepts max 50 characters")),
    operatorCode: yup.string().max(50, t("This field accepts max 50 characters")),
    operatorName: yup.string().max(50, t("This field accepts max 50 characters")),
    description: yup.string().max(255, t("This field accepts max 255 characters")),
    phoneNumbers: yup.array().of(
      yup.object({
        value: yup.string().max(11, t("This field accepts max 11 characters")),
      }),
    ),
    roomTag: yup.array().max(50, t("This field accepts max 50 characters")),
    category: yup.string().required(t("This field is required")),
    canRent: yup.boolean().required(t("This field is required")),
    status: yup.string().required(t("This field is required")),
    spacePriority: yup.string().required(t("This field is required")),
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
    watch,
    formState: { errors },
    control,
    reset,
  } = useForm<any>({
    defaultValues: {
      phoneNumbers: [{ value: "" }],
    },
    resolver: yupResolver(schema),
  });

  const {
    fields: phoneFields,
    append: appendPhone,
    remove: removePhone,
  } = useFieldArray({
    control,
    name: "phoneNumbers",
  });

  useEffect(() => {
    if (phoneFields.length === 0) {
      appendPhone({ value: "" });
    }
  }, [phoneFields.length, appendPhone]);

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
        await ClassificationsService.findClassificationByCodeAndLanguage("OmniClass13", res.data.properties.category)
          .then(async (clsf1) => {
            setCodeCategory(res.data.properties.category);
            res.data.properties.category = await clsf1.data.key;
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

        await ClassificationsService.findClassificationByCodeAndLanguage(
          "SpacePriority",
          res.data.properties.spacePriority,
        )
          .then(async (clsf2) => {
            setCodeSpacePriority(res.data.properties.spacePriority);
            res.data.properties.spacePriority = await clsf2.data.key;
            temp = res.data.properties;
            // setData(res.data.properties);
          })
          .catch((err) => {
            setData(res.data.properties);
          });

        // Tekil phoneNumber varsa düzenleme için diziye dönüştür
        if ((temp as any).phoneNumber && !(temp as any).phoneNumbers) {
          (temp as any).phoneNumbers = [(temp as any).phoneNumber];
        }
        setData(temp);
        reset({
          ...temp,
          phoneNumbers:
            (temp as any).phoneNumbers && (temp as any).phoneNumbers.length > 0
              ? (temp as any).phoneNumbers.map((p: string) => ({ value: p }))
              : [{ value: "" }],
        });
      })
      .catch((err) => {
        toast?.current?.show({
          severity: "error",
          summary: "Error",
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
        code: data?.code,
        name: data?.name,
        architecturalName: data?.architecturalName,
        category: codeCategory,
        m2: data?.m2,
        canRent: data?.canRent,
        tag: data?.tag,
        images: data?.images,
        status: codeStatus,
        spacePriority: codeSpacePriority,
        nodeType: selectedFacilityType,
        architecturalCode: data?.architecturalCode,
        description: data?.description,
        phoneNumbers: Array.isArray(data?.phoneNumbers)
          ? (data.phoneNumbers as { value: string }[]).map((p) => p?.value ?? "")
          : [],
        usableHeight: data?.usableHeight,
        grossArea: data?.grossArea,
        netArea: data?.netArea,
        roomTag: data?.roomTag,
        isBMS: env.VITE_API_CUSTOMER_CODE === "IFM",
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
      FacilityStructureService.createStructure(selectedNodeKey, formData)
        .then(async (res) => {
          toast?.current?.show({
            severity: "success",
            summary: t("Successful"),
            detail: t("Space Created"),
            life: 3000,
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
          // await FacilityStructureService.update(res.data.properties.key, {
          //   ...newNode,
          //   ...temp,
          // }, selectedFacilityType);
          setUploadFiles({});
          getFacilityStructure(res.data.properties.key);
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
        code: data?.code,
        name: data?.name,
        architecturalName: data?.architecturalName,
        category: codeCategory,
        m2: data?.m2,
        canRent: data?.canRent,
        tag: data?.tag,
        images: data?.images,
        status: codeStatus,
        spacePriority: codeSpacePriority,
        nodeType: selectedFacilityType,
        architecturalCode: data?.architecturalCode,
        description: data?.description,
        phoneNumbers: Array.isArray(data?.phoneNumbers)
          ? (data.phoneNumbers as { value: string }[]).map((p) => p?.value ?? "")
          : [],
        usableHeight: data?.usableHeight,
        grossArea: data?.grossArea,
        netArea: data?.netArea,
        roomTag: data?.roomTag,
        isBMS: env.VITE_API_CUSTOMER_CODE === "IFM",
      };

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
      FacilityStructureService.update(selectedNodeKey, formData, selectedFacilityType)
        .then(async (res) => {
          toast?.current?.show({
            severity: "success",
            summary: t("Successful"),
            detail: t("Space Updated"),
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
          //   // let urlIndex = temp.findIndex((item: any) => item === "172.30.99.120:9000")
          //   let urlIndex = temp.findIndex((item: any) => item === "ifm");
          //   let temp2 = temp.slice(urlIndex + 1);

          //   await DeleteAnyFile("ifm", temp2.join("/"));
          //   // await DeleteAnyFile(temp2[0], temp2.slice(1).join("/"))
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

            <div className="field col-12 md:col-6" id="CodeBox">
              <h5 className="required" style={{ marginBottom: "0.5em" }} id="CodeTitle">
                {t("Code")}
              </h5>
              <InputText
                id="NameInputText"
                className="required"
                autoComplete="off"
                {...register("code")}
                style={{ width: "100%" }}
                defaultValue={data?.code || ""}
                // disabled={editDia}
                //readOnly={editDia}
              />
              <p style={{ color: "red" }} id="NameErrorMsg">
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

            <div className="field col-12 md:col-6" id="SelectCategoryBox">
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

            <div className="field col-12 md:col-6" id="SelectStatusBox">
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

            <div className="field col-12 md:col-6" id="SelectSpacePriorityBox">
              <CustomFacilityClassification
                fieldLabel="SpacePriority"
                name="spacePriority"
                placeholder="Select Space Priority"
                setCode={setCodeSpacePriority}
                control={control}
                errors={errors}
                data={data?.spacePriority}
                classificationLabel="SpacePriority"
                required="required"
              />
            </div>

            <div className="field col-12 md:col-6">
              <h5 style={{ marginBottom: "0.5em" }}>{t("Phone Numbers")}</h5>

              {(() => {
                const phones = (watch("phoneNumbers") as { value: string }[]) || [];
                return phones.map((_: any, index: number) => (
                  <div key={index} style={{ display: "flex", gap: "8px", marginBottom: "8px", alignItems: "center" }}>
                    <div style={{ flex: 1 }}>
                      <InputText
                        autoComplete="off"
                        {...register(`phoneNumbers.${index}.value`)}
                        style={{ width: "100%" }}
                      />
                      <p style={{ color: "red", marginTop: 4 }}>
                        {Array.isArray(errors.phoneNumbers) && (errors.phoneNumbers as any)[index]?.value?.message}
                      </p>
                    </div>

                    <Button
                      type="button"
                      icon="pi pi-minus"
                      className="p-button-danger p-button-rounded p-button-outlined"
                      disabled={phones.length <= 1}
                      onClick={() => removePhone(index)}
                    />
                  </div>
                ));
              })()}

              <div style={{ textAlign: "right" }}>
                <Button
                  type="button"
                  icon="pi pi-plus"
                  className="p-button-rounded p-button-outlined"
                  onClick={() => appendPhone({ value: "" })}
                />
              </div>
            </div>

            <div className="field col-12 md:col-6">
              <h5 style={{ marginBottom: "0.5em" }}>{t("Can Rent")}</h5>
              <Controller
                control={control}
                name="canRent"
                defaultValue={data?.canRent || false}
                render={({ field: { onChange, ...props } }) =>
                  canRentArr.map((option: any, index: any) => (
                    <span key={index}>
                      <RadioButton
                        className={index == 1 ? "ml-3" : ""}
                        key={index}
                        {...props}
                        onChange={(e) => {
                          setCanRent(e.value);
                          onChange(e.value);
                        }}
                        value={option.val}
                        checked={props.value === option.val}
                      />
                      <span className="ml-2">{option.name}</span>
                    </span>
                  ))
                }
              />
              <p style={{ color: "red" }}>{errors.fifoLifo?.message}</p>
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
      </TabView>
    </form>
  );
};

export default SpaceForm;
