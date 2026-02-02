// Google AI 服务 - Gemini + Imagen 3
import { GoogleGenerativeAI } from '@google/generative-ai';
import type { StoryScript, PageConfig } from '@/types';
import { ART_STYLES } from '@/types';

// API Key 应该从环境变量获取
const API_KEY = import.meta.env.VITE_GOOGLE_API_KEY || '';

const genAI = new GoogleGenerativeAI(API_KEY);

// 系统提示词 - 用于生成分镜脚本
const SCRIPT_GENERATION_PROMPT = `你是一个专业的儿童绘本分镜脚本生成专家。请根据用户的故事创意，生成一个完整的绘本分镜脚本。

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

sceneType 可选值：cover（封面）、opening（开场）、development（发展）、climax（高潮）、ending（结局）、back-cover（封底）`;

/**
 * 使用 Gemini 生成分镜脚本
 */
export async function generateStoryScript(
  storyIdea: string,
  pageConfig: PageConfig
): Promise<StoryScript> {
  const model = genAI.getGenerativeModel({ model: 'gemini-2.0-flash-exp' });

  const artStyle = ART_STYLES.find(s => s.id === pageConfig.artStyle) || ART_STYLES[0];
  
  const prompt = `${SCRIPT_GENERATION_PROMPT}

用户故事创意：${storyIdea}

生成参数：
- 总页数：${pageConfig.pageCount} 页
- 画风：${artStyle.name}
- 画风提示词前缀：${artStyle.promptPrefix}

请生成完整的绘本分镜脚本，确保 JSON 格式正确。`;

  try {
    const result = await model.generateContent(prompt);
    const response = await result.response;
    const text = response.text();
    
    // 提取 JSON 内容
    const jsonMatch = text.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      throw new Error('无法解析生成的脚本');
    }
    
    const script: StoryScript = JSON.parse(jsonMatch[0]);
    
    // 确保每页的 imagePrompt 包含画风前缀
    script.pages = script.pages.map(page => ({
      ...page,
      imagePrompt: `${page.imagePrompt}, ${artStyle.promptPrefix}, high quality, detailed, no text, no words, no letters`
    }));
    
    return script;
  } catch (error) {
    console.error('生成脚本失败:', error);
    throw new Error('生成分镜脚本失败，请重试');
  }
}

/**
 * 重新生成单页内容
 */
export async function regeneratePage(
  storyIdea: string,
  pageConfig: PageConfig,
  currentPage: {
    pageNumber: number;
    sceneType: string;
    sceneDescription: string;
    textContent: string;
  },
  userFeedback?: string
): Promise<{
  sceneDescription: string;
  textContent: string;
  imagePrompt: string;
}> {
  const model = genAI.getGenerativeModel({ model: 'gemini-2.0-flash-exp' });

  const artStyle = ART_STYLES.find(s => s.id === pageConfig.artStyle) || ART_STYLES[0];
  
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

  try {
    const result = await model.generateContent(prompt);
    const response = await result.response;
    const text = response.text();
    
    const jsonMatch = text.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      throw new Error('无法解析生成的内容');
    }
    
    const content = JSON.parse(jsonMatch[0]);
    
    return {
      ...content,
      imagePrompt: `${content.imagePrompt}, ${artStyle.promptPrefix}, high quality, detailed, no text, no words, no letters`
    };
  } catch (error) {
    console.error('重新生成页面失败:', error);
    throw new Error('重新生成页面失败，请重试');
  }
}

/**
 * 使用 Imagen 3 生成图像
 * 注意：Imagen 3 API 需要通过 Google Cloud 调用
 * 这里使用模拟实现，实际部署时需要配置 Google Cloud 认证
 */
export async function generateImage(
  prompt: string,
  options?: {
    width?: number;
    height?: number;
    referenceImages?: string[];
  }
): Promise<string> {
  // 由于 Imagen 3 需要 Google Cloud 配置，这里提供一个模拟实现
  // 实际使用时，应该在服务端调用 Google Cloud 的 Imagen API
  
  // 模拟 API 调用延迟
  await new Promise(resolve => setTimeout(resolve, 2000));
  
  // 返回一个占位图片 URL
  // 实际实现中，这里应该返回生成的图片 URL 或 base64 数据
  const width = options?.width || 1024;
  const height = options?.height || 1024;
  
  // 使用 pollinations.ai 作为演示（免费图像生成 API）
  const encodedPrompt = encodeURIComponent(prompt);
  return `https://image.pollinations.ai/prompt/${encodedPrompt}?width=${width}&height=${height}&nologo=true`;
}

/**
 * 批量生成图像
 */
export async function generateImagesBatch(
  prompts: { pageNumber: number; prompt: string }[],
  onProgress?: (current: number, total: number) => void,
  options?: {
    width?: number;
    height?: number;
  }
): Promise<{ pageNumber: number; imageUrl: string }[]> {
  const results: { pageNumber: number; imageUrl: string }[] = [];
  
  // 串行生成，避免并发限制
  for (let i = 0; i < prompts.length; i++) {
    const { pageNumber, prompt } = prompts[i];
    
    try {
      const imageUrl = await generateImage(prompt, options);
      results.push({ pageNumber, imageUrl });
      
      if (onProgress) {
        onProgress(i + 1, prompts.length);
      }
    } catch (error) {
      console.error(`生成第 ${pageNumber} 页图像失败:`, error);
      // 继续生成其他页面
    }
  }
  
  return results;
}

/**
 * 检查 API 是否可用
 */
export function isAIConfigured(): boolean {
  return !!API_KEY;
}
