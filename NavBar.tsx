import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';

interface NavItem {
  id: string;
  icon: string;
  label: string;
  path: string;
}

export function NavBar() {
  const location = useLocation();
  const [isNavVisible, setIsNavVisible] = useState(true);
  const [lastScrollY, setLastScrollY] = useState(0);

  // 导航项配置
  const navItems: NavItem[] = [
    {
      id: 'ingredients',
      icon: 'fa-dna',
      label: '成分查询',
      path: '/ingredients',
    },
    {
      id: 'recommendations',
      icon: 'fa-shopping-bag',
      label: '产品推荐',
      path: '/recommendations',
    },
    {
      id: 'my',
      icon: 'fa-user-circle',
      label: '我的',
      path: '/profile',
    },
  ];

  // 处理滚动事件，控制导航栏显示/隐藏
  const handleScroll = () => {
    const currentScrollY = window.scrollY;
    
    if (currentScrollY > lastScrollY && currentScrollY > 100) {
      // 向下滚动且超过100px，隐藏导航栏
      setIsNavVisible(false);
    } else {
      // 向上滚动，显示导航栏
      setIsNavVisible(true);
    }
    
    setLastScrollY(currentScrollY);
  };

  // 添加滚动事件监听
  useState(() => {
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  });

  return (
    <motion.nav
      initial={{ y: 0 }}
      animate={{ y: isNavVisible ? 0 : 100 }}
      transition={{ type: 'spring', stiffness: 100 }}
      className="fixed bottom-0 left-0 right-0 bg-white bg-opacity-80 backdrop-blur-md border-t border-gray-200 z-40 px-4 py-2"
    >
      <div className="max-w-5xl mx-auto">
      <div className="grid grid-cols-3 gap-2">
          {navItems.map((item) => {
            const isActive = location.pathname === item.path;
            
            return (
               <Link
                 key={item.id}
                  to={item.path}
                  className="flex flex-col items-center justify-center py-2 transition-all duration-200 group"
                >
                   {/* 增强视觉反馈，确保用户知道这是可点击的 */}
                  <motion.div
                   whileHover={{ scale: 1.2 }}
                   whileTap={{ scale: 0.9 }}
                   className={`w-12 h-12 flex items-center justify-center rounded-full mb-1 ${
                     isActive 
                       ? 'bg-[#4CAF50] bg-opacity-20 text-[#4CAF50]' 
                       : 'text-gray-500 hover:text-[#4CAF50] group-hover:bg-[#4CAF50] group-hover:bg-opacity-10'
                   } transition-colors duration-200`}
                 >
                   <i className={`fas ${item.icon} text-xl`}></i>
                 </motion.div>
                 <span className={`text-xs font-medium ${
                   isActive ? 'text-[#4CAF50]' : 'text-gray-600 group-hover:text-[#4CAF50]'
                 } transition-colors duration-200`}>
                   {item.label}
                 </span>
              </Link>
            );
          })}
        </div>
      </div>
    </motion.nav>
  );
}