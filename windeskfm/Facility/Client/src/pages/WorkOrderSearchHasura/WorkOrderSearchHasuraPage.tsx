import { SourceModule } from "@/Enums/Common/common.enum";
import { TaskType } from "@/Enums/Workorder/workorder.enum";

import { WorksListTabs } from "./components/WorksListTabs";

interface Params {
  sourceModule: SourceModule;
  taskType: TaskType;
}

const WorkOrderSearchHasuraPage = ({ sourceModule, taskType }: Params) => {
  return <WorksListTabs sourceModule={sourceModule} taskType={taskType} />;
};

export default WorkOrderSearchHasuraPage;
