import { Routes, Route } from "react-router-dom";
import Home from "@/pages/Home";
import Auth from "@/pages/Auth";
import { useState } from "react";
import { AuthContext } from '@/contexts/authContext';
  import { UserProfile } from "@/pages/UserProfile";
  import { IngredientLookup } from "@/pages/IngredientLookup";
  import ConversationSync from "@/pages/ConversationSync";
import { ProductRecommendation } from "@/pages/ProductRecommendation";

export default function App() {
  // 初始化时从localStorage加载用户状态
  const [isAuthenticated, setIsAuthenticated] = useState(() => {
    const savedUser = localStorage.getItem('user');
    return savedUser !== null;
  });
  
  const [currentUser, setCurrentUser] = useState<string | null>(() => {
    const savedUser = localStorage.getItem('user');
    if (savedUser) {
      try {
        const userData = JSON.parse(savedUser);
        return userData.username || null;
      } catch (error) {
        return null;
      }
    }
    return null;
  });

  const logout = () => {
    setIsAuthenticated(false);
    setCurrentUser(null);
    localStorage.removeItem('user');
  };

  const login = (username: string) => {
    setIsAuthenticated(true);
    setCurrentUser(username);
    localStorage.setItem('user', JSON.stringify({ username }));
  };

  return (
    <AuthContext.Provider
      value={{ isAuthenticated, setIsAuthenticated, logout, login, currentUser }}
    >
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/auth" element={<Auth />} />
          <Route path="/profile" element={<UserProfile />} />
          <Route path="/ingredients" element={<IngredientLookup />} />
          <Route path="/recommendations" element={<ProductRecommendation />} />
          <Route path="/conversation-sync" element={<ConversationSync />} />
      </Routes>
    </AuthContext.Provider>
  );
}
