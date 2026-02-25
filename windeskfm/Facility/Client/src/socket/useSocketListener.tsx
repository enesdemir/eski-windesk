import { useContext, useEffect } from 'react';
import { SocketContext,SocketContextValue } from './socket.provider';

export function useSocketListener(name: string, callback: Function) {
    const { subscribe, unsubscribe } = useContext<SocketContextValue>(SocketContext);
  
    useEffect(() => {
      subscribe(name, callback);
  
      return () => {
        unsubscribe(name, callback);
      };
    }, [name, callback, subscribe, unsubscribe]);
  
    return null;
  }