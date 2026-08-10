import React, { useState, useEffect } from 'react';
import { Header } from './components/Header';
import { SceneInputForm } from './components/SceneInputForm';
import { StorybookCard } from './components/StorybookCard';
import { GalleryDrawer } from './components/GalleryDrawer';
import { StorybookConcept } from './types';
import { Sparkles, BookOpen, AlertCircle } from 'lucide-react';

export default function App() {
  const [currentConcept, setCurrentConcept] = useState<StorybookConcept | null>(null);
  const [savedConcepts, setSavedConcepts] = useState<StorybookConcept[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [loadingStep, setLoadingStep] = useState<string>('');
  const [isGalleryOpen, setIsGalleryOpen] = useState<boolean>(false);
  const [isRetryingImage, setIsRetryingImage] = useState<boolean>(false);
  const [globalError, setGlobalError] = useState<string | null>(null);

  // Load saved concepts from localStorage on init
  useEffect(() => {
    try {
      const stored = localStorage.getItem('storybook_sketches');
      if (stored) {
        setSavedConcepts(JSON.parse(stored));
      }
    } catch (e) {
      console.error("Failed to load saved sketches:", e);
    }
  }, []);

  // Save concepts to localStorage when state changes
  const updateSavedConcepts = (newList: StorybookConcept[]) => {
    setSavedConcepts(newList);
    try {
      localStorage.setItem('storybook_sketches', JSON.stringify(newList));
    } catch (e) {
      console.error("Failed to save to localStorage:", e);
    }
  };

  // Primary Generate Function
  const handleGenerate = async (data: {
    sceneDescription: string;
    style: string;
    ageGroup: string;
    aspectRatio: string;
  }) => {
    setIsLoading(true);
    setGlobalError(null);
    setLoadingStep("Analyzing scene & crafting story text...");

    try {
      // Step timer updates for realistic UI feedback
      const stepTimer1 = setTimeout(() => {
        setLoadingStep("Extracting color palette & art direction...");
      }, 1200);

      const stepTimer2 = setTimeout(() => {
        setLoadingStep("Rendering image with model: gemini-2.5-flash-image...");
      }, 2500);

      const response = await fetch('/api/generate-storybook', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
      });

      clearTimeout(stepTimer1);
      clearTimeout(stepTimer2);

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || `Server error: ${response.status}`);
      }

      const newConcept: StorybookConcept = {
        id: 'sketch-' + Date.now(),
        sceneDescription: data.sceneDescription,
        style: data.style,
        ageGroup: data.ageGroup,
        aspectRatio: data.aspectRatio,
        metadata: result.metadata,
        image: result.image || null,
        error: result.success ? null : (result.error || "Image generation failed."),
        modelUsed: result.modelUsed || "gemini-2.5-flash-image",
        createdAt: result.generatedAt || new Date().toISOString(),
      };

      setCurrentConcept(newConcept);
    } catch (err: any) {
      console.error("Storybook generation error:", err);
      setGlobalError(err.message || "Failed to generate storybook concept. Please check your connection and retry.");
    } finally {
      setIsLoading(false);
      setLoadingStep("");
    }
  };

  // Retry ONLY the image rendering step for the current concept using Nano Banana
  const handleRetryImage = async (conceptToRetry: StorybookConcept) => {
    setIsRetryingImage(true);
    try {
      const response = await fetch('/api/retry-image', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          enhancedPrompt: conceptToRetry.metadata.enhancedPrompt || conceptToRetry.sceneDescription,
          aspectRatio: conceptToRetry.aspectRatio,
        }),
      });

      const result = await response.json();

      if (result.success && result.image) {
        const updated = {
          ...conceptToRetry,
          image: result.image,
          error: null,
          modelUsed: result.modelUsed || "gemini-2.5-flash-image",
        };
        setCurrentConcept(updated);

        // Update if saved in library
        const idx = savedConcepts.findIndex((item) => item.id === conceptToRetry.id);
        if (idx >= 0) {
          const updatedSaved = [...savedConcepts];
          updatedSaved[idx] = updated;
          updateSavedConcepts(updatedSaved);
        }
      } else {
        const updated = {
          ...conceptToRetry,
          image: null,
          error: result.error || "Image generation is temporarily unavailable on free tier quotas. Please wait 30–60 seconds and try again.",
          modelUsed: result.modelUsed || "gemini-2.5-flash-image",
        };
        setCurrentConcept(updated);
      }
    } catch (err: any) {
      const updated = {
        ...conceptToRetry,
        image: null,
        error: "Connection or quota issue encountered. Please wait a moment before retrying.",
      };
      setCurrentConcept(updated);
    } finally {
      setIsRetryingImage(false);
    }
  };

  // Save / Toggle Concept in Collection
  const handleToggleSaveConcept = (conceptToSave: StorybookConcept) => {
    const isAlreadySaved = savedConcepts.some((item) => item.id === conceptToSave.id);
    if (isAlreadySaved) {
      const filtered = savedConcepts.filter((item) => item.id === conceptToSave.id);
      updateSavedConcepts(savedConcepts.filter((item) => item.id !== conceptToSave.id));
    } else {
      updateSavedConcepts([conceptToSave, ...savedConcepts]);
    }
  };

  const handleDeleteSavedConcept = (id: string) => {
    updateSavedConcepts(savedConcepts.filter((item) => item.id !== id));
  };

  const handleClearAllSaved = () => {
    if (confirm("Are you sure you want to clear your saved Storybook Collection?")) {
      updateSavedConcepts([]);
    }
  };

  // Auto-generate initial concept on first load if none present
  useEffect(() => {
    handleGenerate({
      sceneDescription: 'A curious little hedgehog holding a glowing brass lantern under a giant ancient oak tree filled with blue fireflies at twilight.',
      style: 'Classic Watercolor',
      ageGroup: 'Early Readers (Ages 5-7)',
      aspectRatio: '1:1',
    });
  }, []);

  const isCurrentSaved = currentConcept
    ? savedConcepts.some((item) => item.id === currentConcept.id)
    : false;

  return (
    <div className="min-h-screen bg-[#FFFBEB] text-[#422006] font-sans flex flex-col selection:bg-[#FCD34D] selection:text-[#422006]">
      {/* Header Bar */}
      <Header
        savedCount={savedConcepts.length}
        onOpenGallery={() => setIsGalleryOpen(true)}
      />

      {/* Main Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        {/* Intro Hero Banner */}
        <div className="bg-white border-4 border-[#FEF3C7] rounded-[2.5rem] p-6 sm:p-8 shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <div className="inline-flex items-center space-x-2 px-4 py-1.5 bg-[#FEF3C7] text-[#92400E] rounded-full text-xs font-black uppercase tracking-wider border border-[#FCD34D]">
              <Sparkles className="w-3.5 h-3.5 text-[#D97706]" />
              <span>Model Pipeline: Nano Banana + Gemini</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-black text-[#422006] font-serif tracking-tight">
              Storybook <span className="text-[#D97706]">Sketch</span> Studio
            </h2>
            <p className="text-sm sm:text-base text-[#78350F] leading-relaxed font-medium">
              Enter a short scene description to generate a complete storybook page concept: a custom children's illustration rendered with <strong className="font-mono text-[#D97706]">gemini-2.5-flash-image</strong> (Nano Banana), a matching short story snippet, and a 5-tone color palette.
            </p>
          </div>

          <div className="bg-[#FFFBF0] p-5 rounded-3xl border-2 border-[#FEF3C7] shadow-2xs space-y-2 shrink-0">
            <div className="text-xs font-black text-[#92400E] uppercase tracking-wider flex items-center gap-1.5">
              <BookOpen className="w-4 h-4 text-[#D97706]" />
              <span>Generation Pipeline</span>
            </div>
            <ul className="text-xs text-[#78350F] space-y-1.5 font-bold">
              <li className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-green-500" />
                <span>Gemini: Story & Palette</span>
              </li>
              <li className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-[#F59E0B]" />
                <span>Nano Banana: Art Illustration</span>
              </li>
            </ul>
          </div>
        </div>

        {/* Global Error Notice */}
        {globalError && (
          <div className="bg-red-50 border-2 border-red-200 text-red-900 rounded-3xl p-5 flex items-start space-x-3 text-sm">
            <AlertCircle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
            <div className="space-y-1">
              <h4 className="font-bold">Generation Failed</h4>
              <p>{globalError}</p>
            </div>
          </div>
        )}

        {/* Scene Input Workspace Form */}
        <SceneInputForm
          onGenerate={handleGenerate}
          isLoading={isLoading}
          loadingStep={loadingStep}
        />

        {/* Generated Storybook Sketch Card Output */}
        {currentConcept ? (
          <div className="space-y-4 pt-2">
            <div className="flex items-center justify-between px-3">
              <h3 className="text-lg font-black text-[#422006] font-serif flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-[#D97706]" />
                <span>Generated Storybook Page Concept</span>
              </h3>
              <span className="text-xs text-[#92400E] font-mono font-bold">
                ID: {currentConcept.id}
              </span>
            </div>

            <StorybookCard
              concept={currentConcept}
              onRetryImage={handleRetryImage}
              onSaveConcept={handleToggleSaveConcept}
              isSaved={isCurrentSaved}
              isRetryingImage={isRetryingImage}
            />
          </div>
        ) : !isLoading && (
          <div className="text-center py-12 border-4 border-dashed border-[#FEF3C7] rounded-[2.5rem] p-8 bg-white">
            <BookOpen className="w-12 h-12 text-[#FCD34D] mx-auto mb-3" />
            <h3 className="text-lg font-black text-[#422006] font-serif">Waiting for your spark of imagination...</h3>
            <p className="text-sm text-[#92400E] max-w-md mx-auto mt-1 font-medium">
              Use the form above to describe a scene, choose an illustration style, and click "CREATE MAGIC SKETCH".
            </p>
          </div>
        )}
      </main>

      {/* Collection Drawer */}
      <GalleryDrawer
        isOpen={isGalleryOpen}
        onClose={() => setIsGalleryOpen(false)}
        savedConcepts={savedConcepts}
        onSelectConcept={(concept) => setCurrentConcept(concept)}
        onDeleteConcept={handleDeleteSavedConcept}
        onClearAll={handleClearAllSaved}
      />

      {/* Footer */}
      <footer className="border-t-2 border-[#FEF3C7] bg-[#FEF3C7]/40 py-6 mt-12 text-center text-xs text-[#92400E]">
        <p className="font-bold">
          Storybook Sketch Studio &bull; Image generation powered by <strong className="font-mono text-[#D97706]">gemini-2.5-flash-image</strong> (Nano Banana) &bull; Text & Palette by Gemini
        </p>
      </footer>
    </div>
  );
}
