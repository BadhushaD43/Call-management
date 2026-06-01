import React, { createContext, useState, useCallback, useEffect } from 'react';

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [users, setUsers] = useState(() => {
    try { return JSON.parse(localStorage.getItem('users')) || []; }
    catch { return []; }
  });

  useEffect(() => {
    localStorage.setItem('users', JSON.stringify(users));
  }, [users]);

  const login = useCallback((email, password, role, providedId) => {
    if (email && password && role) {
      const newUser = {
        id: providedId || Date.now(),
        email,
        name: email.split('@')[0],
        role,
      };
      setUser(newUser);
      setIsLoggedIn(true);
      localStorage.setItem('user', JSON.stringify(newUser));
      return true;
    }
    return false;
  }, []);

  const logout = useCallback(() => {
    setUser(null);
    setIsLoggedIn(false);
    localStorage.removeItem('user');
  }, []);

  const addEmployee = useCallback((data) => {
    const emp = { ...data, role: 'employee', id: data.id || `EMP-${Date.now()}`, createdAt: new Date().toISOString() };
    setUsers((prev) => [...prev, emp]);
    return emp;
  }, []);

  const addAdmin = useCallback((data) => {
    const admin = { ...data, role: 'admin', id: data.id || `ADM-${Date.now()}`, createdAt: new Date().toISOString() };
    setUsers((prev) => [...prev, admin]);
    return admin;
  }, []);

  const deleteUser = useCallback((id) => {
    setUsers((prev) => prev.filter((u) => u.id !== id));
  }, []);

  const value = {
    user,
    isLoggedIn,
    login,
    logout,
    users,
    addEmployee,
    addAdmin,
    deleteUser,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
