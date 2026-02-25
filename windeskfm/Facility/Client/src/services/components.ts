import env from "@env";
import axios from "axios";
import qs from "qs";

const url = env.VITE_API_ASSET + "component";

interface PaginationParams {
  page?: number;
  limit?: number;
  orderBy?: string;
  orderByColumn?: string[] | undefined | null;
  filterParam?: string;
}

interface SearchParams {
  page?: number;
  limit?: number;
  orderBy?: string;
  orderByColumn?: string | undefined | null;
  searchString?: string;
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

interface SearchColumnCountParams {
  searchColumn?: string;
  searchString?: string;
  searchType?: string;
}

interface AdvanceSearchPaginationParams {
  page?: number;
  limit?: number;
  orderBy?: string;
  orderByColumn?: string | undefined | null;
}

// interface ComponentInterface {
//   name: string;
//   structure: {
//     identifier: string;
//     label: string[];
//     identifier_target: string;
//     label_target: string[];
//   };
//   structureType: string;
//   createdBy: string;
//   parentId: string;
//   description: string;
//   serialNo: string;
//   installationDate: string;
//   warrantyStartDate: string;
//   tagNumber: string;
//   barCode: string;
//   assetIdentifier: string;
//   warrantyGuarantorParts: string;
//   warrantyDurationParts: 0;
//   warrantyGuarantorLabor: string;
//   warrantyDurationLabor: 0;
//   warrantyDurationUnit: string;
//   tag: string[];
//   documents: string;
//   images: string;
// }
interface ExportDto {
  typeKeys: string[];
}

interface ImageArrayInterface {
  imageArray: string[] | undefined | null;
}
// const findAll = async () => {
//   return axios.get(url);
// };

const findAll = async (query: PaginationParams) => {
  return axios.get(
    url + `?page=${query.page}&limit=${query.limit}&orderBy=${query.orderBy}&filterParam=${query.filterParam}`,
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

const getComponentCounts = async () => {
  return axios.get(url + "/totalCount");
};

const findAllActive = async () => {
  return axios.get(`${url}/getClassificationByIsActiveStatus/active`);
};

const create = async (component: any) => {
  return axios.post(url, component);
};

const update = async (id: string, component: any) => {
  return axios.patch(url + "/" + id, component);
};

const remove = async (id: string) => {
  return axios.delete(url + "/" + id);
};

const multipleDelete = async (componentDeleteArray: string[]) => {
  return axios.delete(url + "/multipleDelete/byId", { data: { componentDeleteArray } });
};
const nodeInfoByKey = async (key: string) => {
  return axios.get(url + "/" + key);
};

const nodeInfo = async (id: string) => {
  return axios.get(url + "/identifier/" + id);
};

const findSearch = async (query: SearchParams) => {
  return axios.get(
    url +
      "/search/" +
      `?page=${query.page}&limit=${query.limit}&orderBy=${query.orderBy}&orderByColumn=${query.orderByColumn}&searchString=${query.searchString}`,
  );
};

const findSearchOrder = async (query: SearchOrderParams) => {
  return axios.get(
    url +
      "/search/" +
      `?page=${query.page}&limit=${query.limit}&orderBy=${query.orderBy}&orderByColumn=${query.orderByColumn}&searchString=${query.searchString}&searchedStringTotalCount=${query.searchedStringTotalCount}`,
  );
};

const getSearchTotalCounts = async (query: SearchCountParams) => {
  return axios.get(`${url}/search/totalCount?searchString=${query.searchString}`);
};

const findSearchByColumn = async (query: SearchColumnParams) => {
  return axios.get(
    url +
      "/searchByColumn/" +
      `?page=${query.page}&limit=${query.limit}&orderBy=${query.orderBy}&orderByColumn=${query.orderByColumn}&searchColumn=${query.searchColumn}&searchString=${query.searchString}&searchType=${query.searchType}`,
  );
};

const findSearchByColumnOrder = async (query: SearchColumnOrderParams) => {
  return axios.get(
    url +
      "/searchByColumn/" +
      `?page=${query.page}&limit=${query.limit}&orderBy=${query.orderBy}&orderByColumn=${query.orderByColumn}&searchColumn=${query.searchColumn}&searchString=${query.searchString}&searchType=${query.searchType}&searchedStringTotalCount=${query.searchedStringTotalCount}`,
  );
};

const getSearchColumnTotalCounts = async (query: SearchColumnCountParams) => {
  return axios.get(
    url +
      "/searchByColumn/totalCount" +
      `?searchColumn=${query.searchColumn}&searchString=${query.searchString}&searchType=${query.searchType}`,
  );
};

const getRelation = async () => {
  return axios.get(`${url}/relationArray`);
};

const findAdvanceSearch = async (query: AdvanceSearchPaginationParams, searchValues: any) => {
  const params = new URLSearchParams();
  
  if (query.page !== undefined) params.append('page', query.page.toString());
  if (query.limit !== undefined) params.append('limit', query.limit.toString());
  if (query.orderBy !== undefined) params.append('orderBy', query.orderBy);
  if (query.orderByColumn !== undefined && query.orderByColumn !== null) {
    params.append('orderByColumn', query.orderByColumn);
  }

  return axios.post(
    `${url}/advancedSearch/?${params.toString()}`,
    searchValues,
  );
};

const getAdvanceSearchTotalCounts = async (searchValues: any) => {
  return axios.post(url + "/advancedSearch/count", searchValues);
};

const exportComponents = async (body: ExportDto) => {
  return axios.post(url + "/excel/getComponents", body, {
    responseType: "arraybuffer",
  });
};

const mainComponentImageUpdate = async (imageArray: ImageArrayInterface) => {
  let data = { imageArray };
  return axios.post(url + "/update/mainProperty", data);
};

const changeDesigoComponentProperty = async (data: any) => {
  return axios.post(url + "/changeDesigoComponentProperty", data);
}

const bulkUpdateComponentStructure = async (data: any) => {
  return axios.post(url + "/bulk/update/component/structure", data);
}

const service = {
  findAll,
  getComponentCounts,
  findAllActive,
  create,
  update,
  remove,
  multipleDelete,
  nodeInfoByKey,
  nodeInfo,
  findSearch,
  findSearchOrder,
  getSearchTotalCounts,
  findSearchByColumn,
  findSearchByColumnOrder,
  getSearchColumnTotalCounts,
  getRelation,
  findAdvanceSearch,
  getAdvanceSearchTotalCounts,
  exportComponents,
  mainComponentImageUpdate,
  changeDesigoComponentProperty,
  bulkUpdateComponentStructure,
};

export default service;
