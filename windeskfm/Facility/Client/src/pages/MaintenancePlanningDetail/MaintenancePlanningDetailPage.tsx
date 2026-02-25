import { Divider } from "primereact/divider";
import React, { useMemo } from "react";
import { useSearchParams } from "react-router-dom";

import { useMaintenanceMainNodesQuery } from "../../graphql/queries/workorder/maintenance.queries.general.hooks";
import { MaintenancePlanningSummaryCard } from "./components/MaintenancePlanningSummaryCard";
import { MaintenancePlanningWorkOrderTabs } from "./components/MaintenancePlanningWorkOrderTabs";
import { useAppSelector } from "../../app/hook";

const MaintenancePlanningDetailPage = () => {
  const [searchParams] = useSearchParams();
  const language = useAppSelector((state) => state.language.language);

  const {
    data: maintenancePlanData,
    // loading: getMaintenancePlanningLoading,
    // error: getMaintenancePlanningError,
    // refetch: getMaintenancePlanningRefetch,
  } = useMaintenanceMainNodesQuery({
    variables: {
      where: {
        isDeleted: false,
      },
      maintenanceMainWhere2: {
        isDeleted: false,
        key: searchParams.get("selectedMaintenancePlanningID"),
      },
      statusConnectionWhere2: {
        edge: {
          isDeleted: false,
        },
        node: {
          language: language,
        },
      },
    },
    notifyOnNetworkStatusChange: true,
  });

  const getMaintencaPlan = () => {
    return maintenancePlanData?.maintenanceMainNodes?.[0]?.MaintenanceMain?.[0];
  };

  const maintenancePlan = useMemo(() => getMaintencaPlan(), [maintenancePlanData]);

    console.log("maintenancePlanningsData", maintenancePlan);

  return (
    <div className="grid card ml-1 min-h-full">
      <MaintenancePlanningSummaryCard maintenancePlanData={maintenancePlan} />

      <Divider className="mt-1 mb-4" />
      <MaintenancePlanningWorkOrderTabs />
    </div>
  );
};

export default MaintenancePlanningDetailPage;
