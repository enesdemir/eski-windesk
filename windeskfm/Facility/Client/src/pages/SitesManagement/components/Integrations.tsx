import AdvancedTabView from "@/components/AdvancedTabView";
import React from "react";
import { useParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { HumanResourcesSettings } from "./FinancialInformationComponents/HumanResourcesSettings";
import { useSiteListQuery } from "@/graphql/queries/site/siteList.queries.general.hooks";

// Empty components for each tab
const Banka = () => <div>Banka entegrasyonu</div>;
const SanalPos = () => <div>Sanal POS entegrasyonu</div>;
const SayacOkuma = () => <div>Sayaç Okuma entegrasyonu</div>;
const SGK = () => <div>SGK entegrasyonu</div>;
const VergiDairesi = () => <div>Vergi Dairesi entegrasyonu</div>;
const Sms = () => <div>SMS entegrasyonu</div>;
const Eposta = () => <div>Eposta entegrasyonu</div>;
const Uygulamalar = () => <div>Uygulamalar entegrasyonu</div>;

export const Integrations = () => {
  const params = useParams();
  const siteId = params.id || "";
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
  return (
    <div className="tabview-demo">
      <AdvancedTabView
        panels={[
          { header: t("bank"), content: Banka },
          { header: t("virtualPos"), content: SanalPos },
          { header: t("meterReading"), content: SayacOkuma },
          { header: t("sgk"), content: () => HumanResourcesSettings({ siteListData }) },
          { header: t("taxOffice"), content: VergiDairesi },
          { header: t("sms"), content: Sms },
          { header: t("email"), content: Eposta },
          { header: t("applications"), content: Uygulamalar },
        ]}
      />
    </div>
  );
};
