import { ChangeJobInput, ProcessTypeEnum } from "@/graphql/types/workorder.types";
import env from "@env";
import axios from "axios";
import qs from "qs";

const url = env.VITE_API_WORKSPACE + "task";
const urlV2 = env.VITE_API_WORKSPACE + "V2/task";

interface TaskInterface {
  label: (string | null)[];
  identifier: string | null;
}

interface TaskLazyLoadingInterface {
  id: string | null;
  leafType: string;
  rootLabels: (string | null)[];
}

interface TaskLazyLoadingByPathInterface {
  path: string[];
  id: string | null;
}

interface AddTaskInterface {
  name: string;
  tag?: string[];
  description?: string;
  idLabel?: {
    label: string[] | undefined;
    identifier: string | undefined;
  };
}

interface TaskFormInterface {
  label: string[];
  identifier: string;
  labelCodeDto: {
    label: string[];
    code: string;
  };
}

interface taskFormInfoInterface {
  label: string[];
  identifier: string;
}

interface CreateTaskTypeInterface {
  label: string[];
  identifier: string;
  typeCode: string;
  name: string;
  formCode?: string;
}

interface UpdateTaskInterface {
  label: string[];
  identifier: string;
  variableName: string;
  value: any;
}

interface SendStateToGroupInterface {
  taskId: string,
  stateId: string
}

interface IssueCancelInterface {
  taskId: string;
}
interface ChangeUserGroupOfTask {
  identifier: string,
  label: string[],
  identifier_target:string
}
export interface TaskAssignInterface {
  label: string[];
  identifier: string;
  identifier_target: string;
  identifier_target_target?: string;
  identifier_other?: string;
  description?: string;
  isApproveReject?: boolean;

}

interface PaginationParams {
  page?: number;
  limit?: number;
  orderBy?: string;
  orderByColumn?: string[] | undefined | null;
  searchString?: string;
  priority?: string;
}

interface UpdateAppointmentParams {
  jobId?: string;
  processType?: ProcessTypeEnum;
  date?: string;
  taskCode?: string;
  callId?: string;
}

const findWorkSpaceTasks = async (task: TaskInterface) => {
  return axios.post(url + "/children/tree", task);
};

const findWorkSpaceTasksWithLazyLoading = async (task: TaskLazyLoadingInterface) => {
  return axios.post(url + "/lazyloading/root/lazyLoadingById", task);
};

const findTasksWithLazyLoadingByPath = async (task: TaskLazyLoadingByPathInterface) => {
  return axios.post(url + "/lazyloading/lazyloadingByPath", task);
};

const findTaskFormList = async (query: taskFormInfoInterface) => {
  return axios.get(`${url}/form/type/list?label=${query.label}&identifier=${query.identifier}`);
};

const findTaskTypeList = async () => {
  return axios.get(url + "/taskType/asTree");
};

const findTaskTypeProperties = async (typeCode: string) => {
  return axios.get(url + "/taskType/type/properties/list/" + typeCode);
};

const createTask = async (addTask: AddTaskInterface) => {
  console.log(addTask, "add task int");
  return axios.post(url, addTask);
};

const createTaskType = async (createTaskType: CreateTaskTypeInterface) => {
  return axios.post(url + "/taskType/task/create", createTaskType);
};

const addFormToTask = async (addFormToTask: TaskFormInterface) => {
  return axios.post(url + "/type/task", addFormToTask);
};

const updateTask = async (task: UpdateTaskInterface) => {
  return axios.patch(urlV2, task);
};

const sendStateToGroup = async (task: SendStateToGroupInterface) => {
  return axios.post(urlV2 + "/send/state/to/own/user/group", task);
};

const addNodeToTask = async (addNodeToTask: any) => {
  return axios.post(urlV2 + "/add/node/to/task", addNodeToTask);
};

const nodeInfo = async (id: string) => {
  return axios.get(url + "/" + id);
};

const assignToTask = async (param: TaskAssignInterface) => {
  return axios.post(urlV2 + "/add/user/to/state", param);
};

const assignOtherUserTaskStateOnADifferentUserByAGroupUser = async (param: TaskAssignInterface) => {
  return axios.post(urlV2 + "/assign/other/user/to/assigned/state/by/user/isnot/current/assigner", param);
};
const changeStatus = async (param: TaskAssignInterface) => {
  return axios.post(urlV2 + "/change/approve/state/of/task", param);
};

const findWaitingTasks = async (workSpaceId: string, userId: string) => {
  return axios.get(url + "/task/state/List/for/user/" + workSpaceId + "/" + userId);
};

const findAssignedTasks = async (workSpaceId: string, userId: string) => {
  return axios.get(url + "/task/state/List/for/assigned/user/" + workSpaceId + "/" + userId);
};

const checkGroupList = async (taskId: string, stateId: string) => {
  return axios.get(urlV2 + `/check/group/list/${taskId}/${stateId}`);
};

const findPendingTasks = async (workSpaceId: string, query: PaginationParams) => {
  return axios.get(
    url +
    "/workSpace/task/state/List/can/be/approve/current/user/pagination/" +
    workSpaceId +
    `?page=${query.page}&limit=${query.limit}&orderBy=${query.orderBy}`,
    {
      params: {
        orderByColumn: query.orderByColumn,
      },
      paramsSerializer: (params) => {
        return qs.stringify(params);
      },
    },
  );
};

const cancelIssue = async (taskId:IssueCancelInterface) => {
  return axios.post(urlV2 + '/update/cancel/task/issue', taskId);
};




const changeUserGroupOfTask = async (param: ChangeUserGroupOfTask) => {
  return axios.post(urlV2 + "/change/user/group/of/task", param);
};



const findAssignedTasksWithPagination = async (workSpaceId: string, query: PaginationParams) => {
  return axios.get(
    url +
    "/workSpace/task/state/List/for/assigned/user/pagination/" +
    workSpaceId +
    `?page=${query.page}&limit=${query.limit}&orderBy=${query.orderBy}`,
    {
      params: {
        orderByColumn: query.orderByColumn,
      },
      paramsSerializer: (params) => {
        return qs.stringify(params);
      },
    },
  );
};

const findAssignedTasksWithPaginationAndSearch = async (
  workSpaceId: string,
  searchText: string,
  query: PaginationParams,
) => {
  return axios.get(
    url +
    "/workSpace/task/state/List/for/assigned/user/pagination/" +
    workSpaceId +
    "/search" +
    `?page=${query.page}&limit=${query.limit}&orderBy=${query.orderBy}`,
    {
      params: {
        orderByColumn: query.orderByColumn,
        searchString: searchText,
      },
      paramsSerializer: (params) => {
        return qs.stringify(params);
      },
    },
  );
};

const findWaitingTasksWithPagination = async (workSpaceId: string, query: PaginationParams) => {
  return axios.get(
    url +
    "/workSpace/task/state/List/can/be/assigned/user/pagination/" +
    workSpaceId +
    `?page=${query.page}&limit=${query.limit}&orderBy=${query.orderBy}`,
    {
      params: {
        orderByColumn: query.orderByColumn,
      },
      paramsSerializer: (params) => {
        return qs.stringify(params);
      },
    },
  );
};

const findWaitingTasksWithPaginationAndSearch = async (
  workSpaceId: string,
  searchText: string,
  query: PaginationParams,
) => {
  return axios.get(
    url +
    "/workSpace/task/state/List/can/be/assigned/user/pagination/" +
    workSpaceId +
    "/search" +
    `?page=${query.page}&limit=${query.limit}&orderBy=${query.orderBy}`,
    {
      params: {
        orderByColumn: query.orderByColumn,
        searchString: searchText,
      },
      paramsSerializer: (params) => {
        return qs.stringify(params);
      },
    },
  );
};

const findRelatedTaskTypes = async (workSpaceId: string | undefined, query: PaginationParams) => {
  return axios.get(
    url +
    "/task/find/task/types/related/with/workspace/" +
    workSpaceId +
    `?page=${query.page}&limit=${query.limit}&orderBy=${query.orderBy}`,
    {
      params: {
        orderByColumn: query.orderByColumn,
      },
      paramsSerializer: (params) => {
        return qs.stringify(params);
      },
    },
  );
};

const findTaskCurrentState = async (workSpaceId: string, taskId: string) => {
  return axios.get(url + "/task/current/state/" + workSpaceId + "/" + taskId);
};

const addFileToTask = async (taskId: string, taskKey: string, formData: any) => {
  return axios.post(urlV2 + "/addFiles/" + taskId + "/" + taskKey, formData);
};

const addFileToTaskWithLinks = async (taskId: string, taskKey: string, data: any) => {
  return axios.post(urlV2 + "/addFilesWithLinks/" + taskId + "/" + taskKey, data);
};

const findTaskStateHistory = async (taskId: string) => {
  return axios.get(url + "/one/task/state/list/with/user/approver/date/hour/second/status/" + taskId);
};

const findTaskByStatu = async (workSpaceId: string, stateStatu: string, query: PaginationParams) => {
  return axios.get(
    url +
    `/filtered/task/state/List/with/task/state/statu/filtered/by/any/task/property/${stateStatu}/${workSpaceId}?page=${query.page}&limit=${query.limit}&orderBy=${query.orderBy}`,
    {
      params: {
        orderByColumn: query.orderByColumn,
      },
      paramsSerializer: (params) => {
        return qs.stringify(params);
      },
    },
  );
};

const findAllTasksWithSearch = async (workSpaceId: string, stateStatu: string, query: PaginationParams) => {
  return axios.get(
    url +
    "/filtered/task/state/List/with/task/state/statu/filtered/by/any/task/property/" +
    stateStatu +
    "/" +
    workSpaceId +
    "/search" +
    `?page=${query.page}&limit=${query.limit}&orderBy=${query.orderBy}&orderByColumn=${query.orderByColumn}&searchString=${query.searchString}`,
  );
};

const findAllTasksWithSearchByRelation = async (
  workSpaceId: string,
  stateStatu: string,
  query: PaginationParams,
  params: any,
) => {
  console.log(params);

  return axios.post(
    url +
    "/filtered/task/state/List/with/task/state/statu/filtered/by/any/task/property/" +
    stateStatu +
    "/" +
    workSpaceId +
    "/search/by/relations" +
    `?page=${query.page}&limit=${query.limit}&orderBy=${query.orderBy}&orderByColumn=${query.orderByColumn}`,
    params,
  );
};

const getDmnById = async (id: string) => {
  return axios.get(url + "/getTaskDecision/" + id);
};

const updateDmn = async (dmn: any) => {
  return axios.post(url + "/updateTaskDecision", dmn);
};

const findPriorityFilterMyTasks = async (workSpaceId: string, query: PaginationParams) => {
  return axios.get(
    url +
    `/workSpace/task/state/List/for/assigned/user/pagination/${workSpaceId}/priority?page=${query.page}&limit=${query.limit}&priority=${query.priority}`,
  );
};
const findPriorityFilterOurTasks = async (workSpaceId: string, query: PaginationParams) => {
  return axios.get(
    url +
    `/workSpace/task/state/List/can/be/assigned/user/pagination/${workSpaceId}/priority?page=${query.page}&limit=${query.limit}&priority=${query.priority}`,
  );
};

const findPriorityFilterPendingTasks = async (workSpaceId: string, query: PaginationParams) => {
  return axios.get(
    url +
    `/workSpace/task/state/List/can/be/approve/current/user/pagination/${workSpaceId}/priority?page=${query.page}&limit=${query.limit}&priority=${query.priority}`,
  );
};

const getTaskHistory = async (taskId: string) => {
  return axios.get(urlV2 + "/one/task/state/List/with/user/approver/date/hour/second/status/histories/" + taskId);
};

const recalculateSLAForCompletedTask = async (taskId: string, newSlaId: string) => {
  return axios.get(urlV2 + "/slaReCalculate/" + taskId + "/" + newSlaId);
};

const updateAppointmentTask = async (updateAppointmentParams: ChangeJobInput) => {
  return axios.post(urlV2 + "/update/appointment/base/issue", updateAppointmentParams);
};

const createTaskV2 = async (taskInput: any) => {
  return axios.post(urlV2 + "/create", taskInput);
}

const service = {
  findWorkSpaceTasks,
  findWorkSpaceTasksWithLazyLoading,
  findTasksWithLazyLoadingByPath,
  findTaskFormList,
  findTaskTypeList,
  findTaskTypeProperties,
  createTask,
  createTaskType,
  addFormToTask,
  updateTask,
  nodeInfo,
  assignToTask,
  assignOtherUserTaskStateOnADifferentUserByAGroupUser,
  changeStatus,
  getDmnById,
  updateDmn,
  findWaitingTasks,
  findAssignedTasks,
  findAssignedTasksWithPagination,
  findAssignedTasksWithPaginationAndSearch,
  findRelatedTaskTypes,
  findWaitingTasksWithPagination,
  findWaitingTasksWithPaginationAndSearch,
  findPendingTasks,
  findTaskCurrentState,
  addFileToTask,
  addFileToTaskWithLinks,
  addNodeToTask,
  findTaskStateHistory,
  findTaskByStatu,
  findAllTasksWithSearch,
  findAllTasksWithSearchByRelation,
  findPriorityFilterMyTasks,
  findPriorityFilterOurTasks,
  findPriorityFilterPendingTasks,
  getTaskHistory,
  recalculateSLAForCompletedTask,
  updateAppointmentTask,
  cancelIssue,
  sendStateToGroup,
  checkGroupList,
  changeUserGroupOfTask,
  createTaskV2
};

export default service;
