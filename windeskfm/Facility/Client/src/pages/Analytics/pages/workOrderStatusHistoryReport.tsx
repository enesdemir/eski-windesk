import { SignumSuperset } from "@/components/SignumComponents/SignumSuperset";
import env from "@env";

export const WorkOrderStatusHistoryReport = () => {
  return (
    <>
      <SignumSuperset sdkId={env.VITE_API_SUPERSET_ANALYTICS_WORKORDER_STATUS_HISTORY_REPORTS}></SignumSuperset>
    </>
  );
};
