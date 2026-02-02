import { useState, useEffect, useCallback } from 'react';
import { 
  RefreshCw, 
  Check,
  Image as ImageIcon,
  Play,
  Pause
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';
import { useStoryStore } from '@/store/useStoryStore';
import { generateImage } from '@/services/api';
import { PAGE_SIZE_OPTIONS } from '@/types';
import type { StoryPage } from '@/types';
import { toast } from 'sonner';

export function ImageGenerationSection() {
  const {
    script,
    pageConfig,
    setGeneratedImage,
    setCurrentStep,
    setIsGeneratingImages,
    generationProgress,
    setGenerationProgress
  } = useStoryStore();

  const [isPaused, setIsPaused] = useState(false);
  const [regeneratingPage, setRegeneratingPage] = useState<number | null>(null);
  const [showRegenerateDialog, setShowRegenerateDialog] = useState(false);
  const [regeneratePrompt, setRegeneratePrompt] = useState('');
  const [selectedPage, setSelectedPage] = useState<number | null>(null);

  if (!script) return null;

  const pageSize = PAGE_SIZE_OPTIONS.find(s => s.value === pageConfig.pageSize);
  const imageWidth = pageSize ? Math.min(pageSize.width, 1024) : 1024;
  const imageHeight = pageSize ? Math.min(pageSize.height, 1024) : 1024;

  // 批量生成图片
  const generateAllImages = useCallback(async () => {
    setIsGeneratingImages(true);
    setGenerationProgress({ 
      current: 0, 
      total: script.pages.length, 
      status: 'running' 
    });

    for (let i = 0; i < script.pages.length; i++) {
      if (isPaused) {
        setGenerationProgress({ status: 'paused' });
        await new Promise(resolve => {
          const check = setInterval(() => {
            if (!isPaused) {
              clearInterval(check);
              resolve(null);
            }
          }, 100);
        });
      }

      const page = script.pages[i];
      
      // 跳过已生成的页面
      if (page.generatedImage) {
        setGenerationProgress({ current: i + 1 });
        continue;
      }

      try {
        const imageUrl = await generateImage(page.imagePrompt, {
          width: imageWidth,
          height: imageHeight
        });
        
        setGeneratedImage(page.pageNumber, imageUrl);
        setGenerationProgress({ current: i + 1 });
      } catch (error) {
        console.error(`生成第 ${page.pageNumber} 页图片失败:`, error);
        toast.error(`第 ${page.pageNumber} 页图片生成失败`);
      }
    }

    setGenerationProgress({ status: 'completed' });
    setIsGeneratingImages(false);
    toast.success('图片生成完成！');
  }, [script.pages, isPaused, imageWidth, imageHeight, setGeneratedImage, setGenerationProgress, setIsGeneratingImages]);

  // 单页重新生成
  const handleRegeneratePage = async () => {
    if (selectedPage === null) return;
    
    setRegeneratingPage(selectedPage);
    setShowRegenerateDialog(false);
    
    try {
      const page = script.pages.find((p: StoryPage) => p.pageNumber === selectedPage);
      if (!page) return;

      const prompt = regeneratePrompt || page.imagePrompt;
      const imageUrl = await generateImage(prompt, {
        width: imageWidth,
        height: imageHeight
      });
      
      setGeneratedImage(selectedPage, imageUrl);
      toast.success('图片重新生成成功');
    } catch (error) {
      toast.error('重新生成失败');
    } finally {
      setRegeneratingPage(null);
      setRegeneratePrompt('');
      setSelectedPage(null);
    }
  };

  // 开始生成
  useEffect(() => {
    if (generationProgress.status === 'idle') {
      generateAllImages();
    }
  }, []);

  const handleProceedToTextOverlay = () => {
    setCurrentStep('text-overlay');
  };

  const generatedCount = script.pages.filter((p: StoryPage) => p.generatedImage).length;

  return (
    <div className="w-full h-[calc(100vh-80px)] flex flex-col">
      {/* 头部 */}
      <div className="flex items-center justify-between px-6 py-4 border-b bg-white">
        <div>
          <h2 className="text-xl font-bold text-gray-800">图像生成</h2>
          <p className="text-sm text-gray-500">
            已生成 {generatedCount} / {script.pages.length} 页
          </p>
        </div>
        <div className="flex items-center gap-3">
          {generationProgress.status === 'running' && (
            <Button
              variant="outline"
              size="sm"
              onClick={() => setIsPaused(!isPaused)}
            >
              {isPaused ? <Play className="w-4 h-4 mr-1" /> : <Pause className="w-4 h-4 mr-1" />}
              {isPaused ? '继续' : '暂停'}
            </Button>
          )}
          <Button
            onClick={handleProceedToTextOverlay}
            disabled={generatedCount === 0}
            className="bg-gradient-to-r from-green-500 to-emerald-500 hover:from-green-600 hover:to-emerald-600 text-white"
          >
            <Check className="w-4 h-4 mr-2" />
            下一步：添加文字
          </Button>
        </div>
      </div>

      {/* 进度条 */}
      <div className="px-6 py-3 bg-gray-50 border-b">
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm font-medium text-gray-700">生成进度</span>
          <span className="text-sm text-gray-500">
            {Math.round((generatedCount / script.pages.length) * 100)}%
          </span>
        </div>
        <Progress 
          value={(generatedCount / script.pages.length) * 100} 
          className="h-2"
        />
      </div>

      {/* 图片网格 */}
      <ScrollArea className="flex-1">
        <div className="p-6">
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
            {script.pages.map((page: StoryPage) => (
              <Card 
                key={page.pageNumber} 
                className={`overflow-hidden transition-all hover:shadow-lg ${
                  page.generatedImage ? 'border-green-200' : 'border-gray-200'
                }`}
              >
                <div className="aspect-square bg-gray-100 relative">
                  {page.generatedImage ? (
                    <>
                      <img
                        src={page.generatedImage}
                        alt={`第 ${page.pageNumber} 页`}
                        className="w-full h-full object-cover"
                      />
                      <div className="absolute inset-0 bg-black/0 hover:bg-black/20 transition-colors flex items-center justify-center opacity-0 hover:opacity-100">
                        <Button
                          size="sm"
                          variant="secondary"
                          onClick={() => {
                            setSelectedPage(page.pageNumber);
                            setRegeneratePrompt(page.imagePrompt);
                            setShowRegenerateDialog(true);
                          }}
                          disabled={regeneratingPage === page.pageNumber}
                        >
                          <RefreshCw className={`w-4 h-4 mr-1 ${regeneratingPage === page.pageNumber ? 'animate-spin' : ''}`} />
                          重新生成
                        </Button>
                      </div>
                    </>
                  ) : (
                    <div className="w-full h-full flex flex-col items-center justify-center text-gray-400">
                      {generationProgress.status === 'running' && 
                       generationProgress.current < page.pageNumber ? (
                        <RefreshCw className="w-8 h-8 animate-spin text-amber-500" />
                      ) : (
                        <ImageIcon className="w-10 h-10" />
                      )}
                      <span className="text-sm mt-2">
                        {generationProgress.status === 'running' && 
                         generationProgress.current < page.pageNumber 
                          ? '生成中...' 
                          : '等待生成'}
                      </span>
                    </div>
                  )}
                  
                  {/* 页码标签 */}
                  <div className="absolute top-2 left-2 px-2 py-1 bg-black/60 text-white text-xs rounded">
                    #{page.pageNumber}
                  </div>
                  
                  {/* 完成标记 */}
                  {page.generatedImage && (
                    <div className="absolute top-2 right-2 w-6 h-6 bg-green-500 text-white rounded-full flex items-center justify-center">
                      <Check className="w-4 h-4" />
                    </div>
                  )}
                </div>
                <CardContent className="p-3">
                  <p className="text-xs text-gray-500 truncate">
                    {page.sceneDescription.slice(0, 30)}...
                  </p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </ScrollArea>

      {/* 重新生成对话框 */}
      <Dialog open={showRegenerateDialog} onOpenChange={setShowRegenerateDialog}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>重新生成第 {selectedPage} 页图片</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <p className="text-gray-600">
              您可以修改提示词来生成不同的图片效果。
            </p>
            <Textarea
              value={regeneratePrompt}
              onChange={(e) => setRegeneratePrompt(e.target.value)}
              className="min-h-[150px] font-mono text-sm"
            />
            <div className="flex gap-2 justify-end">
              <Button variant="outline" onClick={() => setShowRegenerateDialog(false)}>
                取消
              </Button>
              <Button 
                onClick={handleRegeneratePage}
                disabled={regeneratingPage !== null}
              >
                <RefreshCw className={`w-4 h-4 mr-2 ${regeneratingPage !== null ? 'animate-spin' : ''}`} />
                重新生成
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
