import { Column } from "primereact/column";
import { DataTable } from "primereact/datatable";
import React, { useMemo } from "react";
import { useTranslation } from "react-i18next";

import { SignumGeneralDialog } from "../../../../../../components/SignumComponents";
import { useUsedResourcesQuery } from "../../../../../../graphql/queries/workorder/supportTask.queries.general.hooks";
import "../../../../styles/Detail.css";
import { useAppSelector } from "../../../../../../app/hook";
import { UsedResourcesQuery } from "../../../../../../graphql/types/workorder.generalTypes";

interface Params {
  showUsedResourcesDialog: boolean;
  setShowUsedResourcesDialog: React.Dispatch<React.SetStateAction<boolean>>;
  title?: string;
  checkListValueId: number;
  selectedScopeLocal: any;
}
export const SupportTaskScopeUsedResourcesDialog = ({
  showUsedResourcesDialog,
  setShowUsedResourcesDialog,
  title,
  checkListValueId,
  selectedScopeLocal
}: Params) => {
  const { t } = useTranslation(["common"]);
  const auth = useAppSelector((state) => state.auth);

  const {
    data: resourcesData,
    loading: resourcesLoading,
    error: resourcesError,
  } = useUsedResourcesQuery({
    variables: {
      where: {
        realm: auth.auth.realm,
        isDeleted: false,
        isCanceled: false,
      },
      parentOfWorkSpacesConnectionWhere2: {
        edge: {
          isDeleted: false,
          isCanceled: false,
        },
        node: {
          isDeleted: false,
          isCanceled: false,
        },
      },
      tasksConnectionWhere2: {
        edge: {
          isDeleted: false,
          isCanceled: false,
        },
        node: {
          isDeleted: false,
          isCanceled: false,
        },
      },
      checklistsConnectionWhere2: {
        edge: {
          isDeleted: false,
          isCanceled: false,
        },
        node: {
          isDeleted: false,
          isCanceled: false,
          id: checkListValueId,
        },
      },
      usedResourcesConnectionWhere2: {
        edge: {
          isDeleted: false,
          isCanceled: false,
        },
        node: {
          isDeleted: false,
          isCanceled: false,
        },
      },
    },
  });

  const usedResourcesDataMapped = (resourcesData: UsedResourcesQuery) => {
    interface IUsedResources {
      amount: number;
      name: string;
      id: string;
      superset: string;
    }
    let usedResources: IUsedResources[] = [];

    resourcesData?.workSpaceMains?.forEach((workspace) => {
      workspace?.parentOfWorkSpacesConnection?.edges?.forEach((edge) => {
        edge?.node?.tasksConnection?.edges?.forEach((taskEdge) => {
          if (taskEdge?.node?.checklistsConnection?.edges?.length > 0) {
            taskEdge?.node?.checklistsConnection?.edges?.forEach((checklistEdge) => {
              if (
                checklistEdge?.node?.UsedResourcesConnection &&
                checklistEdge?.node?.UsedResourcesConnection?.edges?.length > 0
              ) {
                checklistEdge.node.UsedResourcesConnection.edges.forEach((resourceEdge) => {
                  usedResources.push({
                    amount: resourceEdge.amount as number,
                    name: resourceEdge.node.name,
                    id: resourceEdge.node.referenceId as string,
                    superset: resourceEdge.node.__typename as string,
                  });
                });
              }
            });
          }
        });
      });
    });

    return usedResources;
  };

  const memoizedUsedResourcesData = useMemo(
    () => usedResourcesDataMapped(resourcesData as UsedResourcesQuery),
    [resourcesData],
  );

  return (
    <SignumGeneralDialog show={showUsedResourcesDialog} setShow={setShowUsedResourcesDialog} title={title}>
      <div>
        <DataTable
          value={memoizedUsedResourcesData || []}
          scrollable
          scrollHeight="40vh"
          showGridlines
          emptyMessage={t("Used Resources Not Found")}
          loading={resourcesLoading}
        >
          <Column field="name" header={t("Name")} style={{ width: "20%" }}></Column>
          <Column field="amount" header={t("Amount")} style={{ width: "20%" }}></Column>
          <Column field="superset" header={t("Type")} style={{ width: "10%" }}></Column>
        </DataTable>
      </div>
    </SignumGeneralDialog>
  );
};
