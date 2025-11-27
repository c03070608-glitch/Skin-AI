import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useAuth } from '@/hooks/useAuth';
import { useNavigate } from 'react-router-dom';

// 定义对话消息类型
interface Message {
  id: string;
  type: 'user' | 'ai';
  content: string;
  timestamp: Date;
}

// 模拟对话数据
const mockInitialMessages: Message[] = [
  {
    id: '1',
    type: 'user',
    content: '你好，我想了解一下什么成分对美白有效？',
    timestamp: new Date(Date.now() - 300000) // 5分钟前
  },
  {
    id: '2',
    type: 'ai',
    content: '有效的美白成分包括烟酰胺、维生素C、熊果苷、曲酸等。其中烟酰胺不仅能抑制黑色素生成，还能改善肌肤屏障；维生素C具有抗氧化和提亮肤色的作用。建议选择含有这些成分的产品，并注意做好防晒。',
    timestamp: new Date(Date.now() - 240000) // 4分钟前
  }
];

// 模拟新消息生成器
const generateNewMessage = (): Message | null => {
  const messages = [
    {
      type: 'user',
      content: '可以推荐一些有效的美白产品吗？'
    },
    {
      type: 'ai',
      content: '根据您的需求，为您推荐以下美白产品：1. 雪肌精烟酰胺美白面霜 - 含有烟酰胺和维生素C双重美白成分，适合所有肤质，尤其适合暗沉肌肤；2. 美白保湿精华液 - 富含熊果苷和维生素C衍生物，温和不刺激，适合干性和混合型肌肤使用。'
    }
  ];
  
  // 随机决定是否生成新消息（模拟实时更新）
  if (Math.random() > 0.7) {
    const message = messages[Math.floor(Math.random() * messages.length)];
    return {
      id: Date.now().toString(),
      type: message.type,
      content: message.content,
      timestamp: new Date()
    };
  }
  return null;
};

export default function ConversationSync() {
  const { isAuthenticated, currentUser } = useAuth();
  const navigate = useNavigate();
  const [messages, setMessages] = useState<Message[]>(mockInitialMessages);
  const [isLoading, setIsLoading] = useState(false);
  
  // 模拟实时更新对话
  useEffect(() => {
    const interval = setInterval(() => {
      const newMessage = generateNewMessage();
      if (newMessage) {
        setMessages(prev => [...prev, newMessage]);
        
        // 保存到localStorage以便在不同客户端同步
        localStorage.setItem('conversationHistory', JSON.stringify([...messages, newMessage]));
      }
    }, 30000); // 每30秒检查一次是否有新消息
    
    // 尝试从localStorage加载历史对话
    const savedHistory = localStorage.getItem('conversationHistory');
    if (savedHistory) {
      try {
        const parsedHistory = JSON.parse(savedHistory);
        // 将timestamp字符串转换回Date对象
        const formattedMessages = parsedHistory.map((msg: any) => ({
          ...msg,
          timestamp: new Date(msg.timestamp)
        }));
        setMessages(formattedMessages);
      } catch (error) {
        console.error('Failed to parse conversation history:', error);
      }
    }
    
    return () => clearInterval(interval);
  }, [messages]);
  
  // 格式化时间显示
  const formatTime = (date: Date): string => {
    const hours = date.getHours().toString().padStart(2, '0');
    const minutes = date.getMinutes().toString().padStart(2, '0');
    return `${hours}:${minutes}`;
  };
  
   // 无论是否登录都显示内容，但提供登录入口
   const renderLoginPrompt = () => (
     <motion.div
       initial={{ opacity: 0, y: 20 }}
       animate={{ opacity: 1, y: 0 }}
       className="bg-[#FFF3E0] border border-[#FFCC80] rounded-xl p-4 mb-6 flex items-center"
     >
       <i className="fas fa-info-circle text-[#FF9800] text-xl mr-3"></i>
       <div className="flex-1">
         <p className="text-gray-700 text-sm">登录后可以保存对话历史并在多设备间同步</p>
       </div>
       <motion.button
         whileHover={{ scale: 1.05 }}
         whileTap={{ scale: 0.95 }}
         onClick={() => window.location.href = '/auth'}
         className="bg-[#FF9800] hover:bg-[#F57C00] text-white text-sm font-medium py-1.5 px-3 rounded-lg transition duration-200"
       >
         登录
       </motion.button>
     </motion.div>
   );
  
    return (
     <div className="min-h-screen bg-[#E8F5E9] p-4 md:p-6">
        <div className="mb-6 px-2 md:px-0">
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
         {/* 登录提示 - 如果未登录 */}
         {!isAuthenticated && renderLoginPrompt()}
         
         {/* 页面标题 */}
         <div className="flex justify-between items-center mb-6">
           <h1 className="text-2xl md:text-3xl font-bold text-[#2E7D32]">对话同步记录</h1>
           <div className="bg-white text-[#4CAF50] border border-[#4CAF50] px-3 py-1 rounded-full text-sm font-medium flex items-center">
             <i className="fas fa-sync-alt mr-2"></i>
             <span>实时同步中</span>
           </div>
         </div>
         
         {/* 用户信息栏 - 只对登录用户显示 */}
         {isAuthenticated && (
           <div className="bg-white rounded-xl shadow p-4 mb-6 flex items-center">
             <div className="w-10 h-10 bg-[#4CAF50] rounded-full flex items-center justify-center text-white font-bold text-lg">
               {currentUser?.charAt(0).toUpperCase()}
             </div>
             <div className="ml-3">
               <p className="font-medium text-gray-800">{currentUser}</p>
               <p className="text-xs text-gray-500">最近更新: {formatTime(new Date())}</p>
             </div>
           </div>
         )}
         {/* 对话内容区域 */}
        <div className="bg-white rounded-2xl shadow-lg p-4 md:p-6 mb-6">
          <h2 className="text-lg font-bold text-[#2E7D32] mb-4 flex items-center">
            <i className="fas fa-comments mr-2"></i>
            对话记录
          </h2>
          
           {/* 对话时间线 */}
           <div className="space-y-6">
             {messages.map((message) => (
               <motion.div
                 key={message.id}
                 initial={{ opacity: 0, y: 10 }}
                 animate={{ opacity: 1, y: 0 }}
                 transition={{ duration: 0.3 }}
                 className={`flex ${message.type === 'user' ? 'justify-end' : 'justify-start'}`}
               >
                 {/* 用户头像或AI图标 */}
                 {message.type === 'ai' ? (
                  <div className="w-10 h-10 rounded-full bg-[#4CAF50] flex-shrink-0 flex items-center justify-center text-white mr-3">
                    <i className="fas fa-robot"></i>
                  </div>
                 ) : (
                   <div className="w-10 h-10 rounded-full bg-gray-200 flex-shrink-0 flex items-center justify-center text-gray-600 ml-3 order-1">
                     <i className="fas fa-user"></i>
                   </div>
                )}
                
                {/* 消息气泡 */}
                <div className={`max-w-[85%] ${
                  message.type === 'user' 
                    ? 'bg-[#4CAF50] text-white rounded-xl rounded-br-none p-4 order-0' 
                    : 'bg-gray-100 text-gray-800 rounded-xl rounded-bl-none p-4'
                }`}>
                  <p className="whitespace-pre-wrap">{message.content}</p>
                  <div className={`text-xs mt-2 ${message.type === 'user' ? 'text-green-100' : 'text-gray-500'}`}>
                    {formatTime(message.timestamp)}
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
          
          {/* 加载更多按钮 */}
          <div className="text-center mt-8">
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => {
                setIsLoading(true);
                // 模拟加载更多消息
                setTimeout(() => {
                  setIsLoading(false);
                }, 1000);
              }}
              className="bg-[#E8F5E9] hover:bg-[#C8E6C9] text-[#2E7D32] font-medium py-2 px-4 rounded-lg transition duration-200 inline-flex items-center"
              disabled={isLoading}
            >
              {isLoading ? (
                <>
                  <span className="w-4 h-4 border-2 border-[#4CAF50] border-t-transparent rounded-full animate-spin mr-2"></span>
                  加载中...
                </>
              ) : (
                <>
                  <i className="fas fa-history mr-2"></i>
                  加载更多对话
                </>
              )}
            </motion.button>
          </div>
        </div>
        
        {/* 操作区域 */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <motion.div
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            className="bg-white rounded-xl shadow p-4 cursor-pointer transition duration-200"
            onClick={() => window.location.href = '/recommendations'}
          >
            <div className="flex items-center">
              <div className="w-10 h-10 bg-[#E8F5E9] rounded-full flex items-center justify-center text-[#4CAF50] mr-3">
                <i className="fas fa-robot"></i>
              </div>
              <div>
                <h3 className="font-medium text-gray-800">前往AI助手</h3>
                <p className="text-xs text-gray-500">继续您的护肤咨询</p>
              </div>
            </div>
          </motion.div>
          
          <motion.div
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            className="bg-white rounded-xl shadow p-4 cursor-pointer transition duration-200"
            onClick={() => {
              // 复制当前页面URL到剪贴板
              navigator.clipboard.writeText(window.location.href)
                .then(() => {
                  // 这里可以添加一个提示，但为了保持简洁，我们只执行复制操作
                })
                .catch(err => {
                  console.error('Failed to copy: ', err);
                });
            }}
          >
            <div className="flex items-center">
              <div className="w-10 h-10 bg-[#E8F5E9] rounded-full flex items-center justify-center text-[#4CAF50] mr-3">
                <i className="fas fa-link"></i>
              </div>
              <div>
                <h3 className="font-medium text-gray-800">分享对话记录</h3>
                <p className="text-xs text-gray-500">复制链接到其他设备查看</p>
              </div>
            </div>
          </motion.div>
        </div>
      </motion.div>
    </div>
  );
}