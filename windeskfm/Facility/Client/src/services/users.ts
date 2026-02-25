import env from "@env";
import axios from "axios";
import qs from "qs";

const url = env.VITE_API_USER + "user";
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
  dateFormat?: string;
  timezone?: string;
  credentials?: {
    type: string;
    value: string;
  };
  isActice?: boolean;
}

interface GroupInterface {
  name: string;
}

interface PasswordInterface {
  password: string;
  re_password: string;
}

interface RoleAssignGroupInterface {
  roles: {
    id: string;
    name: string;
  }[];
}

interface GroupMembersInterface {
  groupId: string;
  page: number;
  limit: number;
  orderBy?: string;
  orderByColumn?: string[] | undefined | null;
}

interface UserArrayInterface {
  userArray: string[] | undefined | null;
  content: string;
}

// const findAll = async () => {
//   return axios.get(url);
// };

const findAllUsers = async (query: PaginationParams) => {
  return axios.get(url + `?page=${query.page}&limit=${query.limit}&orderBy=${query.orderBy}`, {
    params: {
      orderByColumn: query.orderByColumn,
    },
    paramsSerializer: (params) => {
      return qs.stringify(params);
    },
  });
};

const getActiveUsers = async (query: PaginationParams) => {
  return axios.get(`${url}/users/onlineUsersFromNovu?page=${query.page}&limit=${query.limit}`, {
    params: {
      orderByColumn: query.orderByColumn,
    },
    paramsSerializer: (params) => {
      return qs.stringify(params);
    },
  });
};

const getUnseenNotificationsCount = async (userId: string) => {
  return axios.get(`${url}/users/unseenNotificationsCount/${userId}`);
};

const findAllGroups = async (query: PaginationParams) => {
  return axios.get(`${url}/groups?page=${query.page}&limit=${query.limit}&orderBy=${query.orderBy}`, {
    params: {
      orderByColumn: query.orderByColumn,
    },
    paramsSerializer: (params) => {
      return qs.stringify(params);
    },
  });
};

const findAllRoles = async (query: PaginationParams) => {
  return axios.get(`${url}/roles?page=${query.page}&limit=${query.limit}&orderBy=${query.orderBy}`, {
    params: {
      orderByColumn: query.orderByColumn,
    },
    paramsSerializer: (params) => {
      return qs.stringify(params);
    },
  });
};

const getComponentCounts = async () => {
  return axios.get(url + "/totalCount");
};

const findAllActive = async () => {
  return axios.get(`${url}/getClassificationByIsActiveStatus/active`);
};

const create = async (user: UserInterface) => {
  return axios.post(url, user);
};

const createGroup = async (group: GroupInterface) => {
  return axios.post(url + "/groups", group);
};

const userUpdate = async (id: string, user: UserInterface) => {
  return axios.put(url + "/" + id, user);
};

const groupUpdate = async (id: string, group: GroupInterface) => {
  return axios.put(url + "/groups/" + id, group);
};

const remove = async (id: string) => {
  return axios.delete(url + "/" + id);
};

const removeGroup = async (id: string) => {
  return axios.delete(url + "/groups/" + id);
};

const userInfo = async (id: string) => {
  return axios.get(url + "/" + id);
};

const groupInfo = async (id: string) => {
  return axios.get(url + "/groups/" + id);
};

const roleInfo = async (name: string) => {
  return axios.get(url + "/roles/" + name);
};

const getGroupMembers = async (query: GroupMembersInterface) => {
  return axios.get(
    url +
      "/groups/" +
      query.groupId +
      "/members" +
      `?page=${query.page}&limit=${query.limit}&orderBy=${query.orderBy}&orderByColumn=${query.orderByColumn}`,
  );
};

const roleAssignGroup = async (groupId: string, roleAssignGroup: RoleAssignGroupInterface) => {
  return axios.post(url + "/groups/" + groupId + "/roles", roleAssignGroup);
};

const userAssignGroup = async (userId: string, groupId: string) => {
  return axios.put(url + "/users/" + userId + "/groups/" + groupId);
};

const roleRemoveGroup = async (groupId: string, roleAssignGroup: RoleAssignGroupInterface) => {
  return axios.delete(url + "/groups/" + groupId + "/roles", { data: roleAssignGroup });
};

const userRemoveGroup = async (userId: string, groupId: string) => {
  return axios.delete(url + "/users/" + userId + "/groups/" + groupId);
};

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

const updatePassword = async (userId: string, passwords: PasswordInterface) => {
  return axios.put(url + "/users/password/" + userId, passwords);
};

const resetPicture = async (userId: string) => {
  return axios.delete(url + "/users/deletePicture/" + userId);
};

const notificationRemoveAll = async (userId: string) => {
  return axios.delete(url + "/users/deleteNotificationsOfUser/" + userId);
};

const sendNotificationsToUser = async (userArray: UserArrayInterface) => {
  return axios.post(url + "/users/sendNotificationsToUser/", userArray);
};

const sendNotificationsToUserWithEmail = async (userArray: UserArrayInterface) => {
  return axios.post(url + "/users/sendNotificationsToUserWithEmail/", userArray);
};

const getTopLevelIssueRequestTypes = async () => {
  return axios.get(url + "/top-level-issue-request-types");
};

const service = {
  findAllUsers,
  findAllGroups,
  findAllRoles,
  getComponentCounts,
  findAllActive,
  create,
  createGroup,
  userUpdate,
  groupUpdate,
  remove,
  removeGroup,
  userInfo,
  groupInfo,
  roleInfo,
  getGroupMembers,
  roleAssignGroup,
  userAssignGroup,
  roleRemoveGroup,
  findWithSearchStringByColumn,
  userRemoveGroup,
  findSearchUsers,
  findSearchGroups,
  updatePassword,
  resetPicture,
  getActiveUsers,
  getUnseenNotificationsCount,
  notificationRemoveAll,
  sendNotificationsToUser,
  sendNotificationsToUserWithEmail,
  getTopLevelIssueRequestTypes,
};

export default service;
