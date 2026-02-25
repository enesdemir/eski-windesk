import env from "@env";
import axios from "axios";
import qs from "qs";

const url = env.VITE_API_WORKSPACE + "workspace";
const urlTask = env.VITE_API_WORKSPACE

interface WorkSpacesLazyInterface {
  id?: string;
  labels?: string[];
}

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
  label?: string[];
  identifier?: string;
  label_target?: string[];
  searchString?: string;
}

interface SearchOrderParams {
  page?: number;
  limit?: number;
  orderBy?: string;
  orderByColumn?: string | undefined | null;
  searchString?: string;
  searchedStringTotalCount?: number;
}

interface SearchCountParams {
  searchString?: string;
}

interface SearchColumnParams {
  page?: number;
  limit?: number;
  orderBy?: string;
  orderByColumn?: string | undefined | null;
  searchColumn?: string;
  searchString?: string;
  searchType?: string;
}

interface SearchColumnOrderParams {
  page?: number;
  limit?: number;
  orderBy?: string;
  orderByColumn?: string | undefined | null;
  searchColumn?: string;
  searchString?: string;
  searchType?: string;
  searchedStringTotalCount?: number;
}

interface SearchColumnCountParams {
  searchColumn?: string;
  searchString?: string;
  searchType?: string;
}

interface AdvanceSearchPaginationParams {
  page?: number;
  limit?: number;
  orderBy?: string;
  orderByColumn?: string | undefined | null;
}

interface WorkSpaceInterface {
  id?: string;
  name: string;
  nodeType: string;
  category: string;
  description?: string;
  tag: string[] | [];
  timezone?: string;
  workflows?: any[];
}

interface FolderInterface {
  name: string;
  isPublic: boolean;
  idLabel: {
    label: string[];
    identifier: string;
  };
  description?: string;
  tag?: [];
}

interface ProjectInterface {
  name: string;
  isPublic: boolean;
  tag?: [];
  idLabel: {
    label: string[];
    identifier: string;
  };
  description?: string;
  folderType: string;
  startDate?: string;
  dueDate?: string;
}

// interface DocumentInterface {
//   label: string[];
//   identifier: string;
//   file: File;
//   name: string;
//   tag: string[];
//   description: string;
// }

interface GetDocumentsInterface {
  label: string[];
  identifier: string;
  label_target?: string[];
  paginationParams?: PaginationParams;
}
interface ExportDto {
  typeKeys: string[];
}
interface UserInterface {
  userIdArray: {
    id: string;
  }[];
}

interface WorkSpacesLazyPathIdInterface {
  id: string;
  nodeLabels: string[];
}

interface WorkSpaceGroupInterface {
  identifier: string;
  label: string[];
}

interface WorkSpaceWorkFlowInterface {
  workSpaceId: string;
  workFlowId: string;
}

// const findAll = async () => {
//   return axios.get(url);
// };

const findAllWorkSpaces = async (query: PaginationParams) => {
  return axios.get(url + `?page=${query.page}&limit=${query.limit}&orderBy=${query.orderBy}`, {
    params: {
      orderByColumn: query.orderByColumn,
    },
    paramsSerializer: (params) => {
      return qs.stringify(params);
    },
  });
};

const findAllWorkSpacesByLazy = async (workSpaces: WorkSpacesLazyInterface) => {
  return axios.post(url + "/children/get/lazy", workSpaces);
};

const findAllWorkSpacesByLazyPathById = async (workSpaces: WorkSpacesLazyPathIdInterface) => {
  return axios.post(url + "/tree/lazyloadingByPath", workSpaces);
};

const getDocuments = async (getDocument: GetDocumentsInterface) => {
  return axios.post(url + "/parent/children", getDocument);
};

const getWorkSpaceWithChildren = async (id: string | undefined) => {
  return axios.get(url + "/children/" + id);
};

const getComponentCounts = async () => {
  return axios.get(url + "/totalCount");
};

const findAllActive = async () => {
  return axios.get(`${url}/getClassificationByIsActiveStatus/active`);
};

const createWorkSpace = async (workSpace: WorkSpaceInterface) => {
  return axios.post(url, workSpace);
};

const createFolder = async (folder: FolderInterface) => {
  return axios.post(url + "/folder/", folder);
};

const createProject = async (project: ProjectInterface) => {
  return axios.post(url + "/project/", project);
};

const createDocument = async (document: any) => {
  return axios.post(url + "/string/single", document);
};

const updateDocument = async (document: any) => {
  return axios.post(url + "/workspace/documentUpdate", document);

  // return axios.post(url + "/update/document", document);
};

const updateWorkSpace = async (id: string, workSpace: WorkSpaceInterface) => {
  return axios.patch(url + "/" + id, workSpace);
};

const addWorkFlowToWorkSpace = async (params: WorkSpaceWorkFlowInterface) => {
  return axios.post(url + "/addWorkFlowToWorkSpace/1/2/3/4/5/6", params);
};


const updateFolder = async (id: string, folder: FolderInterface) => {
  return axios.patch(url + "/folder/" + id, folder);
};

const updateProject = async (id: string, project: ProjectInterface) => {
  return axios.patch(url + "/project/" + id, project);
};

const removeWorkSpace = async (id: string) => {
  return axios.delete(url + "/" + id);
};

const removeFolder = async (id: string) => {
  return axios.delete(url + "/folder/" + id);
};

const removeProject = async (id: string) => {
  return axios.delete(url + "/project/" + id);
};

const removeDocument = async (id: string) => {
  return axios.delete(url + "/file/" + id);
};

const nodeInfoByKey = async (key: string) => {
  return axios.get(url + "/" + key);
};

const nodeInfo = async (id: string) => {
  return axios.get(url + "/identifier/" + id);
};

const findSearch = async (query: SearchParams) => {
  return axios.get(
    url +
    "/search/allfields" +
    `?page=${query.page}&limit=${query.limit}&orderBy=${query.orderBy}&orderByColumn=${query.orderByColumn}&label=${query.label}&identifier=${query.identifier}&label_target=${query.label_target}&searchString=${query.searchString}`,
  );
};

const findSearchOrder = async (query: SearchOrderParams) => {
  return axios.get(
    url +
    "/search/" +
    `?page=${query.page}&limit=${query.limit}&orderBy=${query.orderBy}&orderByColumn=${query.orderByColumn}&searchString=${query.searchString}&searchedStringTotalCount=${query.searchedStringTotalCount}`,
  );
};

const getSearchTotalCounts = async (query: SearchCountParams) => {
  // return axios.get(url + "/search/totalCount" + `?searchString=${query.searchString}`);
  return axios.get(`${url}/search/totalCount?searchString=${query.searchString}`);
};

const findSearchByColumn = async (query: SearchColumnParams) => {
  return axios.get(
    url +
    "/searchByColumn/" +
    `?page=${query.page}&limit=${query.limit}&orderBy=${query.orderBy}&orderByColumn=${query.orderByColumn}&searchColumn=${query.searchColumn}&searchString=${query.searchString}&searchType=${query.searchType}`,
  );
};

const findSearchByColumnOrder = async (query: SearchColumnOrderParams) => {
  return axios.get(
    url +
    "/searchByColumn/" +
    `?page=${query.page}&limit=${query.limit}&orderBy=${query.orderBy}&orderByColumn=${query.orderByColumn}&searchColumn=${query.searchColumn}&searchString=${query.searchString}&searchType=${query.searchType}&searchedStringTotalCount=${query.searchedStringTotalCount}`,
  );
};

const getSearchColumnTotalCounts = async (query: SearchColumnCountParams) => {
  return axios.get(
    url +
    "/searchByColumn/totalCount" +
    `?searchColumn=${query.searchColumn}&searchString=${query.searchString}&searchType=${query.searchType}`,
  );
};

const getRelation = async () => {
  return axios.get(`${url}/relationArray`);
};

const findAdvanceSearch = async (query: AdvanceSearchPaginationParams, searchValues: any) => {
  return axios.post(
    url +
    "/advancedSearch/" +
    `?page=${query.page}&limit=${query.limit}&orderBy=${query.orderBy}&orderByColumn=${query.orderByColumn}`,
    searchValues,
  );
};

const getAdvanceSearchTotalCounts = async (searchValues: any) => {
  return axios.post(url + "/advancedSearch/count", searchValues);
};

const exportComponents = async (body: ExportDto) => {
  return axios.post(url + "/excel/getComponents", body, {
    responseType: "arraybuffer",
  });
};

const addUserToWorkSpace = async (workSpaceId: string, user: UserInterface) => {
  return axios.post(url + "/addUserToWorkSpace/" + workSpaceId, user);
};

const getDefaultWorkSpaceOfUser = async (id: string | undefined) => {
  return axios.get(url + "/getDefaultWorkSpaceOfUser/" + id);
};

const addDefaultWorkSpace = async (workSpaceId: string, userId: string | undefined) => {
  return axios.post(url + "/addDefaultWorkSpace/" + workSpaceId + "/" + userId);
};

const deleteDefaultWorkSpace = async (workSpaceId: string, userId: string | undefined) => {
  return axios.delete(url + "/deleteDefaultWorkSpace/" + workSpaceId + "/" + userId);
};

const getPinnedWorkSpaceOfUser = async (id: string | undefined) => {
  return axios.get(url + "/getPinnedWorkSpacesOfUser/" + id);
};

const addPinnedWorkSpace = async (workSpaceId: string, userId: string | undefined) => {
  return axios.post(url + "/addPinnedWorkSpace/" + workSpaceId + "/" + userId);
};

const deletePinnedWorkSpace = async (workSpaceId: string, userId: string | undefined) => {
  return axios.delete(url + "/deletePinnedWorkSpace/" + workSpaceId + "/" + userId);
};

const findWorkSpaceUsers = async (params: WorkSpaceGroupInterface) => {
  return axios.post(url + "/get/container/usersOrGroups", params);
};

const findWorkspaceGroups = async (workSpaceId: string) => {
  return axios.get(`${url}/get/workspace/groups/by/workspaceid/${workSpaceId}`);
}

const service = {
  findAllWorkSpaces,
  findAllWorkSpacesByLazy,
  findAllWorkSpacesByLazyPathById,
  getDocuments,
  getWorkSpaceWithChildren,
  getComponentCounts,
  findAllActive,
  createWorkSpace,
  createFolder,
  createProject,
  createDocument,
  updateDocument,
  updateWorkSpace,
  updateFolder,
  updateProject,
  removeWorkSpace,
  removeFolder,
  removeProject,
  removeDocument,
  nodeInfoByKey,
  nodeInfo,
  findSearch,
  findSearchOrder,
  getSearchTotalCounts,
  findSearchByColumn,
  findSearchByColumnOrder,
  getSearchColumnTotalCounts,
  getRelation,
  findAdvanceSearch,
  getAdvanceSearchTotalCounts,
  exportComponents,
  addUserToWorkSpace,
  getDefaultWorkSpaceOfUser,
  addDefaultWorkSpace,
  deleteDefaultWorkSpace,
  getPinnedWorkSpaceOfUser,
  addPinnedWorkSpace,
  deletePinnedWorkSpace,
  findWorkSpaceUsers,
  findWorkspaceGroups,
  addWorkFlowToWorkSpace
};

export default service;
