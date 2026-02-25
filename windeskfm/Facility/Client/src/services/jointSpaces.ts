import env from "@env";
import axios from "axios";

const url = env.VITE_API_FACILITY + "jointspaces/";

const findByKeyAndLeaf = async (nodeParameters: any) => {
  return axios.post(url + "lazyLoadingByKey/", nodeParameters);
};

const loadStructureWithPath = async (path: string[]) => {
  return axios.post(url + "lazyloading/path", { path, leafType: "Space" });
};
const service = {
  findByKeyAndLeaf,
  loadStructureWithPath,
};

export default service;
