import React, { useState } from 'react';
import { Sparkles, Shuffle, RefreshCw, Wand2, Paintbrush, Users, LayoutTemplate } from 'lucide-react';
import { ART_STYLES, AGE_GROUPS, ASPECT_RATIOS, PRESET_SCENES } from '../data/presets';
import { PresetScene } from '../types';

interface SceneInputFormProps {
  onGenerate: (data: {
    sceneDescription: string;
    style: string;
    ageGroup: string;
    aspectRatio: string;
  }) => void;
  isLoading: boolean;
  loadingStep: string;
}

export const SceneInputForm: React.FC<SceneInputFormProps> = ({
  onGenerate,
  isLoading,
  loadingStep,
}) => {
  const [sceneDescription, setSceneDescription] = useState(
    'A curious little hedgehog holding a glowing brass lantern under a giant ancient oak tree filled with blue fireflies at twilight.'
  );
  const [selectedStyle, setSelectedStyle] = useState('Classic Watercolor');
  const [selectedAge, setSelectedAge] = useState('Early Readers (Ages 5-7)');
  const [selectedAspectRatio, setSelectedAspectRatio] = useState('1:1');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!sceneDescription.trim() || isLoading) return;
    onGenerate({
      sceneDescription: sceneDescription.trim(),
      style: selectedStyle,
      ageGroup: selectedAge,
      aspectRatio: selectedAspectRatio,
    });
  };

  const handleSelectPreset = (preset: PresetScene) => {
    setSceneDescription(preset.prompt);
    setSelectedStyle(preset.style);
    setSelectedAge(preset.ageGroup);
  };

  const handleSurpriseMe = () => {
    const randomPreset = PRESET_SCENES[Math.floor(Math.random() * PRESET_SCENES.length)];
    handleSelectPreset(randomPreset);
  };

  return (
    <div className="bg-white rounded-[2.5rem] border-4 border-[#FEF3C7] shadow-xl p-6 sm:p-8 space-y-6">
      {/* Form Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b-2 border-[#FEF3C7] pb-4">
        <div>
          <h2 className="text-lg sm:text-xl font-black text-[#422006] font-serif flex items-center gap-2">
            <Wand2 className="w-5 h-5 text-[#D97706]" />
            <span>Describe Your Storybook Scene</span>
          </h2>
          <p className="text-xs sm:text-sm text-[#92400E]">
            Write a short scene idea or pick a preset inspiration below.
          </p>
        </div>

        <button
          type="button"
          onClick={handleSurpriseMe}
          disabled={isLoading}
          className="self-start sm:self-auto inline-flex items-center space-x-1.5 px-3.5 py-2 bg-[#FFFBF0] hover:bg-[#FEF3C7] text-[#78350F] border-2 border-[#FCD34D] rounded-full text-xs font-extrabold transition-all cursor-pointer shadow-2xs active:scale-95 disabled:opacity-50"
        >
          <Shuffle className="w-3.5 h-3.5 text-[#D97706]" />
          <span>Surprise Me!</span>
        </button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Main Prompt Textarea */}
        <div className="space-y-2">
          <div className="flex justify-between items-center text-xs font-bold uppercase tracking-wider text-[#92400E]">
            <label htmlFor="scenePrompt" className="ml-1">
              Your Scene Description <span className="text-[#D97706]">*</span>
            </label>
            <span>{sceneDescription.length} / 300</span>
          </div>

          <div className="relative">
            <textarea
              id="scenePrompt"
              rows={3}
              maxLength={300}
              value={sceneDescription}
              onChange={(e) => setSceneDescription(e.target.value)}
              placeholder="Describe a magical scene where the trees are made of giant lollipops and a fluffy blue rabbit wears a crown..."
              disabled={isLoading}
              className="w-full p-4 bg-[#FFFBF0] border-2 border-[#FEF3C7] rounded-3xl text-[#422006] text-sm sm:text-base font-medium placeholder-[#D97706]/30 focus:ring-4 focus:ring-[#FCD34D] focus:border-[#F59E0B] transition-all outline-none resize-none font-sans"
            />
          </div>
        </div>

        {/* Preset Chips */}
        <div className="space-y-2">
          <span className="text-xs font-bold uppercase tracking-wider text-[#92400E] flex items-center gap-1.5 ml-1">
            <Sparkles className="w-3.5 h-3.5 text-[#D97706]" />
            <span>Quick Inspiration Presets:</span>
          </span>
          <div className="flex flex-wrap gap-2">
            {PRESET_SCENES.map((preset) => (
              <button
                key={preset.id}
                type="button"
                onClick={() => handleSelectPreset(preset)}
                disabled={isLoading}
                className="inline-flex items-center space-x-1.5 px-3.5 py-1.5 rounded-full border-2 border-[#FEF3C7] bg-[#FFFBF0] hover:bg-[#FEF3C7] text-[#78350F] text-xs font-bold transition-all cursor-pointer shadow-2xs hover:shadow-xs active:scale-95 disabled:opacity-50"
              >
                <span>{preset.icon}</span>
                <span>{preset.title}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Art Style & Options Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 pt-2">
          {/* Style Selector */}
          <div className="space-y-2">
            <label className="text-xs font-bold uppercase tracking-wider text-[#92400E] flex items-center gap-1.5 ml-1">
              <Paintbrush className="w-3.5 h-3.5 text-[#D97706]" />
              <span>Illustration Style</span>
            </label>
            <select
              value={selectedStyle}
              onChange={(e) => setSelectedStyle(e.target.value)}
              disabled={isLoading}
              className="w-full p-3 rounded-2xl border-2 border-[#FEF3C7] bg-[#FFFBF0] text-[#422006] text-xs sm:text-sm font-bold focus:ring-2 focus:ring-[#FCD34D] focus:border-[#F59E0B] outline-none cursor-pointer"
            >
              {ART_STYLES.map((style) => (
                <option key={style.id} value={style.id}>
                  {style.label}
                </option>
              ))}
            </select>
          </div>

          {/* Age Group Selector */}
          <div className="space-y-2">
            <label className="text-xs font-bold uppercase tracking-wider text-[#92400E] flex items-center gap-1.5 ml-1">
              <Users className="w-3.5 h-3.5 text-[#D97706]" />
              <span>Target Reader Age</span>
            </label>
            <select
              value={selectedAge}
              onChange={(e) => setSelectedAge(e.target.value)}
              disabled={isLoading}
              className="w-full p-3 rounded-2xl border-2 border-[#FEF3C7] bg-[#FFFBF0] text-[#422006] text-xs sm:text-sm font-bold focus:ring-2 focus:ring-[#FCD34D] focus:border-[#F59E0B] outline-none cursor-pointer"
            >
              {AGE_GROUPS.map((age) => (
                <option key={age.id} value={age.id}>
                  {age.label}
                </option>
              ))}
            </select>
          </div>

          {/* Aspect Ratio Selector */}
          <div className="space-y-2">
            <label className="text-xs font-bold uppercase tracking-wider text-[#92400E] flex items-center gap-1.5 ml-1">
              <LayoutTemplate className="w-3.5 h-3.5 text-[#D97706]" />
              <span>Canvas Format</span>
            </label>
            <div className="grid grid-cols-4 gap-1.5">
              {ASPECT_RATIOS.map((ar) => (
                <button
                  key={ar.id}
                  type="button"
                  onClick={() => setSelectedAspectRatio(ar.id)}
                  disabled={isLoading}
                  className={`py-2.5 px-1 text-center rounded-xl text-xs font-black transition-all border-2 cursor-pointer ${
                    selectedAspectRatio === ar.id
                      ? 'bg-[#F59E0B] text-white border-[#D97706] shadow-xs'
                      : 'bg-[#FFFBF0] text-[#78350F] border-[#FEF3C7] hover:bg-[#FEF3C7]'
                  }`}
                >
                  {ar.id}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Generate Button with Playful 3D Shadow Effect */}
        <div className="pt-3">
          <button
            type="submit"
            disabled={isLoading || !sceneDescription.trim()}
            className="w-full py-4 px-6 bg-[#F59E0B] hover:bg-[#D97706] text-white font-black text-lg sm:text-xl rounded-full shadow-[0_6px_0_0_#92400E] hover:shadow-[0_2px_0_0_#92400E] transform hover:translate-y-1 transition-all flex items-center justify-center space-x-3 cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed disabled:transform-none disabled:shadow-none"
          >
            {isLoading ? (
              <>
                <RefreshCw className="w-6 h-6 animate-spin" />
                <span>{loadingStep || 'Crafting Storybook Sketch...'}</span>
              </>
            ) : (
              <>
                <Sparkles className="w-6 h-6" />
                <span>CREATE MAGIC SKETCH</span>
              </>
            )}
          </button>
          {isLoading && (
            <p className="text-center text-xs text-[#92400E] mt-3 animate-pulse font-bold uppercase tracking-wider">
              Rendering children's book concept with Gemini story writer and Nano Banana model...
            </p>
          )}
        </div>
      </form>
    </div>
  );
};
