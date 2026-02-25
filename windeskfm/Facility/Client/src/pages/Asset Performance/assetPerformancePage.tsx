import { SignumSuperset } from "@/components/SignumComponents/SignumSuperset";
import env from "@env";

export const AssetPerformancePage = () => {
  return (
    <div>
      {/* //! ------------------------------------ Iframe container */}
      <SignumSuperset sdkId={env.VITE_API_SUPERSET_ASSET_PERFORMANCE}></SignumSuperset>
      {/* //! ------------------------------------ Iframe container */}
    </div>
  );
};
