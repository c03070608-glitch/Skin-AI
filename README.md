# SkinAI - 智能肤质分析助手

一个基于 AI 技术的个性化肤质分析与产品推荐系统。

## 功能特性

- 个性化肤质分析
- 成分安全分析
- AI 智能产品推荐
- 交互式 Skin AI 助手
- 用户账号系统
- 历史对话同步功能

## 技术栈

- React 18+
- TypeScript
- Tailwind CSS
- Vite
- React Router
- Framer Motion
- Sonner Toast

## 部署指南

### 环境要求

- Node.js 16+
- pnpm 或 npm/yarn

### 构建步骤

1. 安装依赖
```bash
pnpm install
# 或
npm install
# 或
yarn install
```

2. 构建项目
```bash
pnpm build
# 或
npm run build
# 或
yarn build
```

构建完成后，静态文件将生成在 `dist/static` 目录中。

### 部署方式

#### 1. 静态网站部署

您可以将 `dist/static` 目录中的文件部署到任何静态网站托管服务，如：

- Netlify
- Vercel
- GitHub Pages
- 阿里云OSS
- 腾讯云COS

#### 2. 自定义服务器部署

您可以使用任何静态文件服务器来托管构建后的文件，例如：

**使用 Nginx 部署**

```nginx
server {
    listen 80;
    server_name example.com;
    
    location / {
        root /path/to/dist/static;
        index index.html;
        try_files $uri $uri/ /index.html;
    }
}
```

**使用 Express 部署**

```javascript
const express = require('express');
const path = require('path');
const app = express();

app.use(express.static(path.join(__dirname, 'dist/static')));

app.get('*', (req, res) => {
    res.sendFile(path.join(__dirname, 'dist/static/index.html'));
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});
```

### 环境变量

目前项目使用了本地存储进行数据持久化，无需额外配置环境变量。

## 开发指南

1. 启动开发服务器
```bash
pnpm dev
# 或
npm run dev
# 或
yarn dev
```

开发服务器将在 http://localhost:3000 启动。

## 项目结构

```
src/
├── components/     # 可复用组件
├── contexts/       # React Context
├── hooks/          # 自定义 Hooks
├── lib/            # 工具函数
├── pages/          # 页面组件
├── App.tsx         # 应用入口组件
├── index.css       # 全局样式
└── main.tsx        # 应用挂载点
```

## 注意事项

- 项目使用本地存储进行数据持久化，在多设备间同步数据时可能会有限制
- 产品推荐和 AI 助手功能目前使用模拟数据，实际部署时可能需要接入真实的 API
- 部署到生产环境时，建议配置适当的 CORS 策略和安全头部

## 许可证

MIT