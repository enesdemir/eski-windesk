import env from "@env";
import axios from "axios";
import qs from "qs";

const url = env.VITE_API_FACILITY + "warehouse";

interface PaginationParams {
  page?: number;
  limit?: number;
  orderBy?: string;
  orderByColumn?: string[] | undefined | null;
}

// interface SearchColumnParams {
//   page?: number;
//   limit?: number;
//   orderBy?: string;
//   orderByColumn?: string | undefined | null;
//   searchColumn?: string;
//   searchString?: string;
//   searchType?: string;
// }

// interface SearchTypeParams {
//   searchString?: string;
// }
// interface SearchParams {
//   page?: number;
//   limit?: number;
//   orderBy?: string;
//   orderByColumn?: string | undefined | null;
//   searchString?: string;
// }

// interface SearchColumnCountParams {
//   searchColumn?: string;
//   searchString?: string;
//   searchType?: string;
// }

// interface SearchColumnOrderParams {
//   page?: number;
//   limit?: number;
//   orderBy?: string;
//   orderByColumn?: string | undefined | null;
//   searchColumn?: string;
//   searchString?: string;
//   searchType?: string;
//   searchedStringTotalCount?: number;
// }

// interface SearchOrderParams {
//   page?: number;
//   limit?: number;
//   orderBy?: string;
//   orderByColumn?: string | string[] | undefined | null;
//   searchString?: string;
//   searchedStringTotalCount?: number;
// }

interface WarehouseInterface {
  name: string;
  wareHouseCode: string;
  type: string;
  userReferenceId: string;
  height: number;
  length: number;
  width: number;
  description: string;
  tag: [];
  structureType: string;
  trId: string;
  startHour: string;
  endHour: string;
}

interface MaterialInterface {
  wareHouseId?: string;
  label: string;
}

// interface ActiveInterface {
//   realm: string;
//   language: string;
// }

interface AddSpareInterface {
  wareHouseType: string;
  wareHouseId: string;
  taskId: string;
  add: [
    {
      id: string;
      amount: string;
      wareHouseId: string;
    },
  ];
  deducted: [
    {
      id: string;
      amount: string;
      wareHouseId: string;
    },
  ];
}

const create = async (warehouse: WarehouseInterface) => {
  console.log(
    "warehouse from service: ------------------------------------------------------------------------------------------------------------------------------ ",
    warehouse,
  );
  return axios.post(url + "/create", warehouse);
};

const getAllWarehouses = async (query: PaginationParams) => {
  return axios.get(url + `?page=${query.page}&limit=${query.limit}&orderBy=${query.orderBy}`, {
    params: {
      orderByColumn: query.orderByColumn,
    },
    paramsSerializer: (params) => {
      return qs.stringify(params);
    },
  });
};

const getWarehousesByUser = async (userReferenceId: string, query: PaginationParams) => {
  return axios.get(
    url +
      "/getWareHousesByUserReferenceId/" +
      userReferenceId +
      `?page=${query.page}&limit=${query.limit}&orderBy=${query.orderBy}`,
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

const getWarehouses = async (query: PaginationParams) => {
  return axios.get(`${url}/?page=${query.page}&limit=${query.limit}&orderBy=${query.orderBy}`, {
    params: {
      orderByColumn: query.orderByColumn,
    },
    paramsSerializer: (params) => {
      return qs.stringify(params);
    },
  });
};

const update = async (warehouseId: string, warehouse: WarehouseInterface) => {
  console.log("warehouseId from service: ", warehouseId, warehouse);
  return axios.put(url + "/update/" + warehouseId, warehouse);
};

const getAllMaterials = async (id: string) => {
  return axios.get(url + "/getAllMaterials/wareHouse/" + id);
};

const getAllMaterialsByLabel = async (material: MaterialInterface) => {
  return axios.post(url + "/getAllMaterialsByLabel/wareHouse", material);
};

const getAllMaterialsWithPagination = async (id: string, query: PaginationParams) => {
  return axios.get(
    url +
      "/getAllMaterials/withPagination/wareHouse/" +
      id +
      `?page=${query.page}&limit=${query.limit}&orderBy=${query.orderBy}`,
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

const getAllMaterialsWithLabelWithPagination = async (query: PaginationParams, material: MaterialInterface) => {
  return axios.post(
    `${url}/getAllMaterialsByLabel/wareHouse/?page=${query.page}&limit=${query.limit}&orderBy=${query.orderBy}`,
    material,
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
const getMaterialCounts = async (id: string) => {
  return axios.get(url + "/getAllMaterials/totalCount/wareHouse/" + id);
};

const getMaterialHistory = async (id: string, wareHouseId: string) => {
  return axios.get(url + "/getAllHistoryOfMaterial/" + id + "/" + wareHouseId);
};

const addSpareToWareHouse = async (addSpare: AddSpareInterface) => {
  return axios.post(url + "/materials/update", addSpare);
};

const service = {
  create,
  getAllWarehouses,
  getWarehousesByUser,
  getWarehouses,
  update,
  getAllMaterials,
  getAllMaterialsByLabel,
  getAllMaterialsWithPagination,
  getAllMaterialsWithLabelWithPagination,
  getMaterialCounts,
  getMaterialHistory,
  addSpareToWareHouse,
};

export default service;
