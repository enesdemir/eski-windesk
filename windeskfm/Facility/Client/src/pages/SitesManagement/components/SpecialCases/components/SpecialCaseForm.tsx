import { yupResolver } from "@hookform/resolvers/yup";
import React, { useEffect, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";
import * as yup from "yup";

import { useAppSelector } from "@/app/hook";
import useToast from "@hooks/useToast";
import { FormDropdown, FormRadioGroup } from "@/components/FormComponents/FormField";

const SpecialCaseForm = () => {
  const { toast } = useToast();
  const { t } = useTranslation(["common"]);
  const [data, setData] = useState<any>();
  const language = useAppSelector((state) => state.language.language);

  const schema = yup.object({
    name: yup.string().required(t("This field is required")).max(100, t("This field accepts max 100 characters")),
    category: yup.string().required(t("This field is required")),
    timezone: yup.string().required(t("This field is required")),
  });

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
    control,
    reset,
  } = useForm({
    defaultValues: {
      ...data,
    },
    resolver: yupResolver(schema),
  });

  const onSubmit = async (data: any) => {};

  const specialStatusOptions = [
    { name: t("Include"), code: "include" },
    { name: t("Do not include"), code: "dontInclude" },
  ];


  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <div className="formgrid grid">
        <FormDropdown
            label={t("")}
            name="selectedOption"
            control={control}
            // error={errors.bankName}
            required
            options={[]}
            colSize="col-12"
            placeholder={t("Select")}
          />
          <FormRadioGroup 
            label={t("Enforcement Proceedings Status")}
            name="specialStatus"
            control={control}
            options={specialStatusOptions}
            // error={errors.category}
            required
            colSize="col-12"
          />


      </div>
    </form>
  );
};

export default SpecialCaseForm;
