import { TaskHistory } from "../../components/TaskHistory/TaskHistory";

interface Params {
  taskData?: any;
}

export const SupportTaskHistory = ({ taskData }: Params) => {
  return <TaskHistory taskData={taskData} />;
};
