import { TaskType } from "@/Enums/Workorder/workorder.enum";
import { SourceModule } from "@/Enums/Common/common.enum";
import WorkOrderSearchHasuraPage from "../WorkOrderSearchHasura/WorkOrderSearchHasuraPage";

const PlannedSupportTasksSearchPage = () => {
  return <WorkOrderSearchHasuraPage sourceModule={SourceModule.Support} taskType={TaskType.Support} />;
};

export default PlannedSupportTasksSearchPage;
