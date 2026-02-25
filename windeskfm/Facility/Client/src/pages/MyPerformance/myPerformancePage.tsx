import { SignumSuperset } from "@/components/SignumComponents/SignumSuperset";
import env from "@env";

const MyPerformancePage = () => {
  return (
    <div>
      {/* //! ------------------------------------ Iframe container */}
      <SignumSuperset sdkId={env.VITE_API_SUPERSET_MY_PERFORMANCE}></SignumSuperset>
      {/* //! ------------------------------------ Iframe container */}
    </div>
  );
};

export default MyPerformancePage;
