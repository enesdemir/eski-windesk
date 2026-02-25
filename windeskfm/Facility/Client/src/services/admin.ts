import env from "@env";
import axios from "axios";
import qs from "qs";

const url = env.VITE_API_USER + "user";
const urlWorkpace = env.VITE_API_WORKSPACE + "workspace";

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

interface CreateWorkSpaceRolesParams {
  containerId: Number; // workspace id
  containerType: String; //"WorkSpace";
}

export enum AssigneeType {
  Group = "Group",
  User = "User",
}

export enum ContainerType {
  WorkSpace = "WorkSpace",
  Project = "Project",
  Folder = "Folder",
}

export enum ProcessType {
  Add = "Add",
  Delete = "Delete",
}

export enum OperationalType {
  OperationalGroup = "OperationalGroup",
  RolesGroup = "RolesGroup",
}

interface GetWorkspaceRolesOfUserParams {
  containerId: Number; // workspace id,
  containerType: ContainerType; //"WorkSpace",
  assigneeId: String; // user id
  assigneeType: AssigneeType; // "Group" or "User"
}

// interface GetAllWorkspaceRolesParams {
//   containerType: ContainerType; // "WorkSpace",
//   containerId: Number; // workspace id
// }
interface RoleDeifinitionParams {
  name: String;
  id: String;
}

interface AssignWorkspaceRolesToUserParams {
  roles: RoleDeifinitionParams[];
  assigneeId: String; // user id
  assigneeType: AssigneeType; // "Group" or "User",
  containerId: Number; // workspace id,
  containerType: ContainerType; // "WorkSpace",
  processType: ProcessType;
  operationalType: OperationalType;
}

interface GetUserParams {
  id: String;
}
export interface AddUsersForWorkspaceGroupParams {
  userIdArray: GetUserParams[];
  groupIds: String[];
  containerId: Number; // workspace id
  containerType: ContainerType; // "WorkSpace" or "Project" or "Folder"
  processType: ProcessType;
}

export interface RemoveUserForWorkspaceGroupParams {
  userIdArray: GetUserParams[];
  groupId: String;
  containerId: Number; // workspace id
  containerType: ContainerType; // "WorkSpace" or "Project" or "Folder"
  processType: ProcessType;
}
export interface SetUserAsAdminForWorkspaceGroupParams {
  userIdArray: GetUserParams[];
  groupId: String;
  processType: ProcessType;
}
interface CreateGroupForWorkspaceParams {
  containerId: Number; // workspace id
  containerType: ContainerType; // "WorkSpace", "Project", "Folder"
  operationalType: OperationalType; // "OperationalGroup", "RolesGroup"
  groups: [
    {
      name: String;
      path: String; //can be empty string
    },
  ];
}

interface AssigGlobalRolesToUserParams {
  roles: RoleDeifinitionParams[];
}

interface UpdateGlobalRolesOfUserAndGroupParams {
  roles: RoleDeifinitionParams[];
}

interface WorkspaceGroupIdInterface {
  id: String;
}
interface WorkspaceGroupIdArrayInterface {
  groupGetArray: WorkspaceGroupIdInterface[];
}

const findAllRolesOfUser = async (userId: String) => {
  return axios.get(url + "/roles/getRolesOfUser/" + userId);
};

const findAllRolesOfGroup = async (groupId: String) => {
  return axios.get(url + "/roles/getRolesOfGroup/" + groupId);
};

const getWorkspaceRolesOfUserOrGroup = async (body: GetWorkspaceRolesOfUserParams) => {
  return axios.post(url + "/container/get/assignee/roles", body);
};

const assignWorkspaceRolesToUser = async (data: AssignWorkspaceRolesToUserParams) => {
  return axios.post(url + "/container/assignee/roles", data);
};

const getAllRolesOfWorkspace = async (containerId: Number, containerType: ContainerType, query: PaginationParams) => {
  return axios.get(
    url +
      "/container/roles/" +
      containerId +
      "/" +
      containerType +
      `?page=${query.page}&limit=${query.limit}&orderBy=${query.orderBy}$orderByColumn=${query.orderByColumn}`,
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

const getAllGlobalRoles = async (query: PaginationParams) => {
  return axios.get(
    url +
      "/roles" +
      `?page=${query.page}&limit=${query.limit}&orderBy=${query.orderBy}$orderByColumn=${query.orderByColumn}`,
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

const assignGlobalRolesToUser = async (userId: String, data: AssigGlobalRolesToUserParams) => {
  return axios.post(url + "/" + userId + "/roles/", data);
};

const updateGlobalRolesOfUser = async (userId: String, data: UpdateGlobalRolesOfUserAndGroupParams) => {
  return axios.put(url + "/" + userId + "/roles/", data);
};

const addGlobalRolesToGroup = async (groupId: String, data: UpdateGlobalRolesOfUserAndGroupParams) => {
  return axios.post(url + "/groups/" + groupId + "/roles", data);
};

const getWorkspaceGroupsByIdsMultiple = async (groupIdArray: any) => {
  return axios.post(url + "/groups/multipleGet", groupIdArray);
};
const createGroupForWorkspace = async (data: CreateGroupForWorkspaceParams) => {
  return axios.post(url + "/container/groups", data);
};

const getAllWorkspaceGroups = async (
  containerId: Number,
  containerType: ContainerType,
  operationalType: OperationalType,
  query: PaginationParams,
) => {
  return axios.get(
    url +
      "/container/groups/" +
      containerId +
      "/" +
      containerType +
      "/" +
      operationalType +
      `?page=${query.page}&limit=${query.limit}&orderBy=${query.orderBy}$orderByColumn=${query.orderByColumn}`,
    {
      params: {
        // page: query.page,
        // limit: query.limit,
        // orderBy: query.orderBy,
        orderByColumn: query.orderByColumn,
      },
      paramsSerializer: (params) => {
        return qs.stringify(params);
      },
    },
  );
};

const getUsersOfGroup = async (groupId: String, query: PaginationParams) => {
  return axios.get(url + "/groups/" + groupId + "/members", {
    params: {
      // page: query.page,
      // limit: query.limit,
      // orderBy: query.orderBy,
      orderByColumn: query.orderByColumn,
    },
    paramsSerializer: (params) => {
      return qs.stringify(params);
    },
  });
};

const addUsersToWorkspaceGroup = async (data: AddUsersForWorkspaceGroupParams) => {
  console.log(data, "DATA");
  return axios.post(url + "/container/users/groups/v2", data);
};

const removeUsersFromWorkspaceGroup = async (data: RemoveUserForWorkspaceGroupParams) => {
  return axios.post(url + "/container/users/groups", data);
};

const setUserAsAdminForWorkspaceGroup = async (data: SetUserAsAdminForWorkspaceGroupParams) => {
  return axios.post(urlWorkpace + "/set/users/admin/for/usergroup", data);
};

const service = {
  findAllRolesOfUser,
  getWorkspaceRolesOfUserOrGroup,
  assignWorkspaceRolesToUser,
  getAllRolesOfWorkspace,
  getAllGlobalRoles,
  assignGlobalRolesToUser,
  updateGlobalRolesOfUser,
  getWorkspaceGroupsByIdsMultiple,
  createGroupForWorkspace,
  getAllWorkspaceGroups,
  getUsersOfGroup,
  addUsersToWorkspaceGroup,
  removeUsersFromWorkspaceGroup,
  findAllRolesOfGroup,
  addGlobalRolesToGroup,
  setUserAsAdminForWorkspaceGroup
};

export default service;
