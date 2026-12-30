import { createContext, useContext, useMemo, useState, type ReactNode } from 'react';
import { api } from '../api/client';
import type { AuthResponse, UserProfile } from '../types';

type AuthContextValue = {
  token: string | null;
  user: UserProfile | null;
  loading: boolean;
  error: string | null;
  signIn: (username: string, password: string) => Promise<void>;
  signOut: () => Promise<void>;
  clearError: () => void;
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [token, setToken] = useState<string | null>(null);
  const [user, setUser] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const signIn = async (username: string, password: string) => {
    setLoading(true);
    setError(null);
    try {
      const response: AuthResponse = await api.login(username, password);
      setToken(response.accessToken);
      setUser(response.user);
    } catch (cause) {
      setError(cause instanceof Error && cause.message.includes('Failed to fetch') ? 'Cannot connect to server' : cause instanceof Error ? cause.message : 'Unable to sign in');
      throw cause;
    } finally {
      setLoading(false);
    }
  };

  const signOut = async () => {
    if (token) {
      try {
        await api.logout(token);
      } catch {
        // The local session must still be cleared if the server is unavailable.
      }
    }
    setToken(null);
    setUser(null);
  };

  const value = useMemo(() => ({ token, user, loading, error, signIn, signOut, clearError: () => setError(null) }), [token, user, loading, error]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const value = useContext(AuthContext);
  if (!value) throw new Error('useAuth must be used inside AuthProvider');
  return value;
}
