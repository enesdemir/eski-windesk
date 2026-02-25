import axios from "axios";
import qs from "qs";
import env from '@env'

const url = env.VITE_API_ASSET + "resources";

interface PaginationParams {
  page?: number;
  limit?: number;
  orderBy?: string;
  orderByColumn?: string[] | undefined | null;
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

interface SearchTypeParams {
  searchString?: string;
}
interface SearchParams {
  page?: number;
  limit?: number;
  orderBy?: string;
  orderByColumn?: string | undefined | null;
  searchString?: string;
}

interface SearchColumnCountParams {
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

interface SearchOrderParams {
  page?: number;
  limit?: number;
  orderBy?: string;
  orderByColumn?: string | undefined | null;
  searchString?: string;
  searchedStringTotalCount?: number;
}

// interface ResourceInterface {

//     name:string,
//     structure: {
//         id: string,
//         label: string
//     }
//     category:string ,
//     structureType:string ,
//     description: string,
//     count: Number,
//     tag: string[],
//     documents: string,
//     images: string,
//     // parentId: string,
// }

const findResources = async (query: PaginationParams) => {
  return axios.get(url + `?page=${query.page}&limit=${query.limit}&orderBy=${query.orderBy}`, {
    params: {
      orderByColumn: query.orderByColumn,
    },
    paramsSerializer: (params) => {
      return qs.stringify(params);
    },
  });
};

// const findAllActive = async () => {
//     return axios.get(
//         url + "/getClassificationByIsActiveStatus/" + "active"
//     );
// };

const createResource = async (resource: any) => {
  console.log("resource", resource);
  return axios.post(url + "/createV2", resource);
};

const getResourceCounts = async () => {
  return axios.get(url + "/totalCount");
};

const update = async (id: string, resource: any) => {
  return axios.patch(url + "/" + id, resource);
};

const remove = async (id: string) => {
  return axios.delete(url + "/" + id);
};

// const nodeInfoByKey = async (key: string) => {
//     return axios.get(url + "/" + key);
// };

const nodeInfoById = async (id: string) => {
  return axios.get(url + "/identifier/" + id);
};

const findSearchByColumn = async (query: SearchColumnParams) => {
  return axios.get(
    `${url}/searchByColumn/?page=${query.page}&limit=${query.limit}&orderBy=${query.orderBy}&orderByColumn=${query.orderByColumn}&searchColumn=${query.searchColumn}&searchString=${query.searchString}&searchType=${query.searchType}`,
  );
};

const getSearchResourceCounts = async (query: SearchTypeParams) => {
  return axios.get(`${url}/search/totalCount?searchString=${query.searchString}`);
};

const findSearch = async (query: SearchParams) => {
  return axios.get(
    url +
    "/search/" +
    `?page=${query.page}&limit=${query.limit}&orderBy=${query.orderBy}&orderByColumn=${query.orderByColumn}&searchString=${query.searchString}`,
  );
};

// const getTypeCounts = async () => {
//     return axios.get(url + "/totalCount");
// };

// // const getSearchTypeCounts = async () => {
// //   return axios.get(url + "/search/totalCount");
// // };

const getSearchColumnTypeCounts = async (query: SearchColumnCountParams) => {
  return axios.get(
    url +
    "/searchByColumn/totalCount" +
    `?searchColumn=${query.searchColumn}&searchString=${query.searchString}&searchType=${query.searchType}`,
  );
};

const findSearchByColumnOrder = async (query: SearchColumnOrderParams) => {
  return axios.get(
    url +
    "/searchByColumn/order" +
    `?page=${query.page}&limit=${query.limit}&orderBy=${query.orderBy}&orderByColumn=${query.orderByColumn}&searchColumn=${query.searchColumn}&searchString=${query.searchString}&searchType=${query.searchType}&searchedStringTotalCount=${query.searchedStringTotalCount}`,
  );
};

const findSearchOrder = async (query: SearchOrderParams) => {
  return axios.get(
    url +
    "/search/order" +
    `?page=${query.page}&limit=${query.limit}&orderBy=${query.orderBy}&orderByColumn=${query.orderByColumn}&searchString=${query.searchString}&searchedStringTotalCount=${query.searchedStringTotalCount}`,
  );
};

const findAllResources = async () => {
  return axios.get(url + "/findAll/resources");
};

// const findAllComponentsByTypeId = async (typeId: string) => {
//     return axios.get(url + "/findAllComponentsByTypeId/" + typeId)
// }

const service = {
  createResource,
  getResourceCounts,
  findResources,
  findSearchByColumnOrder,
  findSearchOrder,
  getSearchColumnTypeCounts,
  findSearchByColumn,
  findAllResources,
  remove,
  nodeInfoById,
  update,
  getSearchResourceCounts,
  findSearch,
  // findAll,
  // findAllActive,
  // nodeInfoByKey,
  // getTypeCounts,
  // getSearchTypeCounts,
  // findAllType,
  // findAllComponentsByTypeId
};

export default service;
