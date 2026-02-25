import env from "@env";
import axios from "axios";

const url = env.VITE_API_ASSET + "lazyLoading";

interface NodeParams {
  key: string;
  labels: string[];
}

const getClassificationRootAndChildrenByLanguageAndRealm = async () => {
  return axios.get(url + "/getClassificationRootAndChildrenByLanguageAndRealm");
};

const loadClassification = async (query: NodeParams) => {
  console.log("loadClassification", query);

  return axios.get(`${url}/loadClassification/keylabel?identifier=${query.key}&label=${query.labels}`);
};

const loadClassificationWithPath = async (path: object[]) => {
  return axios.post(url + "/loadClassificationWithPath/", path);
};

const getActiveClassificationRootAndChildrenByLanguageAndRealm = async () => {
  return axios.get(url + "/getActiveClassificationRootAndChildrenByLanguageAndRealm");
};

const loadActiveClassification = async (key: string) => {
  return axios.get(url + "/loadActiveClassification/" + key);
};

const loadActiveClassificationWithPath = async (path: string[]) => {
  return axios.post(url + "/loadActiveClassificationWithPath/", { path });
};

const service = {
  getClassificationRootAndChildrenByLanguageAndRealm,
  loadClassification,
  loadClassificationWithPath,
  getActiveClassificationRootAndChildrenByLanguageAndRealm,
  loadActiveClassification,
  loadActiveClassificationWithPath,
};

export default service;
