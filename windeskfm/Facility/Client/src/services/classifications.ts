import env from "@env";
import axios from "axios";

const url = env.VITE_API_FACILITY + "classification";

// interface PaginationParams {
//   page?: number;
//   limit?: number;
//   sortField?: string;
//   sortKind?: string;
//   class_name?: string;
// }

interface ClassificationInterface {
  key: string;
  parentId?: string;
  name: string;
  code: string;
  tag: string[];
  description?: string;
  labels?: string[];
  formTypeId?: string;
}

// interface ActiveInterface {
//   realm: string;
//   language: string;
// }

interface ActiveInterfaceWithLabel {
  label: string;
}

// interface ClassificationInterface2 {
//   identity?: {
//     low: string;
//     high: string;
//   };
//   tag?: string[];

//   name: string;
//   code: string;
//   key: string;
//   hasParent?: boolean;
//   labelclass?: string;
//   selectable?: boolean;
//   parent_id?: string;
//   label: string;
// }

// const findAll = async (query: PaginationParams) => {
//   return axios.get(
//     url +
//     `?page=${query.page}&limit=${query.limit}&orderBy=${query.sortKind}&orderByColumn=${query.sortField}&class_name=${query.class_name}`
//   );
// };

const findAll = async () => {
  return axios.get(url);
};

const findAllActive = async () => {
  return axios.get(`${url}/getClassificationByIsActiveStatus/active`);
};

const findAllActiveByLabel = async (query: ActiveInterfaceWithLabel) => {
  return axios.get(`${url}/getAClassificationByRealmAndLabelNameAndLanguage/info/?label=${query?.label}`);
};

// Kullanılmıyor
const findOne = async (id: string) => {
  return axios.get(url + "/Classification/" + id);
};

const findClassificationByCodeAndLanguage = async (label: string, code: string) => {
  return axios.get(`${url}/getAClassificationNode/info/${label}/${code}`);
};

const findClassificationByCode = async (code: string) => {
  //don't use this method to getNodeInfoForUpdate. Use "findClassificationByCodeAndLanguage" instead
  return axios.get(`${url}/getAClassificationNodeByCode/info/${code}`);
};

const create = async (classification: ClassificationInterface) => {
  return axios.post(url, classification);
};

const update = async (id: string, classification: ClassificationInterface, label: string[]) => {
  return axios.patch(url + "/" + id + `?label=${label}`, classification);
};

const remove = async (id: string, label: string[]) => {
  console.log(id);

  return axios.delete(url + "/" + id + `?label=${label}`);
};

const relation = async (id1: string, id2: string, labelSource: string[], labelTarget: string[]) => {
  return axios.post(`${url}/relation/${id1}/${id2}?label=${labelSource}&label_target=${labelTarget}`);
};

const nodeInfo = async (key: string, label: string[]) => {
  return axios.get(`${url}/${key}/?label=${label}`); //optionality can be removed in the next days
};

const setActive = async (id: string) => {
  return axios.patch(url + "/setIsActiveTrueOfClassificationAndItsChild/" + id);
};

const setPassive = async (id: string) => {
  return axios.patch(url + "/setIsActiveFalseOfClassificationAndItsChild/" + id);
};

const getFacilityTypes = async (label: string) => {
  return axios.get(`${url}/structuretypes/all/list/get?label=${label}`);
};

const orderUpdate = async (checkItemsData: object[]) => {
  return axios.post(url + "/orderUpdate/", checkItemsData);
};

const service = {
  findOne,
  findAll,
  findAllActive,
  create,
  update,
  remove,
  relation,
  nodeInfo,
  setActive,
  setPassive,
  findAllActiveByLabel,
  findClassificationByCodeAndLanguage,
  findClassificationByCode,
  getFacilityTypes,
  orderUpdate
};

export default service;
