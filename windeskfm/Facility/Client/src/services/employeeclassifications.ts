import env from "@env";
import axios from "axios";

const url = env.VITE_API_EMPLOYEE + "classification";

interface SelectedClassificationInterface {
  code?: string;
  label: string[];
}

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
  label: string[];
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

const findEmployeeClassification = async () => {
  return axios.get(url);
};

const findSelectedClassification = async (classification: SelectedClassificationInterface) => {
  return axios.post(url + "/getAClassificationByRealmAndLabelNameAndLanguage/info", classification);
};

const findClassificationByCode = async (code: string) => {
  return axios.get(`${url}/getAClassificationNodeByCode/info/${code}`);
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

const create = async (classification: ClassificationInterface) => {
  return axios.post(url, classification);
};

const update = async (id: string, classification: ClassificationInterface, label: string[]) => {
  return axios.patch(url + `?identifier=${id}&label=${label}`, classification);
};

const remove = async (id: string, label: string[]) => {

  return axios.delete(url + "/" + id + `?label=${label}`);
}

const relation = async (id1: string, id2: string, labelSource: string[], labelTarget: string[]) => {
  return axios.post(url + "/relation", {
    identifier: id1,
    label: labelSource,
    identifier_target: id2,
    label_target: labelTarget,
  });
};

const nodeInfo = async (key: string, label: string[]) => {
  // return axios.get(url + "/keylabel" + `?identifier=${key}&label=${label}`);
  return axios.get(`${url}/keylabel?identifier=${key}&label=${label}`);
};

const setActive = async (code: string, label: string[]) => {
  return axios.patch(url + "/setIsActiveTrueOfClassificationAndItsChild", {
    identifier: code,
    label: [label],
  });
};

const setPassive = async (code: string, label: string[]) => {
  return axios.patch(url + "/setIsActiveFalseOfClassificationAndItsChild", {
    identifier: code,
    label: [label],
  });
};


const loadClassificationWithPath = async (path: object[]) => {
  return axios.post(url + "/loadClassificationWithPath/", path);
};

const orderUpdate = async (checkItemsData: object[]) => {
  return axios.post(url + "/orderUpdate/", checkItemsData);
};
const service = {
  findEmployeeClassification,
  findSelectedClassification,
  findOne,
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
  loadClassificationWithPath,
  orderUpdate,
};

export default service;
