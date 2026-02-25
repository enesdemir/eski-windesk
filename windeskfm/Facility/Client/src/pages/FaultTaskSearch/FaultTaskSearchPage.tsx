import { TaskType } from "@/Enums/Workorder/workorder.enum";
import { SourceModule } from "@/Enums/Common/common.enum";
import WorkOrderSearchHasuraPage from "../WorkOrderSearchHasura/WorkOrderSearchHasuraPage";

const FaultTaskSearchPage = () => {
  return <WorkOrderSearchHasuraPage sourceModule={SourceModule.Fault} taskType={TaskType.Fault} />;
};

export default FaultTaskSearchPage;
