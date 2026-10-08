
import React, { createContext, useContext, useState } from "react";


const AuthContext = createContext();
export const AuthProvider = ({ children }) => {
  const [token, setToken] = useState(() => localStorage.getItem("token"));

  const login = (userToken) => {
    localStorage.setItem("token", userToken); // Store token
    setToken(userToken);
  };

  const logout = () => {
    localStorage.removeItem("token"); // Clear token
    localStorage.removeItem("currentUser"); // Clear token
    setToken(null);
  };

  const isAuthenticated = !!token;

  return (
    <AuthContext.Provider value={{ isAuthenticated, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};
  export const useAuth = () => {
    const context = useContext(AuthContext);
    if (!context) {
      throw new Error("useAuth must be used within an AuthProvider");
    }
    return context;
  };
