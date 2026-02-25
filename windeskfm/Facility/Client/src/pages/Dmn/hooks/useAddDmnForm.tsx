import { yupResolver } from "@hookform/resolvers/yup";
import React, { useEffect } from "react";
import { useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";
import * as yup from "yup";

const useAddDmnForm = (createDmn: (data: any) => void, addDia: boolean) => {
  const { t } = useTranslation(["common"]);
  const schema = yup.object({
    name: yup.string().required(t("This field is required")),
  });

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm({
    defaultValues: {
      name: "",
    },
    resolver: yupResolver(schema),
  });

  useEffect(() => {
    reset({
      name: "",
    });
  }, [addDia]);

  const onSubmit = (data: any) => {
    let newNode: any = {};

    newNode = {
      name: data?.name,
    };

    createDmn(newNode);
  };

  return {
    t,
    register,
    handleSubmit,
    errors,
    onSubmit,
  };
};

export default useAddDmnForm;
