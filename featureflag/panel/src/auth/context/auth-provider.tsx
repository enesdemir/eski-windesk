import React, { useState, useEffect, useCallback, createContext } from 'react';

import keycloak from 'src/auth/keyclaok';

interface AuthContextType {
  authenticated: any;
  loading: boolean;
}

export const AuthContext = createContext<AuthContextType | null>(null);

export const AuthProvider = ({ children }: any) => {
  const [authenticated, setAuthenticated] = useState<any>(false);
  const [loading, setLoading] = useState(true);

  const checkUserSession = useCallback(async () => {
    try {
      await keycloak.init({ onLoad: 'login-required' });
      setAuthenticated(keycloak?.authenticated);
    } catch (error) {
      console.error('Failed to initialize Keycloak', error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    checkUserSession();
  }, [checkUserSession]);

  return (
    // eslint-disable-next-line react/jsx-no-constructed-context-values
    <AuthContext.Provider value={{ authenticated, loading }}>
      {children}
    </AuthContext.Provider>
  );
};