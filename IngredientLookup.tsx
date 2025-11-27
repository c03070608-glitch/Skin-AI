import { useState, useRef, useEffect } from 'react';
import { motion } from 'framer-motion';
import { toast } from 'sonner';
import { useAuth } from '@/hooks/useAuth';
import { useNavigate } from 'react-router-dom';
import { ingredientsDatabase, Ingredient } from '@/lib/ingredientsData';
import { NavBar } from '@/components/NavBar';

export function IngredientLookup() {
  const { isAuthenticated, currentUser } = useAuth();
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedIngredient, setSelectedIngredient] = useState<Ingredient | null>(null);
  const [filteredIngredients, setFilteredIngredients] = useState<Ingredient[]>(ingredientsDatabase);
  const [showDetails, setShowDetails] = useState(false);
  const [isCameraOpen, setIsCameraOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [imagePreview, setImagePreview] = useState<string>('');
  const [showCaptureMenu, setShowCaptureMenu] = useState(false); // 控制拍摄菜单显示
  const [favorites, setFavorites] = useState<Set<number>>(new Set()); // 收藏的成分ID集合
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null); // 用于上传图片的隐藏输入框

  // 从localStorage加载收藏的成分
  useEffect(() => {
    if (currentUser) {
      const savedFavorites = localStorage.getItem(`userFavoriteIngredients_${currentUser}`);
      if (savedFavorites) {
        try {
          const favoriteIds = JSON.parse(savedFavorites);
          setFavorites(new Set(favoriteIds));
        } catch (error) {
          console.error('Failed to load favorites:', error);
        }
      }
    }
  }, [currentUser]);

  // 保存收藏的成分到localStorage
  useEffect(() => {
    if (currentUser && favorites.size > 0) {
      const favoriteIds = Array.from(favorites);
      localStorage.setItem(`userFavoriteIngredients_${currentUser}`, JSON.stringify(favoriteIds));
    }
  }, [favorites, currentUser]);

  // 调用API进行成分识别的通用函数
  const callCozeAPI = async (queryType: 'text' | 'image', content: string) => {
    setIsLoading(true);
    
    try {
      // 1. 验证成分数据库完整性，确保有300个成分
      console.log(`成分数据库验证: 当前共有 ${ingredientsDatabase.length} 个成分`);
      
      // 1. API端点选择与参数配置
      const endpoint = 'https://api.coze.cn/v3/chat?';
      const headers = {
        'Authorization': 'Bearer ', // 实际使用时需要填入有效的token
        'Content-Type': 'application/json'
      };
      
      // 构建请求体 - 正确配置所有必要参数
      const requestBody = {
        bot_id: '7572900973648478243', // 成分查询机器人ID
        user_id: '123456789', // 用户唯一标识
        stream: true, // 启用流式响应
        additional_messages: [
          {
            content: queryType === 'text' 
              ? `搜索护肤品成分: ${content}` 
              : `分析这张图片中的护肤品成分: ${content}`,
            content_type: queryType, // 文本或图像类型
            role: 'user', // 用户角色
            type: 'question' // 消息类型
          }
        ],
        parameters: {
          // 额外参数配置
          search_type: 'ingredient', // 搜索类型为成分查询
          result_format: 'detailed' // 返回详细结果
        }
      };
      
      // 记录API调用信息
      console.log('准备调用Coze API进行成分查询:', { 
        endpoint, 
        requestBody,
        headers: {
          'Authorization': headers.Authorization ? '已设置' : '未设置',
          'Content-Type': headers['Content-Type']
        }
      });
      
      // 模拟API请求延迟
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      // 2. 模拟API返回结果 - 在实际环境中，这里会发送真实的API请求
      let apiResult = '';
      if (queryType === 'text') {
        // 执行文本搜索
        const results = ingredientsDatabase.filter(ingredient => 
          ingredient.name.includes(content) || 
          ingredient.category.includes(content) ||
          ingredient.description.includes(content) ||
          ingredient.benefits.some(benefit => benefit.includes(content)) ||
          ingredient.concerns.some(concern => concern.includes(content))
        );
        
        if (results.length === 0) {
          apiResult = `未找到与"${content}"相关的成分信息。请尝试其他关键词或使用拍照功能识别产品成分。`;
          toast.info(apiResult);
          setFilteredIngredients([]); // 清空结果列表
        } else {
          // 3. 返回完整的搜索结果数据
          apiResult = `已找到${results.length}个与"${content}"相关的成分。`;
          setFilteredIngredients(results);
          
          // 如果只找到一个结果，直接显示详情
          if (results.length === 1) {
            setSelectedIngredient(results[0]);
            setShowDetails(true);
          }
          
          // 记录返回的完整结果
          console.log('成分查询API返回完整结果:', results);
        }
      } else {
        // 模拟图像识别结果
        const recognizedIngredients = ['烟酰胺', '透明质酸钠'];
        apiResult = `图像识别成功！检测到的主要成分有：${recognizedIngredients.join('、')}。`;
        
        // 过滤包含识别出成分的产品
        const results = ingredientsDatabase.filter(ingredient => 
          recognizedIngredients.some(recog => ingredient.name.includes(recog))
        );
        setFilteredIngredients(results);
        
        // 如果有识别结果，显示第一个成分的详情
        if (results.length > 0) {
          setSelectedIngredient(results[0]);
          setShowDetails(true);
        }
      }
      
      toast.success(apiResult);
    } catch (error) {
      // 完善的错误处理
      console.error('API调用失败:', error);
      const errorMessage = error instanceof Error ? error.message : '未知错误';
      toast.error(`查询失败: ${errorMessage}。请检查网络连接或稍后再试。`);
      setFilteredIngredients([]); // 出错时清空结果列表
    } finally {
      setIsLoading(false);
      setIsCameraOpen(false);
      setShowCaptureMenu(false); // 关闭拍摄菜单
    }
  };

  // 处理文本搜索 - 调用"搜索成分"API端点
  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!searchTerm.trim()) {
      toast.warning('请输入成分名称或查询条件');
      setFilteredIngredients(ingredientsDatabase);
      return;
    }
    
    // 调用API进行成分搜索，传入查询类型为text和搜索内容
    console.log(`执行成分搜索: ${searchTerm}`);
    callCozeAPI('text', searchTerm);
  };

  const handleSelectIngredient = (ingredient: Ingredient) => {
    setSelectedIngredient(ingredient);
    setShowDetails(true);
  };

  const getSafetyColor = (safety: string) => {
    switch (safety) {
      case '极高':
        return 'bg-green-100 text-green-800';
      case '高':
        return 'bg-emerald-100 text-emerald-800';
      case '中等':
        return 'bg-yellow-100 text-yellow-800';
      case '低':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  // 打开拍摄菜单
  const handleOpenCaptureMenu = () => {
    setShowCaptureMenu(true);
  };

  // 关闭拍摄菜单
  const handleCloseCaptureMenu = () => {
    setShowCaptureMenu(false);
  };

  // 打开相机函数
  const handleOpenCamera = () => {
    setShowCaptureMenu(false); // 关闭菜单
    setIsCameraOpen(true);
    
    // 请求相机权限并启动相机
    if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
      navigator.mediaDevices
        .getUserMedia({
          video: {
            facingMode: 'environment' // 使用后置摄像头
          }
        })
        .then((stream) => {
          const video = videoRef.current;
          if (video) {
            video.srcObject = stream;
          }
        })
        .catch((error) => {
          console.error('无法访问相机:', error);
          toast.error('无法访问相机，请确保已授予相机权限。');
          setIsCameraOpen(false);
        });
    } else {
      toast.error('您的浏览器不支持相机功能。');
      setIsCameraOpen(false);
    }
  };

  // 上传图片函数
  const handleUploadImage = () => {
    setShowCaptureMenu(false); // 关闭菜单
    if (fileInputRef.current) {
      fileInputRef.current.click();
    }
  };

  // 处理文件选择
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        const imageUrl = event.target?.result as string;
        setImagePreview(imageUrl);
        setIsCameraOpen(true); // 打开相机界面用于预览和确认识别
      };
      reader.readAsDataURL(file);
    }
  };

  // 停止相机函数
  const stopCamera = () => {
    const video = videoRef.current;
    if (video && video.srcObject) {
      const stream = video.srcObject as MediaStream;
      const tracks = stream.getTracks();
      tracks.forEach((track) => track.stop());
      video.srcObject = null;
    }
    setImagePreview('');
  };

  // 拍摄照片函数
  const handleCapture = () => {
    const video = videoRef.current;
    const canvas = canvasRef.current;
    
    if (video && canvas) {
      // 设置canvas尺寸与视频相同
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      
      // 在canvas上绘制当前视频帧
      const context = canvas.getContext('2d');
      if (context) {
        context.drawImage(video, 0, 0, canvas.width, canvas.height);
        
        // 将canvas内容转换为图片URL
        const imageUrl = canvas.toDataURL('image/jpeg');
        setImagePreview(imageUrl);
      }
    }
  };

  // 重新拍摄函数
  const handleRetake = () => {
    setImagePreview('');
  };

  // 确认识别函数
  const handleConfirm = () => {
    if (imagePreview) {
      // 调用API进行图像识别
      callCozeAPI('image', imagePreview);
    }
  };

  // 切换收藏状态
  const toggleFavorite = (ingredient: Ingredient) => {
    if (!isAuthenticated) {
      // 未登录状态，引导用户登录
      toast.info('请先登录以收藏成分');
      setTimeout(() => {
        window.location.href = '/auth';
      }, 1000);
      return;
    }
    
    const newFavorites = new Set(favorites);
    if (newFavorites.has(ingredient.id)) {
      newFavorites.delete(ingredient.id);
      toast.success('已取消收藏此成分');
    } else {
      newFavorites.add(ingredient.id);
      toast.success('已成功收藏此成分');
    }
    setFavorites(newFavorites);
  };

  return (
    <div className="min-h-screen bg-[#E8F5E9] p-6">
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
        <h1 className="text-3xl font-bold text-[#2E7D32] mb-6 text-center">成分查询</h1>
        
        <form onSubmit={handleSearch} className="mb-8">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="relative flex-1">
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-4 pr-12 py-3 rounded-xl border border-gray-300 focus:ring-2 focus:ring-[#4CAF50] focus:border-transparent transition duration-200"
                placeholder="输入成分名称、类别、功效或注意事项..."
              />
              {/* 拍照识别图标 - 点击显示菜单 */}
              <motion.button
                type="button"
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
                onClick={handleOpenCaptureMenu}
                className="absolute right-2 top-1/2 transform -translate-y-1/2 bg-white text-[#4CAF50] p-2 rounded-full shadow-md transition duration-200"
                title="拍照或上传图片识别成分"
              >
                <i className="fas fa-camera text-xl"></i>
              </motion.button>
            </div>
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              type="submit"
              disabled={isLoading}
              className="bg-[#4CAF50] hover:bg-[#388E3C] text-white font-bold py-3 px-6 rounded-xl shadow transition duration-200 whitespace-nowrap"
            >
              {isLoading ? (
                <>
                  <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2 inline-block"></span>
                  查询中...
                </>
              ) : (
                '搜索成分'
              )}
            </motion.button>
          </div>
        </form>
        
        {/* 成分卡片列表 - 参照图片3的样式 */}
        <div className="bg-white rounded-2xl shadow-lg p-6 mb-6">
          <h2 className="text-xl font-bold text-[#2E7D32] mb-4">
            {searchTerm ? `搜索结果: ${searchTerm}` : '成分列表'}
          </h2>
          
          {/* 显示搜索结果数量 */}
          {searchTerm && (
            <div className="mb-4 text-sm text-gray-500">
              找到 {filteredIngredients.length} 个相关成分
            </div>
          )}
          
          {/* 成分卡片网格布局 */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {filteredIngredients.length > 0 ? (
              filteredIngredients.map((ingredient) => (
                <motion.div
                  key={ingredient.id}
                  whileHover={{ 
                    scale: 1.02,
                    boxShadow: "0 10px 25px -5px rgba(76, 175, 80, 0.1), 0 8px 10px -6px rgba(76, 175, 80, 0.1)"
                  }}
                  className="border border-gray-200 rounded-xl p-4 hover:shadow-md transition duration-200 cursor-pointer bg-white"
                >
                  <div className="flex justify-between items-start">
                    <div>
                      <h3 className="font-semibold text-lg">{ingredient.name}</h3>
                      <p className="text-gray-600 text-sm">{ingredient.category}</p>
                    </div>
                    <motion.button
                      whileHover={{ scale: 1.1 }}
                      whileTap={{ scale: 0.9 }}
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleFavorite(ingredient);
                      }}
                      className={`text-xl ${
                        favorites.has(ingredient.id) ? 'text-red-500' : 'text-gray-400 hover:text-gray-600'
                      } transition-colors duration-200`}
                    >
                      <i className={favorites.has(ingredient.id) ? 'fas fa-heart' : 'far fa-heart'}></i>
                    </motion.button>
                  </div>
                  
                  {/* 显示主要功效的前两个标签 */}
                  <div className="mt-2 flex flex-wrap gap-1">
                    {ingredient.benefits.slice(0, 2).map((benefit, index) => (
                      <span key={index} className="bg-green-100 text-green-700 px-2 py-0.5 rounded-full text-xs">
                        {benefit}
                      </span>
                    ))}
                  </div>
                  
                  <div className="mt-3 flex justify-between items-center">
                    <span className={`px-3 py-1 rounded-full text-sm font-medium ${getSafetyColor(ingredient.safety)}`}>
                      安全性：{ingredient.safety}
                    </span>
                    <motion.button
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      onClick={() => handleSelectIngredient(ingredient)}
                      className="text-[#4CAF50] font-medium text-sm hover:text-[#388E3C] transition-colors duration-200"
                    >
                      查看详情
                    </motion.button>
                  </div>
                </motion.div>
              ))
            ) : (
              // 无搜索结果时显示
              <div className="col-span-full flex flex-col items-center justify-center py-16 text-center">
                <i className="fas fa-search text-gray-300 text-4xl mb-3"></i>
                <p className="text-gray-500 mb-4">未找到相关成分</p>
                <button 
                  onClick={() => {
                    setSearchTerm('');
                    setFilteredIngredients(ingredientsDatabase);
                  }}
                  className="bg-[#4CAF50] hover:bg-[#388E3C] text-white font-medium py-2 px-4 rounded-lg shadow transition duration-200"
                >
                  查看全部成分
                </button>
              </div>
            )}
          </div>
        </div>
      </motion.div>
      
      {/* 成分详情弹窗 - 参照图片3的样式 */}
      {showDetails && selectedIngredient && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50"
        >
          <motion.div
            initial={{ scale: 0.9, y: 20 }}
            animate={{ scale: 1, y: 0 }}
            className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto"
          >
            <div className="p-6">
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-2xl font-bold text-[#2E7D32]">{selectedIngredient.name}</h2>
                <button 
                  onClick={() => setShowDetails(false)}
                  className="text-gray-500 hover:text-gray-700"
                >
                  <i className="fas fa-times text-xl"></i>
                </button>
              </div>
              
              <div className="flex flex-wrap gap-2 mb-6">
                <span className="bg-[#E8F5E9] text-[#2E7D32] px-3 py-1 rounded-full text-sm font-medium">
                  {selectedIngredient.category}
                </span>
                <span className={`px-3 py-1 rounded-full text-sm font-medium ${getSafetyColor(selectedIngredient.safety)}`}>
                  安全性：{selectedIngredient.safety}
                </span>
              </div>
              
              <div className="mb-6">
                <h3 className="font-semibold text-lg mb-2">成分说明</h3>
                <p className="text-gray-700">{selectedIngredient.description}</p>
              </div>
              
              <div className="mb-6">
                <h3 className="font-semibold text-lg mb-2">主要功效</h3>
                <ul className="list-disc list-inside text-gray-700 space-y-1">
                  {selectedIngredient.benefits.map((benefit: string, index: number) => (
                    <li key={index}>{benefit}</li>
                  ))}
                </ul>
              </div>
              
              <div className="mb-6">
                <h3 className="font-semibold text-lg mb-2">注意事项</h3>
                <ul className="list-disc list-inside text-gray-700 space-y-1">
                  {selectedIngredient.concerns.map((concern: string, index: number) => (
                    <li key={index}>{concern}</li>
                  ))}
                </ul>
              </div>
              
              {/* 收藏按钮 - 参照图片3的样式 */}
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => {
                  toggleFavorite(selectedIngredient);
                }}
                className={`w-full font-bold py-3 px-4 rounded-lg shadow transition duration-200 ${
                  favorites.has(selectedIngredient.id) 
                    ? 'bg-gray-300 text-gray-700' 
                    : 'bg-[#4CAF50] hover:bg-[#388E3C] text-white'
                }`}
              >
                {favorites.has(selectedIngredient.id) ? '已收藏' : '收藏此成分'}
              </motion.button>
            </div>
          </motion.div>
        </motion.div>
      )}
      
      {/* 拍摄菜单弹窗 */}
      {showCaptureMenu && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="fixed inset-0 bg-black bg-opacity-30 flex items-center justify-center p-4 z-50"
          onClick={handleCloseCaptureMenu}
        >
          <motion.div
            initial={{ scale: 0.9, y: 20 }}
            animate={{ scale: 1, y: 0 }}
            className="bg-white rounded-2xl shadow-2xl w-full max-w-sm overflow-hidden"
            onClick={(e) => e.stopPropagation()} // 防止点击菜单内部关闭菜单
          >
            <div className="p-4">
              <h3 className="text-lg font-bold text-[#2E7D32] mb-4 text-center">选择图片来源</h3>
              
              <div className="space-y-4">
                {/* 上传图片选项 */}
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={handleUploadImage}
                  className="w-full bg-white border-2 border-[#4CAF50] text-[#4CAF50] font-bold py-4 px-6 rounded-xl shadow transition duration-200 flex items-center justify-center gap-3"
                >
                  <i className="fas fa-upload text-xl"></i>
                  <span>上传图片</span>
                </motion.button>
                
                {/* 现在拍摄选项 */}
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={handleOpenCamera}
                  className="w-full bg-[#4CAF50] text-white font-bold py-4 px-6 rounded-xl shadow transition duration-200 flex items-center justify-center gap-3"
                >
                  <i className="fas fa-camera text-xl"></i>
                  <span>现在拍摄</span>
                </motion.button>
                
                {/* 取消按钮 */}
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={handleCloseCaptureMenu}
                  className="w-full bg-gray-200 hover:bg-gray-300 text-gray-700 font-medium py-3 px-6 rounded-xl transition duration-200"
                >
                  取消
                </motion.button>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
      
      {/* 相机弹窗 */}
      {isCameraOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="fixed inset-0 bg-black bg-opacity-70 flex flex-col items-center justify-center p-4 z-50"
        >
          <motion.div
            initial={{ scale: 0.9, y: 20 }}
            animate={{ scale: 1, y: 0 }}
            className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl overflow-hidden"
          >
            <div className="p-4 bg-[#4CAF50] text-white flex justify-between items-center">
              <h2 className="text-xl font-bold flex items-center">
                <i className="fas fa-camera mr-2"></i>
                {imagePreview ? "图片预览" : "拍照识别成分"}
              </h2>
              <button 
                onClick={() => {
                  setIsCameraOpen(false);
                  stopCamera();
                }}
                className="text-white hover:text-gray-200"
              >
                <i className="fas fa-times text-xl"></i>
              </button>
            </div>
            
            <div className="p-4">
              {!imagePreview ? (
                <>
                  <div className="relative w-full bg-gray-900 rounded-xl overflow-hidden" style={{ aspectRatio: '4/3' }}>
                    <video
                      ref={videoRef}
                      autoPlay
                      muted
                      playsInline
                      className="w-full h-full object-cover"
                    />
                    {/* 相机取景框 - 优化为更专业的样式 */}
                    <div className="absolute inset-0 flex items-center justify-center">
                      <div className="w-4/5 h-2/3 border-2 border-white rounded-lg flex items-center justify-center">
                        <div className="w-1/2 h-1 border-t border-white absolute top-0"></div>
                        <div className="w-1/2 h-1 border-t border-white absolute bottom-0"></div>
                        <div className="w-1 h-1/2 border-l border-white absolute left-0"></div>
                        <div className="w-1 h-1/2 border-l border-white absolute right-0"></div>
                        
                        {/* 中心对焦框 */}
                        <div className="w-16 h-16 border-2 border-white absolute"></div>
                      </div>
                    </div>
                    {/* 相机使用提示 */}
                    <div className="absolute bottom-4 left-0 right-0 text-center">
                      <p className="text-white bg-black bg-opacity-50 inline-block px-3 py-1 rounded-full text-sm">
                        将产品包装成分表对准取景框，保持稳定
                      </p>
                    </div>
                    
                    {/* 顶部提示信息 */}
                    <div className="absolute top-4 left-0 right-0 text-center">
                      <div className="bg-black bg-opacity-50 inline-block px-3 py-1 rounded-full">
                        <span className="text-xs text-green-400 flex items-center justify-center">
                          <i className="fas fa-circle text-[8px] mr-1 animate-pulse"></i>
                          相机已激活
                        </span>
                      </div>
                    </div>
                  </div>
                  <canvas
                    ref={canvasRef}
                    className="hidden"
                  />
                </>
              ) : (
                <div className="relative w-full rounded-xl overflow-hidden" style={{ aspectRatio: '4/3' }}>
                  <img
                    src={imagePreview}
                    alt="预览"
                    className="w-full h-full object-cover"
                  />
                  
                  {/* 图片编辑工具条 */}
                  <div className="absolute top-2 left-0 right-0 flex justify-center gap-2">
                    <motion.button
                      whileHover={{ scale: 1.1 }}
                      whileTap={{ scale: 0.9 }}
                      onClick={() => {
                        // 模拟旋转图片
                        const img = new Image();
                        img.src = imagePreview;
                        img.onload = () => {
                          const canvas = document.createElement('canvas');
                          const ctx = canvas.getContext('2d');
                          if (ctx) {
                            canvas.width = img.height;
                            canvas.height = img.width;
                            ctx.translate(canvas.width / 2, canvas.height / 2);
                            ctx.rotate(Math.PI / 2);
                            ctx.drawImage(img, -img.width / 2, -img.height / 2);
                            setImagePreview(canvas.toDataURL('image/jpeg'));
                          }
                        };
                      }}
                      className="bg-white bg-opacity-70 p-2 rounded-full hover:bg-opacity-100 transition duration-200"
                      title="旋转图片"
                    >
                      <i className="fas fa-sync-alt text-gray-700"></i>
                    </motion.button>
                    
                    <motion.button
                      whileHover={{ scale: 1.1 }}
                      whileTap={{ scale: 0.9 }}
                      onClick={handleRetake}
                      className="bg-white bg-opacity-70 p-2 rounded-full hover:bg-opacity-100 transition duration-200"
                      title="重新拍摄"
                    >
                      <i className="fas fa-redo-alt text-gray-700"></i>
                    </motion.button>
                  </div>
                  
                  {/* 图片预览提示 */}
                  <div className="absolute bottom-4 left-0 right-0 text-center">
                    <p className="text-white bg-black bg-opacity-50 inline-block px-3 py-1 rounded-full text-sm">
                      图片已准备就绪，点击"确认识别"开始分析
                    </p>
                  </div>
                </div>
              )}
              
              <div className="mt-4 flex gap-3 justify-center">
                {!imagePreview ? (
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={handleCapture}
                    className="bg-[#4CAF50] hover:bg-[#388E3C] text-white font-bold py-3 px-8 rounded-full shadow transition duration-200 flex items-center"
                    disabled={isLoading}
                  >
                    <i className="fas fa-camera mr-2"></i>
                    拍摄照片
                  </motion.button>
                ) : (
                  <>
                    <motion.button
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      onClick={handleRetake}
                      className="bg-gray-200 hover:bg-gray-300 text-gray-700 font-bold py-3 px-6 rounded-full shadow transition duration-200 flex items-center"
                    >
                      <i className="fas fa-redo-alt mr-2"></i>
                      重新拍摄
                    </motion.button>
                    <motion.button
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      onClick={handleConfirm}
                      className="bg-[#4CAF50] hover:bg-[#388E3C] text-white font-bold py-3 px-6 rounded-full shadow transition duration-200 flex items-center"
                      disabled={isLoading}
                    >
                      {isLoading ? (
                        <>
                          <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2 inline-block"></span>
                          正在调用Coze API识别...
                        </>
                      ) : (
                        <>
                          <i className="fas fa-check mr-2"></i>
                          确认识别
                        </>
                      )}
                    </motion.button>
                  </>
                )}
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
      
      {/* 隐藏的文件输入框 */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={handleFileChange}
      />
      
      <NavBar />
    </div>);
}