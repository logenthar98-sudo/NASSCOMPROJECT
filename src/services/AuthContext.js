import React, { createContext, useContext, useState, useEffect } from 'react';
import { authService } from './api';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [doctor, setDoctor] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('token') || null);
  const [loading, setLoading] = useState(true);

  // Load user profile on mount if token exists
  useEffect(() => {
    const fetchUser = async () => {
      if (!token) {
        setLoading(false);
        return;
      }

      try {
        const res = await authService.getMe();
        if (res.success) {
          setUser(res.user);
          setDoctor(res.doctor || null);
        } else {
          logout();
        }
      } catch (err) {
        console.error('Session verification failed:', err.message);
        logout();
      } finally {
        setLoading(false);
      }
    };

    fetchUser();
  }, [token]);

  const login = async (email, password) => {
    const res = await authService.login({ email, password });
    if (res.success) {
      localStorage.setItem('token', res.token);
      setToken(res.token);
      setUser(res.user);
      setDoctor(res.doctor || null);
      return res;
    }
  };

  const registerPatient = async (data) => {
    const res = await authService.registerPatient(data);
    if (res.success) {
      localStorage.setItem('token', res.token);
      setToken(res.token);
      setUser(res.user);
      return res;
    }
  };

  const registerDoctor = async (data) => {
    const res = await authService.registerDoctor(data);
    if (res.success) {
      localStorage.setItem('token', res.token);
      setToken(res.token);
      setUser(res.user);
      setDoctor(res.doctor || null);
      return res;
    }
  };

  const logout = () => {
    localStorage.removeItem('token');
    setToken(null);
    setUser(null);
    setDoctor(null);
  };

  const updateUser = (updatedUser, updatedDoctor) => {
    if (updatedUser) setUser(updatedUser);
    if (updatedDoctor !== undefined) setDoctor(updatedDoctor);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        doctor,
        token,
        loading,
        isAuthenticated: !!user,
        login,
        registerPatient,
        registerDoctor,
        logout,
        updateUser
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);

