import env from "@env";
import axios from "axios";

const url = env.VITE_API_WORKSPACE + "classification";

interface SelectedClassificationInterface {
  code?: string;
  label: string[];
  filteredKeys?: string[];
  taskType?: string;
  language?: string;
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

const cache: Record<string, { data: any; expiry: number }> = {};
const pendingRequests: Record<string, Promise<any>> = {};
const CACHE_TTL = 10 * 60 * 1000; // Cache TTL: 5 minutes

const findWorkOrderClassification = async () => {
  return axios.get(url);
};

// ADDED CACHE TO THIS SINCE WE DONOT USE REDUX STORE :(
const findSelectedClassification = async (classification: SelectedClassificationInterface) => {
  const fallbackLanguage = axios.defaults.headers.common?.["language"] || localStorage.getItem("i18nextLng") || "en";
  const classificationWithLanguage = {
    ...classification,
    language: classification.language || fallbackLanguage,
  };

  const cacheKey = JSON.stringify(classificationWithLanguage);

  // Check if the data is in the cache and not expired
  if (cache[cacheKey] && cache[cacheKey].expiry > Date.now()) {
    console.log("Using cached data for:", classification);
    return Promise.resolve({ data: cache[cacheKey].data });
  }

  // If a request for the same key is already pending, return the same promise
  if (await pendingRequests[cacheKey]) {
    return pendingRequests[cacheKey];
  }

  // Make a new request and store the promise in pendingRequests
  const requestPromise = axios
    .post(url + "/getAClassificationByRealmAndLabelNameAndLanguage/info", classificationWithLanguage)
    .then((response) => {
      // Store the response in the cache with an expiry time
      cache[cacheKey] = {
        data: response.data,
        expiry: Date.now() + CACHE_TTL,
      };

      // Remove the request from pendingRequests once resolved
      delete pendingRequests[cacheKey];

      return response;
    })
    .catch((error) => {
      // Remove the request from pendingRequests if it fails
      delete pendingRequests[cacheKey];
      throw error;
    });

  pendingRequests[cacheKey] = requestPromise;

  return requestPromise;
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

const searchIssueRequestTypesUsingFulltext = (searchString: string, limit: number = 10, timeout: number = 10000) => {
  return axios.get(`${url}/search-issue-request-types-fulltext`, {
    params: {
      limit: limit,
      searchString: searchString,
    },
    timeout: timeout,
  });
};

const getChildrenByLabelAndCodes = async (label: string, codes: string[]) => {
  return axios.post(`${url}/getChildrenByLabelAndCodes/`, {
    label: label,
    code: codes,
  });
};

const service = {
  findWorkOrderClassification,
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
  searchIssueRequestTypesUsingFulltext,
  getChildrenByLabelAndCodes,
};

export default service;
