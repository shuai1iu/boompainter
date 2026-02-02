import JSZip from 'jszip';
import type { StoryScript } from '@/types';

/**
 * 在 Canvas 上叠加文字到图片
 */
export async function overlayTextOnImage(
  imageUrl: string,
  text: string,
  options?: {
    fontSize?: number;
    fontColor?: string;
    position?: 'bottom-center' | 'top-center' | 'center';
    strokeColor?: string;
    strokeWidth?: number;
  }
): Promise<string> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    
    img.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = img.width;
      canvas.height = img.height;
      
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        reject(new Error('无法创建 canvas 上下文'));
        return;
      }
      
      // 绘制原图
      ctx.drawImage(img, 0, 0);
      
      // 文字样式
      const fontSize = options?.fontSize || Math.min(img.width / 15, 60);
      const fontColor = options?.fontColor || '#FFFFFF';
      const strokeColor = options?.strokeColor || '#000000';
      const strokeWidth = options?.strokeWidth || 4;
      const position = options?.position || 'bottom-center';
      
      ctx.font = `bold ${fontSize}px "Noto Sans SC", "Microsoft YaHei", sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      
      // 计算文字位置
      const x = img.width / 2;
      let y: number;
      
      switch (position) {
        case 'top-center':
          y = img.height * 0.15;
          break;
        case 'center':
          y = img.height / 2;
          break;
        case 'bottom-center':
        default:
          y = img.height * 0.85;
          break;
      }
      
      // 处理多行文字
      const lines = text.split('\n');
      const lineHeight = fontSize * 1.4;
      const totalHeight = lines.length * lineHeight;
      const startY = y - totalHeight / 2 + lineHeight / 2;
      
      // 绘制文字（描边 + 填充）
      lines.forEach((line, index) => {
        const lineY = startY + index * lineHeight;
        
        // 描边
        ctx.strokeStyle = strokeColor;
        ctx.lineWidth = strokeWidth;
        ctx.strokeText(line, x, lineY);
        
        // 填充
        ctx.fillStyle = fontColor;
        ctx.fillText(line, x, lineY);
      });
      
      // 返回 base64 数据
      resolve(canvas.toDataURL('image/png', 0.95));
    };
    
    img.onerror = () => {
      reject(new Error('加载图片失败'));
    };
    
    img.src = imageUrl;
  });
}

/**
 * 生成 ZIP 文件
 */
export async function generateZip(
  script: StoryScript
): Promise<Blob> {
  const zip = new JSZip();
  const folderName = script.title.replace(/[^\w\s]/g, '').replace(/\s+/g, '_') || 'story';
  const folder = zip.folder(folderName);
  
  if (!folder) {
    throw new Error('创建 ZIP 文件夹失败');
  }
  
  // 添加元数据
  const metadata = {
    title: script.title,
    createdAt: new Date().toISOString(),
    pages: script.pages.map(p => ({
      pageNumber: p.pageNumber,
      sceneType: p.sceneType,
      textContent: p.textContent,
      imagePrompt: p.imagePrompt
    }))
  };
  folder.file('metadata.json', JSON.stringify(metadata, null, 2));
  
  // 添加图片
  for (const page of script.pages) {
    if (page.finalImage) {
      try {
        // 从 base64 或 URL 获取图片数据
        let imageData: Blob;
        
        if (page.finalImage.startsWith('data:')) {
          // base64 格式
          const base64Data = page.finalImage.split(',')[1];
          const byteCharacters = atob(base64Data);
          const byteNumbers = new Array(byteCharacters.length);
          for (let i = 0; i < byteCharacters.length; i++) {
            byteNumbers[i] = byteCharacters.charCodeAt(i);
          }
          const byteArray = new Uint8Array(byteNumbers);
          imageData = new Blob([byteArray], { type: 'image/png' });
        } else {
          // URL 格式，需要下载
          const response = await fetch(page.finalImage);
          imageData = await response.blob();
        }
        
        const fileName = page.sceneType === 'cover' 
          ? '封面.png' 
          : page.sceneType === 'back-cover'
          ? '封底.png'
          : `${String(page.pageNumber).padStart(2, '0')}_${getSceneTypeLabel(page.sceneType)}.png`;
        
        folder.file(fileName, imageData);
      } catch (error) {
        console.error(`添加第 ${page.pageNumber} 页图片失败:`, error);
      }
    }
  }
  
  // 生成 ZIP
  return zip.generateAsync({ type: 'blob' });
}

function getSceneTypeLabel(sceneType: string): string {
  const labels: Record<string, string> = {
    'cover': '封面',
    'opening': '开场',
    'development': '发展',
    'climax': '高潮',
    'ending': '结局',
    'back-cover': '封底'
  };
  return labels[sceneType] || '页面';
}

/**
 * 下载文件
 */
export function downloadFile(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
