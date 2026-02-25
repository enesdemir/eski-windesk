import env from "@env";
import axios from "axios";
import qs from "qs";

const url_user_workspace = env.VITE_API_USER + "user/workspace"; //? control if it duplicates
const url_user = env.VITE_API_USER + "user/"; //? control if it duplicates
const url_workspace_workspace = env.VITE_API_WORKSPACE + "workspace";
const url_container = env.VITE_API_WORKSPACE + "container";

interface PaginationParams {
  page?: number;
  limit?: number;
  orderBy?: string;
  orderByColumn?: string[] | undefined | null;
}
interface SearchParams {
  page?: number;
  limit?: number;
  orderBy?: string;
  orderByColumn?: string | undefined | null;
  searchColumn?: string;
  searchString?: string;
  searchType?: string;
}
interface UserInterface {
  username?: string;
  firstName?: string;
  lastName?: string;
  credentials?: {
    type: string;
    value: string;
  };
  isActice?: boolean;
}

interface GroupInterface {
  name: string;
}

interface UpdateGroupInterface {
  name: string;
  roles: {
    name: string;
  }[];
}

interface RoleAssignGroupInterface {
  roles: {
    id: string;
    name: string;
  }[];
}

interface UserAssignToGroupInterface {
  userIdArray: {
    id: string;
  }[];
  workSpaceId: string;
  workSpaceLabel: string[];
}

interface UserRemoveFromGroupInterface {
  userIdArray: {
    id: string;
  }[];
  workSpaceId: string;
  workSpaceLabel: string[];
}

interface GroupMembersInterface {
  groupId: string;
  page: number;
  limit: number;
  orderBy?: string;
  orderByColumn?: string[] | undefined | null;
}

// const findAll = async () => {
//   return axios.get(url_user_workspace);
// };

const findAllUsers = async (query: PaginationParams) => {
  return axios.get(url_user + `?page=${query.page}&limit=${query.limit}&orderBy=${query.orderBy}`, {
    params: {
      orderByColumn: query.orderByColumn,
    },
    paramsSerializer: (params) => {
      return qs.stringify(params);
    },
  });
};

const findAllGroups = async (query: PaginationParams) => {
  return axios.get(
    url_user_workspace +
      "/groups/getWorkspaceGroups" +
      `?page=${query.page}&limit=${query.limit}&orderBy=${query.orderBy}`, //TODO CHANGE THIS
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

const findAllGroupsofWorkspace = async (id: string, query: PaginationParams) => {
  // /workspace/getWorkSpacesGroupsByWorkSpacesId / { id }
  return axios.get(
    url_user_workspace +
      "/groups/getWorkspaceGroups/" +
      id +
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

const findAllUsersOfWorkspace = async (workSpaceId: string, query: PaginationParams) => {
  // /workspace/getWorkSpacesGroupsByWorkSpacesId / { id }
  return axios.get(
    url_user_workspace +
      "/users/getWorkSpaceUsers/" +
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

const findAllRoles = async (query: PaginationParams) => {
  return axios.get(
    url_user_workspace +
      "/roles/getRolesFromKeycloak" +
      `?page=${query.page}&limit=${query.limit}&orderBy=${query.orderBy}`, //TODO CHANGE THIS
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

const createGroup = async (group: GroupInterface) => {
  return axios.post(url_user_workspace + "/groups", group);
};

const createGroupForWorkSpace = async (id: string, group: GroupInterface) => {
  return axios.post(url_user_workspace + "/groups/addWorkspaceGroup/" + id, group);
};

const groupUpdate = async (id: string, group: UpdateGroupInterface) => {
  return axios.put(url_user_workspace + "/groups/updateWorkspaceGroup/" + id, group);
};

const deleteGroup = async (id: string, workspaceId: string) => {
  return axios.delete(url_workspace_workspace + "/groups/deleteWorkspaceGroup/" + id + "/" + workspaceId);
};

const deleteGroupV2 = async (type: string, groupId: string, containerId: string) => {
  return axios.delete(url_container + "/deleteContainerGroup/" + type + "/" + groupId + "/" + containerId);
}

const groupInfo = async (id: string) => {
  return axios.get(url_user_workspace + "/groups/getWorkspaceGroup/" + id);
};

const getGroupMembers = async (query: GroupMembersInterface) => {
  return axios.get(
    url_user_workspace +
      "/groups/getWorkspaceGroupUsers/" +
      query.groupId +
      "/members" +
      `?page=${query.page}&limit=${query.limit}&orderBy=${query.orderBy}&orderByColumn=${query.orderByColumn}`,
  );
};

const getWorkSpaceGroupMembers = async (workspaceId: string, groupdId: string, query: any) => {
  return axios.get(
    url_workspace_workspace +
      "/users/getUsersOfWorkSpaceGroup/" +
      workspaceId +
      "/" +
      groupdId +
      `?page=${query.page}&limit=${query.limit}&orderBy=${query.orderBy}&orderByColumn=${query.orderByColumn}`,
  );
};

const roleAssignGroup = async (groupId: string, roleAssignGroup: RoleAssignGroupInterface) => {
  return axios.post(url_user_workspace + "/groups/addRolesToWorkspaceGroup/" + groupId + "/roles", roleAssignGroup);
};

const userAssignGroup = async (groupId: string, userObject: UserAssignToGroupInterface) => {
  return axios.put(url_user_workspace + "/users/addUserToWorkspaceGroup/groups/" + groupId, userObject); //TODO FIX THIS
};

const userRemoveGroup = async (groupId: string, deleteObject: UserRemoveFromGroupInterface) => {
  console.log("deleteObject", deleteObject);
  return axios.delete(url_user_workspace + "/users/removeUsersFromWorkspaceGroup/groups/" + groupId, {
    data: deleteObject,
  });
};

const createAndAddGroupForWorkSpace = async (id: string, group: GroupInterface) => {};
const url = env.VITE_API_USER + "user";

const findSearchUsers = async (query: SearchParams) => {
  return axios.get(
    url +
      "/search/" +
      `?page=${query.page}&limit=${query.limit}&orderBy=${query.orderBy}&orderByColumn=${query.orderByColumn}&searchColumn=${query.searchColumn}&searchString=${query.searchString}&searchType=${query.searchType}  `,
  );
};
const findWithSearchStringByColumn = async (query: SearchParams) => {
  return axios.get(
    url +
      "/findWithSearchStringByColumn/" +
      `?page=${query.page}&limit=${query.limit}&orderBy=${query.orderBy}&orderByColumn=${query.orderByColumn}&searchColumn=${query.searchColumn}&searchString=${query.searchString}&searchType=${query.searchType}  `,
  );
};
const findSearchGroups = async (query: SearchParams) => {
  return axios.get(
    url +
      "/groups/search/" +
      `?page=${query.page}&limit=${query.limit}&orderBy=${query.orderBy}&orderByColumn=${query.orderByColumn}&searchColumn=${query.searchColumn}&searchString=${query.searchString}`,
  );
};
const service = {
  createGroup,
  findAllUsers,
  findAllGroups,
  findAllRoles,
  getWorkSpaceGroupMembers,
  // getComponentCounts,
  // findAllActive,
  // create,
  // userUpdate,
  groupUpdate,
  // remove,
  deleteGroup,
  // userInfo,
  groupInfo,
  // roleInfo,
  getGroupMembers,
  roleAssignGroup,
  userAssignGroup,
  // roleRemoveGroup,
  userRemoveGroup,
  // findSearchUsers,
  // findSearchGroups,
  findAllGroupsofWorkspace,
  createGroupForWorkSpace,
  findAllUsersOfWorkspace,
  deleteGroupV2
};

export default service;
