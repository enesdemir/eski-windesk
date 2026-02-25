import { SignumSuperset } from "@/components/SignumComponents/SignumSuperset";
import env from "@env";

const MaintananceSchedulePage = () => {
  return (
    <div>
      {/* //! ------------------------------------ Iframe container */}
      <SignumSuperset sdkId={env.VITE_API_SUPERSET_MAINTENANCE_SCHEDULE}></SignumSuperset>
      {/* //! ------------------------------------ Iframe container */}
    </div>
  );
};

export default MaintananceSchedulePage;
