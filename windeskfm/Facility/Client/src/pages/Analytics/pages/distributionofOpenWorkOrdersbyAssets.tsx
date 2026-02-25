import { SignumSuperset } from "@/components/SignumComponents/SignumSuperset";
import env from "@env";

export const DistributionofOpenWorkOrdersbyAssets = () => {
  return (
    <>
      <SignumSuperset sdkId={env.VITE_API_SUPERSET_ANALYTICS_DIST_OPEN_WO_BY_ASSETS}></SignumSuperset>
    </>
  );
};
