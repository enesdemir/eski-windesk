import env from "@env";
import axios from "axios";

const url = env.VITE_API_FACILITY;

// interface BuildingParams {
//     label: string[];
// }

interface ClassificationParams {
  label: string[];
  identifier: string;
}

interface INodeParameters {
  id: string;
  leafType?: string;
  rootLabels: string[];
  childrenLabels?: string[];
}

interface PathParameters {
  idsLabels: [
    {
      identifier: string;
      label: string;
    },
  ];
}

const findClassification = async () => {
  return axios.get(url + "list-classification/get/firstLevel/classifications");
};

const findClassificationByLabel = async (label: string) => {
  return axios.get(url + "list-classification-lazyloading/" + label);
};

const findClassificationBySelectedClassification = (nodeParameters: ClassificationParams) => {
  return axios.post(url + "list-classification-lazyloading/lazyLoading/root/byIdAndLabels", nodeParameters);
};

const lazyLoadById = (nodeParameters: INodeParameters) => {
  return axios.post(url + "list-classification-lazyloading/lazyLoadingById", nodeParameters);
};

const lazyLoadByPathMaster = (nodeParameters: PathParameters) => {
  return axios.post(url + "list-classification-lazyloading/lazyloadingByPath", nodeParameters);
};

const lazyLoadByPath = (nodeParameters: PathParameters) => {
  return axios.post(url + "list-classification-lazyloading/filter/lazyloadingByPath", nodeParameters);
};

const service = {
  findClassification,
  findClassificationByLabel,
  findClassificationBySelectedClassification,
  lazyLoadById,
  lazyLoadByPathMaster,
  lazyLoadByPath,
};
export default service;
