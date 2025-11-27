import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { toast } from 'sonner';
import { z } from 'zod';

// 表单验证模式
const personalInfoSchema = z.object({
  age: z.string().min(1, "请输入年龄"),
  gender: z.string().min(1, "请选择性别"),
  occupation: z.string().min(1, "请选择职业"),
});

const skincareHabitsSchema = z.object({
  makeupFrequency: z.string().min(1, "请选择化妆频率"),
  skincareFrequency: z.string().min(1, "请选择护肤频率"),
});

const environmentSchema = z.object({
  climateType: z.string().min(1, "请选择气候类型"),
});

const skinConditionSchema = z.object({
  skinType: z.string().min(1, "请选择肤质"),
  skinProblems: z.array(z.string()).min(1, "请至少选择一个皮肤问题"),
});

  const preferencesSchema = z.object({
    priorities: z.array(z.string()).length(7, "请完成所有因素的排序"),
    selectedPriorities: z.array(z.string()).length(7, "请完成所有因素的排序"),
  });

interface UserInfoFormProps {
  currentStep: number;
  setCurrentStep: (step: number) => void;
  onComplete: (data: any) => void;
  onCancel: () => void;
}

export function UserInfoForm({ 
  currentStep, 
  setCurrentStep, 
  onComplete, 
  onCancel 
}: UserInfoFormProps) {
  const [formData, setFormData] = useState({
    age: '',
    gender: '',
    occupation: '',
    makeupFrequency: '',
    skincareFrequency: '',
    climateType: '',
    skinType: '',
    skinProblems: [] as string[],
    priorities: [] as string[],
    selectedPriorities: [] as string[],
  });
  const [clickCount, setClickCount] = useState(0);
  const [lastClickTime, setLastClickTime] = useState(0);

  const [errors, setErrors] = useState<Record<string, string>>({});
  
  // 职业选项
  const occupations = [
    '学生', '办公室职员', '教师', '医生', '护士', '自由职业者', 
    '销售', '技术人员', '管理人员', '其他'
  ];
  
  // 气候类型选项
  const climateTypes = [
    '热带季风气候', '亚热带季风气候', '温带季风气候', '温带大陆性气候', 
    '高原山地气候', '地中海气候', '沙漠气候', '海洋性气候'
  ];
  
  // 肤质选项
  const skinTypes = [
    '干性肌肤', '油性肌肤', '混合型肌肤', '中性肌肤', '敏感性肌肤'
  ];
  
  // 皮肤问题选项
  const skinProblems = [
    '干燥脱皮', '出油过多', '毛孔粗大', ' acne/青春痘', '暗沉无光', 
    '细纹皱纹', '红血丝', '色斑', '松弛下垂', '无明显问题'
  ];
  
  // 购买关注因素
  const priorityFactors = [
    '成分', '功效', '品牌', '价格', '包装', '口碑/博主推荐', '肤感'
  ];
  
  // 处理表单输入变化
  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
    
    // 清除对应字段的错误
    if (errors[name]) {
      setErrors({ ...errors, [name]: '' });
    }
  };
  
  // 处理多选框变化
  const handleCheckboxChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { value, checked } = e.target;
    
    if (checked) {
      setFormData({ 
        ...formData, 
        skinProblems: [...formData.skinProblems, value] 
      });
    } else {
      setFormData({ 
        ...formData, 
        skinProblems: formData.skinProblems.filter(item => item !== value) 
      });
    }
    
    // 清除皮肤问题的错误
    if (errors.skinProblems) {
      setErrors({ ...errors, skinProblems: '' });
    }
  };
  
   // 处理排序选择
  const handlePrioritySelect = (factor: string) => {
    // 检查是否已选择此因素
    if (formData.selectedPriorities.includes(factor)) {
      // 双击返回上一步的逻辑
      const currentTime = new Date().getTime();
      
      if (currentTime - lastClickTime < 300) { // 300ms内的点击视为双击
        setClickCount(0);
        // 移除最后一个选择的因素
        const newPriorities = [...formData.selectedPriorities];
        newPriorities.pop();
        setFormData({ 
          ...formData, 
          selectedPriorities: newPriorities,
          priorities: newPriorities // 同步到priorities字段用于验证
        });
      } else {
        setClickCount(1);
      }
      setLastClickTime(currentTime);
    } else {
      // 添加新选择的因素
      if (formData.selectedPriorities.length < priorityFactors.length) {
        const newPriorities = [...formData.selectedPriorities, factor];
        setFormData({ 
          ...formData, 
          selectedPriorities: newPriorities,
          priorities: newPriorities // 同步到priorities字段用于验证
        });
      }
      setClickCount(0);
    }
  };
  
  // 验证当前步骤的表单
  const validateStep = () => {
    try {
      switch (currentStep) {
        case 0:
          personalInfoSchema.parse(formData);
          break;
        case 1:
          skincareHabitsSchema.parse(formData);
          break;
        case 2:
          environmentSchema.parse(formData);
          break;
        case 3:
          skinConditionSchema.parse(formData);
          break;
         case 4:
           // 检查是否已完成所有排序
           if (formData.selectedPriorities.length === priorityFactors.length) {
             preferencesSchema.parse(formData);
           } else {
             throw new z.ZodError([{
               code: z.ZodIssueCode.custom,
               message: "请完成所有因素的排序",
               path: ["priorities"]
             }]);
           }
           break;
        default:
          break;
      }
      
      setErrors({});
      return true;
    } catch (err) {
      if (err instanceof z.ZodError) {
        const newErrors: Record<string, string> = {};
        err.errors.forEach(error => {
          newErrors[error.path[0]] = error.message;
        });
        setErrors(newErrors);
      }
      return false;
    }
  };
  
  // 处理下一步
  const handleNext = () => {
    if (validateStep()) {
      setCurrentStep(currentStep + 1);
      // 滚动到顶部
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };
  
  // 处理上一步
  const handlePrevious = () => {
    setCurrentStep(currentStep - 1);
    // 滚动到顶部
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };
  
  // 处理提交
  const handleSubmit = () => {
    if (validateStep()) {
      onComplete(formData);
    }
  };
  
  // 渲染步骤指示器
  const renderStepIndicator = () => {
    const steps = ['基本信息', '护肤习惯', '环境因素', '皮肤状况', '购买偏好'];
    
    return (
      <div className="flex items-center justify-between mb-8">
        {steps.map((step, index) => (
          <div key={index} className="flex flex-col items-center">
            <div 
              className={`w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold mb-2 ${
                index < currentStep 
                  ? 'bg-[#4CAF50] text-white' 
                  : index === currentStep 
                    ? 'bg-[#E8F5E9] text-[#4CAF50] border-2 border-[#4CAF50]' 
                    : 'bg-gray-200 text-gray-500'
              }`}
            >
              {index < currentStep ? '✓' : index + 1}
            </div>
            <span 
              className={`text-xs ${
                index === currentStep ? 'text-[#4CAF50] font-medium' : 'text-gray-500'
              }`}
            >
              {step}
            </span>
          </div>
        ))}
      </div>
    );
  };
  
  // 渲染当前步骤的表单内容
  const renderStepContent = () => {
    switch (currentStep) {
      case 0:
        return (
          <div className="space-y-6">
            <h2 className="text-xl font-bold text-[#2E7D32]">基本信息</h2>
            
            <div>
              <label htmlFor="age" className="block text-sm font-medium text-gray-700 mb-1">
                年龄
              </label>
              <input
                type="number"
                id="age"
                name="age"
                value={formData.age}
                onChange={handleChange}
                min="1"
                max="120"
                className={`w-full px-4 py-3 border ${
                  errors.age ? 'border-red-500' : 'border-gray-300'
                } rounded-lg focus:ring-2 focus:ring-[#4CAF50] focus:border-transparent transition duration-200`}
                placeholder="请输入您的年龄"
              />
              {errors.age && (
                <p className="text-red-500 text-sm mt-1">{errors.age}</p>
              )}
            </div>
            
            <div>
              <label htmlFor="gender" className="block text-sm font-medium text-gray-700 mb-1">
                性别
              </label>
              <div className="flex gap-4">
                <label className="flex items-center">
                  <input
                    type="radio"
                    name="gender"
                    value="male"
                    checked={formData.gender === 'male'}
                    onChange={handleChange}
                    className="w-4 h-4 text-[#4CAF50] focus:ring-[#4CAF50] border-gray-300"
                  />
                  <span className="ml-2 text-gray-700">男</span>
                </label>
                <label className="flex items-center">
                  <input
                    type="radio"
                    name="gender"
                    value="female"
                    checked={formData.gender === 'female'}
                    onChange={handleChange}
                    className="w-4 h-4 text-[#4CAF50] focus:ring-[#4CAF50] border-gray-300"
                  />
                  <span className="ml-2 text-gray-700">女</span>
                </label>
                <label className="flex items-center">
                  <input
                    type="radio"
                    name="gender"
                    value="other"
                    checked={formData.gender === 'other'}
                    onChange={handleChange}
                    className="w-4 h-4 text-[#4CAF50] focus:ring-[#4CAF50] border-gray-300"
                  />
                  <span className="ml-2 text-gray-700">其他</span>
                </label>
              </div>
              {errors.gender && (
                <p className="text-red-500 text-sm mt-1">{errors.gender}</p>
              )}
            </div>
            
            <div>
              <label htmlFor="occupation" className="block text-sm font-medium text-gray-700 mb-1">
                职业
              </label>
              <select
                id="occupation"
                name="occupation"
                value={formData.occupation}
                onChange={handleChange}
                className={`w-full px-4 py-3 border ${
                  errors.occupation ? 'border-red-500' : 'border-gray-300'
                } rounded-lg focus:ring-2 focus:ring-[#4CAF50] focus:border-transparent transition duration-200`}
              >
                <option value="">请选择您的职业</option>
                {occupations.map((occupation) => (
                  <option key={occupation} value={occupation}>
                    {occupation}
                  </option>
                ))}
              </select>
              {errors.occupation && (
                <p className="text-red-500 text-sm mt-1">{errors.occupation}</p>
              )}
            </div>
          </div>
        );
      
       case 1:
         return (
           <div className="space-y-6">
             <h2 className="text-xl font-bold text-[#2E7D32]">护肤习惯</h2>
             
             <div>
               <label className="block text-sm font-medium text-gray-700 mb-3">
                 化妆频率
               </label>
               <div className="grid grid-cols-5 gap-2">
                 {['从不', '很少', '偶尔', '经常', '每天'].map((option, index) => (
                   <label 
                     key={index}
                     className={`flex items-center justify-center p-3 border rounded-lg cursor-pointer transition duration-200 ${
                       formData.makeupFrequency === option 
                         ? 'border-[#4CAF50] bg-[#E8F5E9]' 
                         : 'border-gray-200 hover:bg-gray-50'
                     }`}
                   >
                     <input
                       type="radio"
                       name="makeupFrequency"
                       value={option}
                       checked={formData.makeupFrequency === option}
                       onChange={handleChange}
                       className="sr-only"
                     />
                     <span className={`text-sm ${
                       formData.makeupFrequency === option ? 'text-[#2E7D32] font-medium' : 'text-gray-700'
                     }`}>
                       {option}
                     </span>
                   </label>
                 ))}
               </div>
               {errors.makeupFrequency && (
                 <p className="text-red-500 text-sm mt-1">{errors.makeupFrequency}</p>
               )}
             </div>
             
             <div>
               <label className="block text-sm font-medium text-gray-700 mb-3">
                 护肤频率
               </label>
               <div className="grid grid-cols-5 gap-2">
                 {['很少', '简单', '基础', '全面', '复杂'].map((option, index) => (
                   <label 
                     key={index}
                     className={`flex items-center justify-center p-3 border rounded-lg cursor-pointer transition duration-200 ${
                       formData.skincareFrequency === option 
                         ? 'border-[#4CAF50] bg-[#E8F5E9]' 
                         : 'border-gray-200 hover:bg-gray-50'
                     }`}
                   >
                     <input
                       type="radio"
                       name="skincareFrequency"
                       value={option}
                       checked={formData.skincareFrequency === option}
                       onChange={handleChange}
                       className="sr-only"
                     />
                     <span className={`text-sm ${
                       formData.skincareFrequency === option ? 'text-[#2E7D32] font-medium' : 'text-gray-700'
                     }`}>
                       {option}
                     </span>
                   </label>
                 ))}
               </div>
               {errors.skincareFrequency && (
                 <p className="text-red-500 text-sm mt-1">{errors.skincareFrequency}</p>
               )}
             </div>
           </div>
         );
      
      case 2:
        return (
          <div className="space-y-6">
            <h2 className="text-xl font-bold text-[#2E7D32]">环境因素</h2>
            
            <div>
              <label htmlFor="climateType" className="block text-sm font-medium text-gray-700 mb-1">
                所在地区气候类型
              </label>
              <select
                id="climateType"
                name="climateType"
                value={formData.climateType}
                onChange={handleChange}
                className={`w-full px-4 py-3 border ${
                  errors.climateType ? 'border-red-500' : 'border-gray-300'
                } rounded-lg focus:ring-2 focus:ring-[#4CAF50] focus:border-transparent transition duration-200`}
              >
                <option value="">请选择气候类型</option>
                {climateTypes.map((climate) => (
                  <option key={climate} value={climate}>
                    {climate}
                  </option>
                ))}
              </select>
              {errors.climateType && (
                <p className="text-red-500 text-sm mt-1">{errors.climateType}</p>
              )}
            </div>
            
            <div className="bg-[#F1F8E9] p-4 rounded-lg border border-[#C8E6C9]">
              <h3 className="font-medium text-[#2E7D32] mb-2">为什么需要了解气候类型？</h3>
              <p className="text-sm text-gray-700">
                不同的气候类型会对肌肤产生不同的影响。干燥的气候可能导致肌肤缺水，而潮湿的气候可能导致出油增加。
                了解您所在地区的气候类型，我们可以为您提供更精准的护肤建议。
              </p>
            </div>
          </div>
        );
      
      case 3:
        return (
          <div className="space-y-6">
            <h2 className="text-xl font-bold text-[#2E7D32]">皮肤状况</h2>
            
            <div>
              <label htmlFor="skinType" className="block text-sm font-medium text-gray-700 mb-1">
                自评肤质
              </label>
              <select
                id="skinType"
                name="skinType"
                value={formData.skinType}
                onChange={handleChange}
                className={`w-full px-4 py-3 border ${
                  errors.skinType ? 'border-red-500' : 'border-gray-300'
                } rounded-lg focus:ring-2 focus:ring-[#4CAF50] focus:border-transparent transition duration-200`}
              >
                <option value="">请选择您的肤质</option>
                {skinTypes.map((type) => (
                  <option key={type} value={type}>
                    {type}
                  </option>
                ))}
              </select>
              {errors.skinType && (
                <p className="text-red-500 text-sm mt-1">{errors.skinType}</p>
              )}
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-3">
                主要皮肤问题 (可多选)
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {skinProblems.map((problem) => (
                  <label key={problem} className="flex items-center p-3 border border-gray-200 rounded-lg hover:bg-gray-50 cursor-pointer transition duration-200">
                    <input
                      type="checkbox"
                      value={problem}
                      checked={formData.skinProblems.includes(problem)}
                      onChange={handleCheckboxChange}
                      className="w-4 h-4 text-[#4CAF50] focus:ring-[#4CAF50] border-gray-300 rounded"
                    />
                    <span className="ml-2 text-gray-700">{problem}</span>
                  </label>
                ))}
              </div>
              {errors.skinProblems && (
                <p className="text-red-500 text-sm mt-1">{errors.skinProblems}</p>
              )}
            </div>
          </div>
        );
      
      case 4:
        return (
           <div className="space-y-6">
              <h2 className="text-xl font-bold text-[#2E7D32]">购买关注因素排序</h2>
              
              <div className="bg-[#F1F8E9] p-4 rounded-lg border border-[#C8E6C9] mb-4">
                <p className="text-sm text-gray-700">
                  请按您的重视程度依次选择因素，第一个选择的代表最关注的因素
                </p>
              </div>
              
              {/* 已选择的因素 */}
              {formData.selectedPriorities.length > 0 && (
                <div className="space-y-3 mb-6">
                  <h3 className="font-medium text-gray-700">已选择 (点击两次可返回上一步):</h3>
                  <div className="flex flex-wrap gap-3">
                    {formData.selectedPriorities.map((factor, index) => (
                      <motion.div
                        key={factor}
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        className="flex items-center bg-[#4CAF50] text-white px-4 py-2 rounded-lg shadow transition duration-200"
                        onClick={() => handlePrioritySelect(factor)}
                      >
                        <span className="font-bold mr-2">{index + 1}.</span>
                        <span>{factor}</span>
                      </motion.div>
                    ))}
                  </div>
                </div>
              )}
              
              {/* 未选择的因素 */}
              <div>
                <h3 className="font-medium text-gray-700 mb-3">请选择:</h3>
                <div className="grid grid-cols-2 gap-3">
                  {priorityFactors.filter(factor => !formData.selectedPriorities.includes(factor)).map((factor) => (
                    <motion.div
                      key={factor}
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      className="border-2 border-gray-200 hover:border-[#4CAF50] hover:bg-[#E8F5E9] rounded-xl p-4 text-center cursor-pointer transition duration-200"
                      onClick={() => handlePrioritySelect(factor)}
                    >
                      {factor}
                    </motion.div>
                  ))}
                </div>
              </div>
              
              {errors.priorities && (
                <p className="text-red-500 text-sm mt-1">{errors.priorities}</p>
              )}
              
              {/* 进度指示器 */}
              <div className="mt-6">
                <div className="flex items-center justify-between text-sm text-gray-600 mb-1">
                  <span>排序进度</span>
                  <span>{formData.selectedPriorities.length}/{priorityFactors.length}</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2.5">
                  <div 
                    className="bg-[#4CAF50] h-2.5 rounded-full transition-all duration-300" 
                    style={{ width: `${(formData.selectedPriorities.length / priorityFactors.length) * 100}%` }}
                  ></div>
                </div>
              </div>
            </div>
        );
      
      default:
        return null;
    }
  };
  
  return (
    <div className="p-6">
      {renderStepIndicator()}
      
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.3 }}
      >
        {renderStepContent()}
      </motion.div>
      
      <div className="mt-8 flex justify-between">
        {currentStep > 0 ? (
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={handlePrevious}
            className="px-6 py-3 bg-gray-200 hover:bg-gray-300 text-gray-700 font-medium rounded-lg transition duration-200"
          >
            上一步
          </motion.button>
        ) : (
          <div></div>
        )}
        
        {currentStep < 4 ? (
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={handleNext}
            className="px-6 py-3 bg-[#4CAF50] hover:bg-[#388E3C] text-white font-bold rounded-lg transition duration-200"
          >
            下一步
          </motion.button>
        ) : (
             <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={handleSubmit}
              disabled={formData.selectedPriorities.length !== priorityFactors.length}
              className={`px-6 py-3 ${
                formData.selectedPriorities.length === priorityFactors.length 
                  ? 'bg-[#4CAF50] hover:bg-[#388E3C]' 
                  : 'bg-gray-300 cursor-not-allowed'
              } text-white font-bold rounded-lg transition duration-200`}
            >
            提交信息
          </motion.button>
        )}
      </div>
      
      <div className="mt-4 text-center">
        <button 
          onClick={onCancel}
          className="text-gray-500 hover:text-gray-700 text-sm font-medium"
        >
          取消
        </button>
      </div>
    </div>
  );
}