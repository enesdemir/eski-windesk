import env from "@env";
import axios from "axios";
import qs from "qs";

const url = env.VITE_API_ASSET + "spare";

interface PaginationParams {
  page?: number;
  limit?: number;
  orderBy?: string;
  orderByColumn?: string[] | undefined | null;
}
// interface SpareInterface {
//     name: string,
//     space: {},
//     category: string,
//     supplier: string,
//     creatorId: string,
//     deletorId:string,
//     spaceType: string,
//     description: string,
//     tag: [],
//     tagNumber: string,
//     setNumber: string,
//     partNumber: string,
//     count: number,
//     parentId: string,
// }
interface SearchParams {
  page?: number;
  limit?: number;
  orderBy?: string;
  orderByColumn?: string | undefined | null;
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
interface SearchOrderParams {
  page?: number;
  limit?: number;
  orderBy?: string;
  orderByColumn?: string | undefined | null;
  searchString?: string;
  searchedStringTotalCount?: number;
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
interface SearchSpareParams {
  searchString?: string;
}
interface SearchColumnCountParams {
  searchColumn?: string;
  searchString?: string;
  searchType?: string;
}
const create = async (spare: any) => {
  return axios.post(url, spare);
};

const findSpares = async (query: PaginationParams) => {
  return axios.get(url + `?page=${query.page}&limit=${query.limit}&orderBy=${query.orderBy}`, {
    params: {
      orderByColumn: query.orderByColumn,
    },
    paramsSerializer: (params) => {
      return qs.stringify(params);
    },
  });
};
const getSpareCounts = async () => {
  return axios.get(url + "/totalCount");
};

const findSearch = async (query: SearchParams) => {
  return axios.get(
    `${url}/search/?page=${query.page}&limit=${query.limit}&orderBy=${query.orderBy}&orderByColumn=${query.orderByColumn}&searchString=${query.searchString}`,
  );
};

const findSearchByColumn = async (query: SearchColumnParams) => {
  return axios.get(
    url +
      "/searchByColumn/" +
      `?page=${query.page}&limit=${query.limit}&orderBy=${query.orderBy}&orderByColumn=${query.orderByColumn}&searchColumn=${query.searchColumn}&searchString=${query.searchString}&searchType=${query.searchType}`,
  );
};

const findSearchOrder = async (query: SearchOrderParams) => {
  return axios.get(
    url +
      "/search/order" +
      `?page=${query.page}&limit=${query.limit}&orderBy=${query.orderBy}&orderByColumn=${query.orderByColumn}&searchString=${query.searchString}&searchedStringTotalCount=${query.searchedStringTotalCount}`,
  );
};

const findSearchByColumnOrder = async (query: SearchColumnOrderParams) => {
  return axios.get(
    url +
      "/searchByColumn/order" +
      `?page=${query.page}&limit=${query.limit}&orderBy=${query.orderBy}&orderByColumn=${query.orderByColumn}&searchColumn=${query.searchColumn}&searchString=${query.searchString}&searchType=${query.searchType}&searchedStringTotalCount=${query.searchedStringTotalCount}`,
  );
};

const getSearchSpareCounts = async (query: SearchSpareParams) => {
  return axios.get(`${url}/search/totalCount?searchString=${query.searchString}`);
};
const getSearchColumnSpareCounts = async (query: SearchColumnCountParams) => {
  return axios.get(
    url +
      "/searchByColumn/totalCount" +
      `?searchColumn=${query.searchColumn}&searchString=${query.searchString}&searchType=${query.searchType}`,
  );
};

const remove = async (id: string) => {
  return axios.delete(url + "/" + id);
};

const multipleDelete = async (children_keys: string[]) => {
  return axios.delete(url + "/multipleDelete/byId", { data: children_keys });
};
const update = async (id: string, spare: any) => {
  return axios.patch(url + "/" + id, spare);
};
const nodeInfoById = async (id: string) => {
  return axios.get(url + "/identifier/" + id);
};
const addFiles = async (files: any) => {
  return axios.post(url + "/addFiles/", files, {
    headers: {
      "Content-Type": "multipart/form-data", // Form verileri için gereklidir
    },
  });
};

const service = {
  findSpares,
  create,
  getSpareCounts,
  findSearch,
  findSearchByColumn,
  findSearchOrder,
  findSearchByColumnOrder,
  getSearchSpareCounts,
  getSearchColumnSpareCounts,
  remove,
  multipleDelete,
  update,
  nodeInfoById,
  addFiles,
};

export default service;
