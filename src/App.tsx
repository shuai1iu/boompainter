import { useEffect } from 'react';
import { Toaster, toast } from 'sonner';
import { 
  Sparkles, 
  BookOpen, 
  Image as ImageIcon, 
  Type, 
  ChevronRight
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useStoryStore } from '@/store/useStoryStore';
import { InputSection } from '@/sections/InputSection';
import { ScriptPreviewSection } from '@/sections/ScriptPreviewSection';
import { ImageGenerationSection } from '@/sections/ImageGenerationSection';
import { TextOverlaySection } from '@/sections/TextOverlaySection';
import { isAIConfigured } from '@/services/googleAI';
import './App.css';

type Step = 'input' | 'script' | 'generating' | 'text-overlay';

const STEPS: { id: Step; label: string; icon: React.ElementType }[] = [
  { id: 'input', label: '输入创意', icon: Sparkles },
  { id: 'script', label: '分镜预览', icon: BookOpen },
  { id: 'generating', label: '生成图片', icon: ImageIcon },
  { id: 'text-overlay', label: '添加文字', icon: Type },
];

function App() {
  const { 
    currentStep, 
    script, 
    isGeneratingScript, 
    isGeneratingImages,
    setCurrentStep,
    reset 
  } = useStoryStore();

  // 检查 API 配置
  useEffect(() => {
    if (!isAIConfigured()) {
      toast.warning('请配置 Google API Key 以使用全部功能', {
        duration: 5000,
        action: {
          label: '了解如何配置',
          onClick: () => {
            window.open('https://makersuite.google.com/app/apikey', '_blank');
          }
        }
      });
    }
  }, []);

  // 步骤导航
  const handleStepClick = (step: Step) => {
    // 只能跳转到已完成的步骤或当前步骤
    const currentIndex = STEPS.findIndex(s => s.id === currentStep);
    const targetIndex = STEPS.findIndex(s => s.id === step);
    
    if (targetIndex <= currentIndex) {
      setCurrentStep(step);
    }
  };

  // 渲染当前步骤的内容
  const renderContent = () => {
    switch (currentStep) {
      case 'input':
        return <InputSection />;
      case 'script':
        return script ? <ScriptPreviewSection /> : null;
      case 'generating':
        return script ? <ImageGenerationSection /> : null;
      case 'text-overlay':
        return script ? <TextOverlaySection /> : null;
      default:
        return <InputSection />;
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-amber-50 via-orange-50 to-pink-50">
      <Toaster 
        position="top-center" 
        richColors 
        closeButton
        toastOptions={{
          style: {
            fontFamily: 'inherit',
          }
        }}
      />
      
      {/* 顶部导航 */}
      <header className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            {/* Logo */}
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gradient-to-br from-amber-400 to-orange-500 rounded-xl flex items-center justify-center shadow-lg shadow-orange-500/30">
                <Sparkles className="w-5 h-5 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-bold bg-gradient-to-r from-amber-600 to-orange-600 bg-clip-text text-transparent">
                  BoomPainter
                </h1>
                <p className="text-xs text-gray-500">AI 绘本创作工具</p>
              </div>
            </div>

            {/* 步骤指示器 */}
            <nav className="hidden md:flex items-center gap-1">
              {STEPS.map((step, index) => {
                const Icon = step.icon;
                const isActive = currentStep === step.id;
                const isCompleted = STEPS.findIndex(s => s.id === currentStep) > index;
                const isClickable = STEPS.findIndex(s => s.id === currentStep) >= index;
                
                return (
                  <div key={step.id} className="flex items-center">
                    <button
                      onClick={() => isClickable && handleStepClick(step.id)}
                      disabled={!isClickable}
                      className={`
                        flex items-center gap-2 px-4 py-2 rounded-lg transition-all
                        ${isActive 
                          ? 'bg-amber-100 text-amber-700 font-medium' 
                          : isCompleted
                          ? 'text-green-600 hover:bg-green-50'
                          : 'text-gray-400 cursor-not-allowed'
                        }
                      `}
                    >
                      <Icon className="w-4 h-4" />
                      <span className="text-sm">{step.label}</span>
                      {isCompleted && <span className="text-green-500">✓</span>}
                    </button>
                    {index < STEPS.length - 1 && (
                      <ChevronRight className="w-4 h-4 text-gray-300 mx-1" />
                    )}
                  </div>
                );
              })}
            </nav>

            {/* 操作按钮 */}
            <div className="flex items-center gap-2">
              {currentStep !== 'input' && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={reset}
                  className="text-gray-500 hover:text-gray-700"
                >
                  重新开始
                </Button>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* 主内容区 */}
      <main className="flex-1">
        {/* 加载状态覆盖层 */}
        {(isGeneratingScript || isGeneratingImages) && currentStep === 'input' && (
          <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center">
            <div className="bg-white rounded-2xl p-8 shadow-2xl text-center max-w-md mx-4">
              <div className="w-16 h-16 border-4 border-amber-200 border-t-amber-500 rounded-full animate-spin mx-auto mb-4" />
              <h3 className="text-xl font-bold text-gray-800 mb-2">
                {isGeneratingScript ? '正在生成分镜脚本...' : '正在生成图片...'}
              </h3>
              <p className="text-gray-500">
                {isGeneratingScript 
                  ? 'AI 正在根据你的创意创作绘本分镜，请稍候...'
                  : 'AI 正在为每一页绘制精美的插图，请稍候...'
                }
              </p>
            </div>
          </div>
        )}

        {/* 内容区域 */}
        <div className="animate-in fade-in duration-300">
          {renderContent()}
        </div>
      </main>

      {/* 底部 */}
      <footer className="bg-white border-t py-6">
        <div className="max-w-7xl mx-auto px-4 text-center text-sm text-gray-500">
          <p>BoomPainter - 让每个人都能创作属于自己的绘本</p>
          <p className="mt-1">Powered by Google Gemini & Imagen 3</p>
        </div>
      </footer>
    </div>
  );
}

export default App;
