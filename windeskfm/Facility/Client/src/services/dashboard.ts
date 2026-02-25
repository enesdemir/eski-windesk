import env from "@env";
import axios from "axios";
import qs from "qs";

const url = env.VITE_API_WORKSPACE + "task";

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
  idLabel: {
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

interface TaskAssignInterface {
  label: string[];
  identifier: string;
  identifier_target: string;
}

interface PaginationParams {
  page?: number;
  limit?: number;
  orderBy?: string;
  orderByColumn?: string[] | undefined | null;
}

const findTaskCounts = async (query: PaginationParams) => {
  return axios.get(
    url +
      "/filtered/task/state/List/with/task/state/statu/filtered/by/any/task/property/home/base/statistics" +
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
  return axios.post(url, addTask);
};

const createTaskType = async (createTaskType: CreateTaskTypeInterface) => {
  return axios.post(url + "/taskType/task/create", createTaskType);
};

const addFormToTask = async (addFormToTask: TaskFormInterface) => {
  return axios.post(url + "/type/task", addFormToTask);
};

const updateTask = async (task: UpdateTaskInterface) => {
  return axios.patch(url, task);
};

const addNodeToTask = async (addNodeToTask: any) => {
  return axios.post(url + "/add/node/to/task", addNodeToTask);
};

const nodeInfo = async (id: string) => {
  return axios.get(url + "/" + id);
};

const assignToTask = async (param: TaskAssignInterface) => {
  return axios.post(url + "/add/user/to/state", param);
};

const changeStatus = async (param: TaskAssignInterface) => {
  return axios.post(url + "/change/approve/state/of/task", param);
};

const findWaitingTasks = async (workSpaceId: string, userId: string) => {
  return axios.get(url + "/task/state/List/for/user/" + workSpaceId + "/" + userId);
};

const findAssignedTasks = async (workSpaceId: string, userId: string) => {
  return axios.get(url + "/task/state/List/for/assigned/user/" + workSpaceId + "/" + userId);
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
  return axios.post(url + "/addFiles/" + taskId + "/" + taskKey, formData);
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

const service = {
  findTaskCounts,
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
  changeStatus,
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
  addNodeToTask,
  findTaskStateHistory,
  findTaskByStatu,
};

export default service;
