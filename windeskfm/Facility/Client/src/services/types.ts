import env from "@env";
import axios from "axios";
import qs from "qs";

const url = env.VITE_API_ASSET + "types";

interface PaginationParams {
  page?: number;
  limit?: number;
  orderBy?: string;
  orderByColumn?: string[] | undefined | null;
  superSet?: string;
  decision?: boolean;
}

interface SearchColumnParams {
  page?: number;
  limit?: number;
  orderBy?: string;
  orderByColumn?: string | undefined | null;
  searchColumn?: string;
  searchString?: string;
  searchType?: string;
  superSet?: string;
  decision?: boolean;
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
  superSet?: string;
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
  orderByColumn?: string | string[] | undefined | null;
  searchString?: string;
  searchedStringTotalCount?: number;
}

// interface TypeInterface {
//   accessibilityPerformance: string;
//   assetType: string;
//   canDelete: boolean;
//   category: string;
//   codePerformance: string;
//   color: string;
//   constituents: string;
//   createdAt: string;
//   description: string;
//   documents: string;
//   durationUnit: string;
//   expectedLife: string;
//   features: string;
//   finish: string;
//   id: string;
//   images: string;
//   isActive: boolean;
//   isDeleted: boolean;
//   key: string;
//   material: string;
//   modelNo: string;
//   modelReference: string;
//   name: string;
//   nominalHeight: string;
//   nominalLength: string;
//   nominalWidth: string;
//   replacementCost: number;
//   shape: string;
//   size: string;
//   superSet: string;
//   sustainabilityPerformance: string;
//   tags: [];
//   updatedAt: string;
//   warranty: string;
//   warrantyDurationLabor: number;
//   warrantyDurationParts: number;
//   warrantyDurationUnit: string;
//   warrantyGuarantorLabor: string;
//   warrantyGuarantorParts: string;
// }

// interface ActiveInterface {
//   realm: string;
//   language: string;
// }

// const findAll = async () => {
//   return axios.get(
//     url
//   );
// };

const findAll = async (query: PaginationParams) => {
  return axios.get(
    url +
      `?page=${query.page}&limit=${query.limit}&orderBy=${query.orderBy}&orderByColumn=${
        query.orderByColumn || ""
      }&superSet=${query.superSet || "All"}&decision=${query.decision !== undefined ? query.decision : true}`,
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

const findAllActive = async () => {
  return axios.get(`${url}/getClassificationByIsActiveStatus/active`);
};

const create = async (type: any) => {
  return axios.post(url, type);
};

const update = async (id: string, type: any) => {
  console.log(type, "type");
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

const findSearchByColumn = async (query: SearchColumnParams) => {
  return axios.get(
    url +
      "/searchByColumn/" +
      `?page=${query.page}&limit=${query.limit}&orderBy=${query.orderBy}&orderByColumn=${
        query.orderByColumn
      }&searchColumn=${query.searchColumn}&searchString=${query.searchString}&searchType=${query.searchType}&superSet=${
        query.superSet || "All"
      }&decision=${query.decision !== undefined ? query.decision : true}`,
  );
};

const getTypeCounts = async () => {
  return axios.get(url + "/totalCount");
};

// const getSearchTypeCounts = async () => {
//   return axios.get(url + "/search/totalCount");
// };

const getSearchTypeCounts = async (query: SearchTypeParams) => {
  return axios.get(`${url}/search/totalCount?searchString=${query.searchString}`);
};

const findSearch = async (query: SearchParams) => {
  return axios.get(
    url +
      "/search/" +
      `?page=${query.page}&limit=${query.limit}&orderBy=${query.orderBy}&orderByColumn=${query.orderByColumn}&searchString=${query.searchString}&superSet=${query.superSet}`,
  );
};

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
  let fullUrl =
    url +
    "/search/order" +
    `?page=${query.page}&limit=${query.limit}&orderBy=${query.orderBy}&searchString=${query.searchString}&searchedStringTotalCount=${query.searchedStringTotalCount}`;
  for (let of of query.orderByColumn ? query.orderByColumn : []) {
    fullUrl += `&orderByColumn=${of}`;
  }
  return axios.get(fullUrl);
};

const findAllType = async () => {
  return axios.get(url + "/findAll/type");
};

const findAllComponentsByTypeId = async (typeId: string) => {
  return axios.get(url + "/findAllComponentsByTypeId/" + typeId);
};

const getExternalNodeById = async (id: string) => {
  return axios.get(url + "/getExternalNodeById/" + id);
};

const service = {
  findAll,
  findAllActive,
  create,
  update,
  remove,
  nodeInfoByKey,
  nodeInfoById,
  findSearchByColumn,
  getTypeCounts,
  getSearchTypeCounts,
  findSearch,
  getSearchColumnTypeCounts,
  findSearchByColumnOrder,
  findSearchOrder,
  findAllType,
  findAllComponentsByTypeId,
  getExternalNodeById,
};

export default service;
