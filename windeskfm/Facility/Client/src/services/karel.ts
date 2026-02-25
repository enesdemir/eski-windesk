import env from "@env";
import axios from "axios";

const url = env.VITE_API_N8N;

interface TokenParam {
  username: string;
  password: string;
}

interface AgentPauseParam {
  token: string;
  pAgentID: string;
}

interface VoiceRecordParam {
  token: string;
  CallId: string;
}

interface ApiDialParam {
  token: string;
  pUserId: string;
  pAgent: string;
  pCampaignID: string;
  pCalle: string;
  pOutboundRouteID: string;
}

const getToken = async (tokenParam: TokenParam) => {
  return axios.get(url + "getToken", { params: tokenParam });
};

const agentPause = async (agentPauseParam: AgentPauseParam) => {
  return axios.post(url + "AgentPause", agentPauseParam);
};

const getVoiceRecord = async (voiceRecordParam: VoiceRecordParam) => {
  return axios.post(url + "getItem", voiceRecordParam);
};

const apiDial = async (apiDialParam: ApiDialParam) => {
  return axios.post(url + "ApiDial", apiDialParam);
};

const service = {
  getToken,
  agentPause,
  getVoiceRecord,
  apiDial
};

export default service;
