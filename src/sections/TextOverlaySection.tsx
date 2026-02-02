import { useState, useEffect } from 'react';
import { 
  Type, 
  Check, 
  Download,
  Image as ImageIcon
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Slider } from '@/components/ui/slider';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useStoryStore } from '@/store/useStoryStore';
import { overlayTextOnImage, generateZip, downloadFile } from '@/services/imageExport';
import type { StoryPage } from '@/types';
import { toast } from 'sonner';

interface TextOverlayOptions {
  fontSize: number;
  fontColor: string;
  strokeColor: string;
  strokeWidth: number;
  position: 'bottom-center' | 'top-center' | 'center';
}

const FONT_COLOR_OPTIONS = [
  { value: '#FFFFFF', label: '白色', bg: 'bg-white' },
  { value: '#000000', label: '黑色', bg: 'bg-black' },
  { value: '#FFD700', label: '金色', bg: 'bg-yellow-400' },
  { value: '#FF6B6B', label: '粉红', bg: 'bg-red-400' },
  { value: '#4ECDC4', label: '青色', bg: 'bg-teal-400' },
  { value: '#95E1D3', label: '薄荷', bg: 'bg-emerald-300' },
];

const POSITION_OPTIONS = [
  { value: 'top-center', label: '顶部居中' },
  { value: 'center', label: '页面中央' },
  { value: 'bottom-center', label: '底部居中' },
];

export function TextOverlaySection() {
  const {
    script,
    setFinalImage
  } = useStoryStore();

  const [options, setOptions] = useState<TextOverlayOptions>({
    fontSize: 48,
    fontColor: '#FFFFFF',
    strokeColor: '#000000',
    strokeWidth: 4,
    position: 'bottom-center'
  });

  const [currentPreview, setCurrentPreview] = useState<number>(1);
  const [isProcessing, setIsProcessing] = useState(false);
  const [showExportDialog, setShowExportDialog] = useState(false);
  const [processingProgress, setProcessingProgress] = useState(0);
  const [previewImage, setPreviewImage] = useState<string | null>(null);

  if (!script) return null;

  const currentPage = script.pages.find((p: StoryPage) => p.pageNumber === currentPreview);

  // 生成预览
  useEffect(() => {
    if (currentPage?.generatedImage) {
      generatePreview();
    }
  }, [currentPreview, options, currentPage?.generatedImage]);

  const generatePreview = async () => {
    if (!currentPage?.generatedImage) return;
    
    try {
      const result = await overlayTextOnImage(
        currentPage.generatedImage,
        currentPage.textContent,
        options
      );
      setPreviewImage(result);
    } catch (error) {
      console.error('生成预览失败:', error);
    }
  };

  // 应用文字到所有页面
  const applyToAllPages = async () => {
    setIsProcessing(true);
    setProcessingProgress(0);
    
    const pagesWithImages = script.pages.filter((p: StoryPage) => p.generatedImage);
    
    for (let i = 0; i < pagesWithImages.length; i++) {
      const page = pagesWithImages[i];
      
      try {
        const finalImage = await overlayTextOnImage(
          page.generatedImage!,
          page.textContent,
          options
        );
        
        setFinalImage(page.pageNumber, finalImage);
        setProcessingProgress(Math.round(((i + 1) / pagesWithImages.length) * 100));
      } catch (error) {
        console.error(`处理第 ${page.pageNumber} 页失败:`, error);
      }
    }
    
    setIsProcessing(false);
    toast.success('文字叠加完成！');
  };

  // 导出 ZIP
  const handleExport = async () => {
    setShowExportDialog(true);
    
    try {
      const zipBlob = await generateZip(script);
      const timestamp = new Date().toISOString().slice(0, 10).replace(/-/g, '');
      downloadFile(zipBlob, `${script.title}_${timestamp}.zip`);
      toast.success('下载已开始');
    } catch (error) {
      toast.error('导出失败，请重试');
    } finally {
      setShowExportDialog(false);
    }
  };

  const allPagesProcessed = script.pages
    .filter((p: StoryPage) => p.generatedImage)
    .every((p: StoryPage) => p.finalImage);

  return (
    <div className="w-full h-[calc(100vh-80px)] flex flex-col">
      {/* 头部 */}
      <div className="flex items-center justify-between px-6 py-4 border-b bg-white">
        <div>
          <h2 className="text-xl font-bold text-gray-800">文字叠加</h2>
          <p className="text-sm text-gray-500">
            为图片添加文案，调整样式和位置
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Button
            variant="outline"
            onClick={applyToAllPages}
            disabled={isProcessing}
          >
            <Type className="w-4 h-4 mr-2" />
            {isProcessing ? '处理中...' : '应用到所有页面'}
          </Button>
          <Button
            onClick={handleExport}
            disabled={!allPagesProcessed}
            className="bg-gradient-to-r from-blue-500 to-indigo-500 hover:from-blue-600 hover:to-indigo-600 text-white"
          >
            <Download className="w-4 h-4 mr-2" />
            导出绘本
          </Button>
        </div>
      </div>

      {/* 主内容区 */}
      <div className="flex-1 flex overflow-hidden">
        {/* 左侧设置面板 */}
        <div className="w-80 border-r bg-gray-50 overflow-auto">
          <div className="p-4 space-y-6">
            <Tabs defaultValue="style" className="w-full">
              <TabsList className="w-full">
                <TabsTrigger value="style" className="flex-1">样式</TabsTrigger>
                <TabsTrigger value="position" className="flex-1">位置</TabsTrigger>
              </TabsList>
              
              <TabsContent value="style" className="space-y-4 mt-4">
                {/* 字体大小 */}
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <Label className="text-sm font-medium">字体大小</Label>
                    <span className="text-sm text-gray-500">{options.fontSize}px</span>
                  </div>
                  <Slider
                    value={[options.fontSize]}
                    onValueChange={([v]) => setOptions({ ...options, fontSize: v })}
                    min={20}
                    max={100}
                    step={2}
                  />
                </div>

                {/* 描边宽度 */}
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <Label className="text-sm font-medium">描边宽度</Label>
                    <span className="text-sm text-gray-500">{options.strokeWidth}px</span>
                  </div>
                  <Slider
                    value={[options.strokeWidth]}
                    onValueChange={([v]) => setOptions({ ...options, strokeWidth: v })}
                    min={0}
                    max={10}
                    step={1}
                  />
                </div>

                {/* 文字颜色 */}
                <div className="space-y-2">
                  <Label className="text-sm font-medium">文字颜色</Label>
                  <div className="grid grid-cols-3 gap-2">
                    {FONT_COLOR_OPTIONS.map((color) => (
                      <button
                        key={color.value}
                        onClick={() => setOptions({ ...options, fontColor: color.value })}
                        className={`
                          p-2 rounded-lg border-2 text-xs font-medium transition-all
                          ${options.fontColor === color.value
                            ? 'border-amber-400 ring-2 ring-amber-400/30'
                            : 'border-gray-200 hover:border-gray-300'
                          }
                        `}
                      >
                        <div 
                          className={`w-full h-6 rounded mb-1 ${color.bg} border border-gray-200`}
                          style={{ backgroundColor: color.value }}
                        />
                        {color.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* 描边颜色 */}
                <div className="space-y-2">
                  <Label className="text-sm font-medium">描边颜色</Label>
                  <div className="flex gap-2">
                    <button
                      onClick={() => setOptions({ ...options, strokeColor: '#000000' })}
                      className={`
                        w-10 h-10 rounded-lg border-2 transition-all
                        ${options.strokeColor === '#000000' ? 'border-amber-400 ring-2 ring-amber-400/30' : 'border-gray-200'}
                      `}
                      style={{ backgroundColor: '#000000' }}
                    />
                    <button
                      onClick={() => setOptions({ ...options, strokeColor: '#FFFFFF' })}
                      className={`
                        w-10 h-10 rounded-lg border-2 transition-all
                        ${options.strokeColor === '#FFFFFF' ? 'border-amber-400 ring-2 ring-amber-400/30' : 'border-gray-200'}
                      `}
                      style={{ backgroundColor: '#FFFFFF' }}
                    />
                  </div>
                </div>
              </TabsContent>

              <TabsContent value="position" className="space-y-4 mt-4">
                <div className="space-y-2">
                  <Label className="text-sm font-medium">文字位置</Label>
                  <div className="space-y-2">
                    {POSITION_OPTIONS.map((pos) => (
                      <button
                        key={pos.value}
                        onClick={() => setOptions({ ...options, position: pos.value as any })}
                        className={`
                          w-full p-3 rounded-lg border-2 text-left transition-all
                          ${options.position === pos.value
                            ? 'border-amber-400 bg-amber-50'
                            : 'border-gray-200 hover:border-gray-300'
                          }
                        `}
                      >
                        {pos.label}
                      </button>
                    ))}
                  </div>
                </div>
              </TabsContent>
            </Tabs>
          </div>
        </div>

        {/* 中间预览区 */}
        <div className="flex-1 bg-gray-100 flex items-center justify-center p-8 overflow-auto">
          <div className="relative max-w-full max-h-full">
            {previewImage ? (
              <img
                src={previewImage}
                alt="预览"
                className="max-w-full max-h-[calc(100vh-200px)] object-contain rounded-lg shadow-xl"
              />
            ) : currentPage?.generatedImage ? (
              <div className="flex flex-col items-center justify-center text-gray-400">
                <ImageIcon className="w-16 h-16 mb-4" />
                <p>点击"应用到所有页面"生成带文字的版本</p>
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center text-gray-400">
                <ImageIcon className="w-16 h-16 mb-4" />
                <p>图片未生成</p>
              </div>
            )}
          </div>
        </div>

        {/* 右侧页面列表 */}
        <div className="w-64 border-l bg-gray-50 flex flex-col">
          <ScrollArea className="flex-1">
            <div className="p-4 space-y-2">
              {script.pages.map((page: StoryPage) => (
                <button
                  key={page.pageNumber}
                  onClick={() => setCurrentPreview(page.pageNumber)}
                  className={`
                    w-full p-2 rounded-lg text-left transition-all
                    ${currentPreview === page.pageNumber
                      ? 'bg-amber-100 border-2 border-amber-400'
                      : 'bg-white border-2 border-transparent hover:bg-gray-100'
                    }
                  `}
                >
                  <div className="flex items-center gap-2">
                    {page.generatedImage ? (
                      <img
                        src={page.generatedImage}
                        alt={`第 ${page.pageNumber} 页`}
                        className="w-12 h-12 object-cover rounded"
                      />
                    ) : (
                      <div className="w-12 h-12 bg-gray-200 rounded flex items-center justify-center">
                        <ImageIcon className="w-5 h-5 text-gray-400" />
                      </div>
                    )}
                    <div className="flex-1 min-w-0">
                      <div className="font-medium text-sm">第 {page.pageNumber} 页</div>
                      <div className="text-xs text-gray-500 truncate">
                        {page.textContent.slice(0, 15)}...
                      </div>
                    </div>
                    {page.finalImage && (
                      <div className="w-5 h-5 bg-green-500 text-white rounded-full flex items-center justify-center">
                        <Check className="w-3 h-3" />
                      </div>
                    )}
                  </div>
                </button>
              ))}
            </div>
          </ScrollArea>
        </div>
      </div>

      {/* 处理进度对话框 */}
      <Dialog open={isProcessing}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>正在处理文字叠加</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="flex items-center justify-center py-4">
              <div className="w-16 h-16 border-4 border-amber-200 border-t-amber-500 rounded-full animate-spin" />
            </div>
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span>进度</span>
                <span>{processingProgress}%</span>
              </div>
              <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
                <div 
                  className="h-full bg-amber-500 transition-all duration-300"
                  style={{ width: `${processingProgress}%` }}
                />
              </div>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* 导出对话框 */}
      <Dialog open={showExportDialog}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>正在打包下载</DialogTitle>
          </DialogHeader>
          <div className="flex flex-col items-center justify-center py-8">
            <div className="w-16 h-16 border-4 border-blue-200 border-t-blue-500 rounded-full animate-spin mb-4" />
            <p className="text-gray-600">正在生成 ZIP 文件...</p>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
