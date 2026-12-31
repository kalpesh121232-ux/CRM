import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { api } from '../api/client';
import type { SetupPayload, UserProfile } from '../types';

interface AuthState {
  token: string | null;
  user: UserProfile | null;
  loading: boolean;
  signInPending: boolean;
  error: string | null;
  signIn: (username: string, password: string) => Promise<void>;
  signOut: () => Promise<void>;
  clearError: () => void;
  setup: (payload: SetupPayload) => Promise<void>;
  changePassword: (currentPassword: string, newPassword: string) => Promise<void>;
}

const AuthContext = createContext<AuthState | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [token, setToken] = useState<string | null>(null);
  const [user, setUser] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [signInPending, setSignInPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const sessionGeneration = useMemo(() => ({ current: 0 }), []);

  useEffect(() => {
    const onRefresh = (event: Event) => {
      const response = (event as CustomEvent<{ accessToken: string; user: UserProfile; generation: number }>).detail;
      if (!api.isCurrentSessionGeneration(response.generation)) return;
      setToken(response.accessToken);
      setUser(response.user);
      setError(null);
    };
    const onExpired = () => {
      setToken(null);
      setUser(null);
    };
    window.addEventListener('sargcrm:session-refreshed', onRefresh);
    window.addEventListener('sargcrm:session-expired', onExpired);
    return () => {
      window.removeEventListener('sargcrm:session-refreshed', onRefresh);
      window.removeEventListener('sargcrm:session-expired', onExpired);
    };
  }, [sessionGeneration]);

  useEffect(() => {
    const bootstrapGeneration = sessionGeneration.current;
    api.refresh()
      .then((response) => {
        if (sessionGeneration.current !== bootstrapGeneration) return;
        setToken(response.accessToken);
        setUser(response.user);
      })
      .catch((cause: unknown) => {
        if (sessionGeneration.current !== bootstrapGeneration) return;
        if (cause instanceof Error && 'status' in cause && cause.status === 401) return;
        setError(cause instanceof Error ? cause.message : 'Cannot connect to server');
      })
      .finally(() => setLoading(false));
  }, [sessionGeneration]);

  const signIn = useCallback(async (username: string, password: string) => {
    sessionGeneration.current += 1;
    api.invalidateSession();
    setSignInPending(true);
    setError(null);
    try {
      const response = await api.login(username, password);
      setToken(response.accessToken);
      setUser(response.user);
    } catch (cause) {
      const message = cause instanceof Error ? cause.message : 'Sign in failed';
      setError(message);
      throw cause;
    } finally {
      setSignInPending(false);
    }
  }, [sessionGeneration]);

  const setup = useCallback(async (payload: SetupPayload) => {
    sessionGeneration.current += 1;
    api.invalidateSession();
    setLoading(true);
    setError(null);
    try {
      const response = await api.setup(payload);
      setToken(response.accessToken);
      setUser(response.user);
    } catch (cause) {
      const message = cause instanceof Error ? cause.message : 'Setup failed';
      setError(message);
      throw cause;
    } finally {
      setLoading(false);
    }
  }, [sessionGeneration]);

  const signOut = useCallback(async () => {
    const logoutToken = token;
    sessionGeneration.current += 1;
    api.invalidateSession();
    setLoading(false);
    setToken(null);
    setUser(null);
    setError(null);
    try {
      await api.logout(logoutToken ?? undefined);
    } catch {
      // The local session is already cleared; cookie/server revocation is best-effort.
    }
  }, [token, sessionGeneration]);

  const changePassword = useCallback(async (currentPassword: string, newPassword: string) => {
    if (!token) throw new Error('You are not signed in');
    await api.changePassword(token, currentPassword, newPassword);
    sessionGeneration.current += 1;
    api.invalidateSession();
    setToken(null);
    setUser(null);
  }, [token, sessionGeneration]);

  const clearError = useCallback(() => setError(null), []);

  const value = useMemo(
    () => ({ token, user, loading, signInPending, error, signIn, signOut, clearError, setup, changePassword }),
    [token, user, loading, signInPending, error, signIn, signOut, clearError, setup, changePassword],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthState {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used inside AuthProvider');
  return context;
}
