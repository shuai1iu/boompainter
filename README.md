# BoomPainter - AI儿童绘本生成工具

![BoomPainter](https://img.shields.io/badge/BoomPainter-AI%20绘本创作-orange)
![React](https://img.shields.io/badge/React-19-blue)
![TypeScript](https://img.shields.io/badge/TypeScript-5.0-blue)
![TailwindCSS](https://img.shields.io/badge/TailwindCSS-3.4-cyan)

> 让每个人都能创作属于自己的绘本故事

## 功能特性

- ✨ **AI 驱动创作** - 输入故事创意，AI 自动生成完整绘本
- 🎨 **多种艺术风格** - 吉卜力、Pixar、中国水墨风
- 📖 **分镜脚本生成** - 自动生成封面、开场、发展、高潮、结局
- 🖼️ **智能图像生成** - 为每一页生成精美插图
- ✏️ **文字叠加** - 一键将文案添加到图片
- 📦 **ZIP 导出** - 打包下载完整绘本

## 技术栈

- **前端**: React 19 + TypeScript + Vite + Tailwind CSS + shadcn/ui
- **后端**: Express.js
- **AI 服务**: Google Gemini API + Imagen 3
- **状态管理**: Zustand
- **部署**: Google Cloud Run / Vercel / Netlify

## 快速开始

### 1. 克隆仓库

```bash
git clone https://github.com/YOUR_USERNAME/boompainter.git
cd boompainter
```

### 2. 安装依赖

```bash
npm install
```

### 3. 配置环境变量

```bash
cp .env.example .env
# 编辑 .env 文件，添加你的 Google API Key
```

### 4. 开发模式

```bash
npm run dev
```

### 5. 生产构建

```bash
npm run build
npm run server
```

## 部署到 Google AI Studio

1. 将代码推送到 GitHub
2. 打开 [Google AI Studio](https://aistudio.google.com)
3. 点击 **Build** → **Import from GitHub**
4. 选择你的仓库

## 部署到 Google Cloud Run

```bash
# 设置项目
gcloud config set project YOUR_PROJECT_ID

# 部署
gcloud run deploy boompainter \
  --source . \
  --region us-central1 \
  --allow-unauthenticated \
  --set-env-vars="GOOGLE_API_KEY=your_api_key_here"
```

## 获取 Google API Key

1. 访问 [Google AI Studio](https://makersuite.google.com/app/apikey)
2. 点击 **Create API Key**
3. 复制 API Key 并设置为环境变量

## 项目结构

```
boompainter/
├── api/              # Serverless API 路由
├── src/
│   ├── sections/     # 页面组件
│   ├── services/     # API 服务
│   ├── store/        # 状态管理
│   └── types/        # TypeScript 类型
├── server.js         # 生产服务器
├── Dockerfile        # 容器配置
└── cloudbuild.yaml   # Cloud Build 配置
```

## 许可证

MIT License

---

Made with ❤️ by BoomPainter Team
