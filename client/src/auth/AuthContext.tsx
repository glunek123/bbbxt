import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
} from 'react';
import type { ReactNode } from 'react';
import type { AuthSession, User } from '../types';
import {
  AUTH_STORAGE_KEY,
  login as loginRequest,
  logout as logoutRequest,
} from '../api/client';

interface AuthContextValue {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  login: (username: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

function readStoredSession(): AuthSession | null {
  try {
    const raw = window.localStorage.getItem(AUTH_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as AuthSession;
    if (!parsed?.token || !parsed?.user) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<AuthSession | null>(() =>
    readStoredSession()
  );

  const login = useCallback(async (username: string, password: string) => {
    const res = await loginRequest(username, password);
    if (res.code !== 0 || !res.data) {
      throw new Error(res.message || '登录失败');
    }
    window.localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(res.data));
    setSession(res.data);
  }, []);

  const logout = useCallback(async () => {
    const token = session?.token;
    setSession(null);
    window.localStorage.removeItem(AUTH_STORAGE_KEY);
    if (token) {
      try {
        await logoutRequest(token);
      } catch {
        /* 本地退出优先，服务端清理失败不阻断用户操作。 */
      }
    }
  }, [session?.token]);

  const value = useMemo<AuthContextValue>(
    () => ({
      user: session?.user ?? null,
      token: session?.token ?? null,
      isAuthenticated: Boolean(session?.token),
      login,
      logout,
    }),
    [login, logout, session]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const value = useContext(AuthContext);
  if (!value) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return value;
}
