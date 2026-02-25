import env from "@env";
import axios from "axios";
import qs from "qs";

const url = env.VITE_API_ASSET + "services";
interface PaginationParams {
  page?: number;
  limit?: number;
  orderBy?: string;
  orderByColumn?: string[] | undefined | null;
}
// interface ServicesInterface {
//     name: string;
//     category:string;
//     serviceType: string;
//     purchaseGroupCode:string;
//     unit:string;
//     materialGroupCode:string;
//     description: string;
//     tag: string[];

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
  orderByColumn?: string | string[] | undefined | null;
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
interface SearchTypeParams {
  searchString?: string;
}
interface SearchColumnCountParams {
  searchColumn?: string;
  searchString?: string;
  searchType?: string;
}
const create = async (services: any) => {
  return axios.post(url, services);
};
const findAll = async (query: PaginationParams) => {
  return axios.get(url + `?page=${query.page}&limit=${query.limit}&orderBy=${query.orderBy}`, {
    params: {
      orderByColumn: query.orderByColumn,
    },
    paramsSerializer: (params) => {
      return qs.stringify(params);
    },
  });
};

const getServicesCounts = async () => {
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
  let fullUrl =
    url +
    "/search/order" +
    `?page=${query.page}&limit=${query.limit}&orderBy=${query.orderBy}&searchString=${query.searchString}&searchedStringTotalCount=${query.searchedStringTotalCount}`;
  for (let of of query.orderByColumn ? query.orderByColumn : []) {
    fullUrl += `&orderByColumn=${of}`;
  }
  return axios.get(fullUrl);
};
const findSearchByColumnOrder = async (query: SearchColumnOrderParams) => {
  return axios.get(
    url +
      "/searchByColumn/order" +
      `?page=${query.page}&limit=${query.limit}&orderBy=${query.orderBy}&orderByColumn=${query.orderByColumn}&searchColumn=${query.searchColumn}&searchString=${query.searchString}&searchType=${query.searchType}&searchedStringTotalCount=${query.searchedStringTotalCount}`,
  );
};
const getSearchServicesCounts = async (query: SearchTypeParams) => {
  return axios.get(`${url}/search/totalCount?searchString=${query.searchString}`);
};
const getSearchColumnServicesCounts = async (query: SearchColumnCountParams) => {
  return axios.get(
    url +
      "/searchByColumn/totalCount" +
      `?searchColumn=${query.searchColumn}&searchString=${query.searchString}&searchType=${query.searchType}`,
  );
};
const getExternalNodeById = async (id: string) => {
  return axios.get(url + "/getExternalNodeById/" + id);
};
const update = async (id: string, type: any) => {
  return axios.patch(url + "/" + id, type);
};
const remove = async (id: string) => {
  return axios.delete(url + "/" + id);
};
const nodeInfoByKey = async (key: string) => {
  return axios.get(url + "/" + key);
};
const nodeInfoById = async (id: string) => {
  return axios.get(url + "/identifier/" + id);
};
const service = {
  findAll,
  getServicesCounts,
  create,
  findSearch,
  findSearchByColumn,
  findSearchOrder,
  findSearchByColumnOrder,
  getSearchServicesCounts,
  getSearchColumnServicesCounts,
  getExternalNodeById,
  update,
  remove,
  nodeInfoByKey,
  nodeInfoById,
};

export default service;
