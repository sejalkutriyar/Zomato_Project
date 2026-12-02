import { useCallback, useEffect, useMemo, useState } from 'react';
import api, { clearToken, readToken, storeToken } from '../api/client';
import { AuthContext } from './auth-context';

export default function AuthProvider({ children }) {
  const [auth, setAuth] = useState(() => ({
    status: readToken() ? 'loading' : 'anonymous',
    user: null,
  }));

  useEffect(() => {
    if (!readToken()) return undefined;

    let active = true;
    api
      .get('/auth/me')
      .then(({ data }) => {
        if (active) setAuth({ status: 'authenticated', user: data.user });
      })
      .catch(() => {
        clearToken();
        if (active) setAuth({ status: 'anonymous', user: null });
      });

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    const handleUnauthorized = () => {
      clearToken();
      setAuth({ status: 'anonymous', user: null });
    };
    window.addEventListener('auth:unauthorized', handleUnauthorized);
    return () => window.removeEventListener('auth:unauthorized', handleUnauthorized);
  }, []);

  const login = useCallback(async (username, password) => {
    const { data } = await api.post('/auth/login', { username, password });
    storeToken(data.token);
    setAuth({ status: 'authenticated', user: data.user });
    return data.user;
  }, []);

  const loginWithGoogle = useCallback(async (accessToken) => {
    const { data } = await api.post('/auth/google', { accessToken });
    storeToken(data.token);
    setAuth({ status: 'authenticated', user: data.user });
    return data.user;
  }, []);

  const register = useCallback(async ({ name, username, password }) => {
    const { data } = await api.post('/auth/register', {
      name,
      username,
      password,
      role: 'partner',
    });
    storeToken(data.token);
    setAuth({ status: 'authenticated', user: data.user });
    return data.user;
  }, []);

  const logout = useCallback(() => {
    clearToken();
    setAuth({ status: 'anonymous', user: null });
  }, []);

  const value = useMemo(
    () => ({ ...auth, login, loginWithGoogle, register, logout }),
    [auth, login, loginWithGoogle, register, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
