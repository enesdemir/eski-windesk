import { useEffect, useRef } from 'react';
import ServerTime from '@/services/serverTime';

interface UseServerTimeReturn {
  getServerTime: () => Date;
}

export const useServerTime = (): UseServerTimeReturn => {
  const serverTimeRef = useRef<Date>(new Date());
  const intervalRef = useRef<NodeJS.Timeout | null>(null);
  const initializedRef = useRef<boolean>(false);

  // Fetch server time only once and start internal timer
  useEffect(() => {
    if (initializedRef.current) return; // Prevent multiple calls
    
    const fetchServerTimeOnce = async () => {
      try {
        const serverResponse = await ServerTime.getServerTime();
        const serverTime = new Date(serverResponse.data.iso);
        
        // Store server time as base
        serverTimeRef.current = serverTime;
        initializedRef.current = true;
        
        // Start internal timer that increments server time every second
        intervalRef.current = setInterval(() => {
          serverTimeRef.current = new Date(serverTimeRef.current.getTime() + 1000);
        }, 1000);
        
      } catch (error) {
        console.error('Failed to fetch server time:', error);
        // Fallback: use current time 
        serverTimeRef.current = new Date();
        initializedRef.current = true;
        
        // Start internal timer even in fallback case
        intervalRef.current = setInterval(() => {
          serverTimeRef.current = new Date(serverTimeRef.current.getTime() + 1000);
        }, 1000);
      }
    };

    fetchServerTimeOnce();
    
    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, []); // Empty dependency - runs only once

  // Return function that returns current server time
  const getServerTime = (): Date => {
    return new Date(serverTimeRef.current);
  };

  return { getServerTime };
};