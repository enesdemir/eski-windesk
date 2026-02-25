import env from "@env";
import axios from "axios";
import qs from "qs";

const url = env.VITE_API_ASSET + "sat";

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

interface PurchasingInterface {
  topic: string;
  orderType: string;
  requesting: string;
  orderDate: string;
  description: string;
  status: string;
}

interface cancelMaterialsInterface {
  deleteSatRequestArr: {
    id: string;
  }[];
}

interface ApprovalInterface {
  status: string;
}

interface PurchasingInterface {
  topic: string;
  orderType: string;
  requesting: string;
  orderTime: string;
  description: string;
}

interface MaterialInterface {
  purGroup: string;
  itemCat: string;
  material: string;
  quantity: string;
  preqPrice: string;
  shortText: string;
}

// interface ActiveInterface {
//   realm: string;
//   language: string;
// }

// const findAll = async () => {
//   return axios.get(
//     url
//   );
// };

const findPurchasings = async (query: PaginationParams) => {
  return axios.get(url + `?page=${query.page}&limit=${query.limit}&orderBy=${query.orderBy}`, {
    params: {
      orderByColumn: query.orderByColumn,
    },
    paramsSerializer: (params) => {
      return qs.stringify(params);
    },
  });
};

const findMaterials = async (query: PaginationParams, headerId: string | undefined) => {
  return axios.get(
    url + "/material/" + headerId + `?page=${query.page}&limit=${query.limit}&orderBy=${query.orderBy}`,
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

const createPurchasing = async (purchasing: PurchasingInterface) => {
  return axios.post(url, purchasing);
};

const createMaterial = async (material: MaterialInterface, headerId: string) => {
  return axios.post(url + "/material/" + headerId, material);
};

const updatePurchasing = async (headerId: string | undefined, purchasing: PurchasingInterface) => {
  return axios.patch(url + "/" + headerId, purchasing);
};

const updateApproval = async (headerId: string | undefined, approval: ApprovalInterface) => {
  return axios.patch(url + "/" + headerId, approval);
};

const sendRequest = async (headerId: string | undefined) => {
  return axios.post(url + "/createSatRequest/" + headerId);
};

const removePurchasing = async (headerId: string) => {
  return axios.delete(url + "/header/" + headerId);
};

const removeMaterial = async (headerId: string | undefined, materialId: string) => {
  return axios.delete(url + "/material/" + headerId + "/" + materialId);
};

const nodeInfoByKey = async (key: string) => {
  return axios.get(url + "/" + key);
};

const nodeInfoById = async (id: string) => {
  return axios.get(url + "/identifier/" + id);
};

const findSearchByColumn = async (query: SearchColumnParams) => {
  return axios.get(
    `${url}/searchByColumn/?page=${query.page}&limit=${query.limit}&orderBy=${query.orderBy}&orderByColumn=${query.orderByColumn}&searchColumn=${query.searchColumn}&searchString=${query.searchString}&searchType=${query.searchType}`,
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
      `?page=${query.page}&limit=${query.limit}&orderBy=${query.orderBy}&orderByColumn=${query.orderByColumn}&searchString=${query.searchString}`,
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
  return axios.get(
    url +
      "/search/order" +
      `?page=${query.page}&limit=${query.limit}&orderBy=${query.orderBy}&orderByColumn=${query.orderByColumn}&searchString=${query.searchString}&searchedStringTotalCount=${query.searchedStringTotalCount}`,
  );
};

const findAllType = async () => {
  return axios.get(url + "/findAll/type");
};

const findAllComponentsByTypeId = async (typeId: string) => {
  return axios.get(url + "/findAllComponentsByTypeId/" + typeId);
};

const cancelMaterial = async (headerId: string, cancelMaterials: cancelMaterialsInterface) => {
  return axios.post(url + "/deleteSatRequest/" + headerId, cancelMaterials);
};

const service = {
  findPurchasings,
  findMaterials,
  createPurchasing,
  createMaterial,
  updatePurchasing,
  updateApproval,
  sendRequest,
  removePurchasing,
  removeMaterial,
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
  cancelMaterial,
};

export default service;
