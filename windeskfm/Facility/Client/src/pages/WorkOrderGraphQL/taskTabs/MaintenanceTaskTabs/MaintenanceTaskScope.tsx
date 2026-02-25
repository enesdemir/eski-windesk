import React, { useEffect, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";

import {
  useAcceptRegulationMessageMutation,
  useStartCheckListValueMutation,
} from "../../../../graphql/mutations/workorder/maintenanceTask.mutation.hooks";
import {
  useCheckListValueQuery,
  useMaintenancesTaskQuery,
} from "../../../../graphql/queries/workorder/maintenanceTask.queries.general.hooks";
import useToast from "../../../../hooks/useToast";
import { MaintenanceTaskScopesTable } from "./components/MaintenanceTaskScopesTable";
import { CheckItemsInputList } from "./components/ScopeComponents/CheckItemsInputList";
import { ISGMessage } from "./components/ScopeComponents/ISGMessageDialog";
import useGetAssetComponentsByIdMultiple from "@/hooks/useGetAssetComponentsMultiple";
import useGetSpacesByIdMultiple from "@/hooks/useGetSpacesMultiple";

interface Params {
  taskData: any;
  shouldRefecthScopesData: boolean;
  setShouldRefecthScopesData: React.Dispatch<React.SetStateAction<boolean>>;
}

export const MaintenanceTaskScope = ({ taskData, shouldRefecthScopesData, setShouldRefecthScopesData }: Params) => {
  const { toast } = useToast();
  const { t } = useTranslation(["common"]);

  const [isCheckItemsOpen, setIsCheckItemsOpen] = React.useState(false);
  const [showISGMessage, setShowISGMessage] = React.useState(false);
  const [isISGmessageConfirmed, setIsISGmessageConfirmed] = React.useState(false);
  const [selectedScope, setSelectedScope] = React.useState<any>(null);
  const [checkListValueId, setCheckListValueId] = React.useState<any>(null);
  const [shouldRefill, setShouldRefill] = useState(false);

  const {
    data,
    loading,
    error,
    refetch: refetchMainQuery,
  } = useMaintenancesTaskQuery({
    //todo handle errors
    variables: {
      where: {
        isDeleted: false,
        id: taskData?.id || null, //todo handle no id or wrong id scenarios
      },
      
      willBeAppliedToComponentsConnectionWhere2: {
        edge: {
          isDeleted: false,
        },
        node: {
          isDeleted: false,
        },
      },

      checkListValueWhere3: {
        isDeleted: false,
        MaintenanceTask_ALL: {
          id: taskData?.id || null,
        },
      },

      willBeAppliedToFacilityStructuresConnectionWhere2: {
        edge: {
          isDeleted: false,
        },
        node: {
          isDeleted: false,
        },
      },

      checkListValueWhere4: {
        isDeleted: false,
        MaintenanceTask_ALL: {
          id: taskData?.id || null,
        },
      },

      willBeAppliedToSystemConnectionWhere2: {
        edge: {
          isDeleted: false,
        },
        node: {
          isDeleted: false,
        },
      },

      checkListValueWhere2: {
        isDeleted: false,
        MaintenanceTask_ALL: {
          id: taskData?.id || null,
        },
      }
    },
  });

  const [
    startCheckListValueMutation,
    { data: startChecklistData, loading: startChecklistLoading, error: startChecklistError },
  ] = useStartCheckListValueMutation({
    variables: {
      startCheckListValueInput: {
        checkListId: null,
        scopeId: null,
        scopeLabel: null,
        taskId: null,
      },
    },
  });

  const [
    acceptRegulationMessageMutation,
    { data: acceptRegulationData, loading: acceptRegulationLoading, error: acceptRegulationError },
  ] = useAcceptRegulationMessageMutation({
    variables: {
      acceptRegulationMessageInput: {},
    },
  });

  const {
    data: checkListStatusData,
    loading: checkListStatusLoading,
    error: checkListStatusError,
    refetch: refetchCheckListStatus,
  } = useCheckListValueQuery({
    variables: {
      where: {
        id: taskData?.id,
      },
      statusConnectionWhere2: {
        edge: {
          isDeleted: false,
        },
      },
      effortOfUsersConnectionWhere2: {
        edge: {
          isDeleted: false,
        },
        node: {
          isDeleted: false,
        },
      }
    },
  });

  useEffect(() => {
    if (isISGmessageConfirmed) {
      startCheckListValue();
    }
  }, [isISGmessageConfirmed]);

  useEffect(() => {
    if (shouldRefecthScopesData) {
      refetchMainQuery();

      refetchCheckListStatus();
    }
  }, [shouldRefecthScopesData]);

  useEffect(() => {
    setShouldRefecthScopesData(true);
  }, []);

  const startCheckListValue = () => {
    let params = {
      startCheckListValueInput: {
        checkListId: data?.maintenances?.[0].SubSchedule?.[0]?.parentSchedule?.[0].CheckList?.[0]?.id,
        scopeId: selectedScope?.id,
        scopeLabel: selectedScope?.scopeLabel,
        taskId: taskData?.id,
      },
    };

    setIsCheckItemsOpen(false);

    startCheckListValueMutation({
      variables: params,
    })
      .then((res) => {
        setIsCheckItemsOpen(true);
        setShowISGMessage(false);

        toast?.current?.show({
          severity: "success",
          summary: t("Successful"),
          detail: t("Check list started successfully"),
          life: 3000,
        });

        setCheckListValueId(res?.data?.startCheckListValue?.id || null);
        sendAcceptStatusInfo(res?.data?.startCheckListValue?.id || null);
      })
      .catch((err) => {
        console.log("err", err);
        toast?.current?.show({
          severity: "error",
          summary: t("Error"),
          detail: err.response ? err.response.data.message : err.message,
          life: 3000,
        });
        setIsCheckItemsOpen(false);
      });
  };

  const sendAcceptStatusInfo = (checkListValueId: number | null) => {
    let params = {
      acceptRegulationMessageInput: {
        checkListValueId: checkListValueId,
        regulationId: isgMessageDataMemorized?.id,
      },
    };
    acceptRegulationMessageMutation({
      variables: params,
    })
      .then((res) => {})
      .catch((err) => {
        toast?.current?.show({
          severity: "error",
          summary: t("Error"),
          detail: err.response ? err.response.data.message : err.message,
          life: 3000,
        });
      });
  };

  const checkListStatusMapped = (checkListStatus: any) => {
    const scopesStatusMapped = checkListStatus?.maintenances?.[0].CheckListValue?.map((checkList: any) => {
      if (checkList?.Component && checkList?.Component?.length > 0) {
        return {
          ...checkList?.Component?.[0],
          statusCode: checkList?.StatusConnection?.edges?.[0]?.node?.code,
          efforts: checkList?.Effort,
          checkListValueId: checkList?.id,
          images: checkList?.Image,
          documents: checkList?.Document,
        };
      } else if (checkList?.System && checkList?.System?.length > 0) {
        return {
          ...checkList?.System?.[0],
          statusCode: checkList?.StatusConnection?.edges?.[0]?.node?.code,
          efforts: checkList?.Effort,
          checkListValueId: checkList?.id,
          images: checkList?.Image,
          documents: checkList?.Document,
        };
      } else if (checkList?.FacilityStructure && checkList?.FacilityStructure?.length > 0) {
        return {
          ...checkList?.FacilityStructure?.[0],
          statusCode: checkList?.StatusConnection?.edges?.[0]?.node?.code,
          efforts: checkList?.Effort,
          checkListValueId: checkList?.id,
          images: checkList?.Image,
          documents: checkList?.Document,
        };
      } else {
        return [];
      }
    });

    return scopesStatusMapped;
  };

  const checkListStatusDataMemorized = useMemo(() => checkListStatusMapped(checkListStatusData), [checkListStatusData]);

  // Get Component information
  const allComponentReferenceIds = useMemo(() => {
    return data?.maintenances?.[0]?.MaintenancePlan?.flatMap((plan: any) => {
      return (
        plan?.Components?.[0]?.willBeAppliedToComponentsConnection?.edges
          ?.map((item: any) => item?.node?.referenceId)
          .filter(Boolean) || []
      );
    });
  }, [data]);

  const { data: componentData, loading: componentLoading } = useGetAssetComponentsByIdMultiple(
    allComponentReferenceIds || [],
  );

  // Get Space information

  const allFacilityStructureReferenceIds = useMemo(() => {
    return data?.maintenances?.[0]?.MaintenancePlan?.flatMap((plan: any) => {
      return (
        plan?.FacilityStructures?.[0]?.willBeAppliedToFacilityStructuresConnection?.edges
          ?.map((item: any) => item?.node?.referenceId)
          .filter(Boolean) || []
      );
    });
  }, [data]);

  const { data: spaceData, loading: spaceLoading } = useGetSpacesByIdMultiple(allFacilityStructureReferenceIds || []);

  const scopesMapped = (scopes: any) => {

    if (scopes?.maintenances[0]?.MaintenancePlan?.[0]?.Components.length > 0) {

      const componentsMapped =
        scopes?.maintenances[0].MaintenancePlan[0].Components[0]?.willBeAppliedToComponentsConnection?.edges?.map(
          (component: any) => {
            return {
              ...componentData?.find((c: any) => c?.id === component?.node?.referenceId),
              id: component?.node?.id,
              referenceId: component?.node?.referenceId,
              scopeLabel: "Component",
              startDate:
                component?.node?.CheckListValue.length > 0 ? `${component?.node?.CheckListValue[0]?.createdAt}` : null,
              technician:
                component?.node?.CheckListValue.length > 0
                  ? component?.node?.CheckListValue?.[0]?.Technician?.[0]?.referenceId
                  : null,
            };
          },
        );

      return componentsMapped;
    } else if (scopes?.maintenances[0]?.MaintenancePlan?.[0]?.Systems.length > 0) {
      const systemsMapped = scopes?.maintenances?.[0]?.MaintenancePlan[0].Systems[0]?.willBeAppliedToSystem?.map(
        (system: any) => {
          return {
            ...system?.SystemOriginal,
            id: system?.id,
            referenceId: system?.SystemOriginal?.elementId,
            scopeLabel: system?.__typename,
            startDate: system?.CheckListValue.length > 0 ? `${system?.CheckListValue[0]?.createdAt}` : null,
            technician:
              system?.CheckListValue.length > 0
                ? `${system?.CheckListValue[0]?.Technician[0]?.userOriginal?.properties?.firstName} ${system?.CheckListValue[0]?.Technician[0]?.userOriginal?.properties?.lastName}`
                : null,
          };
        },
      );
      return systemsMapped;
    } else if (scopes?.maintenances?.[0]?.MaintenancePlan?.[0]?.FacilityStructures.length > 0) {
      const facilityStructuresMapped =
        scopes?.maintenances[0].MaintenancePlan[0].FacilityStructures[0]?.willBeAppliedToFacilityStructuresConnection?.edges?.map(
          (space: any) => {

            return {
              ...spaceData?.find((s: any) => s?.space.id === space?.node?.referenceId)?.space,
              id: space?.node?.id,
              referenceId: space?.node?.referenceId,
              scopeLabel: "FacilityStructure",
              startDate: space?.node?.CheckListValue.length > 0 ? `${space?.node?.CheckListValue[0]?.createdAt}` : null,
              technician:
                space?.node?.CheckListValue.length > 0
                  ? space?.node?.CheckListValue?.[0]?.Technician?.[0]?.referenceId
                  : null,
            };
          },
        );

      return facilityStructuresMapped;
    } else {
      return [];
    }
  };

  const scopesDataMemorized = useMemo(() => scopesMapped(data), [data, componentData, spaceData]);

  const mergeData = (dataViewData: any, codeData: any) => {
    return dataViewData?.map((item: any) => {
      const matchingItem = codeData?.find((codeData: any) => codeData?.id === item?.id);

      if (matchingItem) {
        return {
          ...item,
          status: matchingItem?.statusCode,
          efforts: matchingItem?.efforts,
          images: matchingItem?.images,
          documents: matchingItem?.documents,
        };
      }

      return item;
    });
  };

  const scopesDataWithStatus = mergeData(scopesDataMemorized, checkListStatusDataMemorized);

  const checkItemsMapped = (checkItems: any) => {
    const indexedCheckItems =
      checkItems?.maintenances?.[0].SubSchedule?.[0]?.parentSchedule?.[0].CheckList?.[0]?.includesOfCheckItems?.map(
        (checkItem: any, index: number) => {
          return {
            ...checkItem,
            index: index + 1,
          };
        },
      );
    return indexedCheckItems;
  };

  const checkItemsDataMemorized = useMemo(() => checkItemsMapped(data), [data]);

  const mappedCheckItemOrder = (checkListData: any) => {
    let mappedCheckItemOrder =
      checkListData?.maintenances?.[0].SubSchedule?.[0]?.parentSchedule?.[0].CheckList?.[0]?.checkItemOrder;

    return mappedCheckItemOrder;
  };

  const memoizedCheckItemOrder = useMemo(() => mappedCheckItemOrder(data), [data]);

  const getISGmessage = (data: any) => {
    const ISGmessage =
      data?.maintenances?.[0].SubSchedule?.[0]?.parentSchedule?.[0]?.CheckList?.[0]?.hasRegulations?.[0] || {};
    return ISGmessage;
  };

  const isgMessageDataMemorized = useMemo(() => getISGmessage(data), [data]);

  return (
    <div>
      {!isCheckItemsOpen ? (
        <MaintenanceTaskScopesTable
          scopesData={scopesDataWithStatus}
          setShowISGMessage={setShowISGMessage}
          loading={loading}
          setSelectedScope={setSelectedScope}
          setIsCheckItemsOpen={setIsCheckItemsOpen}
          taskId={taskData?.id}
          checkListValueId={checkListValueId}
          setCheckListValueId={setCheckListValueId}
          setShouldRefill={setShouldRefill}
          taskData={taskData}
        />
      ) : (
        <>
          <div>
            <CheckItemsInputList
              checkItemsData={checkItemsDataMemorized}
              checkListValueId={checkListValueId}
              loading={loading}
              setIsCheckItemsOpen={setIsCheckItemsOpen}
              setIsISGmessageConfirmed={setIsISGmessageConfirmed}
              setShouldRefecthScopesData={setShouldRefecthScopesData}
              shouldRefill={shouldRefill}
              setShouldRefill={setShouldRefill}
              taskId={taskData?.id}
              selectedScope={selectedScope}
              checkItemOrder={memoizedCheckItemOrder || [""]}
            />
          </div>
        </>
      )}

      <ISGMessage
        message={isgMessageDataMemorized}
        showISGMessage={showISGMessage}
        setShowISGMessage={setShowISGMessage}
        setIsISGmessageConfirmed={setIsISGmessageConfirmed}
        isgAcceptedLoading={startChecklistLoading}
      />
    </div>
  );
};
