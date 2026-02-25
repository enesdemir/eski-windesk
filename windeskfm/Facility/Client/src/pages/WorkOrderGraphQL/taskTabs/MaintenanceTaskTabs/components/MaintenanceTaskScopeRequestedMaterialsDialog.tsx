import { Column } from "primereact/column";
import { DataTable } from "primereact/datatable";
import React, { useMemo } from "react";
import { useTranslation } from "react-i18next";

import { SignumGeneralDialog } from "../../../../../components/SignumComponents";
import { useCheckListValueMaterialRequestQuery } from "../../../../../graphql/queries/workorder/maintenanceTask.queries.general.hooks";
import "../../../styles/Detail.css";
import { CheckListValueMaterialRequestQuery } from "@/graphql/types/workorder.generalTypes";

interface Params {
  showRequestedMaterialsDialog: boolean;
  setShowRequestedMaterialsDialog: React.Dispatch<React.SetStateAction<boolean>>;
  title?: string;
  checkListValueId: number;
}
export const MaintenanceTaskScopeRequestedMaterialsDialog = ({
  showRequestedMaterialsDialog,
  setShowRequestedMaterialsDialog,
  title,
  checkListValueId,
}: Params) => {
  const { t } = useTranslation(["common"]);

  const {
    data: requestedMaterialsData,
    loading: requestedMaterialsLoading,
    error: requestedMaterialsError,
  } = useCheckListValueMaterialRequestQuery({
    variables: {
      where: {
        id: checkListValueId, //check list value id //todo merve chech why this is not working
        isDeleted: false,
      },
      maintenancesWhere2: {
        CheckListValue_SOME: {
          id: checkListValueId,
        },
      },
    },
  });

  const requestedMaterialsDataMapped = (requestedMaterialsData: CheckListValueMaterialRequestQuery) => {
    let requestedMaterialsRoot = requestedMaterialsData?.maintenances?.[0]?.CheckListValue?.[0]?.RequestedMaterial;

    let mappedRequestedMaterials =
      requestedMaterialsRoot?.map((requestTask: any) => {
        let requestedComponents = requestTask.requestedspareofSparesConnection?.edges?.map((spare: any) => {
          return (
            {
              relatedMaterialRequest: requestTask?.name,
              name: spare?.node?.name,
              amount: spare?.amount,
            } || {}
          );
        });

        return requestedComponents || [];
      }) || [];

    return mappedRequestedMaterials?.reduce((acc: any, val: any) => acc.concat(val), []);
  };

  const memoizedRequestedMaterialsData = useMemo(
    () => requestedMaterialsDataMapped(requestedMaterialsData as CheckListValueMaterialRequestQuery),
    [requestedMaterialsData],
  );

  return (
    <SignumGeneralDialog show={showRequestedMaterialsDialog} setShow={setShowRequestedMaterialsDialog} title={title}>
      <div>
        <DataTable
          value={memoizedRequestedMaterialsData || []}
          scrollable
          scrollHeight="40vh"
          showGridlines
          emptyMessage={t("Materials Not Found")}
          loading={requestedMaterialsLoading}
        >
          <Column field="name" header={t("Name")} style={{ width: "20%" }}></Column>
          <Column field="amount" header={t("Amount")} style={{ width: "10%" }}></Column>
          <Column
            field="relatedMaterialRequest"
            header={t("Related Material Request")}
            style={{ width: "20%" }}
          ></Column>
        </DataTable>
      </div>
    </SignumGeneralDialog>
  );
};
