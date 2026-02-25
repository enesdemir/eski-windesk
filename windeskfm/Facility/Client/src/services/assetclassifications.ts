import env from "@env";
import axios from "axios";

const url = env.VITE_API_ASSET + "classification";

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

interface RemoveInterface {
  identifier: string;
  label: string;
  identifier_target?: string;
  label_target?: string[];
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

const findAllActiveByLabel = async (params: ActiveInterfaceWithLabel) => {
  return axios.get(`${url}/getAClassificationByRealmAndLabelNameAndLanguage/info/${params.label}`);
};

// Kullanılmıyor
const findOne = async (id: string) => {
  return axios.get(url + "/Classification/" + id);
};

const findClassificationByCodeAndLanguage = async (label: string, code: string) => {
  return axios.get(`${url}/getAClassificationNode/info/${label}/${code}`);
};

const findClassificationByCode = async (code: string) => {
  return axios.get(`${url}/getAClassificationNodeByCode/info/${code}`);
};

const create = async (classification: ClassificationInterface) => {
  return axios.post(url, classification);
};

const update = async (id: string, classification: ClassificationInterface, label: string[]) => {
  return axios.patch(url + `?identifier=${id}&label=${label}`, classification);
};

const remove = async (removeParams: RemoveInterface) => {
  return axios.delete(url, {
    data: removeParams,
  });
};

const relation = async (id1: string, id2: string, labelSource: string[], labelTarget: string[]) => {
  return axios.post(url + "/relation", {
    identifier: id1,
    label: labelSource,
    identifier_target: id2,
    label_target: labelTarget,
  }); 
};

const nodeInfo = async (key: string, label: string[]) => {
  return axios.get(`${url}/keylabel?identifier=${key}&label=${label}`);
};

const setActive = async (id: string, label: string[]) => {
  return axios.patch(url + "/setIsActiveTrueOfClassificationAndItsChild", {
    identifier: id,
    label: label[0],
  });
};

const setPassive = async (id: string, label: string[]) => {
  return axios.patch(url + "/setIsActiveFalseOfClassificationAndItsChild", {
    identifier: id,
    label: label[0],
  });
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
  orderUpdate
};

export default service;
