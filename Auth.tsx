import { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useAuth } from '@/hooks/useAuth';
import { toast } from 'sonner';
import { z } from 'zod';

// 表单验证模式
const authSchema = z.object({
  username: z.string().min(3, "用户名至少需要3个字符").max(20, "用户名不能超过20个字符"),
  password: z.string().min(6, "密码至少需要6个字符").max(20, "密码不能超过20个字符"),
});

export default function Auth() {
  const [isLogin, setIsLogin] = useState(true);
  const [formData, setFormData] = useState({
    username: '',
    password: '',
  });
  const [isLoading, setIsLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const navigate = useNavigate();
  const location = useLocation();
  const { login } = useAuth();

  // 从location state或URL参数中获取重定向路径
  const getRedirectPath = () => {
    // 首先尝试从location state中获取
    const from = location.state?.from as string;
    if (from) {
      return from;
    }
    
    // 如果没有state，则从URL参数中获取
    const urlParams = new URLSearchParams(window.location.search);
    return urlParams.get('redirect') || '/';
  };

  // 模拟用户数据库，如果没有用户数据，创建一些示例用户
  const mockUsers = JSON.parse(localStorage.getItem('mockUsers') || JSON.stringify([
    { username: 'demo', password: 'demo123' },
    { username: 'user1', password: 'password1' }
  ]));

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    // 验证表单数据
    try {
      authSchema.parse(formData);
      setErrors({});
    } catch (err) {
      if (err instanceof z.ZodError) {
        const newErrors: Record<string, string> = {};
        err.errors.forEach(error => {
          newErrors[error.path[0]] = error.message;
        });
        setErrors(newErrors);
      }
      return;
    }

    setIsLoading(true);

    // 模拟网络请求延迟
    setTimeout(() => {
      if (isLogin) {
        // 登录逻辑
        const userExists = mockUsers.some((user: any) => 
          user.username === formData.username && user.password === formData.password
        );
        
        if (userExists) {
          login(formData.username);
          toast.success('登录成功！');
          // 登录成功后返回之前的页面
          navigate(getRedirectPath());
        } else {
          toast.error('用户名或密码错误');
        }
      } else {
        // 注册逻辑
        const usernameExists = mockUsers.some((user: any) => user.username === formData.username);
        
        if (usernameExists) {
          toast.error('用户名已存在');
        } else {
          // 保存新用户
          const updatedUsers = [...mockUsers, formData];
          localStorage.setItem('mockUsers', JSON.stringify(updatedUsers));
          toast.success('注册成功！请登录');
          setIsLogin(true);
        }
      }
      
      setIsLoading(false);
    }, 1500);
  };

  const toggleAuthMode = () => {
    setIsLogin(!isLogin);
    setFormData({ username: '', password: '' });
    setErrors({});
  };

  return (
    <div className="min-h-screen bg-[#E8F5E9] flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-md bg-white rounded-2xl shadow-xl overflow-hidden"
      >
        <div className="p-8">
          <div className="text-center mb-8">
            <h1 className="text-3xl font-bold text-[#2E7D32]">
              {isLogin ? '欢迎回来' : '创建账号'}
            </h1>
            <p className="text-gray-600 mt-2">
              {isLogin ? '登录您的账号开始个性化肌肤分析' : '加入我们，获取专业护肤建议'}
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label 
                htmlFor="username" 
                className="block text-sm font-medium text-gray-700 mb-1"
              >
                用户名
              </label>
              <input
                type="text"
                id="username"
                value={formData.username}
                onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                className={`w-full px-4 py-3 border ${
                  errors.username ? 'border-red-500' : 'border-gray-300'
                } rounded-lg focus:ring-2 focus:ring-[#4CAF50] focus:border-transparent transition duration-200`}
                placeholder="请输入用户名"
              />
              {errors.username && (
                <p className="text-red-500 text-sm mt-1">{errors.username}</p>
              )}
            </div>

            <div>
              <label 
                htmlFor="password" 
                className="block text-sm font-medium text-gray-700 mb-1"
              >
                密码
              </label>
              <input
                type="password"
                id="password"
                value={formData.password}
                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                className={`w-full px-4 py-3 border ${
                  errors.password ? 'border-red-500' : 'border-gray-300'
                } rounded-lg focus:ring-2 focus:ring-[#4CAF50] focus:border-transparent transition duration-200`}
                placeholder="请输入密码"
              />
              {errors.password && (
                <p className="text-red-500 text-sm mt-1">{errors.password}</p>
              )}
            </div>

            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              type="submit"
              disabled={isLoading}
              className="w-full bg-[#4CAF50] hover:bg-[#388E3C] text-white font-bold py-3 px-4 rounded-lg shadow transition duration-200 flex items-center justify-center"
            >
              {isLoading ? (
                <>
                  <span className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin mr-2"></span>
                  处理中...
                </>
              ) : (
                isLogin ? '登录' : '注册'
              )}
            </motion.button>
          </form>

          <div className="mt-8 text-center">
            <p className="text-gray-600">
              {isLogin ? '还没有账号？' : '已有账号？'}
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={toggleAuthMode}
                className="text-[#4CAF50] font-medium ml-1"
              >
                {isLogin ? '立即注册' : '立即登录'}
              </motion.button>
            </p>
          </div>
        </div>
      </motion.div>
    </div>
  );
}