import { FormCalendar, FormInputText, FormRadioGroup } from "@/components/FormComponents/FormField";
import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { useForm, Controller } from "react-hook-form";
import * as yup from "yup";
import { useTranslation } from "react-i18next";
import { FinanceSettingData } from "./types/types";
import { yupResolver } from "@hookform/resolvers/yup";
import { Button } from "primereact/button";
import useToast from "@/hooks/useToast";
import { useFinanceSettingsQuery } from "@/graphql/queries/site/site.queries.general.hooks";

import { ProgressSpinner } from "primereact/progressspinner";
import {
  useCreateFinanceSettingsMutation,
  useUpdateFinanceSettingsMutation,
} from "@/graphql/mutations/site/site.mutation.general.hooks";

interface Params {
  siteListData: any;
}

export const FinanceSettings = ({ siteListData }: Params) => {
  const { t } = useTranslation(["common"]);
  const params = useParams();

  const [data, setData] = useState<any>();
  const { toast } = useToast();

  const schema = yup.object({});

  const {
    handleSubmit,
    formState: { errors },
    control,
    reset,
    setValue,
  } = useForm<FinanceSettingData>({
    resolver: yupResolver(schema),
    defaultValues: {
      ...data,
    },
  });

  const { data: financeSettingsData, loading: financeSettingsDataLoading } = useFinanceSettingsQuery({
    variables: {
      where: {
        Site_SOME: {
          uid: siteListData?.sites?.[0]?.uid || "",
        },
      },
    },
  });

  useEffect(() => {
    if (financeSettingsData && financeSettingsData?.financeSettings?.length > 0) {
      const financeData = financeSettingsData.financeSettings[0];
      if (financeData) {
        setValue("contractStartDate", financeData.contractStartDate ? new Date(financeData.contractStartDate) : null);
        setValue("contractEndDate", financeData.contractEndDate ? new Date(financeData.contractEndDate) : null);
        setValue("onlineTaxUserName", financeData.onlineTaxUserName || "");
        setValue("onlineTaxPassword", financeData.onlineTaxPassword || "");
        setValue("eyLogoServiceCustomerCode", financeData.eyLogoServiceCustomerCode || "");
        setValue("eyLogoDebtCustomerCode", financeData.eyLogoDebtCustomerCode || "");
        setValue("cizgiSiteId", financeData.cizgiSiteId || "");
        setValue("withholdingTaxStatus", financeData.withholdingTaxStatus || "no");
      }
    }
  }, [financeSettingsData, setValue]);

  const [createFinanceSettingsMutation, {}] = useCreateFinanceSettingsMutation();
  const [updateFinanceSettingsMutation, {}] = useUpdateFinanceSettingsMutation();

  const onSubmit = (formData: FinanceSettingData) => {
    if (financeSettingsData && financeSettingsData?.financeSettings?.length > 0) {
      const financeSettingInput = {
        contractStartDate: formData.contractStartDate ? formData.contractStartDate.toISOString() : null,
        contractEndDate: formData.contractEndDate ? formData.contractEndDate.toISOString() : null,
        onlineTaxUserName: formData.onlineTaxUserName,
        onlineTaxPassword: formData.onlineTaxPassword,
        eyLogoServiceCustomerCode: formData.eyLogoServiceCustomerCode,
        eyLogoDebtCustomerCode: formData.eyLogoDebtCustomerCode,
        cizgiSiteId: formData.cizgiSiteId,
        withholdingTaxStatus: formData.withholdingTaxStatus,
      };
      const financeId = financeSettingsData.financeSettings[0].uid;
      updateFinanceSettingsMutation({ variables: { where: { uid: financeId }, update: financeSettingInput } })
        .then(() => {
          toast.current?.show({
            severity: "success",
            summary: t("Success"),
            detail: t("Finance Settings Updated"),
          });
        })
        .catch((error) => {
          toast.current?.show({
            severity: "error",
            summary: t("Error"),
            detail: t("Finance Settings Could Not Be Updated", error.message),
          });
        });
    } else {
      const financeSettingInput = {
        contractStartDate: formData.contractStartDate ? formData.contractStartDate.toISOString() : null,
        contractEndDate: formData.contractEndDate ? formData.contractEndDate.toISOString() : null,
        onlineTaxUserName: formData.onlineTaxUserName,
        onlineTaxPassword: formData.onlineTaxPassword,
        eyLogoServiceCustomerCode: formData.eyLogoServiceCustomerCode,
        eyLogoDebtCustomerCode: formData.eyLogoDebtCustomerCode,
        cizgiSiteId: formData.cizgiSiteId,
        withholdingTaxStatus: formData.withholdingTaxStatus,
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

      createFinanceSettingsMutation({ variables: { input: [financeSettingInput] } })
        .then(() => {
          toast.current?.show({
            severity: "success",
            summary: t("Success"),
            detail: t("Finance Settings Saved"),
          });
        })
        .catch((error) => {
          toast.current?.show({
            severity: "error",
            summary: t("Error"),
            detail: t("Finance Settings Could Not Be Saved", error.message),
          });
        });
    }
  };

  return (
    <>
      {financeSettingsDataLoading ? (
        <div className="form-spinner" id="SpinnerBox">
          <ProgressSpinner />
        </div>
      ) : (
        <form onSubmit={handleSubmit(onSubmit)}>
          <div className="formgrid grid">
            <FormCalendar label={t("Contract Start Date")} name="contractStartDate" control={control} colSize="col-6" />
            <FormCalendar label={t("Contract End Date")} name="contractEndDate" control={control} colSize="col-6" />
            <FormInputText
              label={t("Online Tax Office Username")}
              name="onlineTaxUserName"
              control={control}
              colSize="col-6"
            />
            <FormInputText
              label={t("Online Tax Office Password")}
              name="onlineTaxPassword"
              control={control}
              type="text"
              colSize="col-6"
            />

            <FormInputText
              label={t("Service Customer Code")}
              name="eyLogoDebtCustomerCode"
              control={control}
              colSize="col-6"
            />
            <FormInputText
              label={t("Debt Customer Code")}
              name="eyLogoServiceCustomerCode"
              control={control}
              colSize="col-6"
            />
            <FormInputText label={t("Payroll Integration ID")} name="cizgiSiteId" control={control} colSize="col-6" />
            <FormRadioGroup
              label={t("Withholding Tax Status")}
              name="withholdingTaxStatus"
              control={control}
              options={[
                { name: t("No"), code: "no" },
                { name: t("Yes (Monthly)"), code: "yes-monthly" },
                { name: t("Yes (3 Months)"), code: "yes-3quarterly" },
              ]}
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
