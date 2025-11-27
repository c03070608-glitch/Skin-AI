import { createContext, useEffect, useState } from "react";

interface AuthContextType {
  isAuthenticated: boolean;
  setIsAuthenticated: (value: boolean) => void;
  logout: () => void;
  login: (username: string) => void;
  currentUser: string | null;
}

// 初始化时从localStorage加载用户状态
export const AuthContext = createContext<AuthContextType>({
  isAuthenticated: false,
  setIsAuthenticated: () => {},
  logout: () => {},
  login: () => {},
  currentUser: null,
});