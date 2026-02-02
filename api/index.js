// BoomPainter - API Server
// 用于保护 Google API Key 的服务端代理

const express = require('express');
const cors = require('cors');
const { GoogleGenerativeAI } = require('@google/generative-ai');

const app = express();
app.use(cors());
app.use(express.json());

// 从环境变量获取 API Key（在 Google AI Studio / Cloud Run 中设置）
const API_KEY = process.env.GOOGLE_API_KEY || '';
const genAI = new GoogleGenerativeAI(API_KEY);

// 健康检查
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', aiConfigured: !!API_KEY });
});

// 检查 AI 配置
app.get('/api/config', (req, res) => {
  res.json({ 
    configured: !!API_KEY,
    message: API_KEY ? 'AI 服务已配置' : '请设置 GOOGLE_API_KEY 环境变量'
  });
});

// 生成分镜脚本
app.post('/api/generate-script', async (req, res) => {
  if (!API_KEY) {
    return res.status(500).json({ error: 'GOOGLE_API_KEY 未配置' });
  }

  try {
    const { storyIdea, pageConfig } = req.body;
    
    const model = genAI.getGenerativeModel({ model: 'gemini-2.0-flash-exp' });
    
    const artStyles = {
      'ghibli': {
        name: '吉卜力风格',
        promptPrefix: 'Studio Ghibli style, soft watercolor, warm lighting, magical atmosphere, children\'s book illustration'
      },
      'pixar': {
        name: 'Pixar 风格',
        promptPrefix: 'Pixar 3D animation style, vibrant colors, expressive characters, cinematic lighting, children\'s book illustration'
      },
      'chinese-ink': {
        name: '中国水墨风',
        promptPrefix: 'Chinese ink wash painting style, elegant brush strokes, poetic atmosphere, traditional Eastern art, children\'s book illustration'
      }
    };

    const artStyle = artStyles[pageConfig.artStyle] || artStyles['ghibli'];
    
    const prompt = `你是一个专业的儿童绘本分镜脚本生成专家。请根据用户的故事创意，生成一个完整的绘本分镜脚本。

要求：
1. 输出必须是有效的 JSON 格式
2. 包含封面、开场、发展、高潮、结局和封底
3. 每页都要有详细的场景描述、文案和图像生成提示词
4. 图像提示词必须包含画风关键词，且不能包含任何文字渲染指令
5. 文案要简洁、适合儿童阅读，每页不超过 100 字
6. 场景描述要详细，便于图像生成

输出格式：
{
  "title": "绘本标题",
  "pages": [
    {
      "pageNumber": 1,
      "sceneType": "cover",
      "sceneDescription": "场景描述",
      "textContent": "页面文案",
      "imagePrompt": "图像生成提示词（不含文字渲染）"
    }
  ]
}

sceneType 可选值：cover（封面）、opening（开场）、development（发展）、climax（高潮）、ending（结局）、back-cover（封底）

用户故事创意：${storyIdea}

生成参数：
- 总页数：${pageConfig.pageCount} 页
- 画风：${artStyle.name}
- 画风提示词前缀：${artStyle.promptPrefix}

请生成完整的绘本分镜脚本，确保 JSON 格式正确。`;

    const result = await model.generateContent(prompt);
    const response = await result.response;
    const text = response.text();
    
    // 提取 JSON 内容
    const jsonMatch = text.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      throw new Error('无法解析生成的脚本');
    }
    
    const script = JSON.parse(jsonMatch[0]);
    
    // 确保每页的 imagePrompt 包含画风前缀
    script.pages = script.pages.map(page => ({
      ...page,
      imagePrompt: `${page.imagePrompt}, ${artStyle.promptPrefix}, high quality, detailed, no text, no words, no letters`
    }));
    
    res.json(script);
  } catch (error) {
    console.error('生成脚本失败:', error);
    res.status(500).json({ error: error.message || '生成分镜脚本失败' });
  }
});

// 重新生成单页
app.post('/api/regenerate-page', async (req, res) => {
  if (!API_KEY) {
    return res.status(500).json({ error: 'GOOGLE_API_KEY 未配置' });
  }

  try {
    const { storyIdea, pageConfig, currentPage, userFeedback } = req.body;
    
    const model = genAI.getGenerativeModel({ model: 'gemini-2.0-flash-exp' });
    
    const artStyles = {
      'ghibli': {
        name: '吉卜力风格',
        promptPrefix: 'Studio Ghibli style, soft watercolor, warm lighting, magical atmosphere, children\'s book illustration'
      },
      'pixar': {
        name: 'Pixar 风格',
        promptPrefix: 'Pixar 3D animation style, vibrant colors, expressive characters, cinematic lighting, children\'s book illustration'
      },
      'chinese-ink': {
        name: '中国水墨风',
        promptPrefix: 'Chinese ink wash painting style, elegant brush strokes, poetic atmosphere, traditional Eastern art, children\'s book illustration'
      }
    };

    const artStyle = artStyles[pageConfig.artStyle] || artStyles['ghibli'];
    
    const prompt = `你是一个儿童绘本分镜脚本生成专家。请重新生成第 ${currentPage.pageNumber} 页的内容。

原始故事创意：${storyIdea}

当前页面信息：
- 页码：${currentPage.pageNumber}
- 场景类型：${currentPage.sceneType}
- 当前场景描述：${currentPage.sceneDescription}
- 当前文案：${currentPage.textContent}
${userFeedback ? `\n用户修改意见：${userFeedback}` : ''}

画风：${artStyle.name}
画风提示词：${artStyle.promptPrefix}

请输出 JSON 格式：
{
  "sceneDescription": "新的场景描述",
  "textContent": "新的文案",
  "imagePrompt": "图像生成提示词（不含文字渲染，会自动添加画风前缀）"
}`;

    const result = await model.generateContent(prompt);
    const response = await result.response;
    const text = response.text();
    
    const jsonMatch = text.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      throw new Error('无法解析生成的内容');
    }
    
    const content = JSON.parse(jsonMatch[0]);
    
    res.json({
      ...content,
      imagePrompt: `${content.imagePrompt}, ${artStyle.promptPrefix}, high quality, detailed, no text, no words, no letters`
    });
  } catch (error) {
    console.error('重新生成页面失败:', error);
    res.status(500).json({ error: error.message || '重新生成页面失败' });
  }
});

// 图像生成 - 使用 Imagen 3
app.post('/api/generate-image', async (req, res) => {
  if (!API_KEY) {
    return res.status(500).json({ error: 'GOOGLE_API_KEY 未配置' });
  }

  try {
    const { prompt, width, height } = req.body;
    
    // 这里应该调用 Google Cloud 的 Imagen 3 API
    // 由于需要 Google Cloud 项目配置，这里返回一个模拟响应
    // 实际使用时，请使用 @google-cloud/aiplatform 或其他官方 SDK
    
    // 模拟延迟
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    // 使用 pollinations.ai 作为演示
    const encodedPrompt = encodeURIComponent(prompt);
    const imageUrl = `https://image.pollinations.ai/prompt/${encodedPrompt}?width=${width || 1024}&height=${height || 1024}&nologo=true`;
    
    res.json({ imageUrl });
  } catch (error) {
    console.error('生成图像失败:', error);
    res.status(500).json({ error: error.message || '生成图像失败' });
  }
});

// 导出配置供 Google Cloud Functions 使用
module.exports = app;

// 本地开发时使用
if (require.main === module) {
  const PORT = process.env.PORT || 3000;
  app.listen(PORT, () => {
    console.log(`BoomPainter API Server running on port ${PORT}`);
  });
}
