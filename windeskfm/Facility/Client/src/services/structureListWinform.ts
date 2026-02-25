import env from "@env";
import axios from "axios";

const url = env.VITE_API_FACILITY;

interface BuildingParams {
  label: string[];
}

interface StrucutureParams {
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

const findBuildings = async (query: BuildingParams) => {
  return axios.get(url + `list-structure?label=${query.label}`);
};

const findStructureBySelectedStrucure = (nodeParameters: StrucutureParams) => {
  return axios.post(url + "structure/lazyloading/lazyLoading/root/byIdAndLabels", nodeParameters);
};

const lazyLoadById = (nodeParameters: INodeParameters) => {
  return axios.post(url + "structure/lazyLoading/lazyLoadingById", nodeParameters);
};

const lazyLoadByPathMaster = (nodeParameters: PathParameters) => {
  return axios.post(url + "structure/lazyloading/lazyloadingByPath", nodeParameters);
};

const lazyLoadByPath = (nodeParameters: PathParameters) => {
  return axios.post(url + "structure/lazyloading/filter/lazyloadingByPath", nodeParameters);
};

const service = {
  findBuildings,
  findStructureBySelectedStrucure,
  lazyLoadById,
  lazyLoadByPathMaster,
  lazyLoadByPath,
};
export default service;
