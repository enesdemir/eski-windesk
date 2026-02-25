import env from "@env";
import axios from "axios";

const url = env.VITE_API_FACILITY + "structure";
const url2 = env.VITE_API_FACILITY + "structureAssetRelation/";
const url3 = env.VITE_API_FACILITY + "structureWinformRelation/";

// interface PaginationParams {
//     page?: number;
//     limit?: number;
//     sortField?: string;
//     sortKind?: string;
//     class_name?: string;
// }

interface StructureInterface {
  key: string;
  parentId?: string;
  name: string;
  tag: string[];
  description?: string;
  labels?: string[];
  formTypeId?: string;
}

interface AssetInterface {
  assetKey: string;
}

interface FormInterface {
  formKey: string;
}

interface LabelParams {
  label: string[];
}

interface INodeParameters {
  label: string[];
  identifier: string;
}

// interface SearchParameters {
//     page: number;
//     limit: number;
// }

// const findAll = async (query: PaginationParams) => {
//     return axios.get(
//         url +
//         `?page=${query.page}&limit=${query.limit}&orderBy=${query.sortKind}&orderByColumn=${query.sortField}&class_name=${query.class_name}`
//     );
// };

const findAll = async () => {
  return axios.get(url);
};

const findStuctureFirstLevel = async (realm: string) => {
  return axios.get(url + "/structurefirstlevel/nodes/FacilityStructure/");
};

const findAssets = async (key: string) => {
  return axios.get(url2 + key);
};

// Kullanılmıyor
const create = async (structure: StructureInterface) => {
  return axios.post(url, structure);
};

const createStructure = async (key: string, structure: any) => {
  return axios.post(url + "/" + key, structure);
};

const createAsset = async (key: string, asset: AssetInterface) => {
  return axios.post(url2 + key, asset);
};

const createForm = async (key: string, form: FormInterface) => {
  return axios.post(url3 + key, form);
};

const update = async (key: string, structure: any, query: any) => {
  return axios.patch(url + "/" + key + `?label=${query}`, structure);
};

const remove = async (id: string, query: LabelParams) => {
  return axios.delete(url + "/" + id + `?label=${query}`);
};

const relation = async (id1: string, id2: string, labelSource: string[], labelTarget: string[]) => {
  return axios.post(`${url}/relation/${id1}/${id2}?label=${labelSource}&label_target=${labelTarget}`);
};

const nodeInfo = async (key: string, selectedFacilityType: any) => {
  return axios.post(url + "/labels/" + key, selectedFacilityType);
};

const nodeInfoById = async (nodeParameters: INodeParameters) => {
  return axios.post(url + "/findOne/", nodeParameters);
};

const getFacilityTypeProperties = async (second_child_node_name: string) => {
  // return axios.get(url + "/structuretypes/" + "properties/" + "all" + "/" + second_child_node_name);
  return axios.get(`${url}/structuretypes/properties/all/${second_child_node_name}`);
};

const getOneByLabel = () => {
  return axios.get("http://localhost:3010/lazyLoading/FacilityStructure");
};

const getOneByKey = (key: string) => {
  return axios.get("http://localhost:3010/lazyLoading/" + key + "/Space");
};

const lazyLoadByKey = (key: string) => {
  return axios.get(`${url}/lazyloading/${key}/Space`);
};

const getFirstLevelByLabel = (label: string) => {
  return axios.get(url + "/structuretypes/" + label);
};

const loadStructureWithPath = async (path: string[]) => {
  return axios.post(url + "/lazyloading/path", { path });
};

const lazyLoadSearch = (searchKey: string) => {
  return axios.post(`${url}/search?q=${searchKey}`);
};

const getSpaceByCode = (code: string) => {
  return axios.get(`${url}/get/space/by/code/${code}`);
};

const searchSpacesUsingFulltext = (searchKey: string,limit:number,timeout:number) => {
  return axios.get(`${url}/search-spaces-fulltext`,{
    params: {
      limit: limit,
      searchString: searchKey,
    },
    timeout: timeout
  });
};

const updateFacilityStructureFromSAP = async (param:INodeParameters) => {
  return axios.post(`${url}/update/facility/structure/from/sap`, param);
};

const getParentsAndChildrenByAnyGivenStructureId = async (structureId: string | number) => {
  return axios.post(`${url}/getParentsAndChildrenByAnyGivenStructureId/${structureId}`);
};

const service = {
  findAll,
  findAssets,
  create,
  createAsset,
  createForm,
  update,
  remove,
  relation,
  nodeInfo,
  nodeInfoById,
  getFacilityTypeProperties,
  createStructure,
  findStuctureFirstLevel,
  getOneByLabel,
  getOneByKey,
  lazyLoadByKey,
  getFirstLevelByLabel,
  loadStructureWithPath,
  lazyLoadSearch,
  getSpaceByCode,
  searchSpacesUsingFulltext,
  updateFacilityStructureFromSAP,
  getParentsAndChildrenByAnyGivenStructureId,
};

export default service;
