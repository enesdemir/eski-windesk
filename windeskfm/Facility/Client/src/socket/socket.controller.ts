import config from "@/config";
import { io, Socket } from "socket.io-client";

// URL'den path kısmını alır
function getPath(url:string) : string {
  const parser = document.createElement('a');
  parser.href = url;
  return parser.pathname;
}

// Environment kontrolü
const isProd = process.env.NODE_ENV === 'production';

// URL ve path
// Extract base URL (protocol + host + port) with trailing slash
const urlOfSocketMs = new URL(config.VITE_API_NOTIFICATION).origin + '/';
// Extract the path from the original URL (e.g., /notification-api/)
const PATH = isProd ? getPath(config.VITE_API_NOTIFICATION) + "socket.io" : '/socket.io';

export class SocketController {
  private _socket: Socket | undefined;
  private _tabId: string;

  constructor() {
    // Generate unique tab ID for this instance
    this._tabId = this.generateTabId();
  }

  get socket(): Socket | undefined {
    return this._socket;
  }

  get tabId(): string {
    return this._tabId;
  }

  private generateTabId(): string {
    // Generate a unique ID for this tab instance
    return `tab_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  connect(token: string) {
    // Only connect if token exists and is not empty
    if (!token || token.trim() === '') {
      console.warn('Cannot connect socket: No valid token provided');
      return;
    }

    // Disconnect existing socket if any
    if (this._socket) {
      this._socket.disconnect();
      this._socket = undefined;
    }

    // Create new socket connection with token and tab identifier
    this._socket = io(urlOfSocketMs, {
      path: PATH,
      // path:'/notification-api/socket.io',
      transports:['websocket','polling'],
      auth: {
        token: token,
        tabId: this._tabId // Include tab ID in auth for server-side tracking
      },
      autoConnect: true,
      timeout: 5000,
      reconnection: true,
      reconnectionAttempts: 115,
      reconnectionDelay: 1000,
    });

    // Log connection with tab ID for debugging
    this._socket.on('connect', () => {
      console.log(`Socket connected for tab: ${this._tabId}`);
    });

    this._socket.on('disconnect', (reason) => {
      console.log(`Socket disconnected for tab: ${this._tabId}, reason: ${reason}`);
    });
  }

  disconnect() {
    if (this._socket) {
      console.log(`Disconnecting socket for tab: ${this._tabId}`);
      this._socket.disconnect();
      this._socket = undefined;
    }
  }

  // Method to join a channel specific to this tab
  joinChannel(channelName: string) {
    if (this._socket && this._socket.connected) {
      this._socket.emit('join-channel', { channelName });
    }
  }

  // Method to leave a channel specific to this tab
  leaveChannel(channelName: string) {
    if (this._socket && this._socket.connected) {
      this._socket.emit('leave-channel', { channelName });
    }
  }
}
