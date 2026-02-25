import { SignumSuperset } from "@/components/SignumComponents/SignumSuperset";
import env from "@env";

export const WorkorderReport = () => {
  return (
    <>
      <SignumSuperset sdkId={env.VITE_API_SUPERSET_ANALYTICS_WORKORDER_REPORT}></SignumSuperset>
    </>
  );
};
