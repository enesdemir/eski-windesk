import React from "react";
import { useTranslation } from "react-i18next";
import { useSearchParams } from "react-router-dom";
import { SiteManagementInfo } from "@/pages/SitesManagement/components/SiteManagementInfo";
import { FinancialInformation } from "@/pages/SitesManagement/components/FinancialInformation";
import { SiteFacilityStructure } from "@/pages/SitesManagement/components/SiteFacilityStructure";
import { SiteDocuments } from "@/pages/SitesManagement/components/SiteDocuments";
import { Integrations } from "@/pages/SitesManagement/components/Integrations";
import { ServiceProviders } from "@/pages/SitesManagement/components/FinancialInformationComponents/ServiceProviders";
import { Budget } from "@/pages/SitesManagement/components/Budget";
import AdvancedTabView from "@/components/AdvancedTabView";
import { CompanyDetail } from "./components/CompanyDetail";
import { CompanyBankAccount } from "./components/CompanyBankAccount";
import { CompanyContactPerson } from "./forms/CompanyContactPerson";
import { CompanyBankAccountTable } from "./components/CompanyBankAccountTable";
import { CompanyContactPersonTable } from "./components/CompanyContactPersonTable";

const CompanyDetailPage = React.forwardRef(() => {
  const { t } = useTranslation(["common"]);
  const [searchParams] = useSearchParams();

  return (
    <div className="tabview-demo">
      <h2 style={{ fontWeight: "lighter" }}>
        <span style={{ fontWeight: "bold" }}>{searchParams.get("VKN_TCKN")}</span>
      </h2>
      {/* {searchParams.get("id")} */}

      <div className="card">
        <AdvancedTabView
          panels={[
            {
              header: t("Company Detail"),
              content: CompanyDetail,
              props: {
                uid: searchParams.get("uid"),
              },
            },
            {
              header: t("Company Bank Account"),
              content: CompanyBankAccountTable,
              props: {
                uid: searchParams.get("uid"),
              },
            },
            {
              header: t("Company Contact Person"),
              content: CompanyContactPersonTable,
              props: {
                uid: searchParams.get("uid"),
              },
            },
          ]}
        />
      </div>
    </div>
  );
});

export default CompanyDetailPage;
