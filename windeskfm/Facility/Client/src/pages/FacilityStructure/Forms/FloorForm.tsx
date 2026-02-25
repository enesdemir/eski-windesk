import { yupResolver } from "@hookform/resolvers/yup";
import { Chips } from "primereact/chips";
import { InputText } from "primereact/inputtext";
import { ProgressSpinner } from "primereact/progressspinner";
import React, { useEffect, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";
import * as yup from "yup";

import CustomFacilityClassification from "../../../components/CustomFacilityClassification/CustomFacilityClassification";
import useToast from "../../../hooks/useToast";
import ClassificationsService from "../../../services/classifications";
import FacilityStructureService from "../../../services/facilitystructure";
import env from "@env";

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

const FloorForm = ({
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
  const [data, setData] = useState<any>();
  const { t } = useTranslation(["common"]);
  const { toast } = useToast();

  const schema = yup.object({
    name: yup.string().required(t("This field is required")).max(50, t("This field accepts max 50 characters")),
    category: yup.string().required(t("This field is required")),
    elevation: yup
      .number()
      .typeError(t("Elevation must be a number"))
      .nullable()
      .moreThan(-1, t("This field accepts min 0"))
      .transform((_, val) => (val !== "" ? Number(val) : null)),

    height: yup
      .number()
      .typeError(t("Height must be a number"))
      .nullable()
      .moreThan(-1, t("This field accepts min 0"))
      .transform((_, val) => (val !== "" ? Number(val) : null)),
  });

  const {
    register,
    handleSubmit,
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

  const getClassificationCategory = async () => {
    await ClassificationsService.findAllActiveByLabel({
      label: "FacilityFloorTypes",
    }).then((res) => {
      let temp = JSON.parse(JSON.stringify([res.data.root.children[0]] || []));
      fixNodes(temp);
    });
  };

  useEffect(() => {
    getClassificationCategory();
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
      getNodeInfoForUpdate(selectedNodeKey, [selectedFacilityType]);
    }
    setIsUpdate(false);
  }, [isUpdate]);

  const getNodeInfoForUpdate = (selectedNodeKey: string, selectedFacilityType: (string | undefined)[]) => {
    FacilityStructureService.nodeInfo(selectedNodeKey, selectedFacilityType)
      .then(async (res) => {
        let temp = {};
        await ClassificationsService.findClassificationByCodeAndLanguage(
          "FacilityFloorTypes",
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
        description: data?.description,
        nodeType: selectedFacilityType,
        elevation: data?.elevation || "",
        height: data?.height || "",
        category: codeCategory,
        isBMS: env.VITE_API_CUSTOMER_CODE === "IFM"
      };

      setLoading(true);
      FacilityStructureService.createStructure(selectedNodeKey, newNode)
        .then((res) => {
          toast?.current?.show({
            severity: "success",
            summary: t("Successful"),
            detail: t("Floor Created"),
            life: 3000,
          });
          // let newForm: any = {};
          // newForm = {
          //     referenceKey: formTypeId,
          // };
          // StructureWinformService.createForm(res.data.properties.key, newForm)
          //     .then((res) => {
          //     })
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
        });

      setAddDia(false);
      setSelectedFacilityType(undefined);
    } else {
      let updateNode: any = {};
      updateNode = {
        name: data?.name,
        tag: data?.tag,
        description: data?.description,
        nodeType: selectedFacilityType,
        elevation: data?.elevation,
        height: data?.height,
        category: codeCategory,
        isBMS: env.VITE_API_CUSTOMER_CODE === "IFM"
      };

      setLoading(true);
      FacilityStructureService.update(selectedNodeKey, updateNode, selectedFacilityType)
        .then((res) => {
          toast?.current?.show({
            severity: "success",
            summary: t("Successful"),
            detail: t("Floor Updated"),
            life: 3000,
          });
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
      setTimeout(() => {
        setEditDia(false);
      }, 1000);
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

      {/* <div className="field">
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
                                ClassificationsService.nodeInfo(e.value as string,["FacilityFloorTypes"])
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

      <div className="field" id="SelectCategoryBox">
        <CustomFacilityClassification
          fieldLabel="Category"
          name="category"
          placeholder="Select Category"
          setCode={setCodeCategory}
          control={control}
          errors={errors}
          data={data?.category}
          classificationLabel="FacilityFloorTypes"
          required="required"
        />
      </div>

      <div className="field" id="DescriptionBox">
        <h5 style={{ marginBottom: "0.5em" }} id="DescriptionTitle">
          {t("Description")}
        </h5>
        <InputText
          id="DescriptionInputText"
          autoComplete="off"
          defaultValue={data?.description || ""}
          {...register("description")}
          style={{ width: "100%" }}
        />
        <p style={{ color: "red" }} id="DescriptionErrorMsg">
          {errors.description?.message}
        </p>
      </div>

      <div className="field" id="ElevationBox">
        <h5 style={{ marginBottom: "0.5em" }} id="ElevationTitle">
          {t("Elevation")} (cm)
        </h5>
        <InputText
          id="ElevationInputText"
          autoComplete={"off"}
          defaultValue={data?.elevation}
          {...register("elevation")}
          style={{ width: "100%" }}
        />
        <p style={{ color: "red" }} id="ElevationErrorMsg">
          {errors.elevation?.message}
        </p>
      </div>

      <div className="field" id="HeightBox">
        <h5 style={{ marginBottom: "0.5em" }} id="HeightTitle">
          {t("Height")} (cm)
        </h5>
        <InputText
          id="HeightInputText"
          autoComplete={"off"}
          defaultValue={data?.height || ""}
          {...register("height")}
          style={{ width: "100%" }}
        />
        <p style={{ color: "red" }} id="HeightErrorMsg">
          {errors.height?.message}
        </p>
      </div>
    </form>
  );
};

export default FloorForm;
