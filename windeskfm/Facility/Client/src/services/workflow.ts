import env from "@env";
import axios from "axios";
import qs from "qs";

// import { idText } from "typescript";

const url = env.VITE_API_WORKSPACE + "workflows";

interface PaginationParams {
  page?: number;
  limit?: number;
  orderBy?: string;
  orderByColumn?: string[] | undefined | null;
}

// interface SearchColumnParams {
//   page?: number;
//   limit?: number;
//   orderBy?: string;
//   orderByColumn?: string | undefined | null;
//   searchColumn?: string;
//   searchString?: string;
//   searchType?: string;
// }

// interface SearchTypeParams {
//   searchString?: string;
// }
// interface SearchParams {
//   page?: number;
//   limit?: number;
//   orderBy?: string;
//   orderByColumn?: string | undefined | null;
//   searchString?: string;
// }

// interface SearchColumnCountParams {
//   searchColumn?: string;
//   searchString?: string;
//   searchType?: string;
// }

// interface SearchColumnOrderParams {
//   page?: number;
//   limit?: number;
//   orderBy?: string;
//   orderByColumn?: string | undefined | null;
//   searchColumn?: string;
//   searchString?: string;
//   searchType?: string;
//   searchedStringTotalCount?: number;
// }

// interface SearchOrderParams {
//   page?: number;
//   limit?: number;
//   orderBy?: string;
//   orderByColumn?: string | string[] | undefined | null;
//   searchString?: string;
//   searchedStringTotalCount?: number;
// }

interface WorkflowInterface {
  name: string;
  workSpaceId: string;
}

interface WorkflowUpdateInterface {
  name: string;
}

interface StateUpdateInterface {
  name: string;
  isDefault: boolean;
  isFinalState: boolean;
  allowedNextStatesArr: {
    stateId: string;
  }[];
  assigneeObjectArray: {
    id: string;
    label: string; //User or UserGroup
  }[];
}
interface CreateStateInterface {
  name: string;
  workSpaceId: string;
  workFlowId: string;
  mainStateId: string;
  isDefault: boolean;
  isFinalState: boolean;
  allowedNextStatesArr: {
    stateId: string;
  }[];
  assigneeObjectArray: {
    id: string;
    label: string; //User or UserGroup
  }[];
}

interface AddApproverInterface {
  workSpaceId: string;
  workFlowId: string;
  stateId: string;
  nextStateId: string;
  approveType: string; //Serial or Parallel
  approveObjectArray: [
    {
      groupId: string; //reference id of the group
      signIsRequired: boolean;
    },
  ];
  allowedRejectStatesArr: [
    {
      stateId: string;
    },
  ];
}
// interface ActiveInterface {
//   realm: string;
//   language: string;
// }

const create = async (workflow: WorkflowInterface) => {
  return axios.post(url + "/workspace/workflow", workflow);
};

const getGeneralWorkflows = async (query: PaginationParams) => {
  return axios.get(`${url}/workflow?page=${query.page}&limit=${query.limit}&orderBy=${query.orderBy}`, {
    params: {
      orderByColumn: query.orderByColumn,
    },
    paramsSerializer: (params) => {
      return qs.stringify(params);
    },
  });
};

const getAllWorkflows = async (workspaceId: string, query: PaginationParams) => {
  return axios.get(
    url + "/workspace/" + workspaceId + `?page=${query.page}&limit=${query.limit}&orderBy=${query.orderBy}`,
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

const getWorkflowsByTaskType = async (workspaceId: string, taskType: string, query: PaginationParams) => {
  return axios.get(
    url +
      "/workspace/" +
      workspaceId +
      `?taskType=${taskType}&page=${query.page}&limit=${query.limit}&orderBy=${query.orderBy}`,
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

const update = async (workflowId: string, workflow: WorkflowInterface) => {
  //todo check after endpoints change
  return axios.put(url + "/" + workflowId, workflow);
};

const updateWorkflow = async (workspaceId: string, workflowId: string, workflow: WorkflowUpdateInterface) => {
  return axios.patch(url + "/workspace/" + workspaceId + "/workflow/" + workflowId, workflow);
};

const deleteWorkflow = async (workspaceId: string, workflowId: string) => {
  return axios.delete(url + "/workspace/" + workspaceId + "/workflow/" + workflowId);
};

const updateState = async (workspaceId: string, workflowId: string, stateId: string, state: StateUpdateInterface) => {
  return axios.patch(
    url + "/workspace/" + workspaceId + "/workflow/" + workflowId + "/state/" + stateId.toString(),
    state,
  );
};

const deleteState = async (workspaceId: string, workflowId: string, stateId: string) => {
  console.log("WORKSPACE ID", workspaceId);
  console.log("WORKFLOW ID", workflowId);
  console.log("STATE ID", stateId);
  return axios.delete(url + "/workspace/" + workspaceId + "/workflow/" + workflowId + "/state/" + stateId);
};

const getAllStatesOfWorkflow = async (workspaceId: string, workflowId: string) => {
  return axios.get(url + "/workspace/" + workspaceId + "/workflow/" + workflowId + "/states/all");
};

const getDividedStatesOfWorkflow = async (workspaceId: string, workflowId: string) => {
  return axios.get(url + "/workspace/" + workspaceId + "/workflow/" + workflowId + "/states/divided");
};

const createNewState = async (state: CreateStateInterface) => {
  console.log("new state from service", state);
  return axios.post(url + "/workspace/workflow/state/", state);
};

const getStateDetails = async (workspaceId: string, workflowId: string, stateId: string) => {
  return axios.get(url + "/workspace/" + workspaceId + "/workflow/" + workflowId + "/state/" + stateId);
};

//todo additions to here
const getNextStateDetails = async (stateId: string, nextStateId: string) => {
  return axios.get(url + "/state/approver/" + stateId + "/" + nextStateId); //todo chnage here
};

const addApproverToANextState = async (body: AddApproverInterface) => {
  return axios.post(url + "/workspace/workflow/state/approver", body);
};

const cache: Record<string, { data: any; expiry: number }> = {};
const pendingRequests: Record<string, Promise<any>> = {};
const CACHE_TTL = 5 * 60 * 1000; // Cache TTL: 5 minutes

const getGroupsOfWorkflow = async (workflowId: string, groupRequired: boolean) => {
  const cacheKey = JSON.stringify({ workflowId, groupRequired });

  // Check if the data is in the cache and not expired
  if (cache[cacheKey] && cache[cacheKey].expiry > Date.now()) {
    console.log("Using cached data for:", { workflowId, groupRequired });
    return Promise.resolve({ data: cache[cacheKey].data });
  }

  // If a request for the same key is already pending, return the same promise
  if (pendingRequests[cacheKey]) {
    console.log("Waiting for pending request for:", { workflowId, groupRequired });
    return pendingRequests[cacheKey];
  }

  // Make a new request and store the promise in pendingRequests
  console.log("Fetching data from server for:", { workflowId, groupRequired });
  const requestPromise = axios
    .post(url + "/workflow/state/groups", { id: workflowId, groupRequired })
    .then((response) => {
      // Store the response in the cache with an expiry time
      cache[cacheKey] = {
        data: response.data,
        expiry: Date.now() + CACHE_TTL,
      };

      // Remove the request from pendingRequests once resolved
      delete pendingRequests[cacheKey];

      return response;
    })
    .catch((error) => {
      // Remove the request from pendingRequests if it fails
      delete pendingRequests[cacheKey];
      throw error;
    });

  pendingRequests[cacheKey] = requestPromise;

  return requestPromise;
};

const getStatesOfWorkflow = async (workflowId: string) => {
  return axios.post(url + "/workflow/states", {id:workflowId});
};

// const getWarehousesByUser = async (userReferenceId:string, query: PaginationParams) => {
//   return axios.get(url + "/getWareHousesByUserReferenceId/" + userReferenceId +`?page=${query.page}&limit=${query.limit}&orderBy=${query.orderBy}`,
//     {
//       params: {
//         orderByColumn: query.orderByColumn
//       },
//       paramsSerializer: params => {
//         return qs.stringify(params)
//       }
//     }
//   );
// }

// const getWarehouses = async ( query: PaginationParams) => {
//   return axios.get(url + "/" + `?page=${query.page}&limit=${query.limit}&orderBy=${query.orderBy}`,
//     {
//       params: {
//         orderByColumn: query.orderByColumn,
//       },
//       paramsSerializer: (params) => {
//         return qs.stringify(params);
//       },
//     },
//   );
// };

const service = {
  create,
  getGeneralWorkflows,
  getAllWorkflows,
  getWorkflowsByTaskType,
  update,
  getAllStatesOfWorkflow,
  getDividedStatesOfWorkflow,
  createNewState,
  updateWorkflow,
  getStateDetails,
  updateState,
  deleteWorkflow,
  deleteState,
  getNextStateDetails,
  addApproverToANextState,
  getGroupsOfWorkflow,
  getStatesOfWorkflow
  // getWarehousesByUser,
  // getWarehouses,
  // update
};

export default service;
