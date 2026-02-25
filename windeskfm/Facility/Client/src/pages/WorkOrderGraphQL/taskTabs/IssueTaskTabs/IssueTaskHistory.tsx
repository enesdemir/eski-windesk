import { TaskHistory } from "../../components/TaskHistory/TaskHistory";

interface Params {
  taskData?: any;
}

export const IssueTaskHistory = ({ taskData }: Params) => {
  return <TaskHistory taskData={taskData} />;
};
