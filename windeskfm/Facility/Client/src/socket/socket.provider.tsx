import React, { useEffect, useContext, useCallback, useRef } from "react";
import { useAppSelector } from "../app/hook";
import { SocketController } from "./socket.controller";
// import { StrategyManager } from "../notification";

interface SocketProviderProps {
  children: React.ReactNode;
}

export interface SocketContextValue {
  subscribe: (name: string, callback: Function) => void;
  unsubscribe: (name: string, callback: Function) => void;
  socketController: SocketController | null;
  connected: boolean;
}

export const SocketContext = React.createContext({} as SocketContextValue);

export const useSocket = () => {
  return useContext(SocketContext);
};

export default function SocketProvider({ children }: SocketProviderProps) {
  const { httpHeaders } = useAppSelector((state) => state.auth);
  const [connected, setConnected] = React.useState(false);
  const [socketController, setSocketController] = React.useState<SocketController | null>(null);
  const listeners = useRef(new Map<string, Set<Function>>());

  const subscribe = useCallback((name: string, callback: Function) => {
    if (!listeners.current.has(name)) {
      listeners.current.set(name, new Set());
    }
    listeners.current.get(name)?.add(callback);
  }, []);

  const unsubscribe = useCallback((name: string, callback: Function) => {
    listeners.current.get(name)?.delete(callback);
  }, []);

  useEffect(() => {
    // Only connect if we have a valid authorization token
    if (httpHeaders.Authorization && httpHeaders.Authorization.trim() !== '') {
      console.log('Creating new socket controller for this tab...');
      
      // Create a new socket controller instance for this tab
      const controller = new SocketController();
      setSocketController(controller);
      
      controller.connect(httpHeaders.Authorization);

      controller.socket?.on("connect", () => {
        console.log(`Socket connected successfully for tab: ${controller.tabId}`);
        setConnected(true);
      });

      controller.socket?.on("disconnect", () => {
        console.log(`Socket disconnected for tab: ${controller.tabId}`);
        setConnected(false);
      });

      controller.socket?.on("connect_error", (error) => {
        console.error(`Socket connection error for tab: ${controller.tabId}`, error);
        setConnected(false);
      });

      controller.socket?.on("event", (data) => {
        console.log("socket-event", data);
        // StrategyManager.getStrategy(data.strategy)?.execute(data?.payload);
        const type = data.type;
        const callbacks: any = listeners.current.get(type);
        if (callbacks) {
          callbacks.forEach((callback: Function) => {
            callback(data.payload);
          });
        }
      });
    } else {
      console.log('No valid token, skipping socket connection');
      setConnected(false);
      setSocketController(null);
    }

    return () => {
      console.log('Cleaning up socket connection for this tab');
      if (socketController) {
        socketController.disconnect();
      }
      setSocketController(null);
      setConnected(false);
    };
  }, [httpHeaders.Authorization]);

  return <SocketContext.Provider value={{ subscribe, unsubscribe, connected, socketController }}>{children}</SocketContext.Provider>;
}
