import { yupResolver } from "@hookform/resolvers/yup";
import { Chips } from "primereact/chips";
import { InputText } from "primereact/inputtext";
import { ProgressSpinner } from "primereact/progressspinner";
import React, { useEffect, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";
import * as yup from "yup";
import env from "@env";
import useToast from "../../../hooks/useToast";
import FacilityStructureService from "../../../services/facilitystructure";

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

const BlockForm = ({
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
  const [data, setData] = useState<any>();
  const { t } = useTranslation(["common"]);
  const { toast } = useToast();

  const schema = yup.object({
    name: yup.string().required(t("This field is required")).max(50, t("This field accepts max 50 characters")),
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
      .then((res) => {
        setData(res.data.properties);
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
        projectName: data?.projectName,
        nodeType: selectedFacilityType,
        isBMS: env.VITE_API_CUSTOMER_CODE === "IFM"
      };

      setLoading(true);
      FacilityStructureService.createStructure(selectedNodeKey, newNode)
        .then((res) => {
          toast?.current?.show({
            severity: "success",
            summary: t("Successful"),
            detail: t("Block Created"),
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
          setLoading(false);
        });

      setAddDia(false);
      setSelectedFacilityType(undefined);
    } else {
      let updateNode: any = {};
      updateNode = {
        name: data?.name,
        tag: data?.tag,
        description: data?.description,
        projectName: data?.projectName,
        nodeType: selectedFacilityType,
        isBMS: env.VITE_API_CUSTOMER_CODE === "IFM"
      };

      setLoading(true);
      FacilityStructureService.update(selectedNodeKey, updateNode, selectedFacilityType)
        .then((res) => {
          toast?.current?.show({
            severity: "success",
            summary: t("Successful"),
            detail: t("Block Updated"),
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

      <div className="field structureChips" id="TagBox">
        <h5 style={{ marginBottom: "0.5em" }} id="TagTitle">
          {t("Tag")}
        </h5>
        <Controller
          defaultValue={data?.tag}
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
    </form>
  );
};

export default BlockForm;
