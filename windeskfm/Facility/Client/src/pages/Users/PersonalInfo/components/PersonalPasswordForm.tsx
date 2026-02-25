import { yupResolver } from "@hookform/resolvers/yup";
import { Button } from "primereact/button";
import { Password } from "primereact/password";
import React, { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";
import * as yup from "yup";

import { useAppSelector } from "../../../../app/hook";
import useToast from "../../../../hooks/useToast";
import UsersService from "../../../../services/users";

const PersonalPasswordForm = () => {
  const { t } = useTranslation(["common"]);
  const [data, setData] = useState<any>();
  const { toast } = useToast();
  const auth = useAppSelector((state) => state.auth);
  const [userId, setUserId] = useState(auth.auth.id);

  const schema = yup.object({
    password: yup
      .string()
      .required(t("This field is required"))
      .min(6, t("This field accepts min 6 characters"))
      .max(12, t("This field accepts max 12 characters")),
    re_password: yup
      .string()
      .required(t("This field is required"))
      .oneOf([yup.ref("password"), null], t("Passwords must match")),
  });

  const {
    // register,
    handleSubmit,
    // watch,
    // reset,
    // setValue,
    formState: { errors },
    control,
  } = useForm({
    defaultValues: {
      ...data,
    },
    resolver: yupResolver(schema),
  });

  const onSubmit = (data: any) => {
    UsersService.updatePassword(userId as string, data)
      .then((res) => {
        toast?.current?.show({
          severity: "success",
          summary: t("Successful"),
          detail: t("Password Created"),
          life: 3000,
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
  };
  return (
    <>
      <form>
        <div className="field col-12 md:col-3">
          <h2></h2>
          <label className="required" style={{ marginBottom: "0.5em" }}>
            {t("Password")}
          </label>
          <Controller
            name="password"
            control={control}
            render={({ field }) => (
              <Password
                value={field.value}
                onChange={(e) => {
                  field.onChange(e.target.value);
                }}
                toggleMask
                style={{ width: "100%" }}
              />
            )}
          />
          <p style={{ color: "red" }}>{errors.password?.message}</p>
          <label className="required" style={{ marginBottom: "0.5em" }}>
            {t("Confirm Password")}
          </label>
          <Controller
            name="re_password"
            control={control}
            render={({ field }) => (
              <Password
                value={field.value}
                onChange={(e) => {
                  field.onChange(e.target.value);
                }}
                toggleMask
                style={{ width: "100%" }}
              />
            )}
          />
          <p style={{ color: "red" }}>{errors.re_password?.message}</p>
        </div>
      </form>
      <Button label={t("Save")} style={{ marginLeft: "1em" }} onClick={() => handleSubmit(onSubmit)()} />
    </>
  );
};

export default PersonalPasswordForm;
