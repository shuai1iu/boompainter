import { useState } from 'react';
import { 
  Edit2, 
  RefreshCw, 
  Check,
  Wand2
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Card, CardContent } from '@/components/ui/card';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { useStoryStore } from '@/store/useStoryStore';
import { regeneratePage } from '@/services/api';
import type { StoryPage } from '@/types';
import { toast } from 'sonner';

export function ScriptPreviewSection() {
  const {
    script,
    pageConfig,
    storyIdea,
    currentEditingPage,
    setCurrentEditingPage,
    updatePage,
    setCurrentStep
  } = useStoryStore();

  const [editingField, setEditingField] = useState<'description' | 'text' | 'prompt' | null>(null);
  const [editValue, setEditValue] = useState('');
  const [isRegenerating, setIsRegenerating] = useState(false);
  const [showRegenerateDialog, setShowRegenerateDialog] = useState(false);
  const [regenerateFeedback, setRegenerateFeedback] = useState('');

  if (!script) return null;

  const currentPage = script.pages.find((p: StoryPage) => p.pageNumber === currentEditingPage);
  if (!currentPage) return null;

  const handleStartEdit = (field: 'description' | 'text' | 'prompt') => {
    setEditingField(field);
    setEditValue(
      field === 'description' ? currentPage.sceneDescription :
      field === 'text' ? currentPage.textContent :
      currentPage.imagePrompt
    );
  };

  const handleSaveEdit = () => {
    if (!editingField) return;
    
    const updates: Partial<StoryPage> = {};
    if (editingField === 'description') updates.sceneDescription = editValue;
    if (editingField === 'text') updates.textContent = editValue;
    if (editingField === 'prompt') updates.imagePrompt = editValue;
    
    updatePage(currentEditingPage, updates);
    setEditingField(null);
    toast.success('修改已保存');
  };

  const handleRegenerate = async () => {
    setIsRegenerating(true);
    setShowRegenerateDialog(false);
    
    try {
      const newContent = await regeneratePage(
        storyIdea,
        pageConfig,
        {
          pageNumber: currentPage.pageNumber,
          sceneType: currentPage.sceneType,
          sceneDescription: currentPage.sceneDescription,
          textContent: currentPage.textContent
        },
        regenerateFeedback || undefined
      );
      
      updatePage(currentEditingPage, newContent);
      toast.success('页面重新生成成功');
      setRegenerateFeedback('');
    } catch (error) {
      toast.error(error instanceof Error ? error.message : '重新生成失败');
    } finally {
      setIsRegenerating(false);
    }
  };

  const handleProceedToGeneration = () => {
    setCurrentStep('generating');
  };

  const getSceneTypeLabel = (type: string) => {
    const labels: Record<string, string> = {
      'cover': '封面',
      'opening': '开场',
      'development': '发展',
      'climax': '高潮',
      'ending': '结局',
      'back-cover': '封底'
    };
    return labels[type] || type;
  };

  return (
    <div className="w-full h-[calc(100vh-80px)] flex flex-col">
      {/* 头部 */}
      <div className="flex items-center justify-between px-6 py-4 border-b bg-white">
        <div>
          <h2 className="text-xl font-bold text-gray-800">{script.title}</h2>
          <p className="text-sm text-gray-500">分镜预览与编辑 - 共 {script.pages.length} 页</p>
        </div>
        <Button
          onClick={handleProceedToGeneration}
          className="bg-gradient-to-r from-green-500 to-emerald-500 hover:from-green-600 hover:to-emerald-600 text-white"
        >
          <Check className="w-4 h-4 mr-2" />
          确认生成图片
        </Button>
      </div>

      {/* 主内容区 */}
      <div className="flex-1 flex overflow-hidden">
        {/* 左侧缩略图列表 */}
        <div className="w-64 border-r bg-gray-50 flex flex-col">
          <ScrollArea className="flex-1">
            <div className="p-4 space-y-2">
              {script.pages.map((page: StoryPage) => (
                <button
                  key={page.pageNumber}
                  onClick={() => setCurrentEditingPage(page.pageNumber)}
                  className={`
                    w-full p-3 rounded-lg text-left transition-all
                    ${currentEditingPage === page.pageNumber
                      ? 'bg-amber-100 border-2 border-amber-400'
                      : 'bg-white border-2 border-transparent hover:bg-gray-100'
                    }
                  `}
                >
                  <div className="flex items-center gap-3">
                    <div className={`
                      w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold
                      ${currentEditingPage === page.pageNumber
                        ? 'bg-amber-500 text-white'
                        : 'bg-gray-200 text-gray-600'
                      }
                    `}>
                      {page.pageNumber}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="font-medium text-sm truncate">
                        {getSceneTypeLabel(page.sceneType)}
                      </div>
                      <div className="text-xs text-gray-500 truncate">
                        {page.textContent.slice(0, 20)}...
                      </div>
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </ScrollArea>
        </div>

        {/* 右侧详情编辑区 */}
        <div className="flex-1 overflow-auto p-6">
          <div className="max-w-3xl mx-auto space-y-6">
            {/* 页面标题 */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <span className="text-3xl font-bold text-gray-300">#{currentPage.pageNumber}</span>
                <span className="px-3 py-1 bg-amber-100 text-amber-700 rounded-full text-sm font-medium">
                  {getSceneTypeLabel(currentPage.sceneType)}
                </span>
              </div>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setShowRegenerateDialog(true)}
                  disabled={isRegenerating}
                >
                  <RefreshCw className={`w-4 h-4 mr-2 ${isRegenerating ? 'animate-spin' : ''}`} />
                  重新生成
                </Button>
              </div>
            </div>

            {/* 场景描述 */}
            <Card>
              <CardContent className="p-4">
                <div className="flex items-center justify-between mb-3">
                  <Label className="font-semibold text-gray-700">场景描述</Label>
                  {editingField !== 'description' && (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleStartEdit('description')}
                    >
                      <Edit2 className="w-4 h-4 mr-1" />
                      编辑
                    </Button>
                  )}
                </div>
                {editingField === 'description' ? (
                  <div className="space-y-3">
                    <Textarea
                      value={editValue}
                      onChange={(e) => setEditValue(e.target.value)}
                      className="min-h-[100px]"
                    />
                    <div className="flex gap-2">
                      <Button size="sm" onClick={handleSaveEdit}>
                        <Check className="w-4 h-4 mr-1" />
                        保存
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => setEditingField(null)}
                      >
                        取消
                      </Button>
                    </div>
                  </div>
                ) : (
                  <p className="text-gray-600">{currentPage.sceneDescription}</p>
                )}
              </CardContent>
            </Card>

            {/* 文案内容 */}
            <Card>
              <CardContent className="p-4">
                <div className="flex items-center justify-between mb-3">
                  <Label className="font-semibold text-gray-700">页面文案</Label>
                  {editingField !== 'text' && (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleStartEdit('text')}
                    >
                      <Edit2 className="w-4 h-4 mr-1" />
                      编辑
                    </Button>
                  )}
                </div>
                {editingField === 'text' ? (
                  <div className="space-y-3">
                    <Textarea
                      value={editValue}
                      onChange={(e) => setEditValue(e.target.value)}
                      className="min-h-[100px]"
                    />
                    <div className="flex gap-2">
                      <Button size="sm" onClick={handleSaveEdit}>
                        <Check className="w-4 h-4 mr-1" />
                        保存
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => setEditingField(null)}
                      >
                        取消
                      </Button>
                    </div>
                  </div>
                ) : (
                  <p className="text-gray-600 text-lg leading-relaxed">{currentPage.textContent}</p>
                )}
              </CardContent>
            </Card>

            {/* 图像提示词 */}
            <Card className="bg-gray-50 border-gray-200">
              <CardContent className="p-4">
                <div className="flex items-center justify-between mb-3">
                  <Label className="font-semibold text-gray-700 flex items-center gap-2">
                    <Wand2 className="w-4 h-4" />
                    图像生成提示词
                  </Label>
                  {editingField !== 'prompt' && (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleStartEdit('prompt')}
                    >
                      <Edit2 className="w-4 h-4 mr-1" />
                      编辑
                    </Button>
                  )}
                </div>
                {editingField === 'prompt' ? (
                  <div className="space-y-3">
                    <Textarea
                      value={editValue}
                      onChange={(e) => setEditValue(e.target.value)}
                      className="min-h-[150px] font-mono text-sm"
                    />
                    <div className="flex gap-2">
                      <Button size="sm" onClick={handleSaveEdit}>
                        <Check className="w-4 h-4 mr-1" />
                        保存
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => setEditingField(null)}
                      >
                        取消
                      </Button>
                    </div>
                  </div>
                ) : (
                  <p className="text-gray-500 font-mono text-sm leading-relaxed">
                    {currentPage.imagePrompt}
                  </p>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>

      {/* 重新生成对话框 */}
      <Dialog open={showRegenerateDialog} onOpenChange={setShowRegenerateDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>重新生成第 {currentPage.pageNumber} 页</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <p className="text-gray-600">
              您可以提供修改意见，帮助 AI 生成更符合期望的内容。
            </p>
            <Textarea
              placeholder="例如：希望场景更加温馨，增加更多细节..."
              value={regenerateFeedback}
              onChange={(e) => setRegenerateFeedback(e.target.value)}
              className="min-h-[100px]"
            />
            <div className="flex gap-2 justify-end">
              <Button variant="outline" onClick={() => setShowRegenerateDialog(false)}>
                取消
              </Button>
              <Button onClick={handleRegenerate} disabled={isRegenerating}>
                <RefreshCw className={`w-4 h-4 mr-2 ${isRegenerating ? 'animate-spin' : ''}`} />
                重新生成
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
