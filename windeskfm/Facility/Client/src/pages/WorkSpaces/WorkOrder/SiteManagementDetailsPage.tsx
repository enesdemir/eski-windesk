import React from "react";
import { useTranslation } from "react-i18next";
import { useSearchParams } from "react-router-dom";

import { DocumentsTable } from "./components";
import AdvancedTabView from "../../../components/AdvancedTabView";
import { WorkorderResourcesPanel } from "./components/WorkorderResourcesPanel";
import DmnPage from "@/pages/Dmn/DmnPage";
import { SiteManagementInfo } from "@/pages/SitesManagement/components/SiteManagementInfo";
import { FinancialInformation } from "@/pages/SitesManagement/components/FinancialInformation";
import { SiteFacilityStructure } from "@/pages/SitesManagement/components/SiteFacilityStructure";
import { SiteServices } from "@/pages/SitesManagement/components/SiteServices";
import { SiteDocuments } from "@/pages/SitesManagement/components/SiteDocuments";
import { WSUsersTable } from "../WSUsers/WSUsersTable/WSUsersTable";
import { Integrations } from "@/pages/SitesManagement/components/Integrations";
import { ServiceProviders } from "@/pages/SitesManagement/components/FinancialInformationComponents/ServiceProviders";
// import { Budget } from "@/pages/SitesManagement/components/Budget";

const SiteManagementDetailsPage = React.forwardRef(() => {
  const { t } = useTranslation(["common"]);
  const [searchParams] = useSearchParams();

  return (
    <div className="tabview-demo">
      <h2 style={{ fontWeight: "lighter" }}>
        <span style={{ fontWeight: "bold" }}>{searchParams.get("name")}</span>
      </h2>
      {/* {searchParams.get("id")} */}

      <div className="card">
        <AdvancedTabView
          panels={[
            {
              header: t("Facility Structure"),
              content: SiteFacilityStructure,
              props: {
                selectedId: searchParams.get("id"),
                selectedType: searchParams.get("type"),
              },
            },
            {
              header: t("Site Administration Info"),
              content: SiteManagementInfo,
              props: {
                selectedId: searchParams.get("id"),
                selectedType: searchParams.get("type"),
              },
            },
            // {
            //   header: t("Facility Structure"),
            //   content: WorkorderResourcesPanel,
            //   props: {
            //     selectedId: searchParams.get("id"),
            //     selectedType: searchParams.get("type"),
            //   },
            // },

            {
              header: t("Financial Information"),
              content: FinancialInformation,
              props: {
                selectedId: searchParams.get("id"),
                selectedType: searchParams.get("type"),
              },
            },
            {
              header: t("Service Providers"),
              content: ServiceProviders,
              props: {
                selectedId: searchParams.get("id"),
                selectedType: searchParams.get("type"),
              },
            },
            {
              header: t("Documents"),
              content: SiteDocuments,
              props: {
                selectedId: searchParams.get("id"),
                selectedType: searchParams.get("type"),
              },
            },
            {
              header: t("Integration Accounts"),
              content: Integrations,
              props: {
                selectedId: searchParams.get("id"),
                selectedType: searchParams.get("type"),
              },
            },
            // {
            //   header: t("Budget"),
            //   content: Budget,
            //   props: {
            //     selectedWorkspaceId: searchParams.get("id"),
            //   },
            // },
            {
              header: t("Users"),
              content: WSUsersTable,
              props: {
                selectedWorkspaceId: searchParams.get("id"),
              },
            },
          ]}
        />
      </div>
    </div>
  );
});

export default SiteManagementDetailsPage;
