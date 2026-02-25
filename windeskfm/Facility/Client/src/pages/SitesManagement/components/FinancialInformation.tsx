import AdvancedTabView from "@/components/AdvancedTabView";
import React from "react";
import { useParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { useSearchParams } from "react-router-dom";
import { FinanceSettings } from "./FinancialInformationComponents/FinanceSettings";

import { BankAccounts } from "./FinancialInformationComponents/BankAccounts";
import { HumanResourcesSettings } from "./FinancialInformationComponents/HumanResourcesSettings";
import { useSiteListQuery } from "@/graphql/queries/site/siteList.queries.general.hooks";
import { SpecialCasesPage } from "./SpecialCases/SpecialCasesPage";
import { DeductionAccounts } from "./FinancialInformationComponents/DeductionAccounts";
import { TransactionSettings } from "./FinancialInformationComponents/TransactionSettings";

export const FinancialInformation = () => {
  const params = useParams();
  const siteId = params.id || "";
  const [searchParams] = useSearchParams();

  const { t } = useTranslation(["common"]);

  const {
    data: siteListData,
    loading: siteListLoading,
    error: siteListError,
  } = useSiteListQuery({
    variables: {
      where: {
        workSpace_ALL: {
          referenceId: siteId || "",
        },
      },
    },
  });

  console.log("siteListData", siteListData);

  return (
    <div className="tabview-demo">
      <AdvancedTabView
        panels={[
          {
            header: t("Bank Accounts"),
            content: BankAccounts,
            props: {
              selectedId: searchParams.get("id"),
              selectedType: searchParams.get("type"),
            },
          },
          {
            header: t("Transaction Settings"),
            content: () => TransactionSettings({ siteListData }),
            props: {
              siteId: siteId,
              selectedId: searchParams.get("id"),
              selectedType: searchParams.get("type"),
            },
          },
          {
            header: t("Deduction Accounts"),
            content: () => DeductionAccounts({ siteListData }),
            props: {
              siteId: siteId,
              selectedId: searchParams.get("id"),
              selectedType: searchParams.get("type"),
            },
          },
          {
            header: t("Administration Settings"),
            content: () => FinanceSettings({ siteListData }),
            props: {
              selectedId: searchParams.get("id"),
              selectedType: searchParams.get("type"),
            },
          },
        ]}
      />
    </div>
  );
};
