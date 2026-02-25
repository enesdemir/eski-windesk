import env from "@env";
import axios from "axios";
import qs from "qs";

const url_asset = env.VITE_API_ASSET + "consumption";

interface PaginationParams {
  page?: number;
  limit?: number;
  orderBy?: string;
  orderByColumn?: string[] | undefined | null;
}

const service = {
  createHeader: (data: any) => axios.post(url_asset, data),
  updateHeader: (id: string, data: any) => axios.patch(url_asset + "/" + id, data),
  sendToSap: (id: string) => axios.post(url_asset + "/consumptionRequest/" + id),
  materialProcess: (headerId: any, materials: any) => {
    return axios.post(url_asset + "/materialProcess/" + headerId, materials);
  },
  getHeaders: () => axios.get(url_asset),
  deleteHeader: (id: string) => axios.delete(url_asset + "/header/" + id),
  getRequest: (id: string) => axios.get(url_asset + "/material/" + id),
  queryMaterials: (queryData: any, query: PaginationParams) =>
    axios.post(
      url_asset +
        "/getStoredInNodesFromWareHouse" +
        `?page=${query.page}&limit=${query.limit}&orderBy=${query.orderBy}`,
      queryData,
      {
        params: {
          orderByColumn: query.orderByColumn,
        },
        paramsSerializer: (params) => {
          return qs.stringify(params);
        },
      },
    ),
};

// const getRequests = async (query: PaginationParams) => {
//   return axios.get(url_asset + `?page=${query.page}&limit=${query.limit}&orderBy=${query.orderBy}`, {
//     params: {
//       orderByColumn: query.orderByColumn,
//     },
//     paramsSerializer: (params) => {
//       return qs.stringify(params);
//     },
//   });
// };

export default service;
