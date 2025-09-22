
import React, { useState, useCallback } from 'react';
import { UploadIcon } from './Icon';

interface ImageUploaderProps {
  onImageUpload: (base64Image: string) => void;
  uploadedImage: string | null;
  onClearImage: () => void;
}

export const ImageUploader: React.FC<ImageUploaderProps> = ({ onImageUpload, uploadedImage, onClearImage }) => {
  const [dragging, setDragging] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleFile = useCallback((file: File | null) => {
    if (!file) return;

    if (!['image/jpeg', 'image/png'].includes(file.type)) {
      setError('Invalid file type. Please upload a JPG or PNG.');
      return;
    }
    if (file.size > 15 * 1024 * 1024) { // 15MB
      setError('File is too large. Maximum size is 15MB.');
      return;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
      const base64 = e.target?.result as string;
      const img = new Image();
      img.src = base64;
      img.onload = () => {
        if (img.width < 512 || img.height < 512) {
          setError('Image resolution is too low. Please use an image that is at least 512x512px.');
        } else {
          setError(null);
          onImageUpload(base64);
        }
      };
    };
    reader.onerror = () => {
        setError('Failed to read the file.');
    };
    reader.readAsDataURL(file);
  }, [onImageUpload]);

  const handleDragEnter = (e: React.DragEvent<HTMLLabelElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent<HTMLLabelElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setDragging(false);
  };

  const handleDragOver = (e: React.DragEvent<HTMLLabelElement>) => {
    e.preventDefault();
    e.stopPropagation();
  };

  const handleDrop = (e: React.DragEvent<HTMLLabelElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      handleFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      handleFile(e.target.files[0]);
    }
  };

  if (uploadedImage) {
    return (
      <div className="relative max-w-sm mx-auto group aspect-[3/4]">
        <img src={uploadedImage} alt="Uploaded photo" className="rounded-lg w-full h-full object-cover" />
        <div className="absolute inset-0 bg-black/60 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity rounded-lg">
          <button onClick={onClearImage} className="px-4 py-2 bg-white/20 text-white rounded-lg hover:bg-white/30 backdrop-blur-sm">
            Change Photo
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-sm mx-auto">
      <label
        htmlFor="file-upload"
        onDragEnter={handleDragEnter}
        onDragLeave={handleDragLeave}
        onDragOver={handleDragOver}
        onDrop={handleDrop}
        className={`flex justify-center w-full h-96 px-6 pt-5 pb-6 border-2 ${dragging ? 'border-brand-primary' : 'border-neutral-700'} border-dashed rounded-md transition-colors duration-200 cursor-pointer bg-neutral-900/50 hover:border-brand-primary/70`}
      >
        <div className="space-y-1 text-center self-center">
          <UploadIcon className="mx-auto h-12 w-12 text-neutral-500" />
          <div className="flex text-sm text-neutral-200">
            <span className="relative rounded-md font-medium text-brand-primary focus-within:outline-none focus-within:ring-2 focus-within:ring-offset-2 focus-within:ring-indigo-500">
              Upload a file
            </span>
            <p className="pl-1">or drag and drop</p>
          </div>
          <p className="text-xs text-neutral-500">PNG, JPG up to 15MB. Min 512x512px.</p>
        </div>
        <input id="file-upload" name="file-upload" type="file" className="sr-only" accept="image/png, image/jpeg" onChange={handleFileChange} />
      </label>
      {error && <p className="mt-2 text-sm text-red-400 text-center">{error}</p>}
    </div>
  );
};
