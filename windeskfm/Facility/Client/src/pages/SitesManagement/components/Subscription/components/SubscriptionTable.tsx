import React, { useState, useEffect } from "react";
import { useTranslation } from "react-i18next";
import { SignumToolbar } from "@/components/SignumComponents";
import { useLazyParams } from "@/hooks/useLazyParams";
import { ILazyParams, ITableProps } from "@/interfaces/signumTable";
import SignumTable from "@/components/SignumTable/SignumTable";
import useTable from "@/hooks/useTable";
import { columns } from "./subscription.column";
import { SortDirection } from "@/Enums/Common/common.enum";
import { useQuery, useMutation } from "@apollo/client";
import { GET_SUBSCRIPTION_LIST } from "@/graphql/queries/site/subscriptionList.queries.general";
import { UPDATe_SITE_SUBSCRIPTION } from "@/graphql/mutations/site/updateSiteSubscription.mutation.general";
import { useSiteListQuery } from "@/graphql/queries/site/siteList.queries.general.hooks";

interface SubscriptionTableProps {
  siteId: string;
  onAddClick: () => void;
  onRefetchChange?: (refetch: () => void) => void;
  onEdit?: (data: any) => void;
}

export const SubscriptionTable = ({ siteId, onAddClick, onRefetchChange, onEdit }: SubscriptionTableProps) => {
  const { t } = useTranslation(["common"]);
  const [selectedItem, setSelectedItem] = useState<any>({});
  const { lazyParams, setLazyParams } = useLazyParams({ sortFieldParams: "type", sortTypeParams: "ASC" });

  // Mutation for update/delete operations
  const [updateSubscription, { loading: updateLoading }] = useMutation(UPDATe_SITE_SUBSCRIPTION);

  // Get site data first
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

  // Set currentSiteId after site data is loaded
  const currentSiteId = siteListData?.sites?.[0]?.uid || siteId;
  const isSiteDataReady = !siteListLoading && !siteListError && !!currentSiteId;

  const handleEdit = (rowData: any) => {
    if (onEdit && rowData._rawData) {
      onEdit(rowData._rawData);
    }
  };

  const handleDelete = async () => {
    try {
      await updateSubscription({
        variables: {
          where: {
            id: selectedItem.id,
          },
          update: {
            isDeleted: true,
          },
        },
      });

      // Refresh table after successful delete
      tableContext?.refetch();
    } catch (error) {
      console.error("Error deleting subscription:", error);
    }
  };

  const tableProps: ITableProps = {
    lazy: true,
    paginator: true,
    removableSort: true,
    actionColumns: {
      show: true,
      setSelectedItem: setSelectedItem,
      handleEdit: handleEdit,
      handleDelete: handleDelete,
    },
    isGeneralSearch: true,
  };

  const useSubscriptionQuery = ({ variables, options }: any) => {
    const result = useQuery(GET_SUBSCRIPTION_LIST, {
      variables: {
        where: {
          ...variables?.where,
        },
        ...variables?.options,
      },
      skip: !isSiteDataReady,
      ...options,
    });
    return result;
  };

  const subscriptionMapper = (queryResult: any) => {
    console.log("Query Result:", queryResult);
    const subscriptions = queryResult?.siteSubscriptions || [];
    console.log("Subscriptions:", subscriptions);

    if (!subscriptions.length) {
      console.log("No subscriptions found, returning empty data");
      return { data: [], totalCount: 0 };
    }

    const mappedData = subscriptions.map((subscription: any) => ({
      id: subscription.id,
      type: subscription.type || "",
      institution: subscription.institution || "",
      subscriptionOwner: subscription.subscriptionOwner || "",
      building: subscription.building || "",
      description: subscription.description || "",
      operationNumber: subscription.operationNumber || "",
      customerNumber: subscription.customerNumber || "",
      contractNumber: subscription.contractNumber || "",
      meterNumber: subscription.meterNumber || "",
      subscriptionStartDate: subscription.subscriptionStartDate
        ? new Date(subscription.subscriptionStartDate).toLocaleDateString("tr-TR")
        : "",
      subscriptionEndDate: subscription.subscriptionEndDate
        ? new Date(subscription.subscriptionEndDate).toLocaleDateString("tr-TR")
        : "",
      status: subscription.isDeleted ? t("Closed") : t("Active"),
      _rawData: subscription,
    }));

    return {
      data: mappedData,
      totalCount: subscriptions.length,
    };
  };

  const tableContext = useTable({
    columns,
    dataMapper: subscriptionMapper,
    query: useSubscriptionQuery,
    queryContext: {
      variables: {
        where: {
          isDeleted: false,
          Site_SINGLE: {
            uid: currentSiteId,
          },
        },
      },
    },
    onOptions: (params: ILazyParams) => {
      return {
        options: {
          limit: params.rows,
          offset: params.first,
          sort: [
            params.sortField !== null
              ? {
                  [`${params.sortField}`]: params.sortOrder === 1 ? SortDirection.Asc : SortDirection.Desc,
                }
              : {},
          ],
        },
      };
    },
    onGlobalFilter: (searchValue: string, searchField: string[]) => {
      if (!searchValue) return {};

      return {
        where: {
          OR: searchField.map((field) => ({
            [field]: {
              CONTAINS: searchValue,
              MODE: "insensitive",
            },
          })),
        },
      };
    },
    lazyParams,
    setLazyParams,
    tableProps,
  });

  // Send refetch function to parent
  useEffect(() => {
    if (onRefetchChange && tableContext?.refetch) {
      onRefetchChange(tableContext.refetch);
    }
  }, [onRefetchChange, tableContext?.refetch]);

  if (siteListLoading) {
    return <div>{t("Loading site data...")}</div>;
  }

  if (siteListError) {
    return <div>{t("Error loading site data")}</div>;
  }

  if (!isSiteDataReady) {
    return <div>{t("Site data not available")}</div>;
  }

  return (
    <>
      <SignumToolbar handleAdd={onAddClick} />
      <div className="grid crud-demo">
        <div className="col-12">
          <SignumTable registerTable={tableContext} />
        </div>
      </div>
    </>
  );
};
