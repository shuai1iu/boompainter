import { useState, useRef, useCallback, useEffect } from 'react';
import { 
  Sparkles, 
  Upload, 
  X, 
  Image as ImageIcon,
  BookOpen,
  Palette,
  Settings2,
  Wand2,
  AlertCircle
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Card, CardContent } from '@/components/ui/card';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { useStoryStore } from '@/store/useStoryStore';
import { ART_STYLES, PAGE_COUNT_OPTIONS, PAGE_SIZE_OPTIONS } from '@/types';
import { generateStoryScript, checkAPIStatus } from '@/services/api';
import { toast } from 'sonner';

const EXAMPLE_IDEAS = [
  '一只害怕黑暗的小兔子，在萤火虫朋友的帮助下克服恐惧的故事',
  '小男孩第一次去幼儿园的经历',
  '小猫咪寻找丢失的毛线球的冒险',
  '一只想要飞上天空的小乌龟',
  '小熊学会分享蜂蜜的故事'
];

export function InputSection() {
  const {
    storyIdea,
    referenceImages,
    pageConfig,
    setStoryIdea,
    addReferenceImage,
    removeReferenceImage,
    setPageConfig,
    setScript,
    setCurrentStep,
    setIsGeneratingScript
  } = useStoryStore();

  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [apiStatus, setApiStatus] = useState<{ configured: boolean; message: string } | null>(null);

  // 检查 API 状态
  useEffect(() => {
    checkAPIStatus().then(setApiStatus).catch(() => {
      setApiStatus({ configured: false, message: '无法连接到 API 服务' });
    });
  }, []);

  const handleRandomIdea = () => {
    const randomIdea = EXAMPLE_IDEAS[Math.floor(Math.random() * EXAMPLE_IDEAS.length)];
    setStoryIdea(randomIdea);
  };

  const handleFileSelect = useCallback((files: FileList | null) => {
    if (!files) return;
    
    Array.from(files).forEach(file => {
      if (!file.type.startsWith('image/')) {
        toast.error(`${file.name} 不是有效的图片文件`);
        return;
      }
      
      if (referenceImages.length >= 5) {
        toast.error('最多只能上传 5 张参考图');
        return;
      }

      const reader = new FileReader();
      reader.onload = (e) => {
        const result = e.target?.result as string;
        if (result) {
          addReferenceImage(result);
        }
      };
      reader.readAsDataURL(file);
    });
  }, [referenceImages.length, addReferenceImage]);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    handleFileSelect(e.dataTransfer.files);
  }, [handleFileSelect]);

  const handleGenerate = async () => {
    if (!storyIdea.trim()) {
      toast.error('请输入故事创意');
      return;
    }

    if (!apiStatus?.configured) {
      toast.error('API 服务未配置，请检查后端服务');
      return;
    }

    setIsGeneratingScript(true);
    
    try {
      const script = await generateStoryScript(storyIdea, pageConfig);
      setScript(script);
      setCurrentStep('script');
      toast.success('分镜脚本生成成功！');
    } catch (error) {
      toast.error(error instanceof Error ? error.message : '生成失败，请重试');
    } finally {
      setIsGeneratingScript(false);
    }
  };

  return (
    <div className="w-full max-w-4xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500 py-8 px-4">
      {/* 标题区域 */}
      <div className="text-center space-y-3">
        <div className="inline-flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-amber-100 to-orange-100 rounded-full text-amber-700 text-sm font-medium">
          <Sparkles className="w-4 h-4" />
          <span>AI 驱动的儿童绘本创作工具</span>
        </div>
        <h1 className="text-4xl md:text-5xl font-bold bg-gradient-to-r from-amber-600 via-orange-500 to-pink-500 bg-clip-text text-transparent">
          创造属于你的绘本故事
        </h1>
        <p className="text-gray-600 text-lg max-w-2xl mx-auto">
          只需输入一个简单的故事想法，AI 将为你生成完整的绘本分镜、文案和配图
        </p>
      </div>

      {/* API 状态警告 */}
      {apiStatus && !apiStatus.configured && (
        <Alert variant="destructive" className="bg-red-50 border-red-200">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>
            {apiStatus.message}。如果您是开发者，请参考 AI_STUDIO_GUIDE.md 配置后端服务。
          </AlertDescription>
        </Alert>
      )}

      {/* 故事创意输入 */}
      <Card className="border-2 border-amber-100 shadow-lg shadow-amber-100/50">
        <CardContent className="p-6 space-y-4">
          <div className="flex items-center justify-between">
            <Label htmlFor="story-idea" className="text-lg font-semibold flex items-center gap-2">
              <BookOpen className="w-5 h-5 text-amber-500" />
              故事创意
            </Label>
            <Button
              variant="ghost"
              size="sm"
              onClick={handleRandomIdea}
              className="text-amber-600 hover:text-amber-700 hover:bg-amber-50"
            >
              <Sparkles className="w-4 h-4 mr-1" />
              随机灵感
            </Button>
          </div>
          <Textarea
            id="story-idea"
            placeholder="例如：一只害怕黑暗的小兔子，在萤火虫朋友的帮助下克服恐惧的故事..."
            value={storyIdea}
            onChange={(e) => setStoryIdea(e.target.value)}
            className="min-h-[120px] text-base resize-none border-amber-200 focus:border-amber-400 focus:ring-amber-400/20"
          />
          <div className="flex justify-between text-sm text-gray-500">
            <span>建议 20-500 字</span>
            <span>{storyIdea.length} / 2000</span>
          </div>
        </CardContent>
      </Card>

      {/* 参考图上传 */}
      <Card className="border-2 border-blue-100 shadow-lg shadow-blue-100/50">
        <CardContent className="p-6 space-y-4">
          <Label className="text-lg font-semibold flex items-center gap-2">
            <ImageIcon className="w-5 h-5 text-blue-500" />
            参考图 (可选)
          </Label>
          <p className="text-sm text-gray-500">
            上传参考图可以固定角色形象，保持全书风格一致性。最多 5 张。
          </p>
          
          <div
            onClick={() => fileInputRef.current?.click()}
            onDrop={handleDrop}
            onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
            onDragLeave={() => setIsDragging(false)}
            className={`
              border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition-all
              ${isDragging 
                ? 'border-blue-400 bg-blue-50' 
                : 'border-gray-300 hover:border-blue-300 hover:bg-gray-50'
              }
            `}
          >
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              multiple
              className="hidden"
              onChange={(e) => handleFileSelect(e.target.files)}
            />
            <Upload className="w-10 h-10 mx-auto text-gray-400 mb-3" />
            <p className="text-gray-600 font-medium">点击或拖拽上传图片</p>
            <p className="text-sm text-gray-400 mt-1">支持 JPG、PNG、WEBP 格式</p>
          </div>

          {/* 已上传图片预览 */}
          {referenceImages.length > 0 && (
            <div className="flex flex-wrap gap-3 mt-4">
              {referenceImages.map((img: string, index: number) => (
                <div key={index} className="relative group">
                  <img
                    src={img}
                    alt={`参考图 ${index + 1}`}
                    className="w-20 h-20 object-cover rounded-lg border-2 border-gray-200"
                  />
                  <button
                    onClick={() => removeReferenceImage(index)}
                    className="absolute -top-2 -right-2 w-6 h-6 bg-red-500 text-white rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity shadow-md"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* 生成参数配置 */}
      <Card className="border-2 border-purple-100 shadow-lg shadow-purple-100/50">
        <CardContent className="p-6 space-y-6">
          <Label className="text-lg font-semibold flex items-center gap-2">
            <Settings2 className="w-5 h-5 text-purple-500" />
            生成参数
          </Label>

          {/* 页数选择 */}
          <div className="space-y-3">
            <div className="flex justify-between items-center">
              <Label className="text-gray-700">绘本页数</Label>
              <span className="text-purple-600 font-semibold">{pageConfig.pageCount} 页</span>
            </div>
            <div className="flex gap-2 flex-wrap">
              {PAGE_COUNT_OPTIONS.map((count) => (
                <button
                  key={count}
                  onClick={() => setPageConfig({ pageCount: count })}
                  className={`
                    px-4 py-2 rounded-lg font-medium transition-all
                    ${pageConfig.pageCount === count
                      ? 'bg-purple-500 text-white shadow-md shadow-purple-500/30'
                      : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                    }
                  `}
                >
                  {count} 页
                </button>
              ))}
            </div>
          </div>

          {/* 尺寸选择 */}
          <div className="space-y-3">
            <Label className="text-gray-700">页面尺寸</Label>
            <Select
              value={pageConfig.pageSize}
              onValueChange={(value) => setPageConfig({ pageSize: value as any })}
            >
              <SelectTrigger className="w-full">
                <SelectValue placeholder="选择尺寸" />
              </SelectTrigger>
              <SelectContent>
                {PAGE_SIZE_OPTIONS.map((size) => (
                  <SelectItem key={size.value} value={size.value}>
                    {size.label} ({size.width}×{size.height}px)
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* 画风选择 */}
          <div className="space-y-3">
            <Label className="text-gray-700 flex items-center gap-2">
              <Palette className="w-4 h-4" />
              艺术风格
            </Label>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {ART_STYLES.map((style) => (
                <button
                  key={style.id}
                  onClick={() => setPageConfig({ artStyle: style.id })}
                  className={`
                    p-4 rounded-xl border-2 text-left transition-all
                    ${pageConfig.artStyle === style.id
                      ? 'border-amber-400 bg-amber-50 shadow-md shadow-amber-400/20'
                      : 'border-gray-200 hover:border-amber-200 hover:bg-gray-50'
                    }
                  `}
                >
                  <div className="text-2xl mb-2">{style.emoji}</div>
                  <div className="font-semibold text-gray-800">{style.name}</div>
                  <div className="text-xs text-gray-500 mt-1">{style.description}</div>
                </button>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* 生成按钮 */}
      <div className="flex justify-center pt-4">
        <Button
          size="lg"
          onClick={handleGenerate}
          disabled={!storyIdea.trim() || !apiStatus?.configured}
          className="bg-gradient-to-r from-amber-500 via-orange-500 to-pink-500 hover:from-amber-600 hover:via-orange-600 hover:to-pink-600 text-white px-12 py-6 text-lg font-semibold rounded-full shadow-lg shadow-orange-500/30 hover:shadow-xl hover:shadow-orange-500/40 transition-all hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100"
        >
          <Wand2 className="w-5 h-5 mr-2" />
          开始创作
        </Button>
      </div>
    </div>
  );
}
