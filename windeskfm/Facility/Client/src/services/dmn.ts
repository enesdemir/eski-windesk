import env from "@env";
import axios from "axios";

const url = env.VITE_API_WORKSPACE + "dmn";

interface PaginationParams {
  page?: number;
  limit?: number;
  orderBy?: string;
  orderByColumn?: string;
}

const findAllWithPagination = async (query: PaginationParams) => {
  return axios.get(
    url +
      `/findAllWithPagination?page=${query.page}&limit=${query.limit}&orderBy=${query.orderBy}&
    orderByColumn=${query.orderByColumn}`,
  );
};

const create = async (data: any) => {
  return axios.post(url, data);
};

const remove = async (id: string) => {
  return axios.delete(url + `/${id}`);
};

const update = async (id: string, data: any) => {
  return axios.put(url + `/${id}`, data);
};

const service = {
  findAllWithPagination,
  create,
  remove,
  update,
};

export default service;
