import env from "@env";
import axios from "axios";

// import qs from "qs";

const url = env.VITE_API_WORKSPACE + "task-type";

interface AddTaskTypeTemplateInterface {
  name: string;
  propertyIds?: string[];
}

const findAll = async () => {
  return axios.get(url + "/all");
};

const findAllTaskTypeProperties = async () => {
  return axios.get(url + "/properties");
};

const create = async (addTaskTypeTemplate: AddTaskTypeTemplateInterface) => {
  return axios.post(url + "/create", addTaskTypeTemplate);
};

const remove = async (id: string) => {
  return axios.delete(url + "/" + id);
};

const service = {
  findAll,
  findAllTaskTypeProperties,
  create,
  remove,
};

export default service;
