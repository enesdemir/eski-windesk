import env from "@env";
import axios from "axios";
import qs from "qs";

const url = env.VITE_API_ASSET + "systemComponents/";

interface PaginationParams {
  page?: number;
  limit?: number;
  orderBy?: string;
  orderByColumn?: string[] | undefined | null;
}
interface SearchColumnCountParams {
  searchColumn?: string;
  searchString?: string;
  searchType?: string;
}
interface TypeOrComponentParams {
  system_key: string;
  component_keys?: string[];
  type_keys?: string[];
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
interface SearchParams {
  page?: number;
  limit?: number;
  orderBy?: string;
  orderByColumn?: string | undefined | null;
  searchString?: string;
}

const remove = (parent_key: string, children_keys: string[]) => {
  return axios.delete(url + parent_key, { data: children_keys });
};
const findComponentsIncludedBySystem = (key: string, pgparams: PaginationParams) => {
  return axios.get(
    url + "components/list/" + key + `?page=${pgparams.page}&limit=${pgparams.limit}&orderBy=${pgparams.orderBy}`,
    {
      params: {
        orderByColumn: pgparams.orderByColumn,
      },
      paramsSerializer: (params) => {
        return qs.stringify(params);
      },
    },
  );
};

const findOneTotalCountByKey = (system_key: string) => {
  return axios.get(url + "byKey/totalCount/" + system_key);
};

const findWithSearchStringByColumnTotalCOunt = async (system_id: string, query: SearchColumnCountParams) => {
  return axios.get(
    url +
      "searchByColumn/totalCount/" +
      system_id +
      `?searchColumn=${query.searchColumn}&searchString=${query.searchString}&searchType=${query.searchType}`,
  );
};

const findWithSearchStringTotalCount = async (system_id: string, query: SearchCountParams) => {
  return axios.get(url + "search/totalCount/" + system_id + `?searchString=${query.searchString}`);
};

const findWithSearchString = async (system_id: string, query: SearchParams) => {
  return axios.get(
    url +
      "search/" +
      system_id +
      `?page=${query.page}&limit=${query.limit}&orderBy=${query.orderBy}&orderByColumn=${query.orderByColumn}&searchString=${query.searchString}`,
  );
};

const findWithSearchStringByColumn = async (system_id: string, query: SearchColumnParams) => {
  return axios.get(
    url +
      "searchByColumn/" +
      system_id +
      `?page=${query.page}&limit=${query.limit}&orderBy=${query.orderBy}&orderByColumn=${query.orderByColumn}&searchColumn=${query.searchColumn}&searchString=${query.searchString}&searchType=${query.searchType}`,
  );
};

const findWithSearchStringByColumnOrderSearchedString = async (system_id: string, query: SearchColumnOrderParams) => {
  return axios.get(
    url +
      "searchByColumn/order/" +
      system_id +
      `?page=${query.page}&limit=${query.limit}&orderBy=${query.orderBy}&orderByColumn=${query.orderByColumn}&searchColumn=${query.searchColumn}&searchString=${query.searchString}&searchType=${query.searchType}&searchedStringTotalCount=${query.searchedStringTotalCount}`,
  );
};

const findWithSearchStringOrderSearchedString = async (system_id: string, query: SearchOrderParams) => {
  return axios.get(
    url +
      "search/order/" +
      system_id +
      `?page=${query.page}&limit=${query.limit}&orderBy=${query.orderBy}&orderByColumn=${query.orderByColumn}&searchString=${query.searchString}&searchedStringTotalCount=${query.searchedStringTotalCount}`,
  );
};

const addTypeAndComponentToSystem = async (typeOrComponentParams: TypeOrComponentParams) => {
  return axios.post(url, typeOrComponentParams);
};

const service = {
  remove,
  findComponentsIncludedBySystem,
  findOneTotalCountByKey,
  findWithSearchStringByColumnTotalCOunt,
  findWithSearchStringByColumn,
  findWithSearchStringTotalCount,
  findWithSearchString,
  findWithSearchStringByColumnOrderSearchedString,
  findWithSearchStringOrderSearchedString,
  addTypeAndComponentToSystem,
};

export default service;
