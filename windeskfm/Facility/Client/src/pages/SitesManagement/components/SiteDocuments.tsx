import React from "react";
import { useParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { useSearchParams } from "react-router-dom";
import AdvancedTabView from "@/components/AdvancedTabView";
import { ResolutionBooks } from "./SiteDocumentsComponents/ResolutionBooks";
import { ManagementPlans } from "./SiteDocumentsComponents/ManagementPlans";
import { SitePlans } from "./SiteDocumentsComponents/SitePlans";
import { AuditRecords } from "./SiteDocumentsComponents/AuditRecords";
import { MobileAppFinancialReports } from "./SiteDocumentsComponents/MobileAppFinancialReports";

export const SiteDocuments = () => {
  const params = useParams();
  const siteId = params.id || "";
  const [searchParams] = useSearchParams();

  const { t } = useTranslation(["common"]);

  return (
    <div className="tabview-demo">
      <AdvancedTabView
        panels={[
          {
            header: t("Resolution Books"),
            content: ResolutionBooks,
            props: {
              selectedId: searchParams.get("id"),
              selectedType: searchParams.get("type"),
            },
          },
          {
            header: t("Management Plans"),
            content: ManagementPlans,
            props: {
              selectedId: searchParams.get("id"),
              selectedType: searchParams.get("type"),
            },
          },
          {
            header: t("Site Plans"),
            content: SitePlans,
            props: {
              selectedId: searchParams.get("id"),
              selectedType: searchParams.get("type"),
            },
          },
          {
            header: t("Audit Records"),
            content: AuditRecords,
            props: {
              selectedId: searchParams.get("id"),
              selectedType: searchParams.get("type"),
            },
          },
          {
            header: t("Mobile App Financial Reports"),
            content: MobileAppFinancialReports,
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
