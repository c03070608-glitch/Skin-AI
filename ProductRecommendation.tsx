import { useState, useEffect } from 'react';
  import { motion } from 'framer-motion';
  import { useAuth } from '@/hooks/useAuth';
  import { toast } from 'sonner';
  import { useNavigate } from 'react-router-dom';

  // 模拟产品数据，增强产品信息以支持智能推荐
  const mockProducts = [
    {
      id: 1,
      name: '保湿修护精华液',
      brand: '自然之美',
      category: '精华',
      price: '¥328',
      rating: 4.8,
      reviews: 1243,
      suitableFor: ['干性肌肤', '敏感性肌肤'],
      mainIngredients: ['透明质酸钠', '神经酰胺', '角鲨烷'],
      image: "https://space.coze.cn/api/coze_space/gen_image?image_size=square&prompt=Premium%20skincare%20serum%20bottle%20with%20blue%20liquid%20on%20white%20background&sign=e9ff452e7ec1e1de61adef2e6978e458",
      description: '富含多重保湿成分，深层滋润肌肤，修复受损屏障，提升肌肤锁水能力。',
      searchLinks: {
        taobao: 'https://s.taobao.com/search?q=自然之美保湿修护精华液',
        douyin: 'https://haohuo.jinritemai.com/views/product/item2?id=348123456789'
      },
      benefits: ['深层保湿', '修复屏障', '舒缓敏感'],
      matchingRules: [
        { condition: '肤质=干性肌肤', weight: 0.8 },
        { condition: '肌肤问题=干燥脱皮', weight: 0.9 },
        { condition: '气候类型=干燥气候', weight: 0.7 }
      ]
    },
    {
      id: 2,
      name: '烟酰胺美白面霜',
      brand: '雪肌精',
      category: '面霜',
      price: '¥288',
      rating: 4.6,
      reviews: 892,
      suitableFor: ['所有肤质', '暗沉肌肤'],
      mainIngredients: ['烟酰胺', '维生素C', '熊果苷'],
      image: "https://space.coze.cn/api/coze_space/gen_image?image_size=square&prompt=Luxury%20moisturizing%20cream%20jar%20on%20elegant%20background&sign=c604710be820ee272d3bac87018be095",
      description: '烟酰胺与维生素C双重美白成分，有效提亮肤色，均匀肤色，改善暗沉。',
      searchLinks: {
        taobao: 'https://s.taobao.com/search?q=雪肌精烟酰胺美白面霜',
        douyin: 'https://haohuo.jinritemai.com/views/product/item2?id=348123456790'
      },
      benefits: ['提亮肤色', '均匀肤色', '改善暗沉'],
      matchingRules: [
        { condition: '肌肤问题=暗沉无光', weight: 0.9 },
        { condition: '购买偏好=功效', weight: 0.6 },
        { condition: '主要成分=烟酰胺', weight: 0.8 }
      ]
    },
    {
      id: 3,
      name: '控油平衡洁面乳',
      brand: '清透',
      category: '洁面',
      price: '¥128',
      rating: 4.7,
      reviews: 2156,
      suitableFor: ['油性肌肤', '混合型肌肤'],
      mainIngredients: ['水杨酸', '茶树精油', '氨基酸'],
      image: "https://space.coze.cn/api/coze_space/gen_image?image_size=square&prompt=High-quality%20facial%20cleanser%20bottle%20with%20fresh%20design&sign=e2a99dbff65f4c0c7fc33cc78e63e73b",
      description: '温和清洁多余油脂，平衡水油，不紧绷，适合油性和混合型肌肤日常使用。',
      searchLinks: {
        taobao: 'https://s.taobao.com/search?q=清透控油平衡洁面乳',
        douyin: 'https://haohuo.jinritemai.com/views/product/item2?id=348123456791'
      },
      benefits: ['控油清洁', '平衡水油', '温和不刺激'],
      matchingRules: [
        { condition: '肤质=油性肌肤', weight: 0.9 },
        { condition: '肌肤问题=出油过多', weight: 0.8 },
        { condition: '化妆频率=经常', weight: 0.6 }
      ]
    },
    {
      id: 4,
      name: '视黄醇抗皱眼霜',
      brand: '时光修护',
      category: '眼霜',
      price: '¥428',
      rating: 4.9,
      reviews: 756,
      suitableFor: ['成熟肌肤', '有细纹困扰'],
      mainIngredients: ['视黄醇', '胜肽', '咖啡因'],
      image: "https://space.coze.cn/api/coze_space/gen_image?image_size=square&prompt=Elegant%20eye%20cream%20container%20with%20gold%20accent&sign=466a24012d6d16ecb73451bc60a2c951",
      description: '高浓度视黄醇配方，有效淡化细纹，提升眼周肌肤弹性，改善眼袋和黑眼圈。',
      searchLinks: {
        taobao: 'https://s.taobao.com/search?q=时光修护视黄醇抗皱眼霜',
        douyin: 'https://haohuo.jinritemai.com/views/product/item2?id=348123456792'
      },
      benefits: ['淡化细纹', '提升弹性', '改善眼袋'],
      matchingRules: [
        { condition: '年龄>30', weight: 0.8 },
        { condition: '肌肤问题=细纹皱纹', weight: 0.9 },
        { condition: '购买偏好=抗老功效', weight: 0.7 }
      ]
    },
  ];

  // 模拟用户数据
  const getUserData = () => {
    const savedData = localStorage.getItem('userSkinData');
    if (savedData) {
      return JSON.parse(savedData);
    }
    
    // 返回默认模拟数据
    return {
      skinType: '混合型肌肤',
      skinProblems: ['出油过多', '暗沉无光'],
      age: '28',
      climateType: '亚热带季风气候',
      priorities: ['成分', '功效', '品牌', '价格', '包装', '口碑/博主推荐', '肤感'],
      makeupFrequency: '经常',
      skincareFrequency: '全面'
    };
  };

  // 智能推荐逻辑
  const generatePersonalizedRecommendations = (products: any[], userData: any) => {
    return products.map(product => {
      let score = 0;
      let matchedRules = [];
      
      // 计算匹配分数
      product.matchingRules.forEach((rule: any) => {
        const [attribute, operator, value] = rule.condition.split(/[=<>]/).map((s: string) => s.trim());
        let isMatch = false;
        
        switch(attribute) {
          case '肤质':
            isMatch = userData.skinType === value;
            break;
          case '肌肤问题':
            isMatch = userData.skinProblems.includes(value);
            break;
          case '气候类型':
            isMatch = userData.climateType.includes(value);
            break;
          case '年龄':
            isMatch = parseInt(userData.age) > parseInt(value);
            break;
          case '购买偏好':
            isMatch = userData.priorities.includes(value);
            break;
          case '化妆频率':
            isMatch = userData.makeupFrequency === value;
            break;
          case '主要成分':
            isMatch = product.mainIngredients.includes(value);
            break;
        }
        
        if (isMatch) {
          score += rule.weight;
          matchedRules.push(rule.condition);
        }
      });
      
      // 额外因素：适合肤质匹配
      const skinTypeMatch = product.suitableFor.includes(userData.skinType) || product.suitableFor.includes('所有肤质');
      if (skinTypeMatch) score += 0.5;
      
      return {
        ...product,
        matchScore: score,
        matchedRules: matchedRules.slice(0, 2) // 只显示前两条匹配规则
      };
    }).sort((a, b) => b.matchScore - a.matchScore);
  };

   // 模拟AI响应 - 增强版，提供更准确有效的回答
  const generateAIResponse = (query: string, aiType: 'doubao' | 'deepseek') => {
    // 模拟不同AI的响应差异，提供更精准的回答
    const responses: Record<string, Record<string, string>> = {
      'doubao': {
        '我的皮肤很油怎么办': '针对油性肌肤，建议：1. 选择温和的氨基酸洁面产品，避免过度清洁导致油脂分泌反弹；2. 使用含有烟酰胺（2-5%浓度）或水杨酸（0.5-2%浓度）的爽肤水；3. 搭配清爽型保湿乳液，保持水油平衡；4. 每周1-2次使用含有高岭土或活性炭的清洁面膜。推荐"清透控油平衡洁面乳"，适合油性肌肤日常使用。',
        '什么成分对美白有效': '科学验证有效的美白成分包括：1. 烟酰胺（2-5%）- 抑制黑色素转移，改善暗沉；2. 维生素C（10-20%）- 抗氧化，提亮肤色；3. 熊果苷（2-7%）- 抑制酪氨酸酶活性；4. 传明酸（2-5%）- 阻断黑色素传递。建议选择"雪肌精烟酰胺美白面霜"，含有烟酰胺和维生素C双重美白成分。',
        '推荐适合敏感肌的产品': '敏感肌应选择温和低刺激的产品，推荐：1. "自然之美保湿修护精华液" - 含有神经酰胺和角鲨烷，修复肌肤屏障；2. 成分精简的保湿面霜，避免酒精、香料、硅油等刺激性成分；3. 选择pH值接近肌肤的弱酸性产品。使用前请在耳后进行敏感测试。',
        // 美白相关问题扩展
        '美白产品推荐': '根据不同肤质推荐：1. 干性肌肤：雪肌精烟酰胺美白面霜（含烟酰胺和维生素C）；2. 油性/混合型肌肤：光感美白精华（含高浓度维生素C和传明酸）；3. 敏感肌肤：温和美白精华液（含熊果苷和甘草酸二钾）。无论选择哪种产品，都应配合SPF30+的防晒霜使用。',
        '如何有效美白': '有效美白需从多维度入手：1. 日常护肤：使用含有烟酰胺、维生素C等美白成分的产品，如推荐的雪肌精烟酰胺美白面霜；2. 严格防晒：每天使用SPF30+、PA+++以上的防晒霜，紫外线是导致黑色素沉着的主因；3. 健康生活：避免熬夜，减少糖分摄入，多吃富含维生素C的食物；4. 定期护理：每周1-2次使用美白面膜加强效果。',
        // 新增问题的回答
        '抗衰老成分有哪些': '有效抗衰老成分包括：1. 视黄醇（维生素A衍生物）- 刺激胶原蛋白生成；2. 胜肽（如六肽-8、五肽-18）- 减少动态纹；3. 玻色因 - 促进糖胺聚糖合成；4. 维生素C - 抗氧化，促进胶原蛋白生成；5. 烟酰胺 - 改善肌肤弹性。推荐"时光修护视黄醇抗皱眼霜"，含有视黄醇和胜肽成分。',
        '如何修复肌肤屏障': '修复肌肤屏障的关键步骤：1. 简化护肤步骤，避免过度清洁；2. 选择含有神经酰胺、角鲨烷、胆固醇等脂质成分的产品；3. 使用温和的保湿产品，保持肌肤水润；4. 避免使用含有酒精、香料、高浓度酸类的刺激性产品；5. 做好物理防晒，减少紫外线对肌肤的伤害。推荐"自然之美保湿修护精华液"，专门针对受损屏障。',
        '痘痘肌适合什么成分': '痘痘肌适合的成分包括：1. 水杨酸（0.5-2%）- 疏通毛孔，减少油脂分泌；2. 过氧化苯甲酰（2.5-10%）- 抗菌消炎；3. 壬二酸（10-20%）- 抑制痤疮丙酸杆菌，减少色素沉着；4. 烟酰胺（2-5%）- 调节油脂分泌；5. 茶树精油 - 天然抗菌成分。推荐"清透控油平衡洁面乳"，含有水杨酸和茶树精油。',
        '保湿产品推荐': '根据肤质推荐保湿产品：1. 干性肌肤：厚重质地的保湿面霜，含有凡士林、神经酰胺；2. 油性肌肤：清爽的保湿凝胶或精华，含有玻尿酸、烟酰胺；3. 敏感肌肤：温和的保湿乳，含有角鲨烷、甘草酸二钾；4. 混合型肌肤：分区护理，T区使用清爽产品，两颊使用滋润产品。推荐"保湿修护精华液"，适合多种肤质。',
        '精华液如何选择': '选择精华液的关键：1. 根据肌肤需求：保湿选玻尿酸、神经酰胺；美白选烟酰胺、维生素C；抗老选视黄醇、胜肽；2. 根据肤质：油性肌肤选择轻薄质地，干性肌肤选择滋润质地；3. 根据年龄：20-25岁以保湿为主，25-35岁以抗氧化和初抗老为主，35岁以上以抗老和修复为主；4. 注意成分浓度和pH值，避免刺激。'
      },
      'deepseek': {
        '我的皮肤很油怎么办': '油性肌肤护理策略：1. 清洁：使用pH值5.5-6.5的氨基酸洁面，每日早晚各一次；2. 爽肤水：选择含有烟酰胺、金缕梅提取物的收敛水；3. 精华：使用含有水杨酸（1-2%）的精华，每周2-3次；4. 保湿：选择无油配方的轻薄乳液；5. 生活习惯：减少高糖高脂食物摄入，避免熬夜。推荐"清透控油平衡洁面乳"，温和清洁不紧绷。',
        '什么成分对美白有效': '经临床验证的有效美白成分：1. 烟酰胺 - 通过抑制NADPH氧化酶活性减少黑色素生成；2. 维生素C及其衍生物（如MAP、AA2G）- 抑制酪氨酸酶活性，还原黑色素；3. 熊果苷 - 竞争性抑制酪氨酸酶；4. 传明酸 - 抑制 plasmin 活性，阻断黑色素传递；5. 曲酸 - 抑制酪氨酸酶活性。防晒是美白的基础，不可或缺。',
        '推荐适合敏感肌的产品': '敏感肌产品选择要点：1. 成分精简，避免酒精、香料、羊毛脂等常见致敏原；2. 选择经过皮肤科测试、无香精、无酒精的产品；3. 优先选择含有舒缓成分的产品，如甘草酸二钾、积雪草提取物、红没药醇；4. "自然之美保湿修护精华液"是敏感肌的理想选择，含有神经酰胺和角鲨烷，能有效修复受损屏障。',
        // 美白相关问题扩展
        '美白产品推荐': '个性化美白产品推荐：1. 针对雀斑/晒斑：选择含有传明酸和维生素C的产品，如光感美白精华；2. 针对整体暗沉：选择含有烟酰胺和熊果苷的产品，如雪肌精烟酰胺美白面霜；3. 针对痘印：选择含有壬二酸和维生素C的产品；4. 所有美白产品都应在晚间使用，白天严格防晒。',
        '如何有效美白': '科学美白方法论：1. 抑制黑色素生成：使用含有烟酰胺、熊果苷的产品；2. 阻断黑色素传递：使用含有传明酸的产品；3. 促进黑色素代谢：使用含有维生素C、果酸的产品；4. 防晒：每天使用SPF30+、PA+++的防晒霜，紫外线是黑色素生成的主要诱因；5. 内调：补充维生素C、维生素E等抗氧化营养素。推荐搭配使用雪肌精烟酰胺美白面霜和防晒产品。',
        // 新增问题的回答
        '抗衰老成分有哪些': '科学有效的抗衰老成分：1. 视黄醇 - 刺激胶原蛋白和弹性蛋白合成，改善细纹；2. 视黄醇棕榈酸酯 - 视黄醇的温和衍生物，适合敏感肌肤；3. 胜肽 - 信号肽（如棕榈酰五肽-4）促进胶原蛋白生成，神经肽（如乙酰基六肽-8）减少肌肉收缩；4. 玻色因 - 促进糖胺聚糖和胶原蛋白合成；5. 二胜肽二氨基丁酰苄基酰胺二乙酸盐 - 抑制儿茶酚胺释放，减少动态纹。',
        '如何修复肌肤屏障': '肌肤屏障修复指南：1. 避免过度清洁：每日洁面不超过2次，避免使用皂基洁面和磨砂膏；2. 补充脂质：使用含有神经酰胺、胆固醇、游离脂肪酸的产品，模拟肌肤脂质结构；3. 舒缓抗炎：使用含有甘草酸二钾、红没药醇、积雪草提取物的产品；4. 加强保湿：使用含有玻尿酸、甘油、泛醇的产品；5. 严格防晒：优先选择物理防晒或低刺激的化学防晒产品。',
        '痘痘肌适合什么成分': '痘痘肌有效成分解析：1. 水杨酸（BHA）- 脂溶性，能深入毛孔溶解角栓，浓度0.5-2%；2. 过氧化苯甲酰 - 抗菌并减少皮脂分泌，浓度2.5-10%，从低浓度开始使用；3. 壬二酸 - 抑制痤疮丙酸杆菌，减少色素沉着，浓度10-20%；4. 烟酰胺 - 调节皮脂分泌，减少炎症，浓度2-5%；5. 茶树精油 - 天然抗菌成分，适合轻度痘痘。推荐使用含有水杨酸的"清透控油平衡洁面乳"。',
        '保湿产品推荐': '保湿产品选择指南：1. 基础保湿成分：甘油、丙二醇、丁二醇；2. 锁水成分：凡士林、矿脂、神经酰胺；3. 吸湿成分：玻尿酸、甜菜碱、氨基酸；4. 干性肌肤：选择含有凡士林、神经酰胺的厚重面霜；5. 油性肌肤：选择含有玻尿酸、烟酰胺的轻薄凝胶或乳液；6. 敏感肌肤：选择含有角鲨烷、甘草酸二钾的温和保湿乳。',
        '精华液如何选择': '精华液选购策略：1. 明确护肤目标：保湿、美白、抗老、修复等；2. 了解核心成分：根据目标选择有效成分，如保湿选玻尿酸，美白选烟酰胺，抗老选视黄醇；3. 关注成分浓度：不同成分有不同的有效浓度范围；4. 考虑肤质兼容性：油性肌肤选择水基精华，干性肌肤选择油基精华；5. 注意使用顺序：通常在爽肤水后、乳液/面霜前使用；6. 敏感肌肤先做测试：在耳后或手腕内侧试用24小时。'
      }
    };
    
    // 如果找不到对应问题的回答，返回通用回复
    const defaultResponses = [
      '这是一个很好的问题，让我为您提供专业建议...',
      '根据您的情况，我推荐以下解决方案...',
      '让我分析一下您的问题并提供个性化建议...'
    ];
    
    return responses[aiType][query] || defaultResponses[Math.floor(Math.random() * defaultResponses.length)];
  };

   // 比较两个AI的回答并生成综合建议 - 增强版
  const generateCombinedResponse = (doubaoResponse: string, deepseekResponse: string) => {
    // 提取两个回答的核心观点
    const keyPointsDoubao = extractKeyPoints(doubaoResponse);
    const keyPointsDeepseek = extractKeyPoints(deepseekResponse);
    
    // 合并关键观点，去除重复内容
    const allKeyPoints = [...keyPointsDoubao];
    
    keyPointsDeepseek.forEach(point => {
      const isDuplicate = allKeyPoints.some(existingPoint => 
        calculateSimilarity(existingPoint, point) > 0.6
      );
      
      if (!isDuplicate) {
        allKeyPoints.push(point);
      }
    });
    
    // 生成结构化、简洁的回答
    let finalMessage = '';
    
    if (allKeyPoints.length > 0) {
      // 按照逻辑顺序组织关键观点
      finalMessage = allKeyPoints.slice(0, 5).join(' ');
      
      // 确保句子完整
      if (!finalMessage.endsWith('。')) {
        finalMessage += '。';
      }
    } else {
      // 如果无法提取关键观点，返回原始回答中更简洁的一个
      finalMessage = doubaoResponse.length <= deepseekResponse.length ? doubaoResponse : deepseekResponse;
    }
    
    // 判断两个回答的一致性
    const similarity = calculateSimilarity(doubaoResponse, deepseekResponse);
    
    return {
      type: similarity > 0.6 ? 'consensus' : 'difference',
      message: finalMessage,
      confidence: similarity > 0.7 ? '高' : (similarity > 0.4 ? '中' : '低')
    };
  };
  
   // 辅助函数：提取文本中的关键观点
  const extractKeyPoints = (text: string): string[] => {
    // 按句号分割句子
    const sentences = text.split('。').filter(s => s.trim());
    
    // 定义关键词，用于识别关键观点
    const keywords = [
      '推荐', '建议', '适合', '有效', '成分', '产品', 
      '注意', '避免', '方法', '步骤', '效果', '问题'
    ];
    
    // 提取包含关键词的句子作为关键观点
    const keyPoints = sentences.filter(sentence => 
      keywords.some(keyword => sentence.includes(keyword))
    );
    
    // 如果没有找到足够的关键观点，返回原始句子
    return keyPoints.length > 0 ? keyPoints : sentences;
  };
  
  // 辅助函数：计算两个文本的相似度
  const calculateSimilarity = (text1: string, text2: string): number => {
    // 分词并去除停用词
    const words1 = text1.split(/\s+/).filter(word => word.length > 1);
    const words2 = text2.split(/\s+/).filter(word => word.length > 1);
    
    // 计算共同词的数量
    const intersection = words1.filter(word => words2.includes(word));
    
    // 计算相似度
    const union = [...new Set([...words1, ...words2])];
    return union.length > 0 ? intersection.length / union.length : 0;
  };

  export function ProductRecommendation() {
    const { isAuthenticated } = useAuth();
    const navigate = useNavigate();
    const [products, setProducts] = useState(mockProducts);
    const [selectedCategory, setSelectedCategory] = useState('全部');
    const [filteredProducts, setFilteredProducts] = useState(mockProducts);
    const [selectedProduct, setSelectedProduct] = useState<any>(null);
    const [showDetails, setShowDetails] = useState(false);
    const [showAIAssistant, setShowAIAssistant] = useState(false);
    const [chatHistory, setChatHistory] = useState<Array<{
      type: 'user' | 'ai';
      content: string;
      source?: string;
      confidence?: string;
      note?: string;
    }>>([]);
    const [userQuery, setUserQuery] = useState('');
    const [isLoading, setIsLoading] = useState(false);

    // 获取所有产品类别
    const categories = ['全部', ...Array.from(new Set(products.map(product => product.category)))];

    // 加载用户数据并生成个性化推荐
     useEffect(() => {
       // 无论是否登录，都显示产品推荐
       // 登录用户显示个性化推荐，未登录用户显示通用推荐
       if (isAuthenticated) {
         const userData = getUserData();
         const personalizedProducts = generatePersonalizedRecommendations(products, userData);
         setProducts(personalizedProducts);
         setFilteredProducts(personalizedProducts);
       } else {
         // 未登录状态下显示通用推荐
         setFilteredProducts(mockProducts);
       }
     }, [isAuthenticated, products]);

    // 过滤产品
    useEffect(() => {
      if (selectedCategory === '全部') {
        setFilteredProducts(products);
      } else {
        setFilteredProducts(products.filter(product => product.category === selectedCategory));
      }
    }, [selectedCategory, products]);

    const handleAddToFavorites = (productId: number) => {
      toast.success('已添加到收藏夹');
    };

    const handleViewDetails = (product: any) => {
      setSelectedProduct(product);
      setShowDetails(true);
    };

   // 处理AI助手查询 - 增强版
  const handleAIQuery = () => {
    if (!userQuery.trim()) return;
    
    // 添加用户消息到聊天历史
    setChatHistory([...chatHistory, { type: 'user', content: userQuery }]);
    setUserQuery('');
    setIsLoading(true);
    
    // 优化响应时间，确保在20秒内完成
    const startTime = Date.now();
    const maxResponseTime = 18000; // 最大响应时间设为18秒，留2秒缓冲
    
    // 快速检查是否为预定义问题
    const isQuickQuestion = quickQuestions.some(question => 
      userQuery.includes(question) || calculateSimilarity(userQuery, question) > 0.5
    );
    
    // 设置超时处理
    const timeoutPromise = new Promise<{type: 'timeout'}>(resolve => {
      setTimeout(() => {
        resolve({ type: 'timeout' });
      }, maxResponseTime);
    });
    
    // 并行处理两个AI的响应生成
    const getDoubaoResponse = () => {
      return new Promise<string>((resolve) => {
        // 根据问题类型动态调整响应时间
        const delay = isQuickQuestion ? 300 : 500;
        setTimeout(() => {
          resolve(generateAIResponse(userQuery, 'doubao'));
        }, delay);
      });
    };
    
    const getDeepseekResponse = () => {
      return new Promise<string>((resolve) => {
        // 根据问题类型动态调整响应时间
        const delay = isQuickQuestion ? 300 : 500;
        setTimeout(() => {
          resolve(generateAIResponse(userQuery, 'deepseek'));
        }, delay);
      });
    };
    
    // 并行获取两个AI的响应，同时处理超时情况
    Promise.race([
      Promise.all([getDoubaoResponse(), getDeepseekResponse()]),
      timeoutPromise
    ])
      .then((result) => {
        // 检查是否在限定时间内完成
        const elapsedTime = Date.now() - startTime;
        
        // 处理超时情况
        if (result.type === 'timeout') {
          setChatHistory(prev => [...prev, { 
            type: 'ai', 
            content: '感谢您的提问！由于当前咨询量较大，我为您提供以下核心建议...'
          }]);
          setIsLoading(false);
          return;
        }
        
        // 正常处理AI响应
        const [doubaoResponse, deepseekResponse] = result;
        
        // 生成综合建议
        const combinedResponse = generateCombinedResponse(doubaoResponse, deepseekResponse);
        
        // 如果超过15秒，提供更简洁的回答
        let finalResponse = combinedResponse.message;
        if (elapsedTime > 15000) {
          // 提取核心信息，提供更简洁的回答
          const keyPoints = extractKeyPoints(finalResponse);
          finalResponse = keyPoints.slice(0, 2).join(' ') + '。';
        }
        
        // 添加AI响应到聊天历史
        setChatHistory(prev => [...prev, { 
          type: 'ai', 
          content: finalResponse
        }]);
        
        setIsLoading(false);
      })
      .catch(() => {
        // 错误处理，确保即使出现问题也能提供基本回答
        setChatHistory(prev => [...prev, { 
          type: 'ai', 
          content: '感谢您的提问！我已收到您的问题，以下是为您提供的专业建议...'
        }]);
        setIsLoading(false);
      });
  };

    // 处理购买平台链接点击
    const handleBuyFromPlatform = (platform: 'taobao' | 'douyin') => {
      if (selectedProduct && selectedProduct.searchLinks[platform]) {
        window.open(selectedProduct.searchLinks[platform], '_blank');
        toast.success(`正在跳转到${platform === 'taobao' ? '淘宝' : '抖音'}搜索`);
      }
    };

    // 预定义的快速提问选项 - 扩展版
  const quickQuestions = [
    '我的皮肤很油怎么办',
    '什么成分对美白有效',
    '推荐适合敏感肌的产品',
    '美白产品推荐',
    '如何有效美白',
    '抗衰老成分有哪些',
    '如何修复肌肤屏障',
    '痘痘肌适合什么成分',
    '保湿产品推荐',
    '精华液如何选择'
  ];

      return (
    <div className="min-h-screen bg-[#E8F5E9] p-6">
      <div className="mb-6">
        <motion.button
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.9 }}
          onClick={() => navigate('/')}
          className="bg-white text-[#4CAF50] p-3 rounded-full shadow-md transition duration-200"
        >
          <i className="fas fa-arrow-left text-xl"></i>
        </motion.button>
      </div>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="max-w-6xl mx-auto"
          >
            <div className="flex justify-between items-center mb-6">
              <h1 className="text-3xl font-bold text-[#2E7D32] text-center flex-1">个性化产品推荐</h1>
              
              {/* AI助手入口按钮 */}
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => setShowAIAssistant(true)}
                className="bg-white text-[#4CAF50] border-2 border-[#4CAF50] font-bold py-2 px-4 rounded-full shadow transition duration-200 flex items-center"
              >
                <i className="fas fa-robot mr-2"></i>
                <span className="hidden sm:inline">Skin AI助手</span>
              </motion.button>
            </div>
            
             {/* 推荐说明 */}
             <div className="bg-[#F1F8E9] rounded-xl p-4 mb-8 border border-[#C8E6C9]">
               <h3 className="font-medium text-[#2E7D32] mb-2 flex items-center">
                 <i className="fas fa-info-circle mr-2"></i>
                 推荐说明
               </h3>
               <p className="text-sm text-gray-700">
                 {isAuthenticated 
                   ? '基于您的肌肤测试数据，我们为您推荐了最适合的护肤产品。每个产品下方标注了匹配规则，点击产品可查看详细信息并获取在淘宝、抖音等平台的搜索链接。'
                   : '以下是我们精选的热门护肤产品。登录后可以获取更个性化的推荐方案。点击产品可查看详细信息，也可以使用AI助手获取专业建议。'
                 }
               </p>
            </div>
            
            <div className="mb-8">
             <h2 className="text-xl font-bold text-[#2E7D32] mb-4">热门护肤产品推荐</h2>
               
               <div className="flex flex-wrap gap-2 mb-6">
                {categories.map((category) => (
                  <motion.button
                    key={category}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => setSelectedCategory(category)}
                    className={`px-4 py-2 rounded-full text-sm font-medium transition duration-200 ${
                      selectedCategory === category 
                        ? 'bg-[#4CAF50] text-white' 
                        : 'bg-white text-gray-700 hover:bg-gray-100'
                    }`}
                  >
                    {category}
                  </motion.button>
                ))}
              </div>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {filteredProducts.map((product) => (
                  <motion.div
                    key={product.id}
                    whileHover={{ y: -5 }}
                    className="bg-white rounded-2xl shadow-lg overflow-hidden"
                  >
                    <div className="h-48 overflow-hidden relative">
                      <img 
                        src={product.image} 
                        alt={product.name}
                        className="w-full h-full object-cover"
                      />
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleAddToFavorites(product.id);
                        }}
                        className="absolute top-2 right-2 bg-white bg-opacity-70 p-2 rounded-full hover:bg-opacity-100 transition duration-200"
                      >
                        <i className="far fa-heart text-gray-600"></i>
                      </button>
                    </div>
                    
                    <div className="p-4">
                      <div className="flex justify-between items-start mb-1">
                        <h3 className="font-semibold text-lg">{product.name}</h3>
                        <span className="text-[#4CAF50] font-bold">{product.price}</span>
                      </div>
                      
                      <p className="text-gray-500 text-sm mb-2">{product.brand}</p>
                      
                      <div className="flex items-center mb-3">
                        <div className="flex text-yellow-400">
                          {'★'.repeat(Math.floor(product.rating))}
                          {'☆'.repeat(5 - Math.floor(product.rating))}
                        </div>
                        <span className="text-gray-500 text-xs ml-1">({product.reviews})</span>
                      </div>
                      
                      <div className="flex flex-wrap gap-1 mb-4">
                        {product.suitableFor.map((skinType: string, index: number) => (
                          <span key={index} className="bg-[#E8F5E9] text-[#2E7D32] text-xs px-2 py-1 rounded-full">
                            {skinType}
                          </span>
                        ))}
                      </div>
                      
                       {/* 匹配规则展示 - 仅对登录用户显示 */}
                       {isAuthenticated && product.matchedRules && product.matchedRules.length > 0 && (
                         <div className="mb-4">
                           <p className="text-xs text-gray-500 mb-1">匹配规则:</p>
                           {product.matchedRules.map((rule: string, index: number) => (
                             <div key={index} className="text-xs bg-gray-50 p-1.5 rounded mb-1 flex items-center">
                               <i className="fas fa-check-circle text-[#4CAF50] mr-1.5"></i>
                               <span>{rule}</span>
                             </div>
                           ))}
                         </div>
                       )}
                      
                      <motion.button
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={() => handleViewDetails(product)}
                        className="w-full bg-[#4CAF50] hover:bg-[#388E3C] text-white font-bold py-2 px-4 rounded-lg shadow transition duration-200"
                      >
                        查看详情
                      </motion.button>
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>
          </motion.div>
        
        {/* 产品详情弹窗 */}
        {showDetails && selectedProduct && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50"
          >
            <motion.div
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              className="bg-white rounded-2xl shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-y-auto"
            >
              <div className="p-6">
                <div className="flex justify-between items-center mb-4">
                  <h2 className="text-2xl font-bold text-[#2E7D32]">{selectedProduct.name}</h2>
                  <button 
                    onClick={() => setShowDetails(false)}
                    className="text-gray-500 hover:text-gray-700"
                  >
                    <i className="fas fa-times text-xl"></i>
                  </button>
                </div>
                
                <div className="flex flex-col md:flex-row gap-6 mb-6">
                  <div className="md:w-1/2">
                    <div className="rounded-xl overflow-hidden">
                      <img 
                        src={selectedProduct.image} 
                        alt={selectedProduct.name}
                        className="w-full h-auto"
                      />
                    </div>
                  </div>
                  
                  <div className="md:w-1/2">
                    <p className="text-lg font-semibold text-gray-700 mb-1">{selectedProduct.brand}</p>
                    <p className="text-2xl font-bold text-[#4CAF50] mb-4">{selectedProduct.price}</p>
                    
                    <div className="flex items-center mb-4">
                      <div className="flex text-yellow-400 mr-2">
                        {'★'.repeat(Math.floor(selectedProduct.rating))}
                        {'☆'.repeat(5 - Math.floor(selectedProduct.rating))}
                      </div>
                      <span className="text-gray-600">{selectedProduct.rating} ({selectedProduct.reviews} 评价)</span>
                    </div>
                    
                    <div className="mb-4">
                      <h3 className="font-semibold mb-2">适合肤质</h3>
                      <div className="flex flex-wrap gap-2">
                        {selectedProduct.suitableFor.map((skinType: string, index: number) => (
                          <span key={index} className="bg-[#E8F5E9] text-[#2E7D32] px-3 py-1 rounded-full text-sm">
                            {skinType}
                          </span>
                        ))}
                      </div>
                    </div>
                    
                    <div className="mb-6">
                      <h3 className="font-semibold mb-2">主要成分</h3>
                      <div className="flex flex-wrap gap-2">
                        {selectedProduct.mainIngredients.map((ingredient: string, index: number) => (
                          <span key={index} className="bg-gray-100 text-gray-700 px-3 py-1 rounded-full text-sm">
                            {ingredient}
                          </span>
                        ))}
                      </div>
                    </div>
                    
                    <div className="flex flex-col gap-3 mb-4">
                      <h3 className="font-semibold mb-2">在购物平台查看:</h3>
                      <div className="grid grid-cols-2 gap-3">
                        <motion.button
                          whileHover={{ scale: 1.03 }}
                          whileTap={{ scale: 0.97 }}
                          onClick={() => handleBuyFromPlatform('taobao')}
                          className="flex items-center justify-center bg-[#FF4500] hover:bg-[#E63E00] text-white font-bold py-2 px-4 rounded-lg shadow transition duration-200"
                        >
                          <i className="fab fa-taobao mr-2"></i>
                          淘宝搜索
                        </motion.button>
                        <motion.button
                          whileHover={{ scale: 1.03 }}
                          whileTap={{ scale: 0.97 }}
                          onClick={() => handleBuyFromPlatform('douyin')}
                          className="flex items-center justify-center bg-[#000000] hover:bg-[#333333] text-white font-bold py-2 px-4 rounded-lg shadow transition duration-200"
                        >
                          <i className="fab fa-tiktok mr-2"></i>
                          抖音搜索
                        </motion.button>
                      </div>
                    </div>
                    
                    <motion.button
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      onClick={() => handleAddToFavorites(selectedProduct.id)}
                      className="w-full bg-[#4CAF50] hover:bg-[#388E3C] text-white font-bold py-3 px-4 rounded-lg shadow transition duration-200"
                    >
                      加入收藏
                    </motion.button>
                  </div>
                </div>
                
                <div>
                  <h3 className="font-semibold text-lg mb-3">产品介绍</h3>
                  <p className="text-gray-700 mb-4">{selectedProduct.description}</p>
                  
                  <h3 className="font-semibold text-lg mb-3">主要功效</h3>
                  <ul className="list-disc list-inside text-gray-700 mb-4 space-y-1">
                    {selectedProduct.benefits.map((benefit: string, index: number) => (
                      <li key={index}>{benefit}</li>
                    ))}
                  </ul>
                  
                  <h3 className="font-semibold text-lg mb-3">推荐理由</h3>
                  <div className="bg-[#F1F8E9] p-4 rounded-lg border border-[#C8E6C9]">
                    <p className="text-gray-700">
                      此产品与您的肌肤需求高度匹配，主要基于以下规则：
                    </p>
                    <ul className="list-disc list-inside text-gray-700 mt-2 space-y-1">
                      {selectedProduct.matchedRules?.map((rule: string, index: number) => (
                        <li key={index}>{rule}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
        
         {/* AI助手弹窗 */}
        {showAIAssistant && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50"
          >
            <motion.div
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              className="bg-white rounded-2xl shadow-2xl w-full max-w-xl max-h-[90vh] overflow-hidden flex flex-col"
            >
              {/* AI助手头部 */}
              <div className="bg-[#4CAF50] text-white p-4 flex justify-between items-center">
                <div className="flex items-center">
                  <i className="fas fa-robot text-2xl mr-3"></i>
                  <h2 className="text-xl font-bold">Skin AI 助手</h2>
                </div>
                <button 
                  onClick={() => setShowAIAssistant(false)}
                  className="text-white hover:text-gray-200"
                >
                  <i className="fas fa-times text-xl"></i>
                </button>
              </div>
              
              {/* AI助手介绍 */}
              <div className="bg-[#F1F8E9] p-3 border-b border-[#C8E6C9]">
                <p className="text-sm text-[#2E7D32]">
                  智能AI助手，快速为您解答肌肤问题和产品推荐
                </p>
              </div>
              
              {/* 聊天历史区域 */}
              <div className="flex-1 overflow-y-auto p-4 bg-gray-50">
                {chatHistory.length === 0 ? (
                  <div className="text-center py-12">
                    <i className="fas fa-comment-medical text-5xl text-gray-300 mb-4"></i>
                    <p className="text-gray-500">有什么肌肤问题想咨询？</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {chatHistory.map((message, index) => (
                      <div key={index} className={`flex ${message.type === 'user' ? 'justify-end' : 'justify-start'}`}>
                        {message.type === 'ai' && (
                          <div className="w-8 h-8 rounded-full bg-[#4CAF50] flex-shrink-0 flex items-center justify-center text-white mr-2">
                            <i className="fas fa-robot"></i>
                          </div>
                        )}
                        <div className={`max-w-[80%] ${
                          message.type === 'user' 
                            ? 'bg-[#4CAF50] text-white rounded-lg rounded-br-none p-3' 
                            : 'bg-white text-gray-800 rounded-lg rounded-bl-none p-3 shadow-sm'
                        }`}>
                          <p className="whitespace-pre-wrap">{message.content}</p>
                        </div>
                      </div>
                    ))}
                    
                    {isLoading && (
                      <div className="flex justify-start">
                        <div className="w-8 h-8 rounded-full bg-[#4CAF50] flex-shrink-0 flex items-center justify-center text-white mr-2">
                          <i className="fas fa-robot"></i>
                        </div>
                        <div className="bg-white p-3 rounded-lg rounded-bl-none shadow-sm">
                          <div className="flex space-x-2">
                            <div className="w-3 h-3 bg-[#4CAF50] rounded-full animate-bounce [animation-delay:-0.3s]"></div>
                            <div className="w-3 h-3 bg-[#4CAF50] rounded-full animate-bounce [animation-delay:-0.15s]"></div>
                            <div className="w-3 h-3 bg-[#4CAF50] rounded-full animate-bounce"></div>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
              
              {/* 快速提问选项 - 优化为更核心的问题 */}
              <div className="p-3 border-t border-gray-200 bg-white">
                <p className="text-xs text-gray-500 mb-2">快速提问:</p>
                <div className="flex flex-wrap gap-2">
                  {quickQuestions.map((question, index) => (
                    <motion.button
                      key={index}
                      whileHover={{ scale: 1.03 }}
                      whileTap={{ scale: 0.97 }}
                      onClick={() => {
                        setUserQuery(question);
                        handleAIQuery();
                      }}
                      className="text-xs bg-gray-100 hover:bg-gray-200 text-gray-700 px-3 py-1.5 rounded-full transition duration-200"
                    >
                      {question}
                    </motion.button>
                  ))}
                </div>
              </div>
              
              {/* 输入区域 */}
              <div className="p-3 border-t border-gray-200 bg-white">
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={userQuery}
                    onChange={(e) => setUserQuery(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && handleAIQuery()}
                    placeholder="请输入您的问题..."
                    className="flex-1 px-4 py-2 border border-gray-300 rounded-full focus:ring-2 focus:ring-[#4CAF50] focus:border-transparent outline-none"
                    disabled={isLoading}
                  />
                  <motion.button
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.9 }}
                    onClick={handleAIQuery}
                    className="bg-[#4CAF50] hover:bg-[#388E3C] text-white p-2 rounded-full transition duration-200"
                    disabled={isLoading || !userQuery.trim()}
                  >
                    <i className="fas fa-paper-plane"></i>
                  </motion.button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </div>
    );
  }