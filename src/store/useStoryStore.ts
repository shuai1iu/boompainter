import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { StoryScript, PageConfig, StoryPage } from '@/types';

type GenerationStep = 'input' | 'script' | 'generating' | 'text-overlay' | 'export';

interface GenerationProgress {
  current: number;
  total: number;
  status: 'idle' | 'running' | 'paused' | 'completed' | 'error';
}

interface StoryState {
  // 输入数据
  storyIdea: string;
  referenceImages: string[];
  pageConfig: PageConfig;
  
  // 生成结果
  script: StoryScript | null;
  
  // UI 状态
  currentStep: GenerationStep;
  generationProgress: GenerationProgress;
  isGeneratingScript: boolean;
  isGeneratingImages: boolean;
  
  // 当前编辑的页面
  currentEditingPage: number;
  
  // Actions
  setStoryIdea: (idea: string) => void;
  addReferenceImage: (image: string) => void;
  removeReferenceImage: (index: number) => void;
  setPageConfig: (config: Partial<PageConfig>) => void;
  setScript: (script: StoryScript | null) => void;
  updatePage: (pageNumber: number, updates: Partial<StoryPage>) => void;
  setCurrentStep: (step: GenerationStep) => void;
  setGenerationProgress: (progress: Partial<GenerationProgress>) => void;
  setIsGeneratingScript: (isGenerating: boolean) => void;
  setIsGeneratingImages: (isGenerating: boolean) => void;
  setCurrentEditingPage: (page: number) => void;
  setGeneratedImage: (pageNumber: number, imageUrl: string) => void;
  setFinalImage: (pageNumber: number, imageUrl: string) => void;
  reset: () => void;
}

const defaultPageConfig: PageConfig = {
  pageCount: 30,
  pageSize: 'landscape-a4',
  artStyle: 'ghibli'
};

const defaultProgress: GenerationProgress = {
  current: 0,
  total: 0,
  status: 'idle'
};

export const useStoryStore = create<StoryState>()(
  persist(
    (set) => ({
      // 初始状态
      storyIdea: '',
      referenceImages: [],
      pageConfig: defaultPageConfig,
      script: null,
      currentStep: 'input',
      generationProgress: defaultProgress,
      isGeneratingScript: false,
      isGeneratingImages: false,
      currentEditingPage: 1,

      // Actions
      setStoryIdea: (idea: string) => set({ storyIdea: idea }),
      
      addReferenceImage: (image: string) => set((state: StoryState) => ({
        referenceImages: [...state.referenceImages, image].slice(0, 5)
      })),
      
      removeReferenceImage: (index: number) => set((state: StoryState) => ({
        referenceImages: state.referenceImages.filter((_: string, i: number) => i !== index)
      })),
      
      setPageConfig: (config: Partial<PageConfig>) => set((state: StoryState) => ({
        pageConfig: { ...state.pageConfig, ...config }
      })),
      
      setScript: (script: StoryScript | null) => set({ script }),
      
      updatePage: (pageNumber: number, updates: Partial<StoryPage>) => set((state: StoryState) => {
        if (!state.script) return state;
        return {
          script: {
            ...state.script,
            pages: state.script.pages.map((page: StoryPage) =>
              page.pageNumber === pageNumber ? { ...page, ...updates } : page
            )
          }
        };
      }),
      
      setCurrentStep: (step: GenerationStep) => set({ currentStep: step }),
      
      setGenerationProgress: (progress: Partial<GenerationProgress>) => set((state: StoryState) => ({
        generationProgress: { ...state.generationProgress, ...progress }
      })),
      
      setIsGeneratingScript: (isGenerating: boolean) => set({ isGeneratingScript: isGenerating }),
      
      setIsGeneratingImages: (isGenerating: boolean) => set({ isGeneratingImages: isGenerating }),
      
      setCurrentEditingPage: (page: number) => set({ currentEditingPage: page }),
      
      setGeneratedImage: (pageNumber: number, imageUrl: string) => set((state: StoryState) => {
        if (!state.script) return state;
        return {
          script: {
            ...state.script,
            pages: state.script.pages.map((page: StoryPage) =>
              page.pageNumber === pageNumber ? { ...page, generatedImage: imageUrl } : page
            )
          }
        };
      }),
      
      setFinalImage: (pageNumber: number, imageUrl: string) => set((state: StoryState) => {
        if (!state.script) return state;
        return {
          script: {
            ...state.script,
            pages: state.script.pages.map((page: StoryPage) =>
              page.pageNumber === pageNumber ? { ...page, finalImage: imageUrl } : page
            )
          }
        };
      }),
      
      reset: () => set({
        storyIdea: '',
        referenceImages: [],
        pageConfig: defaultPageConfig,
        script: null,
        currentStep: 'input',
        generationProgress: defaultProgress,
        isGeneratingScript: false,
        isGeneratingImages: false,
        currentEditingPage: 1
      })
    }),
    {
      name: 'boompainter-storage',
      partialize: (state: StoryState) => ({
        storyIdea: state.storyIdea,
        referenceImages: state.referenceImages,
        pageConfig: state.pageConfig,
        script: state.script,
        currentStep: state.currentStep
      })
    }
  )
);
