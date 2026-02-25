import env from "@env";
import axios from "axios";
import qs from "qs";

const url = env.VITE_API_USER + "user/workspace"; //? control if it duplicates
const url2 = env.VITE_API_USER + "user/"; //? control if it duplicates
const url3 = env.VITE_API_WORKSPACE + "workspace";
interface PaginationParams {
  page?: number;
  limit?: number;
  orderBy?: string;
  orderByColumn?: string[] | undefined | null;
}
// interface SearchParams {
//     page?: number;
//     limit?: number;
//     orderBy?: string;
//     orderByColumn?: string | undefined | null;
//     searchColumn?: string;
//     searchString?: string;
// }
// interface UserInterface {
//     username?: string;
//     firstName?: string;
//     lastName?: string;
//     credentials?: {
//         type: string;
//         value: string;
//     }
//     isActice?: boolean;
// }

// interface UserInterface{
//     userIdArray: string[];

// }

interface WorkspaceUserAddDeleteInterface {
  userIdArray: {
    id: string;
  }[];
}

interface RoleAssignUsersInterface {
  roles: {
    id: string;
    name: string;
  }[];
  userIdArray: string[];
}
interface RoleUpdateUsersInterface {
  roles: {
    id: string;
    name: string;
  }[];
}

interface UserIdObject {
  id: string;
}

interface RoleObject {
  name: string;
}

export interface CustomRoleInterface {
  workSpaceId: string;
  roleNames: RoleObject[];
  userIds: UserIdObject[];
}

const addUserToWorkspace = async (users: WorkspaceUserAddDeleteInterface, workspaceId: string) => {
  return axios.post(url + "/users/addUserToWorkSpace/" + workspaceId, users);
};

const getUsersOfWorkspace = async (workspaceId: string, query: PaginationParams) => {
  return axios.get(
    url3 +
      "/getWorkSpaceUsersByWorkSpaceId/" +
      workspaceId +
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

const getUsersOfWorkspaceWithSearch = async (workspaceId: string, search: string, query: PaginationParams) => {
  return axios.get(
    url3 +
      "/getWorkSpaceUsersByWorkSpaceId/with/searchString/" +
      workspaceId +
      `?page=${query.page}&limit=${query.limit}&orderBy=${query.orderBy}&searchString=${search}`,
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

const removeUserFromWorkspace = async (users: WorkspaceUserAddDeleteInterface, workspaceId: string) => {
  return axios.delete(url3 + "/users/deleteUserFromWorkSpace/" + workspaceId, { data: users });
};

const roleAssignUsers = async (roleAssignUsers: RoleAssignUsersInterface) => {
  return axios.post(url2 + "roles/addRolesToUsers/by/data", roleAssignUsers); //todo change the url later
};

const updateUserRoles = async (userId: string, roles: RoleUpdateUsersInterface) => {
  return axios.put(url2 + userId + "/roles", roles); //todo change the url later
};

const addCustomRolesToUsers = async (data: CustomRoleInterface) => {
  return axios.post(`${url2}addCustomRolesToUser`, data);
};

const updateCustomRolesOfUsers = async (data: CustomRoleInterface) => {
  return axios.post(`${url2}users/customRoles/update`, data);
};

const service = {
  addUserToWorkspace,
  getUsersOfWorkspace,
  removeUserFromWorkspace,
  roleAssignUsers,
  updateUserRoles,
  getUsersOfWorkspaceWithSearch,
  addCustomRolesToUsers,
  updateCustomRolesOfUsers,
};

export default service;
