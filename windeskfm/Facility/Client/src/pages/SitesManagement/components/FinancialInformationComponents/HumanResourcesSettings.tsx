import { ProgressSpinner } from "primereact/progressspinner";
import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import * as yup from "yup";
import { Controller, useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import { FormInputText, FormRadioGroup } from "@/components/FormComponents/FormField";
import { useTranslation } from "react-i18next";
import { Button } from "primereact/button";
import { InputText } from "primereact/inputtext";
import { useHumanResourcesSettingsQuery } from "@/graphql/queries/site/site.queries.general.hooks";
import useToast from "@/hooks/useToast";
import { useCreateHumanResourcesSettingsMutation, useUpdateHumanResourcesSettingsMutation } from "@/graphql/mutations/site/site.mutation.general.hooks";
import { HumanSettingData } from "./types/types";

interface Params {
  siteListData: any;
}

export const HumanResourcesSettings = ({ siteListData }: Params) => {
  const params = useParams();
  const [data, setData] = useState<any>();
  const { t } = useTranslation(["common"]);
  const { toast } = useToast();

  const schema = yup.object({
    ssgmRegistrationNo: yup.string().required(t("SSGM Registration No is required")),
  });
  const {
    handleSubmit,
    formState: { errors },
    control,
    reset,
    setValue,
    register,
  } = useForm<HumanSettingData>({
    resolver: yupResolver(schema),
    defaultValues: {
      ...data,
    },
  });

   const { data: humanResourceSettingsData, loading: humanResourceLoading, error } = useHumanResourcesSettingsQuery({
     variables: {
        where: {
          Site_SOME: {
            uid: siteListData?.sites?.[0]?.uid || "",
          },
        }
     },
   });

  
  useEffect(() => {
    if (humanResourceSettingsData && humanResourceSettingsData?.humanResourcesSettings.length > 0) {
      const humanResourceData = humanResourceSettingsData?.humanResourcesSettings[0];
      if (humanResourceData) {
       setValue("sgkUserName", humanResourceData.sgkUserName || "");
        setValue("sgkPassword", humanResourceData.sgkPassword || "");
        setValue("ssgmRegistrationNo", humanResourceData.ssgmRegistrationNo || "");
        setValue("bordroPlusCompanyCode", humanResourceData.bordroPlusCompanyCode || "");
      }
    }
  }, [humanResourceSettingsData, setValue]);

   const [createHumanResourcesSettingsMutation, {  }] = useCreateHumanResourcesSettingsMutation();
  
    const [updateHumanResourcesSettingsMutation, { }] = useUpdateHumanResourcesSettingsMutation();
   
  const onSubmit = (formData: any) => {
    if(humanResourceSettingsData && humanResourceSettingsData?.humanResourcesSettings?.length > 0) {
    const humanResourceSettingInput = {
      sgkUserName: formData.sgkUserName,
      sgkPassword: formData.sgkPassword,
      ssgmRegistrationNo: formData.ssgmRegistrationNo,
      bordroPlusCompanyCode: formData.bordroPlusCompanyCode,

    }
    const humanResourceDataId = humanResourceSettingsData.humanResourcesSettings[0].id;
   
    updateHumanResourcesSettingsMutation({
      variables: 
      {
        where: {
          uid: humanResourceDataId
        }, 
      update: humanResourceSettingInput
    }
    })
      .then((response) => {
        toast.current?.show({
          severity: "success",
          summary: t("Success"),
          detail: t("Human Resource Settings Updated"),
        });
      })
      .catch((error) => {
        toast.current?.show({
          severity: "error",
          summary: t("Error"),
          detail: t("Human Resource Settings Could Not Be Updated", error.message),
        });
      });
  }else{
    const humanResourceSettingInput = {
      sgkUserName: formData.sgkUserName,
      sgkPassword: formData.sgkPassword,
      ssgmRegistrationNo: formData.ssgmRegistrationNo,
      bordroPlusCompanyCode: formData.bordroPlusCompanyCode,
      Site: {
        connect: [
          {
            where: {
              node: {
                uid: siteListData?.sites?.[0]?.uid || "",
              },
            },
          },
        ],
      },
    };

    createHumanResourcesSettingsMutation({ variables: { input: [humanResourceSettingInput ]} })
      .then((response) => {
        toast.current?.show({
          severity: "success",
          summary: t("Success"),
          detail: t("Human Resource Settings Created"),
        });
      })
      .catch((error) => {
        toast.current?.show({
          severity: "error",
          summary: t("Error"),
          detail: t("Human Resource Settings Could Not Be Created", error.message),
        });
      });



  }
   
  };

  return (
    <>
      {humanResourceLoading ? (
        <div className="form-spinner" id="SpinnerBox">
          <ProgressSpinner />
        </div>
      ) : (
        <form onSubmit={handleSubmit(onSubmit)}>
          <div className="formgrid grid">
            <FormInputText
              label={t("SGK User Name")}
              name="sgkUserName"
              control={control}
              colSize="col-6"
              type="text"
            />
            <FormInputText label={t("SGK Password")} name="sgkPassword" control={control} type="text" colSize="col-6" />

            <div className="field col-12 md:col-6">
              <h6 className="required" style={{ marginBottom: "0.5em" }}>
                {t("SSGM Registration No (Workplace Number)")}
              </h6>
              <InputText
                className="required p-inputtext-sm"
                autoComplete="off"
                {...register("ssgmRegistrationNo")}
                style={{ width: "100%" }}
                defaultValue={data?.ssgmRegistrationNo || ""}
              />
              <p style={{ color: "red" }}>{errors.ssgmRegistrationNo?.message}</p>
            </div>

            <FormInputText
              label={t("Bordro Plus Company Code")}
              name="bordroPlusCompanyCode"
              control={control}
              colSize="col-6"
            />
          </div>
          <div className="field col-12 md:col-12" style={{ textAlign: "right" }}>
            <Button> {t("Save")} </Button>
          </div>
        </form>
      )}
    </>
  );
};
