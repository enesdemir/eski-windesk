import { SignumSuperset } from "@/components/SignumComponents/SignumSuperset";
import env from "@env";
export const WorkOrderDurationReport = () => {
  return (
    <>
      <SignumSuperset sdkId={env.VITE_API_SUPERSET_ANALYTICS_WORKORDER_DURATION_REPORTS}></SignumSuperset>
    </>
  );
};
