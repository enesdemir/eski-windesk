import env from "@env";
import axios from "axios";

// import qs from "qs";

const url = env.VITE_API_USER + "user/folder";
const url_project = env.VITE_API_USER + "user/project";

const url2 = env.VITE_API_WORKSPACE + "workspace";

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
}

interface UserRemoveFromGroupInterface {
  userIdArray: {
    id: string;
  }[];
}

// interface GroupMembersInterface {
//     groupId: string;
//     page: number;
//     limit: number;
//     orderBy?: string;
//     orderByColumn?: string[] | undefined | null;
// }

const createGroup = async (workspaceId: string, folderId: string, group: GroupInterface, type: string) => {
  if (type === "Folder" || type === "folder") {
    return axios.post(url + "/groups/addFolderGroup/" + workspaceId + "/" + folderId, group);
  } else if (type === "Project" || type === "project") {
    return axios.post(url_project + "/groups/addProjectGroup/" + workspaceId + "/" + folderId, group);
  } else {
    return;
  }
};

const deleteGroup = async (groupId: string, workspaceId: string, folderId: string, type: string) => {
  if (type === "Folder" || type === "folder") {
    return axios.delete(url + "/groups/removeFolderGroup/" + workspaceId + "/" + folderId + "/" + groupId);
  } else if (type === "Project" || type === "project") {
    return axios.delete(url_project + "/groups/removeProjectGroup/" + workspaceId + "/" + folderId + "/" + groupId);
  } else {
    return;
  }
};

const updateGroup = async (groupId: string, group: UpdateGroupInterface) => {
  return axios.put(url + "/groups/updateFolderGroup/" + groupId, group);
};

const getGroups = async (workspaceId: string, folderId: string, query: PaginationParams, type: string) => {
  if (type === "Folder" || type === "folder") {
    return axios.get(
      url +
        "/groups/getFolderGroups/" +
        workspaceId +
        "/" +
        folderId +
        `?page=${query.page}&limit=${query.limit}&orderBy=${query.orderBy}&orderByColumn=${query.orderByColumn}`,
    );
  } else if (type === "Project" || type === "project") {
    return axios.get(
      url_project +
        "/groups/getProjectGroups/" +
        workspaceId +
        "/" +
        folderId +
        `?page=${query.page}&limit=${query.limit}&orderBy=${query.orderBy}&orderByColumn=${query.orderByColumn}`,
    );
  } else {
    return;
  }
};

const getUsers = async (workspaceId: string, folderId: string) => {
  return axios.get(url + "/users/getFolderUsers/" + workspaceId + "/" + folderId);
};

const groupInfo = async (groupId: string, type: string) => {
  if (type === "Folder" || type === "folder") {
    return axios.get(url + "/groups/getFolderGroup/" + groupId);
  } else if (type === "Project" || type === "project") {
    return axios.get(url_project + "/groups/getProjectGroup/" + groupId);
  } else {
    return;
  }
};

const groupUpdate = async (groupId: string, group: UpdateGroupInterface, type: string) => {
  if (type === "Folder" || type === "folder") {
    return axios.put(url + "/groups/updateFolderGroup/" + groupId, group);
  } else if (type === "Project" || type === "project") {
    return axios.put(url_project + "/groups/updateProjectGroup/" + groupId, group);
  } else {
    return;
  }
};

const roleAssignGroup = async (groupId: string, roleAssignGroup: RoleAssignGroupInterface) => {
  return axios.post(url + "/groups/addRolesToFolderGroup/" + groupId, roleAssignGroup);
};
const userAssignGroup = async (
  groupId: string,
  folderId: string,
  workspaceId: string,
  userObject: UserAssignToGroupInterface,
  type: string,
) => {
  if (type === "Folder" || type === "folder") {
    return axios.put(url + "/groups/addUserToFolderGroup/" + workspaceId + "/" + folderId + "/" + groupId, userObject);
  } else if (type === "Project" || type === "project") {
    return axios.put(
      url_project + "/groups/addUserToProjectGroup/" + workspaceId + "/" + folderId + "/" + groupId,
      userObject,
    );
  } else {
    return;
  }
};

const userRemoveGroup = async (
  groupId: string,
  folderId: string,
  workspaceId: string,
  deleteObject: UserRemoveFromGroupInterface,
  type: string,
) => {
  if (type === "Folder" || type === "folder") {
    return axios.delete(url + "/groups/removeUsersFromFolderGroup/" + workspaceId + "/" + folderId + "/" + groupId, {
      data: deleteObject,
    });
  } else if (type === "Project" || type === "project") {
    return axios.delete(
      url_project + "/groups/removeUsersFromProjectGroup/" + workspaceId + "/" + folderId + "/" + groupId,
      { data: deleteObject },
    );
  } else {
    return;
  }
};

const getGroupUsers = async (
  workspaceId: string,
  folderId: string,
  groupId: string,
  type: string,
  query: PaginationParams,
) => {
  //get group members of an folder group
  if (type === "Folder" || type === "folder") {
    return axios.get(
      url2 +
        "/users/getUserOfFolderGroup/" +
        workspaceId +
        "/" +
        folderId +
        "/" +
        groupId +
        `?page=${query.page}&limit=${query.limit}&orderBy=${query.orderBy}`,
    );
  } else if (type === "Project" || type === "project") {
    return axios.get(
      url2 +
        "/userGroups/getUserOfProjectGroup/" +
        workspaceId +
        "/" +
        folderId +
        "/" +
        groupId +
        `?page=${query.page}&limit=${query.limit}&orderBy=${query.orderBy}`,
    );
  } else {
    return;
  }
};

const userAddFolder = async (
  workspaceId: string,
  folderId: string,
  userObject: UserAssignToGroupInterface,
  type: string,
) => {
  if (type === "Folder" || type === "folder") {
    return axios.post(url + "/users/addUsersToFolder/" + workspaceId + "/" + folderId, userObject);
  } else if (type === "Project" || type === "project") {
    return axios.post(url_project + "/users/addUsersToProject/" + workspaceId + "/" + folderId, userObject);
  } else {
    return;
  }
};

const getFolderUsers = async (workspaceId: string, folderId: string, query: PaginationParams, type: string) => {
  if (type === "Folder" || type === "folder") {
    return axios.get(
      url +
        "/users/getFolderUsers/" +
        workspaceId +
        "/" +
        folderId +
        `?page=${query.page}&limit=${query.limit}&orderBy=${query.orderBy}`,
    );
  } else if (type === "Project" || type === "project") {
    return axios.get(
      url_project +
        "/users/getProjectUsers/" +
        workspaceId +
        "/" +
        folderId +
        `?page=${query.page}&limit=${query.limit}&orderBy=${query.orderBy}`,
    );
  } else {
    return;
  }
};

const getFolderUsersWithSearch = async (
  workspaceId: string,
  folderId: string,
  search: string,
  query: PaginationParams,
  type: string,
) => {
  if (type === "Folder" || type === "folder") {
    return axios.get(
      url2 +
        "/getWorkSpaceUsersByWorkSpaceId/and/folderId/with/searchString/" +
        workspaceId +
        "/" +
        folderId +
        `?page=${query.page}&limit=${query.limit}&orderBy=${query.orderBy}&searchString=${search}`,
    );
  } else if (type === "Project" || type === "project") {
    return axios.get(
      url2 +
        "/getWorkSpaceUsersByWorkSpaceId/and/projectId/with/searchString/" +
        workspaceId +
        "/" +
        folderId +
        `?page=${query.page}&limit=${query.limit}&orderBy=${query.orderBy}&searchString=${search}`,
    );
  } else {
    return;
  }
};

const removeUsersFromFolder = async (
  workspaceId: string,
  folderId: string,
  users: UserAssignToGroupInterface,
  type: string,
) => {
  if (type === "Folder" || type === "folder") {
    return axios.delete(url + "/users/removeUsersFromFolder/" + workspaceId + "/" + folderId, { data: users });
  } else if (type === "Project" || type === "project") {
    return axios.delete(url_project + "/users/removeUsersFromProject/" + workspaceId + "/" + folderId, { data: users });
  } else {
    return;
  }
};

// const findAllUsers = async (query: PaginationParams) => {
//     return axios.get(url2 + `?page=${query.page}&limit=${query.limit}&orderBy=${query.orderBy}`,
//         {
//             params: {
//                 orderByColumn: query.orderByColumn
//             },
//             paramsSerializer: params => {
//                 return qs.stringify(params)
//             }
//         }
//     );
// };

// const findAllGroups = async (query: PaginationParams) => {
//     return axios.get(url + "/groups" + `?page=${query.page}&limit=${query.limit}&orderBy=${query.orderBy}`,
//         {
//             params: {
//                 orderByColumn: query.orderByColumn
//             },
//             paramsSerializer: params => {
//                 return qs.stringify(params)
//             }
//         }
//     );
// };

// const findAllRoles = async (query: PaginationParams) => {
//     return axios.get(url + "/roles" + `?page=${query.page}&limit=${query.limit}&orderBy=${query.orderBy}`,
//         {
//             params: {
//                 orderByColumn: query.orderByColumn
//             },
//             paramsSerializer: params => {
//                 return qs.stringify(params)
//             }
//         }
//     );
// };

// const findGroupsofFolder = async (workspaceId: string, folderId: string, query: PaginationParams) => {
//     // /workspace/getWorkSpacesGroupsByWorkSpacesId / { id }
//     return axios.get(url + "/groups/" + workspaceId+"/" +folderId+ `?page=${query.page}&limit=${query.limit}&orderBy=${query.orderBy}`,
//         {
//             params: {
//                 orderByColumn: query.orderByColumn
//             },
//             paramsSerializer: params => {
//                 return qs.stringify(params)
//             }
//         }
//     );
// };

// const createGroupForWorkSpace = async (id: string, group: GroupInterface) => {
//     return axios.post(url + "/groups/" + id, group);
// };

// const groupUpdate = async (id: string, group: GroupInterface) => {
//     return axios.put(url + "/groups/" + id, group);
// };

// const deleteGroup = async (id: string, workspaceId: string) => {
//     return axios.delete(url + '/groups/' + id + "/" + workspaceId);
// };

// const groupInfo = async (id: string) => {
//     return axios.get(url + "/groups/" + id);
// };

// const getGroupMembers = async (query: GroupMembersInterface) => {
//     return axios.get(url + "/groups/" + query.groupId + "/members" + `?page=${query.page}&limit=${query.limit}&orderBy=${query.orderBy}&orderByColumn=${query.orderByColumn}`);
// };

// const roleAssignGroup = async (groupId: string, roleAssignGroup: RoleAssignGroupInterface) => {
//     return axios.post(url + "/groups/" + groupId + "/roles", roleAssignGroup);
// };

// const userAssignGroup = async (groupId: string, userObject: UserAssignToGroupInterface) => {
//     return axios.put(url + "/users/addUser/groups/" + groupId, userObject);
// };

// const userRemoveGroup = async (groupId: string, deleteObject: UserRemoveFromGroupInterface) => {
//     return axios.delete(url + "/users/deleteUser/groups/" + groupId, { data: deleteObject });
// };

const service = {
  createGroup,
  getGroups,
  deleteGroup,
  updateGroup,
  userAssignGroup,
  getUsers,
  groupInfo,
  groupUpdate,
  roleAssignGroup,
  userRemoveGroup,
  getGroupUsers,
  userAddFolder,
  getFolderUsers,
  getFolderUsersWithSearch,
  removeUsersFromFolder,
  // findAllUsers,
  // findAllGroups,
  // findAllRoles,
  // getComponentCounts,
  // findAllActive,
  // create,
  // userUpdate,
  // groupUpdate,
  // remove,
  // deleteGroup,
  // userInfo,
  // groupInfo,
  // roleInfo,
  // getGroupMembers,
  // roleAssignGroup,
  // roleRemoveGroup,
  // userRemoveGroup,
  // findSearchUsers,
  // findSearchGroups,
  // createGroupForWorkSpace
};

export default service;
