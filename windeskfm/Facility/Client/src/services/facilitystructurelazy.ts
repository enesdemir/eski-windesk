import env from "@env";
import axios from "axios";

const url = env.VITE_API_FACILITY + "structures";
const url2 = env.VITE_API_FACILITY + "all-structures";
const url3 = env.VITE_API_WORKSPACE + "resources";
const url4 = env.VITE_API_WORKSPACE + "workspace";
const url5 = env.VITE_API_FACILITY + "structure";

interface INodeParameters {
  key: string;
  leafType: string;
  rootLabels: string[];
  childrenLabels?: string[];
}
interface IResourcesParameters {
  resourceOwnerId: string;
  resourcesOwner: string;
  structureType: string;
}

const findAll = async () => {
  return axios.get(url);
};
const getKey = async (buildingNames: string[]) => {
  return axios.post(url5 + "/getKey", { buildingNames });
};
const findSiteFacilityStructureByWsId = async (resourcesParameters: IResourcesParameters) => {
  return axios.post(url3 + "/searchStructureResource", resourcesParameters);
};
const findSiteAllFacilityStructure = async () => {
  return axios.get(url4 + "/all/workSpacesWithStructures");
};
const workSpaceWithStructuresById = async (WsId: string) => {
  return axios.get(url4 + "/workSpaceWithStructuresById/" + WsId);
};

const lazyLoadByKey = (nodeParameters: INodeParameters) => {
  return axios.post(url + "/lazyLoadingByKey", nodeParameters);
};

const loadStructureWithPath = async (path: string[]) => {
  return axios.post(url + "/lazyloading/path", { path });
};

const loadStructureWithPathByKey = async (key: string) => {
  return axios.post(url + "/lazyloading/pathByKey", { key, label: "FacilityStructure" });
};

const loadStructureWithPathById = async (id: string, label: string) => {
  return axios.post(url + "/lazyloading/pathById", { id, label });
};

const loadStructureWithKeyAndLeaf = async (key: string, leaf: string) => {
  return axios.get(url + "/lazyloading/" + key + "/" + leaf);
};

const loadStructurePathWithJointSpacesById = async (id: string, leaf: string, nodeLabels: string[]) => {
  return axios.post(url2 + "/lazyloading/pathWithJointSpacesById", { id, leaf, nodeLabels });
};

const service = {
  findAll,
  getKey,
  workSpaceWithStructuresById,
  findSiteFacilityStructureByWsId,
  findSiteAllFacilityStructure,
  lazyLoadByKey,
  loadStructureWithPath,
  loadStructureWithPathByKey,
  loadStructureWithPathById,
  loadStructureWithKeyAndLeaf,
  loadStructurePathWithJointSpacesById,
};

export default service;
