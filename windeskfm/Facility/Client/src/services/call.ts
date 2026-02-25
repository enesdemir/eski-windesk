import env from "@env";
import axios from "axios";
import qs from "qs";

const url = env.VITE_API_WORKSPACE + "call";

const addFileToCall = async (taskId: string, taskKey: string, formData: any) => {
  return axios.post(url + "/addFiles/" + taskId + "/" + taskKey, formData);
};

const connectCallToExistingAppointmentTask = async (callUid: string, taskCode: string) => {
  return axios.post(url + "/connect/appointment-task/" + callUid + "/" + taskCode);
};

const service = {
  addFileToCall,
  connectCallToExistingAppointmentTask
};

export default service;
