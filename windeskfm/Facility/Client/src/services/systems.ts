import env from "@env";
import axios from "axios";

const url = env.VITE_API_ASSET + "systems";

// interface PaginationParams {
//   page?: number;
//   limit?: number;
//   sortField?: string;
//   sortKind?: string;
//   class_name?: string;
// }

interface SystemInterface {}

interface ExportDto {
  systemKeys: string[];
}

// interface ActiveInterface {
//   realm: string;
//   language: string;
// }
// interface PaginationParams {
//   page?: number;
//   limit?: number;
//   orderBy?: string;
//   orderByColumn?: string | undefined | null;
// }

// const findAll = async (query: PaginationParams) => {
//   return axios.get(
//     url +
//     `?page=${query.page}&limit=${query.limit}&orderBy=${query.sortKind}&orderByColumn=${query.sortField}&class_name=${query.class_name}`
//   );
// };

// const findAll = async (key: string) => {
//   return axios.get(url + "/type/" + key);
// };

const findAll = async () => {
  return axios.get(url);
};

const findOne = async () => {
  return axios.get(url);
};

const findAllActive = async () => {
  return axios.get(`${url}/getClassificationByIsActiveStatus/active`);
};

const create = async (system: SystemInterface) => {
  return axios.post(url, system);
};

const update = async (id: string, system: SystemInterface) => {
  return axios.patch(url + "/" + id, system);
};

const remove = async (id: string) => {
  console.log(id);

  return axios.delete(url + "/" + id);
};

// const nodeInfo = async (key: string) => {
//   return axios.get(url + "/" + key);
// };

const nodeInfo = async (id: string) => {
  return axios.get(url + "/identifier/" + id);
};

const setActive = async (id: string) => {
  return axios.patch(url + "/setIsActiveTrueOfClassificationAndItsChild/" + id);
};

const setPassive = async (id: string) => {
  return axios.patch(url + "/setIsActiveFalseOfClassificationAndItsChild/" + id);
};

const findOneNode = async (key: string) => {
  return axios.get(url + "/" + key);
};

const createNewSystem = async (system: SystemInterface) => {
  return axios.post(url + "/createNew/system", system);
};

const exportSystems = async (body: ExportDto) => {
  return axios.post(url + "/excel/getSystems", body, {
    responseType: "arraybuffer",
  });
};

const service = {
  findAll,
  findOne,
  findAllActive,
  create,
  update,
  remove,
  nodeInfo,
  setActive,
  setPassive,
  findOneNode,
  createNewSystem,
  exportSystems,
};

export default service;
