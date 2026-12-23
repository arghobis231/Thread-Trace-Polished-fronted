import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { apiRequest, ApiError, configureApiClient, encodeBasicAuthHeader } from '../api/client';

interface AuthState {
  username: string;
  authHeader: string;
}

interface AuthContextValue {
  isAuthenticated: boolean;
  username: string | null;
  login: (username: string, password: string) => Promise<void>;
  logout: (reason?: string) => void;
  sessionNotice: string | null;
  clearSessionNotice: () => void;
  verifyConnection: () => Promise<{ ok: boolean; status: number; message: string }>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  // Credentials remain strictly in React memory while the app is running.
  // Never stored in localStorage, sessionStorage, or cookies.
  const [authState, setAuthState] = useState<AuthState | null>(null);
  const [sessionNotice, setSessionNotice] = useState<string | null>(null);
  const authHeaderRef = useRef<string | null>(null);

  authHeaderRef.current = authState?.authHeader ?? null;

  const logout = useCallback((reason?: string) => {
    authHeaderRef.current = null;
    setAuthState(null);
    setSessionNotice(reason ?? null);
  }, []);

  useEffect(() => {
    configureApiClient({
      getAuthHeader: () => authHeaderRef.current,
      onUnauthorized: () => {
        logout('Your session is no longer valid (HTTP 401). Please sign in again.');
      },
    });
  }, [logout]);

  const login = useCallback(async (rawUsername: string, password: string) => {
    const cleanUsername = rawUsername.trim();
    if (!cleanUsername || !password) {
      throw new Error('Username and password are required.');
    }

    const encodedHeader = encodeBasicAuthHeader(cleanUsername, password);

    // Authenticate directly against the Spring Boot backend.
    await apiRequest('/api/party/organizations', {
      method: 'GET',
      authHeaderOverride: encodedHeader,
      skipUnauthorizedCallback: true,
    });

    authHeaderRef.current = encodedHeader;
    setSessionNotice(null);
    setAuthState({
      username: cleanUsername,
      authHeader: encodedHeader,
    });
  }, []);

  const verifyConnection = useCallback(async () => {
    try {
      await apiRequest('/api/party/organizations', {
        method: 'GET',
        skipUnauthorizedCallback: true,
      });
      return {
        ok: true,
        status: 200,
        message: 'Connected to ThreadTrace Spring Boot backend via /api proxy.',
      };
    } catch (error) {
      if (error instanceof ApiError) {
        return {
          ok: false,
          status: error.status,
          message: error.message,
        };
      }
      return {
        ok: false,
        status: 0,
        message: 'Connection check failed.',
      };
    }
  }, []);

  const clearSessionNotice = useCallback(() => {
    setSessionNotice(null);
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      isAuthenticated: authState !== null,
      username: authState?.username ?? null,
      login,
      logout,
      sessionNotice,
      clearSessionNotice,
      verifyConnection,
    }),
    [authState, login, logout, sessionNotice, clearSessionNotice, verifyConnection]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return ctx;
}
