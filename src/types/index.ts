// BoomPainter - 类型定义

export type PageSize = 'landscape-a4' | 'portrait-a4' | 'square';
export type ArtStyle = 'ghibli' | 'pixar' | 'chinese-ink';
export type SceneType = 'cover' | 'opening' | 'development' | 'climax' | 'ending' | 'back-cover';

export interface PageConfig {
  pageCount: number;
  pageSize: PageSize;
  artStyle: ArtStyle;
}

export interface StoryPage {
  pageNumber: number;
  sceneType: SceneType;
  sceneDescription: string;
  textContent: string;
  imagePrompt: string;
  generatedImage?: string;
  finalImage?: string; // 带文字叠加的最终图片
}

export interface StoryScript {
  title: string;
  pages: StoryPage[];
}

export interface GenerationState {
  storyIdea: string;
  referenceImages: string[];
  pageConfig: PageConfig;
  script: StoryScript | null;
  currentStep: 'input' | 'script' | 'generating' | 'review' | 'text-overlay' | 'export';
  generationProgress: {
    current: number;
    total: number;
    status: 'idle' | 'running' | 'paused' | 'completed' | 'error';
  };
}

export interface ArtStyleOption {
  id: ArtStyle;
  name: string;
  emoji: string;
  description: string;
  promptPrefix: string;
}

export const ART_STYLES: ArtStyleOption[] = [
  {
    id: 'ghibli',
    name: '吉卜力风格',
    emoji: '🌿',
    description: '柔和水彩、自然光影、温暖治愈',
    promptPrefix: 'Studio Ghibli style, soft watercolor, warm lighting, magical atmosphere, children\'s book illustration'
  },
  {
    id: 'pixar',
    name: 'Pixar 风格',
    emoji: '🎬',
    description: '3D 质感、鲜艳色彩、夸张表情',
    promptPrefix: 'Pixar 3D animation style, vibrant colors, expressive characters, cinematic lighting, children\'s book illustration'
  },
  {
    id: 'chinese-ink',
    name: '中国水墨风',
    emoji: '🎨',
    description: '留白写意、墨色晕染、东方意境',
    promptPrefix: 'Chinese ink wash painting style, elegant brush strokes, poetic atmosphere, traditional Eastern art, children\'s book illustration'
  }
];

export const PAGE_SIZE_OPTIONS = [
  { value: 'landscape-a4' as PageSize, label: '横版 A4', width: 3508, height: 2480 },
  { value: 'portrait-a4' as PageSize, label: '竖版 A4', width: 2480, height: 3508 },
  { value: 'square' as PageSize, label: '正方形', width: 2480, height: 2480 }
];

export const PAGE_COUNT_OPTIONS = [10, 20, 30, 40, 50];
