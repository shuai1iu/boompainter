// BoomPainter - API 服务
// 调用后端 API，保护 API Key

const API_BASE_URL = import.meta.env.VITE_API_URL || '';

/**
 * 检查 API 是否可用
 */
export async function checkAPIStatus(): Promise<{ configured: boolean; message: string }> {
  try {
    const response = await fetch(`${API_BASE_URL}/api/config`);
    return await response.json();
  } catch (error) {
    return { 
      configured: false, 
      message: 'API 服务未启动，请检查后端服务' 
    };
  }
}

import type { StoryScript, StoryPage } from '@/types';

/**
 * 使用 Gemini 生成分镜脚本
 */
export async function generateStoryScript(
  storyIdea: string,
  pageConfig: {
    pageCount: number;
    pageSize: string;
    artStyle: string;
  }
): Promise<StoryScript> {
  const response = await fetch(`${API_BASE_URL}/api/generate-script`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ storyIdea, pageConfig }),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || '生成分镜脚本失败');
  }

  return await response.json();
}

/**
 * 重新生成单页内容
 */
export async function regeneratePage(
  storyIdea: string,
  pageConfig: {
    pageCount: number;
    pageSize: string;
    artStyle: string;
  },
  currentPage: {
    pageNumber: number;
    sceneType: string;
    sceneDescription: string;
    textContent: string;
  },
  userFeedback?: string
): Promise<Partial<StoryPage>> {
  const response = await fetch(`${API_BASE_URL}/api/regenerate-page`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ storyIdea, pageConfig, currentPage, userFeedback }),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || '重新生成页面失败');
  }

  return await response.json();
}

/**
 * 生成图像
 */
export async function generateImage(
  prompt: string,
  options?: {
    width?: number;
    height?: number;
  }
): Promise<string> {
  const response = await fetch(`${API_BASE_URL}/api/generate-image`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ 
      prompt, 
      width: options?.width || 1024, 
      height: options?.height || 1024 
    }),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || '生成图像失败');
  }

  const data = await response.json();
  return data.imageUrl;
}

/**
 * 检查 AI 是否已配置
 */
export function isAIConfigured(): boolean {
  // 在生产环境中，API Key 存储在服务端
  // 这里返回 true，实际配置状态由后端检查
  return true;
}
