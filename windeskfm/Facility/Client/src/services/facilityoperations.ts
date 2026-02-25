import env from "@env";
import axios from "axios";

const url = env.VITE_API_FACILITY + "facility-operations";
interface Component {
  key: string;
  isDesigoComponent: boolean;
}

interface ComponentsOfSpace {
  code: string;
  components: Component[];
}

interface FinishOperationDto {    
  key: string;
  space1: ComponentsOfSpace;
  space2: ComponentsOfSpace;
}

// Kullanılmıyor
const finish = async (data: FinishOperationDto) => {
  return axios.post(url + "/finish", data);
};

const service = {
  finish,
};

export default service;
