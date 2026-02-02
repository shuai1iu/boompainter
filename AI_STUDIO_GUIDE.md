# BoomPainter - Google AI Studio 部署指南

## 概述

本指南介绍如何将 BoomPainter 部署到 Google AI Studio 或 Google Cloud。

## 部署选项

### 选项 1: Google AI Studio 直接运行（推荐用于开发）

1. 打开 [Google AI Studio](https://aistudio.google.com)
2. 点击左侧菜单的 **Build**
3. 选择 **Import from GitHub**
4. 授权 GitHub 账号并选择 BoomPainter 仓库
5. AI Studio 会自动识别项目结构并运行

### 选项 2: 部署到 Google Cloud Run（推荐用于生产）

#### 前置要求

- Google Cloud 账号
- 启用 Cloud Run API
- 安装 Google Cloud SDK (`gcloud`)

#### 部署步骤

1. **克隆代码到本地**
   ```bash
   git clone <your-repo-url>
   cd boompainter
   ```

2. **设置 Google Cloud 项目**
   ```bash
   gcloud config set project YOUR_PROJECT_ID
   ```

3. **部署到 Cloud Run**
   ```bash
   # 使用 Cloud Build 自动部署
   gcloud builds submit --config cloudbuild.yaml
   
   # 或者手动部署
   gcloud run deploy boompainter \
     --source . \
     --region us-central1 \
     --allow-unauthenticated \
     --set-env-vars="GOOGLE_API_KEY=your_api_key_here"
   ```

4. **设置环境变量**
   ```bash
   # 在 Cloud Console 中设置 GOOGLE_API_KEY
   gcloud run services update boompainter \
     --set-env-vars="GOOGLE_API_KEY=your_api_key_here" \
     --region us-central1
   ```

### 选项 3: 部署到 Google App Engine

1. **部署应用**
   ```bash
   gcloud app deploy app.yaml
   ```

2. **设置环境变量**
   ```bash
   gcloud app update-env-vars GOOGLE_API_KEY=your_api_key_here
   ```

## 获取 Google API Key

1. 访问 [Google AI Studio](https://makersuite.google.com/app/apikey)
2. 点击 **Create API Key**
3. 复制生成的 API Key
4. 在部署时设置为 `GOOGLE_API_KEY` 环境变量

## 项目结构

```
boompainter/
├── api/                    # API 路由（用于 serverless 部署）
│   └── index.js           # Express API 入口
├── src/
│   ├── sections/          # 页面组件
│   ├── store/             # 状态管理
│   ├── services/          # API 服务
│   └── types/             # TypeScript 类型
├── server.js              # 生产环境服务器
├── Dockerfile             # 容器配置
├── app.yaml               # App Engine 配置
├── cloudbuild.yaml        # Cloud Build 配置
└── package.json
```

## 环境变量

| 变量名 | 说明 | 必填 |
|--------|------|------|
| `GOOGLE_API_KEY` | Google AI Studio API Key | 是 |
| `NODE_ENV` | 运行环境 (production/development) | 否 |
| `PORT` | 服务器端口 | 否 |

## 常见问题

### Q: API Key 如何安全存储？
A: 请使用 Google Cloud Secret Manager 或在 Cloud Console 中设置环境变量，**不要**将 API Key 提交到代码仓库。

### Q: 图像生成使用什么服务？
A: 当前版本使用 pollinations.ai 作为演示。如需使用真正的 Imagen 3，需要配置 Google Cloud Vertex AI。

### Q: 如何启用 Imagen 3？
A: 需要：
1. 启用 Vertex AI API
2. 配置服务账号权限
3. 修改 `server.js` 中的图像生成逻辑

## 技术支持

- Google AI Studio 文档: https://ai.google.dev/docs
- Cloud Run 文档: https://cloud.google.com/run/docs
- Vertex AI 文档: https://cloud.google.com/vertex-ai/docs
