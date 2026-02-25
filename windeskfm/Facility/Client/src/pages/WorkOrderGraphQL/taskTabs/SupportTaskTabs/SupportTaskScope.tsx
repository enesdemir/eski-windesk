import React, { useEffect, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";

import {
  useAcceptRegulationMessageMutation,
  useStartCheckListValueForSupportMutation,
} from "../../../../graphql/mutations/workorder/supportTask.mutation.hooks";
import {
  useCheckListValueSupportQuery,
  useSupportsQuery,
} from "../../../../graphql/queries/workorder/supportTask.queries.general.hooks";
import useToast from "../../../../hooks/useToast";
import { ISGMessage } from "../MaintenanceTaskTabs/components/ScopeComponents/ISGMessageDialog";
import { SupportCheckItemsInputList } from "./components/SupportScopeComponents/SupportCheckItemsInputList";
import { SupportTaskScopesTable } from "./components/SupportTaskScopesTable";
import useGetAssetComponentsByIdMultiple from "@/hooks/useGetAssetComponentsMultiple";
import useGetSpacesByIdMultiple from "@/hooks/useGetSpacesMultiple";

interface Params {
  taskData: any;
  shouldRefecthScopesData: boolean;
  setShouldRefecthScopesData: React.Dispatch<React.SetStateAction<boolean>>;
}

export const SupportTaskScope = ({ taskData, shouldRefecthScopesData, setShouldRefecthScopesData }: Params) => {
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
  } = useSupportsQuery({
    variables: {
      where: {
        isDeleted: false,
        id: taskData?.id || null,
      },
      checkListValueWhere2: {
        SupportTask_ALL: {
          id: taskData?.id || null,
          isDeleted: false,
        },
      },
      willBeAppliedToComponentsConnectionWhere2: {
        edge: {
          isDeleted: false,
        },
        node: {
          isDeleted: false, 
        }
      },
      checkListValueWhere3: {
        SupportTask_ALL: {
          id: taskData?.id || null,
          isDeleted: false,
        },
      },
      willBeAppliedToFacilityStructuresConnectionWhere2: {
        edge: {
          isDeleted: false,
        },
        node: {
          isDeleted: false, 
        }
      },
      checkListValueWhere4: {
        SupportTask_ALL: {
          id: taskData?.id || null,
          isDeleted: false,
        },
      },
      willBeAppliedToSystemConnectionWhere2: {
        edge: {
          isDeleted: false,
        },
        node: {
          isDeleted: false, 
        }
      },
      checkListValueWhere5: {
        SupportTask_ALL: {
          id: taskData?.id || null,
          isDeleted: false,
        },
      }
    },
  });

  const [
    startCheckListValueForSupportMutation,
    { data: startChecklistData, loading: startChecklistLoading, error: startChecklistError },
  ] = useStartCheckListValueForSupportMutation({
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
  } = useCheckListValueSupportQuery({
    variables: {
      where: {
        id: taskData?.id,
      },
      statusConnectionWhere2: {
        edge: {
          isDeleted: false,
        },
      },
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
        checkListId: data?.supports?.[0].SubSchedule?.[0]?.parentSchedule?.[0].CheckList?.[0]?.id,
        scopeId: selectedScope?.id,
        scopeLabel: selectedScope?.scopeLabel,
        taskId: taskData?.id,
      },
    };

    setIsCheckItemsOpen(false);

    startCheckListValueForSupportMutation({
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

        setCheckListValueId(res?.data?.startCheckListValueForSupport?.id || null);
        sendAcceptStatusInfo(res?.data?.startCheckListValueForSupport?.id || null);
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
      .then(() => {})
      .catch((err) => {
        toast?.current?.show({
          severity: "error",
          summary: t("Error"),
          detail: err.response ? err.response.data.message : err.message,
          life: 3000,
        });
      });
  };

  // Get Component information
  const allComponentReferenceIds = useMemo(() => {
    return data?.supports?.[0]?.SupportPlan?.flatMap((plan: any) => {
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
    return data?.supports?.[0]?.SupportPlan?.flatMap((plan: any) => {
      return (
        plan?.FacilityStructures?.[0]?.willBeAppliedToFacilityStructuresConnection?.edges
          ?.map((item: any) => item?.node?.referenceId)
          .filter(Boolean) || []
      );
    });
  }, [data]);

  const { data: spaceData, loading: spaceLoading } = useGetSpacesByIdMultiple(allFacilityStructureReferenceIds || []);

  const checkListStatusMapped = (checkListStatus: any) => {
    const scopesStatusMapped = checkListStatus?.supports?.[0].CheckListValue?.map((checkList: any) => {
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

  const scopesMapped = (scopes: any) => {
    if (scopes?.supports[0]?.SupportPlan?.[0]?.Components.length > 0) {
      // const componentsMapped = scopes?.supports[0]?.SupportPlan?.[0]?.Components[0]?.willBeAppliedToComponents?.map(
      //   (component: any) => {
      //     return {
      //       ...component?.componentOriginal,
      //       id: component?.id,
      //       referenceId: component?.componentOriginal?.id,
      //       scopeLabel: component?.__typename,
      //       startDate: component?.CheckListValue.length > 0 ? `${component?.CheckListValue[0]?.createdAt}` : null,
      //       technician:
      //         component?.CheckListValue.length > 0
      //           ? `${component?.CheckListValue[0]?.Technician[0]?.userOriginal?.properties?.firstName} ${component?.CheckListValue[0]?.Technician[0]?.userOriginal?.properties?.lastName}`
      //           : null,
      //     };
      //   },
      // );

      const componentsMapped =
        scopes?.supports[0].SupportPlan[0].Components[0]?.willBeAppliedToComponentsConnection?.edges?.map(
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
    } else if (scopes?.supports[0]?.SupportPlan?.[0]?.Systems.length > 0) {
      const systemsMapped = scopes?.supports?.[0]?.SupportPlan[0].Systems[0]?.willBeAppliedToSystem?.map(
        (system: any) => {
          return {
            ...system?.SystemOriginal,
            id: system?.id,
            referenceId: system?.SystemOriginal?.id,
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
    } else if (scopes?.supports?.[0]?.SupportPlan?.[0]?.FacilityStructures.length > 0) {
      // const facilityStructuresMapped =
      //   scopes?.supports[0]?.SupportPlan?.[0]?.FacilityStructures[0]?.willBeAppliedToFacilityStructures?.map(
      //     (facilityStructure: any) => {
      //       return {
      //         ...facilityStructure?.facilityStructureOriginal,
      //         id: facilityStructure?.id,
      //         referenceId: facilityStructure?.facilityStructureOriginal?.id,
      //         scopeLabel: facilityStructure?.__typename,
      //         startDate:
      //           facilityStructure?.CheckListValue.length > 0
      //             ? `${facilityStructure?.CheckListValue[0]?.createdAt}`
      //             : null,
      //         technician:
      //           facilityStructure?.CheckListValue.length > 0
      //             ? `${facilityStructure?.CheckListValue[0]?.Technician[0]?.userOriginal?.properties?.firstName} ${facilityStructure?.CheckListValue[0]?.Technician[0]?.userOriginal?.properties?.lastName}`
      //             : null,
      //       };
      //     },
      //   );

      const facilityStructuresMapped =
        scopes?.supports[0].SupportPlan[0].FacilityStructures[0]?.willBeAppliedToFacilityStructuresConnection?.edges?.map(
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
    return dataViewData.map((item: any) => {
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
      checkItems?.supports?.[0].SubSchedule?.[0]?.parentSchedule?.[0].CheckList?.[0]?.includesOfCheckItems?.map(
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
      checkListData?.supports?.[0]?.SubSchedule?.[0]?.parentSchedule?.[0]?.CheckList?.[0]?.checkItemOrder;

    return mappedCheckItemOrder;
  };

  const memoizedCheckItemOrder = useMemo(() => mappedCheckItemOrder(data), [data]);

  const getISGmessage = (data: any) => {
    const ISGmessage =
      data?.supports?.[0].SubSchedule?.[0]?.parentSchedule?.[0]?.CheckList?.[0]?.hasRegulations?.[0] || {};
    return ISGmessage;
  };

  const isgMessageDataMemorized = useMemo(() => getISGmessage(data), [data]);

  return (
    <div>
      {!isCheckItemsOpen ? (
        <SupportTaskScopesTable
          scopesData={scopesDataWithStatus}
          setShowISGMessage={setShowISGMessage}
          loading={loading}
          setSelectedScope={setSelectedScope}
          setIsCheckItemsOpen={setIsCheckItemsOpen}
          taskId={taskData?.id}
          setCheckListValueId={setCheckListValueId}
          setShouldRefill={setShouldRefill}
          checkListValueId={checkListValueId}
          taskData={taskData}
        />
      ) : (
        <>
          <div>
            <SupportCheckItemsInputList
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
