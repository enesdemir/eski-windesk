import env from "@env";
import axios from "axios";

const url = env.VITE_API_FACILITY + "jointspace/";

// interface JointSpaceInterface {
//     ArchitecturalName: string;
//     ArchitecturalCode: string;
//     name: string;
//     code: string;
//     tag: string[];
//     m2: string;
//     spaceType: string;
//     status: string;
//     jointStartDate: string;
//     jointEndDate: string;
//     nodeKeys: string[];
// }

const findBuildingWithKey = async (key: string) => {
  return axios.get(url + "children/" + key);
};

const createJointSpace = async (jointData: FormData) => {
  return axios.post(url, jointData);
};

const update = async (key: string, body: any) => {
  return axios.patch(url + key, body);
};

const remove = async (key: string) => {
  return axios.delete(url + key);
};

const nodeInfo = async (key: string) => {
  return axios.get(`${url}${key}`);
};

const lazyLoadSearch = (searchKey: string) => {
  return axios.post(`${url}search?q=${searchKey}`);
};

const service = {
  findBuildingWithKey,
  createJointSpace,
  remove,
  update,
  nodeInfo,
  lazyLoadSearch,
};

export default service;
