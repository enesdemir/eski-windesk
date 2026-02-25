import { TaskType } from "@/Enums/Workorder/workorder.enum";
import { SourceModule } from "@/Enums/Common/common.enum";
import WorkOrderSearchHasuraPage from "../WorkOrderSearchHasura/WorkOrderSearchHasuraPage";

const AdditionalSupportTasksSearchPage = () => {
  return (
    <WorkOrderSearchHasuraPage sourceModule={SourceModule.AdditionalSupport} taskType={TaskType.AdditionalSupport} />
  );
};

export default AdditionalSupportTasksSearchPage;
