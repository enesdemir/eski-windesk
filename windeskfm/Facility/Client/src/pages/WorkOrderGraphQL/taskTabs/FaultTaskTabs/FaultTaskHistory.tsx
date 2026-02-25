import { TaskHistory } from "../../components/TaskHistory/TaskHistory";

interface Params {
  taskData?: any;
}

export const FaultTaskHistory = ({ taskData }: Params) => {
  return <TaskHistory taskData={taskData} />;
};
