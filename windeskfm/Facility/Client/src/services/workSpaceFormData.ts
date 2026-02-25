import env from "@env";
import axios from "axios";

const url = env.VITE_API_WORKSPACE;

interface formDataInterface {
  label: string[];
  identifier: string;
  code: string;
}

const findFormData = async (query: formDataInterface) => {
  return axios.get(
    `${url}workorderWinformDataOperation?label=${query.label}&identifier=${query.identifier}&code=${query.code}`,
  );
};

const createFormData = async (formData: any) => {
  return axios.post(url + "workorderWinformDataOperation/", formData);
};

const updateFormData = async (formData: any) => {
  return axios.patch(url + "workorderWinformDataOperation/", formData);
};

const service = {
  findFormData,
  createFormData,
  updateFormData,
};

export default service;
