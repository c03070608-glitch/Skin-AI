import { useState, useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { motion } from "framer-motion";
import { toast } from "sonner";
import { useNavigate } from "react-router-dom";
import { ingredientsDatabase, Ingredient } from "@/lib/ingredientsData";

interface FavoriteIngredient extends Ingredient {
  addedDate: string;
}

interface Report {
  id: number;
  date: string;
  title: string;
  summary: string;
}

const mockReports: Report[] = [
  {
    id: 1,
    date: "2025-11-10",
    title: "秋季肌肤状态分析报告",
    summary: "肌肤偏干，建议加强保湿和防晒"
  },
  {
    id: 2,
    date: "2025-10-15",
    title: "月度肌肤健康评估",
    summary: "肌肤状态良好，继续保持当前护肤习惯"
  },
  {
    id: 3,
    date: "2025-09-20",
    title: "初次肌肤检测报告",
    summary: "混合型肌肤，T区出油，两颊偏干"
  }
];

export function UserProfile() {
  const { isAuthenticated, currentUser, logout } = useAuth();
  const navigate = useNavigate();
  const [reports, setReports] = useState<Report[]>(mockReports);
  const [favoriteIngredients, setFavoriteIngredients] = useState<FavoriteIngredient[]>([]);
  const [loading, setLoading] = useState(true);

  // 加载用户的收藏成分
  useEffect(() => {
    if (isAuthenticated && currentUser) {
      const loadFavorites = () => {
        try {
          // 从localStorage加载用户特定的收藏
          const savedFavoritesKey = `userFavoriteIngredients_${currentUser}`;
          const savedFavorites = localStorage.getItem(savedFavoritesKey);
          
          if (savedFavorites) {
            const favoriteIds = JSON.parse(savedFavorites);
            // 从成分数据库中获取完整的成分信息
            const favoritesWithDetails = favoriteIds.map((id: number) => {
              const ingredient = ingredientsDatabase.find(item => item.id === id);
              if (ingredient) {
                // 为每个收藏的成分添加收藏日期
                const savedData = localStorage.getItem(`${savedFavoritesKey}_${id}`);
                const addedDate = savedData 
                  ? JSON.parse(savedData).addedDate 
                  : new Date().toISOString().split('T')[0];
                
                return {
                  ...ingredient,
                  addedDate
                };
              }
              return null;
            }).filter((item: any) => item !== null);
            
            setFavoriteIngredients(favoritesWithDetails);
          }
        } catch (error) {
          console.error('Failed to load favorite ingredients:', error);
          toast.error('加载收藏成分失败，请刷新页面重试');
        } finally {
          setLoading(false);
        }
      };
      
      loadFavorites();
    } else {
      setLoading(false);
    }
  }, [isAuthenticated, currentUser]);

  // 加载用户报告
  useEffect(() => {
    const savedReports = localStorage.getItem("userReports");
    if (savedReports) {
      try {
        setReports(JSON.parse(savedReports));
      } catch (error) {
        console.error('Failed to load reports:', error);
      }
    }
  }, []);

  const handleLogout = () => {
    logout();
    toast.success("已成功登出");
    
    setTimeout(() => {
      window.location.href = "/";
    }, 500);
  };

  const handleDownloadReport = (reportId: number) => {
    toast.info("报告下载中...");
    
    setTimeout(() => {
      toast.success("报告已成功下载");
    }, 1000);
  };

  // 从收藏中移除成分
  const handleRemoveFavorite = (ingredientId: number) => {
    if (currentUser) {
      try {
        const savedFavoritesKey = `userFavoriteIngredients_${currentUser}`;
        const savedFavorites = localStorage.getItem(savedFavoritesKey);
        
        if (savedFavorites) {
          const favoriteIds = JSON.parse(savedFavorites);
          const updatedIds = favoriteIds.filter((id: number) => id !== ingredientId);
          
          // 更新localStorage
          localStorage.setItem(savedFavoritesKey, JSON.stringify(updatedIds));
          
          // 同时删除该成分的详细数据
          localStorage.removeItem(`${savedFavoritesKey}_${ingredientId}`);
          
          // 更新UI状态
          const updatedFavorites = favoriteIngredients.filter(ingredient => ingredient.id !== ingredientId);
          setFavoriteIngredients(updatedFavorites);
          
          toast.success("已从收藏中移除");
        }
      } catch (error) {
        console.error('Failed to remove favorite:', error);
        toast.error('移除收藏失败，请重试');
      }
    }
  };

  const getSafetyColor = (safety: string) => {
    switch (safety) {
      case "极高":
        return "bg-green-100 text-green-800";
      case "高":
        return "bg-emerald-100 text-emerald-800";
      case "中等":
        return "bg-yellow-100 text-yellow-800";
      case "低":
        return "bg-red-100 text-red-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  return (
    <div className="min-h-screen bg-[#E8F5E9] p-6">
      {isAuthenticated ? (
        <>
          <div className="mb-6">
            <motion.button
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
              onClick={() => navigate(-1)}
              className="bg-white text-[#4CAF50] p-3 rounded-full shadow-md transition duration-200"
            >
              <i className="fas fa-arrow-left text-xl"></i>
            </motion.button>
          </div>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="max-w-4xl mx-auto"
          >
            {/* 用户信息卡片 */}
            <div className="bg-white rounded-2xl shadow-lg p-6 mb-6">
              <div className="flex justify-between items-center mb-6">
                <h1 className="text-2xl font-bold text-[#2E7D32]">个人中心</h1>
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={handleLogout}
                  className="bg-red-500 hover:bg-red-600 text-white font-medium py-2 px-4 rounded-lg transition duration-200"
                >
                  退出登录
                </motion.button>
              </div>
              <div className="flex items-center mb-8">
                <div className="w-16 h-16 bg-[#4CAF50] rounded-full flex items-center justify-center text-white text-2xl font-bold">
                  {currentUser?.charAt(0).toUpperCase()}
                </div>
                <div className="ml-4">
                  <h2 className="text-xl font-semibold">{currentUser}</h2>
                  <p className="text-gray-600">高级会员</p>
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="bg-[#F1F8E9] rounded-xl p-4">
                  <h3 className="font-semibold text-[#2E7D32] mb-2">肌肤档案</h3>
                  <p className="text-gray-700">混合型肌肤</p>
                  <p className="text-gray-700">25岁</p>
                  <p className="text-gray-700">主要关注：保湿、抗初老</p>
                </div>
                <div className="bg-[#F1F8E9] rounded-xl p-4">
                  <h3 className="font-semibold text-[#2E7D32] mb-2">偏好设置</h3>
                  <p className="text-gray-700">肤质更新频率：每月</p>
                  <p className="text-gray-700">推荐偏好：天然成分</p>
                  <p className="text-gray-700">价格范围：中高端</p>
                </div>
              </div>
            </div>

            {/* 我的收藏卡片 */}
            <div className="bg-white rounded-2xl shadow-lg p-6 mb-6">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-xl font-bold text-[#2E7D32] flex items-center">
                  <i className="fas fa-heart mr-2 text-red-500"></i>
                  我的收藏
                </h2>
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => window.location.href = "/ingredients"}
                  className="text-[#4CAF50] hover:text-[#388E3C] font-medium flex items-center"
                >
                  <span>查看更多成分</span>
                  <i className="fas fa-chevron-right ml-1 text-xs"></i>
                </motion.button>
              </div>
              
              {loading ? (
                // 加载状态
                <div className="flex flex-col items-center justify-center py-10">
                  <div className="w-10 h-10 border-4 border-[#4CAF50] border-t-transparent rounded-full animate-spin mb-3"></div>
                  <p className="text-gray-500">加载中...</p>
                </div>
              ) : favoriteIngredients.length > 0 ? (
                // 显示收藏列表
                <div className="space-y-4">
                  {favoriteIngredients.map((ingredient) => (
                    <motion.div
                      key={ingredient.id}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ delay: Math.random() * 0.2 }}
                      className="border border-gray-200 rounded-xl p-4 hover:shadow-md transition duration-200"
                    >
                      <div className="flex justify-between items-start mb-3">
                        <div>
                          <h3 className="font-semibold text-lg">{ingredient.name}</h3>
                          <div className="flex flex-wrap gap-2 mt-1">
                            <span className="bg-[#E8F5E9] text-[#2E7D32] px-2 py-0.5 rounded-full text-xs">
                              {ingredient.category}
                            </span>
                            <span className={`px-2 py-0.5 rounded-full text-xs ${getSafetyColor(ingredient.safety)}`}>
                              安全性：{ingredient.safety}
                            </span>
                            <span className="bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full text-xs">
                              收藏于：{ingredient.addedDate}
                            </span>
                          </div>
                        </div>
                        <motion.button
                          whileHover={{ scale: 1.1 }}
                          whileTap={{ scale: 0.9 }}
                          onClick={() => handleRemoveFavorite(ingredient.id)}
                          className="text-gray-400 hover:text-red-500 transition duration-200"
                          title="移除收藏"
                        >
                          <i className="fas fa-trash-alt"></i>
                        </motion.button>
                      </div>
                      <p className="text-gray-700 text-sm mb-3">{ingredient.description}</p>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mt-3">
                        <div>
                          <h4 className="text-sm font-medium text-gray-700 mb-1">主要功效</h4>
                          <div className="flex flex-wrap gap-1">
                            {ingredient.benefits.map((benefit, index) => (
                              <span
                                key={index}
                                className="bg-green-100 text-green-700 px-2 py-0.5 rounded-full text-xs"
                              >
                                {benefit}
                              </span>
                            ))}
                          </div>
                        </div>
                        <div>
                          <h4 className="text-sm font-medium text-gray-700 mb-1">注意事项</h4>
                          <div className="flex flex-wrap gap-1">
                            {ingredient.concerns.map((concern, index) => (
                              <span
                                key={index}
                                className="bg-yellow-100 text-yellow-700 px-2 py-0.5 rounded-full text-xs"
                              >
                                {concern}
                              </span>
                            ))}
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </div>
              ) : (
                // 无收藏状态
                <div className="text-center py-10">
                  <i className="fas fa-heart text-gray-300 text-4xl mb-3"></i>
                  <p className="text-gray-500 mb-4">您还没有收藏任何成分</p>
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => window.location.href = "/ingredients"}
                    className="bg-[#4CAF50] hover:bg-[#388E3C] text-white font-medium py-2 px-4 rounded-lg shadow transition duration-200"
                  >
                    去查询成分
                  </motion.button>
                </div>
              )}
            </div>

            {/* 历史报告卡片 */}
            <div className="bg-white rounded-2xl shadow-lg p-6">
              <h2 className="text-xl font-bold text-[#2E7D32] mb-6">历史报告</h2>
              <div className="space-y-4">
                {reports.map((report) => (
                  <motion.div
                    key={report.id}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: report.id * 0.1 }}
                    className="border border-gray-200 rounded-xl p-4 hover:shadow-md transition duration-200"
                  >
                    <div className="flex justify-between items-center mb-2">
                      <h3 className="font-semibold">{report.title}</h3>
                      <span className="text-sm text-gray-500">{report.date}</span>
                    </div>
                    <p className="text-gray-700 mb-3">{report.summary}</p>
                    <motion.button
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      onClick={() => handleDownloadReport(report.id)}
                      className="bg-[#4CAF50] hover:bg-[#388E3C] text-white text-sm font-medium py-1 px-3 rounded-lg transition duration-200"
                    >
                      下载报告 PDF
                    </motion.button>
                  </motion.div>
                ))}
              </div>
            </div>
          </motion.div>
        </>
      ) : (
        // 未登录状态
        <div className="flex flex-col items-center justify-center h-[70vh] text-center">
          <i className="fas fa-user-lock text-6xl text-gray-400 mb-6"></i>
          <h2 className="text-2xl font-bold text-gray-700 mb-4">请先登录</h2>
          <p className="text-gray-500 mb-6 max-w-md">
            登录后即可查看您的个人信息、我的收藏和历史报告
          </p>
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() =>
              navigate("/auth", {
                state: { from: "/profile" }
              })
            }
            className="bg-[#4CAF50] hover:bg-[#388E3C] text-white font-bold py-3 px-6 rounded-lg shadow transition duration-200 transform hover:translate-y-[-2px]"
          >
            立即登录
          </motion.button>
        </div>
      )}
    </div>
  );
}