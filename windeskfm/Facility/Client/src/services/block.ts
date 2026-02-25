import env from "@env";
import axios from "axios";
import qs from "qs";

const url_asset = env.VITE_API_ASSET + "block";
const url_wintegration = env.VITE_API_WINTEGRATION + "sap";

interface PaginationParams {
  page?: number;
  limit?: number;
  orderBy?: string;
  orderByColumn?: string[] | undefined | null;
}

// interface SearchColumnParams {
//     page?: number;
//     limit?: number;
//     orderBy?: string;
//     orderByColumn?: string | undefined | null;
//     searchColumn?: string;
//     searchString?: string;
//     searchType?: string;
// }

// interface SearchTypeParams {
//     searchString?: string;
// }
// interface SearchParams {
//     page?: number;
//     limit?: number;
//     orderBy?: string;
//     orderByColumn?: string | undefined | null;
//     searchString?: string;
// }

// interface SearchColumnCountParams {
//     searchColumn?: string;
//     searchString?: string;
//     searchType?: string;
// }

// interface SearchColumnOrderParams {
//     page?: number;
//     limit?: number;
//     orderBy?: string;
//     orderByColumn?: string | undefined | null;
//     searchColumn?: string;
//     searchString?: string;
//     searchType?: string;
//     searchedStringTotalCount?: number;
// }

// interface SearchOrderParams {
//     page?: number;
//     limit?: number;
//     orderBy?: string;
//     orderByColumn?: string | undefined | null;
//     searchString?: string;
//     searchedStringTotalCount?: number;
// }

interface RequestInterface {
  orderType: string;
  description: string;
}

// interface ApprovalInterface {
//     status: string;
// }

interface RequestInterface {
  orderType: string;
  description: string;
}

interface MaterialsInterface {
  createMaterialArr: {
    quantity: number;
    type: string;
    materialId: string;
    type_code: string;
    storage: string;
    return: string;
  }[];
}

// interface ActiveInterface {
//     realm: string;
//     language: string;
// }

interface DeleteBlockRequestInterface {
  deleteBlockRequestArr: {
    id: string;
  }[];
}

// enum SuperSet{
//     resource = "Resource",
//     component="Component"
// }

const getRequests = async (query: PaginationParams) => {
  return axios.get(url_asset + `?page=${query.page}&limit=${query.limit}&orderBy=${query.orderBy}`, {
    params: {
      orderByColumn: query.orderByColumn,
    },
    paramsSerializer: (params) => {
      return qs.stringify(params);
    },
  });
};

const createRequest = async (request: RequestInterface) => {
  return axios.post(url_asset, request);
};

const removeRequest = async (headerId: string) => {
  return axios.delete(url_asset + "/header/" + headerId);
};

const findMaterials = async (query: PaginationParams, headerId: string | undefined) => {
  return axios.get(
    url_asset + "/material/" + headerId + `?page=${query.page}&limit=${query.limit}&orderBy=${query.orderBy}`,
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

const updateRequest = async (headerId: string | undefined, request: RequestInterface) => {
  return axios.patch(url_asset + "/" + headerId, request);
};

const getTypes = async (superSet: string | undefined, query: PaginationParams) => {
  return axios.get(
    `${url_wintegration}/types/?superSet=${superSet}&page=${query.page}&limit=${query.limit}&orderBy=${query.orderBy}`,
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

const getQueryResult = async (typeCode: string) => {
  return axios.get(url_wintegration + "/stockInformation/" + typeCode);
};

const postMaterialProcess = async (headerId: string | undefined, materials: MaterialsInterface) => {
  return axios.post(url_asset + "/materialProcess/" + headerId, materials);
};

const getSavedMaterials = async (headerId: string | undefined, query: PaginationParams) => {
  return axios.get(url_asset + `?page=${query.page}&limit=${query.limit}&orderBy=${query.orderBy}` + headerId, {
    params: {
      orderByColumn: query.orderByColumn,
    },
    paramsSerializer: (params) => {
      return qs.stringify(params);
    },
  });
};

const getMaterialsOfRequest = async (headerId: string | undefined, query: PaginationParams) => {
  return axios.get(
    url_asset + "/material/" + headerId + `?page=${query.page}&limit=${query.limit}&orderBy=${query.orderBy}`,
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

const sendToSAP = async (headerId: string | undefined) => {
  return axios.post(url_asset + "/createBlockRequest/" + headerId);
};
const cancelMaterial = async (headerId: string | undefined, deleteBlockRequestArr: DeleteBlockRequestInterface) => {
  console.log("hello hello");
  return axios.post(url_asset + "/deleteBlockRequest/" + headerId, deleteBlockRequestArr);
};

const service = {
  getRequests,
  createRequest,
  removeRequest,
  findMaterials,
  updateRequest,
  getTypes,
  getQueryResult,
  postMaterialProcess,
  getSavedMaterials,
  getMaterialsOfRequest,
  sendToSAP,
  cancelMaterial,
};

export default service;
