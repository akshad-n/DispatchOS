import { useCallback, useEffect, useState } from 'react';
import { authService } from '../services/authService';
import { AuthContext } from './authContextInstance';

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(() => localStorage.getItem('fleetflow_token'));
  const [loading, setLoading] = useState(true);

  const initAuth = useCallback(async () => {
    const savedToken = localStorage.getItem('fleetflow_token');
    if (!savedToken) {
      setLoading(false);
      return;
    }
    try {
      const response = await authService.getCurrentUser();
      if (response?.data) {
        setUser(response.data);
      } else {
        localStorage.removeItem('fleetflow_token');
        setUser(null);
        setToken(null);
      }
    } catch {
      localStorage.removeItem('fleetflow_token');
      setUser(null);
      setToken(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    initAuth();
  }, [initAuth]);

  const login = async (credentials) => {
    const response = await authService.login(credentials);
    const { accessToken, user: userData } = response.data;
    if (accessToken) {
      localStorage.setItem('fleetflow_token', accessToken);
      setToken(accessToken);
    }
    setUser(userData);
    return userData;
  };

  const register = async (userDataInput) => {
    const response = await authService.register(userDataInput);
    const { accessToken, user: userData } = response.data;
    if (accessToken) {
      localStorage.setItem('fleetflow_token', accessToken);
      setToken(accessToken);
    }
    setUser(userData);
    return userData;
  };

  const logout = async () => {
    try {
      await authService.logout();
    } catch {
      // Continue client cleanup even if network request fails
    } finally {
      localStorage.removeItem('fleetflow_token');
      setToken(null);
      setUser(null);
    }
  };

  const updateProfile = async (profileData) => {
    const response = await authService.updateProfile(profileData);
    if (response?.data) {
      setUser(response.data);
    }
    return response.data;
  };

  const isAuthenticated = Boolean(user && token);

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        isAuthenticated,
        login,
        register,
        logout,
        updateProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
