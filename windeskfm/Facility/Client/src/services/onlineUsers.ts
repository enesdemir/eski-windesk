import axios from "axios";
import config from "@/config";

export interface OnlineUserInfo {
  socketId: string;
  userId: string;
  tabId: string;
  connected: boolean;
  connectionTime: string;
}

export interface OnlineUsersResponse {
  onlineUsers: string[];
  socketsByUser: Record<string, Array<{socketId: string, tabId: string, connected: boolean, connectionTime: string}>>;
  userConnectionCounts: Record<string, number>;
  totalUsers: number;
  totalConnections: number;
}

const getOnlineUsers = async (): Promise<OnlineUsersResponse> => {
  const response = await axios.get<OnlineUsersResponse>(
    `${config.VITE_API_NOTIFICATION}socket-controller/online-users`
  );
  return response.data;
};

const OnlineUsersService = {
  getOnlineUsers,
};

export default OnlineUsersService;