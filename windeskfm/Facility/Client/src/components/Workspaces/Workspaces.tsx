import { TreeSelect } from "primereact/treeselect";
import React, { useEffect, useState } from "react";
import { Controller } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { Node } from "../../interfaces/node";
import UserClassificationService from "@/services/userclassifications";
import { Dropdown } from "primereact/dropdown";
import { MultiSelect } from "primereact/multiselect";
import { useWorkSpaceByIdQuery } from "@/graphql/queries/workorder/workSpaces.queries.general.hooks";
interface Params {
  fieldLabel: string;
  name: string;
  placeholder: string;
  control: any;
  errors: any;
  data?: any;
  className?: string;
  required?: string;
  onChange?: (selectedValues: any) => void;
  disabled?: boolean;
}

const CustomWorkSpace = ({
  fieldLabel,
  name,
  placeholder,
  control,
  errors,
  data,
  className,
  required,
  onChange,
  disabled = false,
}: Params) => {
  const { t } = useTranslation(["common"]);

  const {
    data: workspaceData,
    loading,
    error,
  } = useWorkSpaceByIdQuery({
    variables: {
      where: { isDeleted: false },
    },
  });
  useEffect(() => {}, []);

  return (
    <>
      <h5 className={className} style={{ marginBottom: "0.5em" }}>
        {t(fieldLabel)}
      </h5>
      <Controller
        defaultValue={data || ""}
        name={name}
        control={control}
        render={({ field }) => (
          <MultiSelect
            value={field.value}
            options={workspaceData?.workSpaces.map((item) => {
              return {
                label: item.name,
                value: item.id,
              };
            })}
            onChange={(e) => {
              field.onChange(e.value);
              if (onChange) {
                onChange(
                  e.value.map((val: any) => ({
                    value: val,
                    label: workspaceData?.workSpaces.find((item) => item.id === val)?.name,
                  })),
                );
              }
            }}
            placeholder={placeholder}
            multiple
            style={{ width: "100%" }}
            className={required}
            disabled={disabled}
          />
        )}
      />
      <p style={{ color: "red" }}>{errors.workspace?.message}</p>
    </>
  );
};
export default CustomWorkSpace;
