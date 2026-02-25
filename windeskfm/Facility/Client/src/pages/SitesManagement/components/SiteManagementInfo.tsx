import React, { useEffect } from "react";
import { useParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { useSearchParams } from "react-router-dom";
import AdvancedTabView from "@/components/AdvancedTabView";
import { AdministrationInfo } from "./AdministrationInfo";
import { useSiteListQuery } from "@/graphql/queries/site/siteList.queries.general.hooks";
import { BussinessInformation } from "./BussinessInformation";
import { SigningAuthorities } from "./FinancialInformationComponents/SigningAuthorities";
import { SiteDirectory } from "./SiteDirectory";

export const SiteManagementInfo = () => {
  const params = useParams();
  const siteId = params.id || "";
  const [searchParams] = useSearchParams();

  const { t } = useTranslation(["common"]);
  const {
    data: siteListData,
    loading: siteListLoading,
    error: siteListErr,
    refetch: siteListRefetch,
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
          {
            header: t("Administration Info"),
            content: AdministrationInfo,
            props: {
              siteListData,
              siteListLoading,
              siteListRefetch,
              selectedId: searchParams.get("id"),
              selectedType: searchParams.get("type"),
            },
          },
          {
            header: t("Business Information"),
            content: BussinessInformation,
            props: {
              siteListData,
              selectedId: searchParams.get("id"),
              selectedType: searchParams.get("type"),
            },
          },
          {
            header: t("Site Directory"),
            content: SiteDirectory,
            props: {
              siteId,
              siteListData,
              selectedId: searchParams.get("id"),
              selectedType: searchParams.get("type"),
            },
          },
          {
            header: t("Signing Authorities"),
            content: SigningAuthorities,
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
