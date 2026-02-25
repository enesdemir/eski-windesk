// FeatureFlagContext.tsx
import React, { createContext, useContext, useState, useEffect, ReactNode } from "react";
import { FeatureFlagSDK, FeatureFlagSDKOptions } from "./FeatureFlagSDK";

interface FeatureFlagContextType {
  sdk: FeatureFlagSDK;
  isLoading: boolean;
  version: number;
}

const FeatureFlagContext = createContext<FeatureFlagContextType | undefined>(undefined);

interface FeatureFlagProviderProps {
  options: FeatureFlagSDKOptions;
  children: ReactNode;
}

export const FeatureFlagProvider: React.FC<FeatureFlagProviderProps> = ({ options, children }) => {
    const [sdk, setSdk] = useState<FeatureFlagSDK | null>(null);
    const [isLoading, setLoading] = useState(true);
    const [version, setVersion] = useState(0);
  
    useEffect(() => {
      const instance = new FeatureFlagSDK(options);
      setSdk(instance);
  
      const syncAndTrack = async () => {
        await instance.syncFlags();
        setVersion(instance.getCacheVersion());
        setLoading(false);
      };
  
      syncAndTrack();
  

      instance.syncFlags();
      setVersion(instance.getCacheVersion());
      const interval = setInterval(async () => {
        await instance.syncFlags();
        setVersion(instance.getCacheVersion());
      }, options.autoSyncInterval || 0);
  
      return () => clearInterval(interval);
    }, [options]);
  
    return (
      <FeatureFlagContext.Provider value={{ sdk: sdk!, isLoading, version }}>
        {children}
      </FeatureFlagContext.Provider>
    );
  };
  
  export const useFeatureFlagSDK = (): FeatureFlagContextType => {
    const context = useContext(FeatureFlagContext);
    if (!context) {
      throw new Error("useFeatureFlagSDK must be used within a FeatureFlagProvider");
    }
    return context;
  };
  