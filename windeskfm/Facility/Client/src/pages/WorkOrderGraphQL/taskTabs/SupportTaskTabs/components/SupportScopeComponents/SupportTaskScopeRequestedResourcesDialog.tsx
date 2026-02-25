import { Column } from "primereact/column";
import { DataTable } from "primereact/datatable";
import React, { useMemo } from "react";
import { useTranslation } from "react-i18next";

import { SignumGeneralDialog } from "../../../../../../components/SignumComponents";
import { useCheckListValueResourceRequestQuery } from "../../../../../../graphql/queries/workorder/supportTask.queries.general.hooks";
import "../../../../styles/Detail.css";
import { CheckListValueResourceRequestQuery } from "../../../../../../graphql/types/workorder.generalTypes";

interface Params {
  showRequestedResourcesDialog: boolean;
  setShowRequestedResourcesDialog: React.Dispatch<React.SetStateAction<boolean>>;
  title?: string;
  checkListValueId: number;
}
export const SupportTaskScopeRequestedResourcesDialog = ({
  showRequestedResourcesDialog,
  setShowRequestedResourcesDialog,
  title,
  checkListValueId,
}: Params) => {
  const { t } = useTranslation(["common"]);

  const {
    data: requestedResourcesData,
    loading: requestedResourcesLoading,
    error: requestedResourcesError,
  } = useCheckListValueResourceRequestQuery({
    variables: {
      where: {
        id: checkListValueId, //check list value id
        isDeleted: false,
      },
      supportsWhere2: {
        CheckListValue_SOME: {
          id: checkListValueId,
        },
      },
    },
    notifyOnNetworkStatusChange: true,
  });

  const requestedResourcesDataMapped = (requestedResourcesData: CheckListValueResourceRequestQuery) => {
    let requestedResourcesRoot = requestedResourcesData?.supports?.[0]?.CheckListValue?.[0]?.RequestedMaterial;

    let mappedRequestedResources =
      requestedResourcesRoot?.map((requestTask: any) => {
        let requestedComponents = requestTask.requestedResourcesOfConnection?.edges?.map((resource: any) => {
          return (
            {
              relatedResourceRequest: requestTask?.name,
              name: resource?.node?.name,
              amount: resource?.amount,
            } || {}
          );
        });

        return requestedComponents;
      }) || [];
    return mappedRequestedResources?.reduce((acc: any, val: any) => acc.concat(val), []) || [];
  };

  const memoizedRequestedResourcesData = useMemo(
    () => requestedResourcesDataMapped(requestedResourcesData as CheckListValueResourceRequestQuery),
    [requestedResourcesData],
  );

  return (
    <SignumGeneralDialog show={showRequestedResourcesDialog} setShow={setShowRequestedResourcesDialog} title={title}>
      <div>
        <DataTable
          value={memoizedRequestedResourcesData || []}
          scrollable
          scrollHeight="40vh"
          showGridlines
          emptyMessage={t("Resources Not Found")}
          loading={requestedResourcesLoading}
        >
          <Column field="name" header={t("Name")} style={{ width: "20%" }}></Column>
          <Column field="amount" header={t("Amount")} style={{ width: "10%" }}></Column>
          <Column
            field="relatedResourceRequest"
            header={t("Related Resource Request")}
            style={{ width: "20%" }}
          ></Column>
        </DataTable>
      </div>
    </SignumGeneralDialog>
  );
};
