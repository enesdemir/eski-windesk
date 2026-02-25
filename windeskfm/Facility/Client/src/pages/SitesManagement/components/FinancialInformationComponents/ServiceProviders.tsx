import { useSiteListQuery } from "@/graphql/queries/site/siteList.queries.general.hooks";
import React from "react";
import { useParams, useSearchParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import AdvancedTabView from "@/components/AdvancedTabView";
import { Subscriptions } from "./Supscriptions";
import { ContractedCompaniesPage } from "../ContractedCompanies/ContractedCompaniesPage";

export const ServiceProviders = () => {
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

  return (
    <div className="tabview-demo">
      <AdvancedTabView
        panels={[
          {
            header: t("Contracted Companies"),
            content: () => ContractedCompaniesPage({siteListData}),
            props: {
              selectedId: searchParams.get("id"),
              selectedType: searchParams.get("type"),
            },
          },

          {
            header: t("Subscriptions"),
            content: Subscriptions,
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
