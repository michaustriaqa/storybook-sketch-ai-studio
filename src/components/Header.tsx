import React from 'react';
import { BookOpen, Sparkles, Library, CheckCircle2 } from 'lucide-react';

interface HeaderProps {
  savedCount: number;
  onOpenGallery: () => void;
}

export const Header: React.FC<HeaderProps> = ({ savedCount, onOpenGallery }) => {
  return (
    <header className="bg-[#FFFBEB]/90 backdrop-blur-md border-b-2 border-[#FEF3C7] sticky top-0 z-30 transition-all shadow-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5 flex items-center justify-between">
        {/* Brand Logo & Name */}
        <div className="flex items-center space-x-3.5">
          <div className="w-11 h-11 bg-[#FBBF24] rounded-2xl flex items-center justify-center shadow-md transform -rotate-3 border-2 border-white shrink-0">
            <BookOpen className="w-6 h-6 text-white" />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <h1 className="text-xl sm:text-2xl font-black tracking-tight text-[#422006] font-serif">
                Storybook <span className="text-[#D97706]">Sketch</span>
              </h1>
              <span className="hidden sm:inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-wider bg-[#FEF3C7] text-[#92400E] border border-[#FCD34D]">
                <Sparkles className="w-3 h-3 mr-1 text-[#D97706]" />
                AI Studio
              </span>
            </div>
            <p className="text-xs text-[#92400E]/80 font-sans font-medium">
              Children's book illustrations, captions & palettes
            </p>
          </div>
        </div>

        {/* Status Pill & Gallery Trigger */}
        <div className="flex items-center space-x-3">
          {/* Nano Banana Model Badge Label */}
          <div className="hidden md:flex items-center space-x-2 px-3.5 py-1.5 bg-[#FDE68A] text-[#78350F] border-2 border-[#F59E0B] rounded-full text-xs font-bold uppercase tracking-wider shadow-2xs">
            <CheckCircle2 className="w-4 h-4 text-[#D97706]" />
            <span>Nano Banana Active</span>
          </div>

          {/* Collection Library Button */}
          <button
            onClick={onOpenGallery}
            className="relative inline-flex items-center space-x-2 px-4 py-2 bg-white hover:bg-[#FEF3C7] text-[#422006] border-2 border-[#FCD34D] rounded-full text-xs font-bold uppercase tracking-wider transition-all shadow-sm active:scale-95 cursor-pointer"
          >
            <Library className="w-4 h-4 text-[#D97706]" />
            <span className="hidden xs:inline">My Storybook</span>
            {savedCount > 0 && (
              <span className="ml-1 inline-flex items-center justify-center px-2 py-0.5 rounded-full text-xs font-black bg-[#D97706] text-white">
                {savedCount}
              </span>
            )}
          </button>
        </div>
      </div>
    </header>
  );
};
