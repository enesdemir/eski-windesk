import axios from "axios";
// import qs from "qs";
import env from '@env'

const url = env.VITE_API_WORKSPACE + "maintenance";
const url2 = env.VITE_API_WORKSPACE + "fileUpload";

// interface FileInterface {
//   id: number;
//   labels?: string[];
//   key?: string;
// }

const addFiles = async (files: any) => {
  return axios.post(url + "/addFiles/", files, {
    headers: {
      "Content-Type": "multipart/form-data", // Form verileri için gereklidir
    },
  });
};

const deleteFiles = async (data: any) => {
  return axios.patch(url2 + "/deleteFiles/byIdArray", data);
};

const service = {
  addFiles,
  deleteFiles,
};

export default service;
