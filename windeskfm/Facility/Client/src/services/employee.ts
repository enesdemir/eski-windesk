import env from "@env";
import axios from "axios";
import qs from "qs";

const url = env.VITE_API_EMPLOYEE

const resetPicture = async (employeeId: string) => {
  return axios.delete(url + "employee/employee/deletePicture/" + employeeId);
};

const addFiles = async (files: any) => {
  return axios.post(url + "fileUpload/addFiles/", files, {
    headers: {
      "Content-Type": "multipart/form-data", // Form verileri için gereklidir
    },
  });
};

const deleteFiles = async (data: any) => {
  return axios.patch(url + "fileUpload/deleteFiles/byIdArray", data);
};

const service = {
  resetPicture,
  addFiles,
  deleteFiles,
};

export default service;
