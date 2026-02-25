import env from "@env";
import axios from "axios";

const url = env.VITE_API_WINTEGRATION + "sap/";

export enum SuperSetEnum {
  ALL = "All",
  COMPONENT = "Component",
  RESOURCE = "Resource",
  SPARE = "Spare",
}

const getTypesBySuperSet = async (superset: SuperSetEnum) => {
  return axios.get(url + `types?superSet=${superset}&limit=${1000}&page=${1}`);
};

const getTypeById = async (id: string, superSet: string) => {
  return axios.post(url + `types/identifier`, { id, superSet });
};

const service = {
  getTypesBySuperSet,
  getTypeById,
};

export default service;
