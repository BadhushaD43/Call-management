import React, { createContext, useState, useCallback, useEffect } from 'react';

export const CallsContext = createContext();

export const CallsProvider = ({ children }) => {
  const [calls, setCalls] = useState([]);

  // Load calls from localStorage
  useEffect(() => {
    const savedCalls = localStorage.getItem('calls');
    if (savedCalls) {
      setCalls(JSON.parse(savedCalls));
    }
  }, []);

  // Save calls to localStorage whenever they change
  useEffect(() => {
    localStorage.setItem('calls', JSON.stringify(calls));
  }, [calls]);

  const addCall = useCallback((callData) => {
    const newCall = {
      id: Date.now(),
      ...callData,
      createdAt: new Date().toISOString(),
    };
    setCalls((prevCalls) => [newCall, ...prevCalls]);
    return newCall;
  }, []);

  const updateCall = useCallback((id, updates) => {
    setCalls((prevCalls) =>
      prevCalls.map((call) =>
        call.id === id ? { ...call, ...updates } : call
      )
    );
  }, []);

  const deleteCall = useCallback((id) => {
    setCalls((prevCalls) => prevCalls.filter((call) => call.id !== id));
  }, []);

  // allow looking up calls by either an employee's id or name
  const getCallsByEmployee = useCallback(
    (employeeId, employeeName) => {
      return calls.filter((call) =>
        call.employeeId === employeeId ||
        (employeeName && call.employeeName === employeeName)
      );
    },
    [calls]
  );

  const getAnalytics = useCallback(() => {
    const totalCalls = calls.length;
    const callsByStatus = {};
    const callsByEmployee = {};
    let totalDuration = 0;

    calls.forEach((call) => {
      // Count by status
      callsByStatus[call.status] = (callsByStatus[call.status] || 0) + 1;

      // Count by employee
      callsByEmployee[call.employeeId] = (callsByEmployee[call.employeeId] || 0) + 1;

      // Sum duration
      totalDuration += call.duration || 0;
    });

    return {
      totalCalls,
      callsByStatus,
      callsByEmployee,
      totalDuration,
      averageDuration: totalCalls > 0 ? (totalDuration / totalCalls).toFixed(2) : 0,
    };
  }, [calls]);

  const value = {
    calls,
    addCall,
    updateCall,
    deleteCall,
    getCallsByEmployee,
    getAnalytics,
  };

  return <CallsContext.Provider value={value}>{children}</CallsContext.Provider>;
};
