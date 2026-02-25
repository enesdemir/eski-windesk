import { TaskHistory } from "../../components/TaskHistory/TaskHistory";

interface Params {
  taskData?: any;
}

export const MaterialRequestTaskHistory = ({ taskData }: Params) => {
  return <TaskHistory taskData={taskData} />;

};
