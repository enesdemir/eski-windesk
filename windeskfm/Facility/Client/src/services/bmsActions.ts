import env from "@env";
import axios from "axios";

const url = env.VITE_API_FACILITY + "facility-operations";

interface ICreateFacilityOperationDto {
  name: string;
  operation_type: string;
  alarm_suppression?: {
    id: string;
    kind: string;
    cmd: boolean;
  };
  
}

const create = async (createFacilityOperationDto: ICreateFacilityOperationDto) => {
  return axios.post(url, createFacilityOperationDto);
};

const service = {
  create
};

export default service;
