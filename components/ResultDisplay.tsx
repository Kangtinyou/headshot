
import React, { useCallback, useState } from 'react';
import { DownloadIcon, MagicIcon, ResetIcon, LoadingIcon } from './Icon';

interface ResultDisplayProps {
  originalImage: string;
  generatedImage: string;
  transparentImage: string | null;
  onRemoveBackground: () => void;
  isRemovingBg: boolean;
  onReset: () => void;
}

const downloadImage = (base64Image: string, filename: string, targetWidth: number, targetHeight: number, format: 'jpeg' | 'png') => {
    const img = new Image();
    img.src = base64Image;
    img.onload = () => {
        const canvas = document.createElement('canvas');
        canvas.width = targetWidth;
        canvas.height = targetHeight;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;
        
        if (format === 'jpeg') {
            ctx.fillStyle = '#FFFFFF'; // Set white background for JPG
            ctx.fillRect(0, 0, targetWidth, targetHeight);
        }

        ctx.drawImage(img, 0, 0, targetWidth, targetHeight);
        
        const link = document.createElement('a');
        link.download = filename;
        link.href = canvas.toDataURL(`image/${format}`, format === 'jpeg' ? 0.95 : undefined);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };
};

export const ResultDisplay: React.FC<ResultDisplayProps> = ({
  generatedImage,
  transparentImage,
  onRemoveBackground,
  isRemovingBg,
  onReset,
}) => {
  const [downloadFormat, setDownloadFormat] = useState<'jpeg' | 'png'>('jpeg');
  const [downloadSize, setDownloadSize] = useState<'large' | 'small'>('large');

  const handleDownload = useCallback(() => {
    if (downloadFormat === 'png' && !transparentImage) {
        if (!isRemovingBg) {
            onRemoveBackground();
        }
        return; 
    }

    const imageToDownload = downloadFormat === 'png' && transparentImage ? transparentImage : generatedImage;
    const [width, height] = downloadSize === 'large' ? [3000, 4000] : [1024, 1024];
    const filename = `ai-headshot-${downloadSize}.${downloadFormat}`;
    downloadImage(imageToDownload, filename, width, height, downloadFormat);

  }, [generatedImage, transparentImage, downloadFormat, downloadSize, isRemovingBg, onRemoveBackground]);

  const isPreparingPng = downloadFormat === 'png' && !transparentImage && isRemovingBg;
  
  const getButtonContent = () => {
      if (isPreparingPng) {
          return <><LoadingIcon className="w-5 h-5 mr-2" /> Processing...</>;
      }
      if (downloadFormat === 'png' && !transparentImage) {
          return <><MagicIcon className="w-5 h-5 mr-2" /> Prepare Transparent PNG</>;
      }
      return <><DownloadIcon className="w-5 h-5 mr-2" /> Download</>;
  };

  return (
    <div className="p-8 md:p-12">
      <div className="relative text-center">
        <h2 className="text-2xl font-semibold text-neutral-100">Step 3: Your New Headshot!</h2>
      </div>

      <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-8 items-start">
        <div className="flex flex-col items-center">
            <h3 className="text-lg font-medium text-neutral-100 mb-4">Generated Result</h3>
            <div className="relative w-full max-w-sm aspect-[3/4]">
              <img src={transparentImage || generatedImage} alt="Generated headshot" className="rounded-lg shadow-2xl w-full h-full object-cover" />
              {transparentImage && <div className="absolute inset-0 rounded-lg bg-cover" style={{backgroundImage: 'url("data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABAAAAAQCAYAAAAf8/9hAAAAAXNSR0IArs4c6QAAAC1JREFUOE9jZGBgEGHAD97/D0AnioLmbgAC8EDGyMjuA8S8HwA/wfj/gYgUCv0SAHqmY2Qh1o4hAAAAAElFTkSuQmCC")'}}></div>}
            </div>
        </div>

        <div className="flex flex-col space-y-8">
          <div>
            <h3 className="text-lg font-medium text-neutral-100 mb-4">Download Options</h3>
            <div className="grid grid-cols-2 gap-4 mb-4">
              <div>
                <label htmlFor="format-select" className="block text-sm font-medium text-neutral-300 mb-1">Format</label>
                <select 
                  id="format-select"
                  value={downloadFormat}
                  onChange={(e) => setDownloadFormat(e.target.value as 'jpeg' | 'png')}
                  className="w-full bg-neutral-700 border-neutral-600 text-white rounded-md p-2"
                >
                  <option value="jpeg">JPG</option>
                  <option value="png">PNG (Transparent)</option>
                </select>
              </div>
              <div>
                <label htmlFor="size-select" className="block text-sm font-medium text-neutral-300 mb-1">Size</label>
                <select 
                  id="size-select"
                  value={downloadSize}
                  onChange={(e) => setDownloadSize(e.target.value as 'large' | 'small')}
                  className="w-full bg-neutral-700 border-neutral-600 text-white rounded-md p-2"
                >
                  <option value="large">Large (3:4)</option>
                  <option value="small">Small (1:1)</option>
                </select>
              </div>
            </div>
            <button
                onClick={handleDownload}
                disabled={isPreparingPng}
                className="flex items-center justify-center w-full px-4 py-3 bg-brand-primary text-white font-semibold rounded-lg hover:bg-brand-primary/80 transition-colors disabled:bg-neutral-600 disabled:cursor-not-allowed"
            >
                {getButtonContent()}
            </button>
             {downloadFormat === 'png' && !transparentImage && !isRemovingBg && (
                <p className="text-xs text-neutral-400 mt-2 text-center">First click will process the image to remove the background.</p>
            )}
          </div>
          
          <div>
            <button onClick={onReset} className="flex items-center justify-center w-full px-4 py-3 bg-neutral-700/50 text-neutral-200 font-semibold rounded-lg hover:bg-neutral-700 transition-colors">
                <ResetIcon className="w-5 h-5 mr-2" /> Start Over
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
