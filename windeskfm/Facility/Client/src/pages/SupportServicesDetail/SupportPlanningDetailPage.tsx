import { Divider } from "primereact/divider";
import React, { useMemo } from "react";
import { useSearchParams } from "react-router-dom";

import { useAppSelector } from "../../app/hook";
import { useSupportMainNodesQuery } from "../../graphql/queries/workorder/support.queries.general.hooks";
import { SupportPlanningSummaryCard } from "./components/SupportPlanningSummaryCard";
import { SupportPlanningWorkOrderTabs } from "./components/SupportPlanningWorkOrderTabs";

const SupportPlanningDetailPage = () => {
  const [searchParams] = useSearchParams();
  const language = useAppSelector((state) => state.language.language);
  const {
    data: supportPlanData,
    // loading: getMaintenancePlanningLoading,
    // error: getMaintenancePlanningError,
    // refetch: getMaintenancePlanningRefetch,
  } = useSupportMainNodesQuery({
    variables: {
      where: {
        isDeleted: false,
      },
      supportMainWhere2: {
        isDeleted: false,
        key: searchParams.get("selectedSupportServiceID"),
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

  const getSupportPlan = () => {
    return supportPlanData?.supportMainNodes?.[0]?.SupportMain?.[0];
  };

  const supportPlan = useMemo(() => getSupportPlan(), [supportPlanData]);

  return (
    <div className="grid card ml-1 min-h-full">
      <SupportPlanningSummaryCard supportPlanData={supportPlan} />

      <Divider className="mt-1 mb-4" />
      <SupportPlanningWorkOrderTabs />
    </div>
  );
};

export default SupportPlanningDetailPage;
