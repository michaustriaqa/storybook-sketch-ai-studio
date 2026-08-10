import React, { useState } from 'react';
import {
  Sparkles,
  Download,
  Bookmark,
  Check,
  AlertTriangle,
  RotateCcw,
  Maximize2,
  Info,
  BookOpen,
  Copy,
  ChevronDown,
  ChevronUp,
  Cpu,
  Heart,
} from 'lucide-react';
import { StorybookConcept } from '../types';
import { ColorPaletteView } from './ColorPaletteView';
import { AudioNarrationPlayer } from './AudioNarrationPlayer';

function cleanErrorText(rawError?: string | null): string {
  if (!rawError) return 'Image generation is temporarily unavailable. Please try again.';

  let str = rawError;

  // Extract JSON message if nested JSON string is present
  if (str.includes('{') && str.includes('}')) {
    try {
      const jsonStart = str.indexOf('{');
      const jsonEnd = str.lastIndexOf('}');
      const parsed = JSON.parse(str.slice(jsonStart, jsonEnd + 1));
      if (parsed?.error?.message) {
        str = parsed.error.message;
      }
    } catch {
      // Ignore parse failure
    }
  }

  const lower = str.toLowerCase();

  if (
    lower.includes('429') ||
    lower.includes('quota') ||
    lower.includes('rate limit') ||
    lower.includes('resource_exhausted') ||
    lower.includes('limit: 0') ||
    lower.includes('free_tier') ||
    lower.includes('too many requests')
  ) {
    return 'API request limit reached on the free tier. Please wait 30–60 seconds before generating or retrying.';
  }

  if (
    lower.includes('503') ||
    lower.includes('unavailable') ||
    lower.includes('high demand') ||
    lower.includes('spikes in demand')
  ) {
    return 'The AI image generator is currently experiencing high demand. Please try again in a moment.';
  }

  if (lower.includes('404') || lower.includes('not found')) {
    return 'The image model is currently resting or unavailable on your API key tier. Please try again shortly.';
  }

  // Remove JSON braces or technical URLs
  let cleaned = str
    .replace(/\{.*?\}/g, '')
    .replace(/http[s]?:\/\/\S+/g, '')
    .replace(/Call ModelService\.\w+/g, '')
    .replace(/models\/\S+/g, 'image generator')
    .replace(/\s+/g, ' ')
    .trim();

  return cleaned || 'Image generation was unable to complete. Please try again shortly.';
}

interface StorybookCardProps {
  concept: StorybookConcept;
  onRetryImage?: (concept: StorybookConcept) => void;
  onSaveConcept?: (concept: StorybookConcept) => void;
  isSaved?: boolean;
  isRetryingImage?: boolean;
}

export const StorybookCard: React.FC<StorybookCardProps> = ({
  concept,
  onRetryImage,
  onSaveConcept,
  isSaved = false,
  isRetryingImage = false,
}) => {
  const [showPromptInspector, setShowPromptInspector] = useState(false);
  const [isLightboxOpen, setIsLightboxOpen] = useState(false);
  const [copiedCaption, setCopiedCaption] = useState(false);

  const { metadata, image, error, modelUsed, style, ageGroup, sceneDescription } = concept;

  const handleCopyCaption = () => {
    navigator.clipboard.writeText(`"${metadata.title}"\n\n${metadata.caption}`);
    setCopiedCaption(true);
    setTimeout(() => setCopiedCaption(null as any), 1800);
  };

  // Download Card as PNG Image or text file concept summary
  const handleDownloadImage = () => {
    if (!image) return;
    const a = document.createElement('a');
    a.href = image;
    a.download = `storybook-${metadata.title.toLowerCase().replace(/[^a-z0-9]/g, '-')}.png`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  return (
    <div className="bg-white rounded-[2.5rem] border-4 border-[#FEF3C7] shadow-2xl overflow-hidden transition-all">
      {/* Top Card Header Bar */}
      <div className="bg-gradient-to-r from-[#FEF3C7] via-[#FFFBEB] to-[#FEF3C7] px-6 sm:px-8 py-4 border-b-2 border-[#FEF3C7] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <div className="flex items-center space-x-2.5">
            <span className="px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider bg-[#F59E0B] text-white shadow-2xs">
              {metadata.readingAge || ageGroup}
            </span>
            <span className="text-xs font-bold text-[#78350F] bg-[#FDE68A] px-3 py-1 rounded-full border border-[#FCD34D]">
              {style}
            </span>
          </div>
          <h3 className="text-xl sm:text-2xl font-black text-[#422006] font-serif mt-1">
            {metadata.title}
          </h3>
        </div>

        {/* Action Controls */}
        <div className="flex items-center space-x-2">
          {image && (
            <button
              type="button"
              onClick={handleDownloadImage}
              className="inline-flex items-center space-x-1.5 px-3.5 py-1.5 bg-white hover:bg-[#FEF3C7] text-[#422006] border-2 border-[#FCD34D] rounded-full text-xs font-extrabold uppercase tracking-wider shadow-2xs transition-all active:scale-95 cursor-pointer"
              title="Download High-Res Illustration"
            >
              <Download className="w-3.5 h-3.5 text-[#D97706]" />
              <span className="hidden xs:inline">Save Image</span>
            </button>
          )}

          {onSaveConcept && (
            <button
              type="button"
              onClick={() => onSaveConcept(concept)}
              className={`inline-flex items-center space-x-1.5 px-4 py-1.5 rounded-full text-xs font-extrabold uppercase tracking-wider shadow-2xs transition-all active:scale-95 cursor-pointer ${
                isSaved
                  ? 'bg-emerald-600 text-white border-2 border-emerald-600'
                  : 'bg-[#D97706] hover:bg-[#B45309] text-white border-2 border-[#B45309]'
              }`}
            >
              {isSaved ? (
                <>
                  <Check className="w-3.5 h-3.5" />
                  <span>Saved</span>
                </>
              ) : (
                <>
                  <Bookmark className="w-3.5 h-3.5" />
                  <span>Keep Sketch</span>
                </>
              )}
            </button>
          )}
        </div>
      </div>

      {/* Main Card Body Grid */}
      <div className="p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* LEFT COLUMN: Illustration Display + Required Model Label / Explicit Error State */}
        <div className="lg:col-span-6 flex flex-col space-y-4">
          <div className="relative group rounded-3xl overflow-hidden bg-stone-100 border-4 border-white shadow-xl flex items-center justify-center min-h-[300px] sm:min-h-[380px]">
            {/* Image Success View */}
            {image ? (
              <>
                <img
                  src={image}
                  alt={metadata.title}
                  referrerPolicy="no-referrer"
                  className="w-full h-auto object-cover max-h-[500px] transition-transform duration-500 group-hover:scale-[1.01]"
                />

                {/* Lightbox Zoom Trigger */}
                <button
                  type="button"
                  onClick={() => setIsLightboxOpen(true)}
                  className="absolute top-3 right-3 p-2 bg-black/60 hover:bg-black/80 text-white rounded-xl backdrop-blur-xs transition-opacity opacity-0 group-hover:opacity-100 cursor-pointer"
                  title="Expand Fullscreen"
                >
                  <Maximize2 className="w-4 h-4" />
                </button>
              </>
            ) : (
              /* Explicit Imagen Error State Box */
              <div className="p-6 text-center space-y-4 max-w-md my-auto">
                <div className="w-14 h-14 mx-auto rounded-2xl bg-amber-100 border border-amber-300 flex items-center justify-center text-amber-700 shadow-inner">
                  <AlertTriangle className="w-8 h-8 text-amber-600" />
                </div>
                <div className="space-y-2">
                  <h4 className="text-base font-bold text-amber-950 font-serif">
                    Illustration Generation Notice
                  </h4>
                  <div className="text-xs text-amber-950 leading-relaxed bg-amber-50/90 p-3.5 rounded-xl border border-amber-200 text-left font-sans font-medium space-y-1.5 shadow-2xs">
                    <p>
                      {cleanErrorText(error)}
                    </p>
                    <p className="text-[11px] text-amber-800/80 pt-1 border-t border-amber-200/60 font-sans">
                      💡 <strong>Free Tier Tip:</strong> On free API tiers, image generation shares a minute-based request quota. Waiting 30–60 seconds before clicking <em>Retry</em> usually resolves temporary limits.
                    </p>
                  </div>
                  <p className="text-[11px] text-stone-500 italic">
                    Note: Per system safeguards, no mock or placeholder images were substituted.
                  </p>
                </div>

                {onRetryImage && (
                  <button
                    type="button"
                    onClick={() => onRetryImage(concept)}
                    disabled={isRetryingImage}
                    className="inline-flex items-center space-x-2 px-5 py-3 bg-[#F59E0B] hover:bg-[#D97706] text-white font-extrabold text-xs rounded-full transition-all shadow-md active:scale-95 cursor-pointer disabled:opacity-50"
                  >
                    <RotateCcw className={`w-4 h-4 ${isRetryingImage ? 'animate-spin' : ''}`} />
                    <span>{isRetryingImage ? 'Retrying Illustration...' : 'Retry Rendering with Nano Banana'}</span>
                  </button>
                )}
              </div>
            )}

            {/* MANDATORY Model Label Pill */}
            <div className="absolute top-4 right-4 z-10 bg-black/60 backdrop-blur-md text-white px-3.5 py-1.5 rounded-full text-[10px] font-extrabold uppercase tracking-wider border border-white/20 shadow-md">
              Generated by <span className="text-[#FCD34D] font-mono">{modelUsed || 'gemini-2.5-flash-image'}</span>
            </div>
          </div>

          {/* Art Medium Technique Badge */}
          <div className="text-xs text-[#78350F] bg-[#FFFBF0] p-3.5 rounded-2xl border-2 border-[#FEF3C7] flex items-start space-x-2">
            <Info className="w-4 h-4 text-[#D97706] shrink-0 mt-0.5" />
            <div>
              <span className="font-extrabold text-[#422006] uppercase tracking-wider text-[10px] block">Art Direction Medium</span>
              <span className="font-medium text-xs">{metadata.artStyleDescription}</span>
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN: Story Caption, Audio Narration, Color Palette & Moral */}
        <div className="lg:col-span-6 flex flex-col space-y-5 justify-between">
          {/* Story Caption Block */}
          <div className="bg-[#FEF3C7] rounded-3xl p-6 border-4 border-white shadow-sm space-y-4">
            <div className="flex items-center justify-between border-b border-[#FCD34D] pb-3">
              <h4 className="text-xs font-black text-[#B45309] uppercase tracking-widest flex items-center gap-2">
                <BookOpen className="w-4 h-4 text-[#D97706]" />
                <span>The Story Snippet</span>
              </h4>

              <button
                type="button"
                onClick={handleCopyCaption}
                className="inline-flex items-center space-x-1 text-xs text-[#92400E] hover:text-[#422006] font-bold cursor-pointer"
              >
                {copiedCaption ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-600" />
                    <span className="text-emerald-700 font-bold">Copied!</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    <span>Copy Text</span>
                  </>
                )}
              </button>
            </div>

            {/* Main Story Narrative Text */}
            <blockquote className="text-lg sm:text-xl font-serif italic leading-relaxed text-[#451A03]">
              "{metadata.caption}"
            </blockquote>

            {/* Audio Narration Player */}
            <AudioNarrationPlayer captionText={metadata.caption} />
          </div>

          {/* Color Palette Section */}
          <ColorPaletteView
            palette={metadata.colorPalette || []}
            paletteTheme={metadata.paletteTheme || ''}
          />

          {/* Gentle Moral / Thought Note */}
          {metadata.storybookMoral && (
            <div className="bg-[#FFFBF0] rounded-2xl p-4 border-2 border-[#FEF3C7] flex items-start space-x-3 text-xs text-[#422006]">
              <Heart className="w-4 h-4 text-[#D97706] shrink-0 mt-0.5 fill-[#FEF3C7]" />
              <div>
                <span className="font-extrabold text-[#92400E] uppercase tracking-wider text-[10px] block mb-0.5">Reader Reflection</span>
                <span className="font-medium text-stone-800">{metadata.storybookMoral}</span>
              </div>
            </div>
          )}

          {/* Prompt Inspector Accordion */}
          <div className="border-t-2 border-[#FEF3C7] pt-3">
            <button
              type="button"
              onClick={() => setShowPromptInspector(!showPromptInspector)}
              className="w-full flex items-center justify-between text-xs font-bold text-[#92400E] hover:text-[#422006] py-1 cursor-pointer"
            >
              <span className="flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-[#D97706]" />
                <span>View Nano Banana Expanded Prompt Details</span>
              </span>
              {showPromptInspector ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
            </button>

            {showPromptInspector && (
              <div className="mt-2.5 p-4 bg-stone-900 text-stone-200 rounded-2xl text-xs space-y-2 font-mono">
                <div>
                  <span className="text-amber-400 font-bold">User Scene Input:</span>
                  <p className="text-stone-300 font-sans mt-0.5">{sceneDescription}</p>
                </div>
                <div>
                  <span className="text-emerald-400 font-bold">Nano Banana (gemini-2.5-flash-image) Enhanced Prompt:</span>
                  <p className="text-stone-300 font-sans mt-0.5 leading-relaxed">{metadata.enhancedPrompt}</p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Fullscreen Lightbox Modal */}
      {isLightboxOpen && image && (
        <div
          className="fixed inset-0 z-50 bg-black/90 backdrop-blur-md flex items-center justify-center p-4 cursor-zoom-out"
          onClick={() => setIsLightboxOpen(false)}
        >
          <div className="relative max-w-4xl max-h-[90vh] overflow-hidden rounded-2xl border border-white/20">
            <img src={image} alt={metadata.title} className="w-full h-auto max-h-[85vh] object-contain" />
            <div className="absolute bottom-4 left-4 right-4 bg-slate-900/80 backdrop-blur-md text-white p-3 rounded-xl text-center font-serif text-sm">
              {metadata.title} — Illustrated with <span className="font-mono font-bold text-amber-400">gemini-2.5-flash-image</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
