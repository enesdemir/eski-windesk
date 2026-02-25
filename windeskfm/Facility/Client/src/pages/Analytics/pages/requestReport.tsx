import { SignumSuperset } from "@/components/SignumComponents/SignumSuperset";
import env from "@env";

export const RequestReport = () => {
  return (
    <>
      <SignumSuperset sdkId={env.VITE_API_SUPERSET_ANALYTICS_ISSUE_REPORT}></SignumSuperset>
    </>
  );
};
