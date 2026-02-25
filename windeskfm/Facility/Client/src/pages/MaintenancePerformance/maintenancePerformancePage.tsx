import { SignumSuperset } from "@/components/SignumComponents/SignumSuperset";
import env from "@env";

const MaintenancePerformancePage = () => {
  return (
    <div>
      {/* //! ------------------------------------ Iframe container */}
      <SignumSuperset sdkId={env.VITE_API_SUPERSET_MAINTENANCE_PERFORMANCE}></SignumSuperset>
      {/* //! ------------------------------------ Iframe container */}
    </div>
  );
};

export default MaintenancePerformancePage;
