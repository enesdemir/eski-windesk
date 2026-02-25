import { Dropdown } from "primereact/dropdown";
import React, { useMemo } from "react";
import { Controller } from "react-hook-form";
import { useTranslation } from "react-i18next";

import { useAppSelector } from "@/app/hook";
import useToast from "@/hooks/useToast";
import { SlaPenaltyEquationsQuery } from "@/graphql/types/workorder.generalTypes";
import { useSlaPenaltyEquationsQuery } from "@/graphql/queries/workorder/slaPenaltyEquation.general.hooks";

interface Params {
  fieldLabel: string;
  name: string;
  placeholder: string;
  control: any;
  errors: any;
  className?: string;
  isDisabled?: boolean;
  required?: string;
  formulaType?: string; 
}

const CustomSLAFormulas = ({
  fieldLabel,
  name,
  placeholder,
  control,
  errors,
  className,
  isDisabled,
  required,
  formulaType
}: Params) => {
  const { toast } = useToast();
  const auth = useAppSelector((state) => state.auth);
  const { t } = useTranslation(["common"]);

  const { data, loading, error } = useSlaPenaltyEquationsQuery({
    variables: {
      where: {
        isDeleted: false,
        isCanceled: false,
        formulaType: formulaType
    },
  }
  });

  const mappedData = (data: SlaPenaltyEquationsQuery) => {
    if (!data?.slaPenaltyEquations.length) return [];

    const formulas= data.slaPenaltyEquations.map((formula) => {
      return {
        id: formula.id,
        name: formula.name,
      };
    });
    return formulas;
  };

  const memoizedData = useMemo(() => (data ? mappedData(data) : []), [data]);

  return (
    <>
      <h5 className={className} style={{ marginBottom: "0.5em" }}>
        {t(fieldLabel)}
      </h5>
      <Controller
        name={name}
        control={control}
        render={({ field }) => (
          <Dropdown
            value={field.value}
            className={required}
            options={memoizedData || []}
            optionLabel="name"
            optionValue="id"
            onChange={(e) => {
              field.onChange(e.value);
            }}
            filter
            placeholder={t(placeholder)}
            style={{ width: "100%" }}
            disabled={isDisabled ? isDisabled : false}
            showClear
            emptyMessage={t("No Data Found")}
          />
        )}
      />
      <p style={{ color: "red" }}>{errors[name]?.message}</p>
    </>
  );
};

export default CustomSLAFormulas;
