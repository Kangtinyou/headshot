
import React, { useState, useCallback } from 'react';
import { Header } from './components/Header';
import { ImageUploader } from './components/ImageUploader';
import { TemplateSelector } from './components/TemplateSelector';
import { ResultDisplay } from './components/ResultDisplay';
import { LoadingSpinner } from './components/LoadingSpinner';
import type { Template } from './types';
import { generateHeadshot, removeBackground } from './services/geminiService';

export enum AppStep {
  SELECTION,
  GENERATING,
  RESULT,
}

const App: React.FC = () => {
  const [step, setStep] = useState<AppStep>(AppStep.SELECTION);
  const [uploadedImage, setUploadedImage] = useState<string | null>(null);
  const [selectedTemplate, setSelectedTemplate] = useState<Template | null>(null);
  const [generatedImage, setGeneratedImage] = useState<string | null>(null);
  const [transparentImage, setTransparentImage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isRemovingBg, setIsRemovingBg] = useState<boolean>(false);

  const handleImageUpload = (base64Image: string) => {
    setUploadedImage(base64Image);
    setError(null);
  };

  const handleClearImage = () => {
    setUploadedImage(null);
  };
  
  const handleTemplateSelect = (template: Template) => {
    setSelectedTemplate(template);
  };

  const handleGenerate = useCallback(async () => {
    if (!uploadedImage || !selectedTemplate) {
      setError('Please upload an image and select a template to continue.');
      return;
    }
    setStep(AppStep.GENERATING);
    setError(null);
    setGeneratedImage(null);
    setTransparentImage(null);

    try {
      const resultBase64 = await generateHeadshot(uploadedImage, selectedTemplate.prompt);
      setGeneratedImage(resultBase64);
      setStep(AppStep.RESULT);
    } catch (err) {
      console.error(err);
      setError('Failed to generate headshot. Please try another photo or template.');
      setStep(AppStep.SELECTION);
    }
  }, [uploadedImage, selectedTemplate]);

  const handleRemoveBackground = useCallback(async () => {
    if (!generatedImage) {
        setError('No generated image to process.');
        return;
    }
    setIsRemovingBg(true);
    setError(null);
    try {
        const resultBase64 = await removeBackground(generatedImage);
        setTransparentImage(resultBase64);
    } catch (err) {
        console.error(err);
        setError('Failed to remove background. Please try again.');
    } finally {
        setIsRemovingBg(false);
    }
  }, [generatedImage]);


  const handleReset = () => {
    setStep(AppStep.SELECTION);
    setUploadedImage(null);
    setSelectedTemplate(null);
    setGeneratedImage(null);
    setTransparentImage(null);
    setError(null);
  };

  const renderStep = () => {
    switch (step) {
      case AppStep.SELECTION:
        return (
          <div className="p-8 md:p-12">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-start">
              <div className="flex flex-col gap-4">
                <div className="text-center lg:text-left">
                  <h2 className="text-2xl font-semibold text-neutral-100">Step 1: Upload Your Photo</h2>
                  <p className="text-neutral-200 mt-1">Choose a clear, front-facing photo for the best results.</p>
                </div>
                <ImageUploader
                  onImageUpload={handleImageUpload}
                  uploadedImage={uploadedImage}
                  onClearImage={handleClearImage}
                />
              </div>
              <div className="flex flex-col gap-4">
                <div className="text-center lg:text-left">
                  <h2 className="text-2xl font-semibold text-neutral-100">Step 2: Choose a Style</h2>
                  <p className="text-neutral-200 mt-1">Select a template to apply to your photo.</p>
                </div>
                <TemplateSelector
                  onTemplateSelect={handleTemplateSelect}
                  selectedTemplateId={selectedTemplate?.id}
                />
              </div>
            </div>
            <div className="mt-12 text-center">
              <button
                onClick={handleGenerate}
                disabled={!uploadedImage || !selectedTemplate}
                className="bg-brand-primary text-white font-bold py-4 px-10 rounded-lg text-lg hover:bg-brand-primary/90 transition-all disabled:bg-neutral-700 disabled:cursor-not-allowed disabled:text-neutral-400 transform hover:scale-105 disabled:scale-100"
              >
                Generate Headshot
              </button>
            </div>
          </div>
        );
      case AppStep.GENERATING:
        return (
          <div className="text-center p-8 flex flex-col justify-center items-center min-h-[50vh]">
            <LoadingSpinner />
            <h2 className="text-2xl font-semibold mt-6 text-neutral-100">Generating Your Headshot...</h2>
            <p className="text-neutral-200 mt-2">AI is working its magic. This may take a moment.</p>
          </div>
        );
      case AppStep.RESULT:
        return (
            <ResultDisplay
                originalImage={uploadedImage!}
                generatedImage={generatedImage!}
                transparentImage={transparentImage}
                onRemoveBackground={handleRemoveBackground}
                isRemovingBg={isRemovingBg}
                onReset={handleReset}
            />
        );
      default:
        handleReset();
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-neutral-900 font-sans p-4 sm:p-6 lg:p-8">
      <div className="max-w-7xl mx-auto">
        <Header />
        <main className="mt-8 bg-neutral-800 rounded-2xl shadow-2xl overflow-hidden">
            {renderStep()}
        </main>
        {error && (
            <div className="mt-4 max-w-2xl mx-auto text-center bg-red-900/50 border border-red-700 text-red-300 px-4 py-3 rounded-lg" role="alert">
                <p>{error}</p>
            </div>
        )}
      </div>
    </div>
  );
};

export default App;
