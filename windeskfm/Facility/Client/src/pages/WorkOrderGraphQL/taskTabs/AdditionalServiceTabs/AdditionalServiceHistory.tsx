import { TaskHistory } from "../../components/TaskHistory/TaskHistory";

interface Params {
  taskData?: any;
}

export const AdditionalServiceHistory = ({ taskData }: Params) => {
  return <TaskHistory taskData={taskData} />;
};
