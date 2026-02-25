import { SignumSuperset } from "@/components/SignumComponents/SignumSuperset";
import env from "@env";

export const ComparativeWorkOrderTypeReport = () => {
  return (
    <>
      <SignumSuperset sdkId={env.VITE_API_SUPERSET_ANALYTICS_COMPARATIVE_WORKORDER_TYPE_REPORT}></SignumSuperset>
    </>
  );
};
