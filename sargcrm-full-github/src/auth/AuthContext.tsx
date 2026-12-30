import type { Session, User as SupabaseUser } from '@supabase/supabase-js';
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { supabase } from '../lib/supabase';
import type { Role, UserProfile } from '../types';

export type { Role };

function profileFromSession(session: Session | null): UserProfile | null {
  if (!session) return null;
  return toProfile(session.user);
}

async function hydrateRole(user: SupabaseUser): Promise<UserProfile> {
  const profile = toProfile(user);
  const { data } = await supabase.from('profiles').select('role, display_name, employee_id').eq('id', user.id).maybeSingle();
  if (!data) return profile;
  return {
    ...profile,
    role: (data.role as Role | undefined) ?? profile.role,
    displayName: data.display_name || profile.displayName,
    employeeId: data.employee_id || '',
  };
}

function toProfile(user: SupabaseUser): UserProfile {
  const meta = (user.user_metadata ?? {}) as { display_name?: string; role?: string };
  return {
    id: user.id,
    employeeId: '',
    displayName: meta.display_name ?? user.email?.split('@')[0] ?? 'User',
    username: user.email?.split('@')[0] ?? '',
    email: user.email ?? '',
    role: (meta.role as Role | undefined) ?? 'EMPLOYEE',
    active: true,
  };
}

interface AuthState {
  token: string | null;
  user: UserProfile | null;
  loading: boolean;
  error: string | null;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (email: string, password: string, displayName: string) => Promise<void>;
  signOut: () => Promise<void>;
  clearError: () => void;
}

const AuthContext = createContext<AuthState | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [token, setToken] = useState<string | null>(null);
  const [user, setUser] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    supabase.auth.getSession()
      .then(async ({ data }) => {
        setToken(data.session?.access_token ?? null);
        setUser(profileFromSession(data.session));
        if (data.session) setUser(await hydrateRole(data.session.user));
      })
      .catch(() => setError('Cannot connect to Supabase'))
      .finally(() => setLoading(false));

    const { data: subscription } = supabase.auth.onAuthStateChange((_event, session) => {
      setToken(session?.access_token ?? null);
      setUser(profileFromSession(session));
      if (session) {
        void hydrateRole(session.user).then(setUser);
      }
    });
    return () => subscription.subscription.unsubscribe();
  }, []);

  const signIn = useCallback(async (email: string, password: string) => {
    setError(null);
    const { error: signInError } = await supabase.auth.signInWithPassword({ email, password });
    if (signInError) {
      setError(signInError.message);
      throw signInError;
    }
  }, []);

  const signUp = useCallback(async (email: string, password: string, displayName: string) => {
    setError(null);
    const { error: signUpError } = await supabase.auth.signUp({
      email,
      password,
      options: { data: { display_name: displayName } },
    });
    if (signUpError) {
      setError(signUpError.message);
      throw signUpError;
    }
  }, []);

  const signOut = useCallback(async () => {
    await supabase.auth.signOut();
    setToken(null);
    setUser(null);
  }, []);

  const clearError = useCallback(() => setError(null), []);

  const value = useMemo(
    () => ({ token, user, loading, error, signIn, signUp, signOut, clearError }),
    [token, user, loading, error, signIn, signUp, signOut, clearError],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthState {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used inside AuthProvider');
  return context;
}
