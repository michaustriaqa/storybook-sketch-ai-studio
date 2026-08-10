import React, { useState } from 'react';
import { Palette, Copy, Check } from 'lucide-react';
import { ColorSwatch } from '../types';

interface ColorPaletteViewProps {
  palette: ColorSwatch[];
  paletteTheme: string;
}

export const ColorPaletteView: React.FC<ColorPaletteViewProps> = ({ palette, paletteTheme }) => {
  const [copiedHex, setCopiedHex] = useState<string | null>(null);

  const handleCopy = (hex: string) => {
    navigator.clipboard.writeText(hex);
    setCopiedHex(hex);
    setTimeout(() => setCopiedHex(null), 1800);
  };

  return (
    <div className="bg-[#FEF3C7]/60 rounded-3xl p-5 border-2 border-[#FEF3C7] space-y-3.5">
      <div className="flex items-center justify-between">
        <h4 className="text-xs font-black text-[#B45309] uppercase tracking-widest flex items-center gap-2">
          <Palette className="w-4 h-4 text-[#D97706]" />
          <span>Inspiration Color Palette</span>
        </h4>
        <span className="text-[10px] text-[#92400E] font-bold uppercase tracking-wider">5 Storybook Tones</span>
      </div>

      {/* Palette Theme Description */}
      {paletteTheme && (
        <p className="text-xs text-[#451A03] font-serif italic leading-relaxed bg-white p-3 rounded-2xl border border-[#FCD34D]/60 shadow-2xs">
          "{paletteTheme}"
        </p>
      )}

      {/* Color Swatches Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 pt-1">
        {palette.map((color, idx) => (
          <button
            key={idx}
            type="button"
            onClick={() => handleCopy(color.hex)}
            className="group relative flex flex-col p-2 bg-white rounded-2xl border-2 border-white shadow-sm hover:border-[#F59E0B] hover:shadow-md transition-all text-left cursor-pointer active:scale-95"
            title={`Copy ${color.hex}`}
          >
            {/* Color Swatch Block */}
            <div
              className="w-full h-12 rounded-xl border-2 border-white shadow-xs relative flex items-center justify-center transition-transform group-hover:scale-[1.02]"
              style={{ backgroundColor: color.hex }}
            >
              {copiedHex === color.hex ? (
                <div className="bg-black/70 text-white px-2 py-1 rounded-md text-[10px] font-extrabold flex items-center gap-1 backdrop-blur-2xs">
                  <Check className="w-3 h-3 text-emerald-400" />
                  <span>Copied!</span>
                </div>
              ) : (
                <div className="opacity-0 group-hover:opacity-100 bg-black/40 text-white p-1 rounded-md transition-opacity">
                  <Copy className="w-3.5 h-3.5" />
                </div>
              )}
            </div>

            {/* Color Details */}
            <div className="mt-2 space-y-0.5">
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs font-black text-[#422006]">{color.hex}</span>
              </div>
              <p className="text-[11px] font-bold text-[#78350F] truncate" title={color.name}>
                {color.name}
              </p>
              <p className="text-[10px] font-medium text-stone-500 truncate" title={color.role}>
                {color.role}
              </p>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
};
