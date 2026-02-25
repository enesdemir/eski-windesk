import env from "@env";
import axios from "axios";

// const url = env.VITE_API_FACILITY + 'ExcelImportExport/';
const url1 = env.VITE_API_FACILITY + "structure/";
const url2 = env.VITE_API_ASSET + "types/";
const urlResource = env.VITE_API_ASSET + "resources/";

interface ExportDto {
  buildingKeys: string[];
}

interface ExportDto2 {
  typeKeys: string[];
}

const exportSpaces = async (body: ExportDto) => {
  return axios.post(url1 + "excel/export/getSpaces", body, {
    responseType: "arraybuffer",
  });
};

const exportZones = async (body: ExportDto) => {
  return axios.post(url1 + "excel/export/getZones", body, {
    responseType: "arraybuffer",
  });
};

const exportJointSpaces = async (body: ExportDto) => {
  return axios.post(url1 + "excel/export/getJointSpaces", body, {
    responseType: "arraybuffer",
  });
};

const importZones = async (formData: any) => {
  return axios.post(url1 + "excel/import/addZoneswithCobie", formData);
};

const exportTypes = async (body: ExportDto2) => {
  return axios.post(url2 + "excel/getTypes", body, {
    responseType: "arraybuffer",
  });
};

const exportResources = async (body: ExportDto2) => {
  return axios.post(urlResource + "excel/getTypes", body, {
    responseType: "arraybuffer",
  });
};

const service = { exportSpaces, exportZones, exportJointSpaces, importZones, exportTypes, exportResources };

export default service;
