import { SignumSuperset } from "@/components/SignumComponents/SignumSuperset";
import env from "@env";

export const AssetGroupProperties = () => {
  return (
    <>
      <SignumSuperset sdkId={env.VITE_API_SUPERSET_ANALYTICS_ASSET_GROUP_PROPERTIES}></SignumSuperset>
    </>
  );
};
