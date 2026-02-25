import env from "@env";
import axios from "axios";

const url = env.VITE_API_WORKSPACE ;

const getServerTime = async () => {
  return axios.get(url + "health/time");
};

const service = {
  getServerTime
};

export default service;
