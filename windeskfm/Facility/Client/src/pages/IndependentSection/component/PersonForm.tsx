import React, { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import * as yup from "yup";
import { yupResolver } from "@hookform/resolvers/yup";
import { useTranslation } from "react-i18next";
import { useAppSelector } from "@/app/hook";
import { InputText } from "primereact/inputtext";
import { SignumGeneralDialog } from "@/components/SignumComponents/SignumGeneralDialog";
import { useCreatePersonMutation } from "@/graphql/mutations/site/createPerson.mutation.hooks";
import useToast from "@/hooks/useToast";
import axios from "axios";
import { validateTurkishIdentityNumber, validateTurkishTaxNumber } from "@/utils/validation.utils";

interface PersonFormProps {
  selectedPeriod: any;
  isDialogOpen: boolean;
  setIsDialogOpen: (open: boolean) => void;
  onRefetchTables?: () => void;
  personType: "owner" | "occupant";
  onClose?: any;
}

export const PersonForm = ({
  selectedPeriod,
  isDialogOpen,
  setIsDialogOpen,
  onRefetchTables,
  personType,
  onClose,
}: PersonFormProps) => {
  const { t } = useTranslation(["common"]);
  const [data, setData] = useState<any>();
  const language = useAppSelector((state) => state.language.language);
  const auth = useAppSelector((state) => state.auth);
  const [token, setToken] = useState(auth.auth.token);
  const [clearFlag, setClearFlag] = useState(false);

  const schema = yup.object({
    tckn: yup
      .string()
      .required(t("This field is required"))
      .test("tckn", t("Invalid TCKN format"), (value) => {
        if (!value) return true; // Let required validation handle empty values
        return validateTurkishIdentityNumber(value);
      }),
    firstName: yup.string().required(t("This field is required")).max(50, t("This field accepts max 50 characters")),
    lastName: yup.string().required(t("This field is required")).max(50, t("This field accepts max 50 characters")),
    email: yup.string().email(t("Please enter a valid email")).nullable(),
    phone: yup
      .string()
      .required(t("This field is required"))
      .matches(/^90[0-9]{10}$/, t("Phone number must start with 90 and be 12 digits total"))
      .max(12, t("Phone number must be 12 digits")),
  });

  const {
    register,
    handleSubmit,
    watch,
    reset,
    setValue,
    formState: { errors },
    clearErrors,
    control,
    trigger,
  } = useForm({
    defaultValues: {
      ...data,
    },
    resolver: yupResolver(schema),
  });

  const [createPersonMutation, { data: personData, loading, error }] = useCreatePersonMutation();
  const { toast } = useToast();

  const today = new Date();

  function normalizePhoneTR(value: string): string {
    const digits = (value || "").replace(/\D/g, "");
    let normalized = digits.startsWith("90") ? digits : `90${digits}`;
    if (!normalized.startsWith("90")) normalized = `90${normalized}`;
    if (normalized.length > 12) normalized = normalized.slice(0, 12);
    return normalized;
  }
  const handleDefaultUser = async (e: any) => {
    await axios
      .post(
        process.env.VITE_API_USER + "user/get/user/detail",
        {
          username: e.target.value,
        },
        {
          headers: {
            "content-type": "application/json",
            Authorization: "Bearer " + token,
          },
        },
      )
      .then((response) => {
        if (response && response.data && response.data.length > 0) {
          const userData = response.data[0];
          setValue("firstName", userData.firstName || "");
          setValue("lastName", userData.lastName || "");
          setValue("email", userData.email || "");

          if (userData.firstName) setValue("firstNameDisabled", true);
          if (userData.lastName) setValue("lastNameDisabled", true);
          if (userData.email) setValue("emailDisabled", true);
          setClearFlag(true);
        }
      });
  };

  const onSubmit = async (data: any) => {
    try {
      await createPersonMutation({
        variables: {
          input: {
            TCKN: data.tckn,
            firstName: data.firstName,
            lastName: data.lastName,
            email: data.email,
            phone: data.phone,
            periodUid: selectedPeriod?.uid,
          },
        },
      });

      setIsDialogOpen(false);

      onClose(true);
      if (onRefetchTables) {
        onRefetchTables();
      }

      const successMessage = personType === "owner" ? t("New Owner Created") : t("New Occupant Created");

      toast.current?.show({
        severity: "success",
        summary: successMessage,
        detail: t(""),
      });
    } catch (error: any) {
      error?.graphQLErrors?.[0]?.message ?? error?.message ?? String(error);

      toast.current?.show({
        severity: "error",
        summary: error.message || t("There was an error"),
        detail: t(""),
      });
    }
  };

  const dialogTitle = personType === "owner" ? t("Add Owner") : t("Add Occupant");

  return (
    <form id="ClientComponentForm">
      <SignumGeneralDialog
        show={isDialogOpen}
        onHide={() => {
          setIsDialogOpen(false);
          onClose && onClose();
        }}
        title={dialogTitle}
        dialogStyle={{ width: "60vw" }}
        handleSubmit={() => {
          handleSubmit(onSubmit)();
        }}
        submitButtonLoading={loading}
      >
        <div className="formgrid grid" id="ClientComponentFormGrid">
          <div className="field col-6 md:col-6">
            <h5
              className="text-sm font-medium line-height-1"
              style={{ marginBottom: "0.5em" }}
              id="ClientComponentFormInstallationDateTitle"
            >
              {t("TCKN")}
            </h5>
            <InputText
              className="required p-inputtext-sm"
              {...register("tckn", {
                onChange: (e) => {
                  setValue("firstNameDisabled", false);
                  setValue("lastNameDisabled", false);
                  setValue("emailDisabled", false);
                  if (clearFlag) {
                    setValue("firstName", "");
                    setValue("lastName", "");
                    setValue("email", "");

                    setClearFlag(false);
                  }

                  clearErrors("tckn");
                  if (e.target.value.length > 0) trigger("tckn");

                  if (validateTurkishIdentityNumber(e.target.value)) handleDefaultUser(e);
                },
              })}
              autoComplete="off"
              style={{ width: "100%" }}
            />
            <p style={{ color: "red" }}>{errors.tckn?.message}</p>
          </div>
          <div className="field col-6 md:col-6">
            <h5
              className="text-sm font-medium line-height-1"
              style={{ marginBottom: "0.5em" }}
              id="ClientComponentFormFirstNameTitle"
            >
              {t("First Name")}
            </h5>
            <InputText
              className="required p-inputtext-sm"
              autoComplete="off"
              {...register("firstName")}
              disabled={watch("firstNameDisabled") === true}
              style={{ width: "100%" }}
            />
            <p style={{ color: "red" }}>{errors.firstName?.message}</p>
          </div>
          <div className="field col-6 md:col-6">
            <h5
              className="text-sm font-medium line-height-1"
              style={{ marginBottom: "0.5em" }}
              id="ClientComponentFormLastNameTitle"
            >
              {t("Last Name")}
            </h5>
            <InputText
              className="required p-inputtext-sm"
              autoComplete="off"
              {...register("lastName")}
              disabled={watch("lastNameDisabled") === true}
              style={{ width: "100%" }}
            />
            <p style={{ color: "red" }}>{errors.lastName?.message}</p>
          </div>
          <div className="field col-6 md:col-6">
            <h5
              className="text-sm font-medium line-height-1"
              style={{ marginBottom: "0.5em" }}
              id="ClientComponentFormInstallationDateTitle"
            >
              {t("Email")}
            </h5>
            <InputText
              className="required p-inputtext-sm"
              autoComplete="off"
              {...register("email")}
              disabled={watch("emailDisabled") === true}
              style={{ width: "100%" }}
            />
            <p style={{ color: "red" }}>{errors.email?.message}</p>
          </div>
          <div className="field col-6 md:col-6">
            <h5
              className="text-sm font-medium line-height-1"
              style={{ marginBottom: "0.5em" }}
              id="ClientComponentFormPhoneTitle"
            >
              {t("Phone")}
            </h5>
            <Controller
              control={control}
              name="phone"
              render={({ field: { value, onChange, onBlur, ref } }) => (
                <InputText
                  className="required p-inputtext-sm"
                  autoComplete="off"
                  placeholder="905397635561"
                  value={value || ""}
                  onChange={(e) => onChange(normalizePhoneTR(e.target.value))}
                  onBlur={(e) => onChange(normalizePhoneTR(e.target.value))}
                  ref={ref}
                  style={{ width: "100%" }}
                />
              )}
            />
            <small className="text-color-secondary">{t("Format: 905xxxxxxxxx (TR)" as any)}</small>
            <p style={{ color: "red" }}>{errors.phone?.message}</p>
          </div>
        </div>
      </SignumGeneralDialog>
    </form>
  );
};
