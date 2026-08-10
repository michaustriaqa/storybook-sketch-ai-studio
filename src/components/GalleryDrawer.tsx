import React from 'react';
import { X, Trash2, ExternalLink, Bookmark, Download, BookOpen, AlertCircle } from 'lucide-react';
import { StorybookConcept } from '../types';

interface GalleryDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  savedConcepts: StorybookConcept[];
  onSelectConcept: (concept: StorybookConcept) => void;
  onDeleteConcept: (id: string) => void;
  onClearAll: () => void;
}

export const GalleryDrawer: React.FC<GalleryDrawerProps> = ({
  isOpen,
  onClose,
  savedConcepts,
  onSelectConcept,
  onDeleteConcept,
  onClearAll,
}) => {
  if (!isOpen) return null;

  const handleExportJSON = () => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(savedConcepts, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", `storybook-collection-${new Date().toISOString().slice(0, 10)}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  return (
    <div className="fixed inset-0 z-50 overflow-hidden bg-black/50 backdrop-blur-xs flex justify-end transition-opacity">
      <div className="w-full max-w-xl bg-amber-50 h-full shadow-2xl flex flex-col border-l border-amber-200">
        {/* Drawer Header */}
        <div className="bg-amber-100/90 p-5 border-b border-amber-200 flex items-center justify-between">
          <div className="flex items-center space-x-2.5">
            <div className="w-8 h-8 rounded-lg bg-amber-600 text-white flex items-center justify-center">
              <Bookmark className="w-4 h-4 fill-current" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-amber-950 font-serif">My Storybook Collection</h3>
              <p className="text-xs text-amber-800">{savedConcepts.length} Saved Concepts</p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 text-amber-800 hover:text-amber-950 hover:bg-amber-200/60 rounded-xl transition-all cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Drawer Body - Concept List */}
        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {savedConcepts.length === 0 ? (
            <div className="text-center py-16 space-y-3">
              <BookOpen className="w-12 h-12 text-amber-300 mx-auto" />
              <h4 className="text-base font-bold text-amber-900 font-serif">No Saved Sketches Yet</h4>
              <p className="text-xs text-stone-600 max-w-xs mx-auto">
                Generate a storybook concept and click "Keep in Collection" to save it here for future viewing.
              </p>
            </div>
          ) : (
            savedConcepts.map((item) => (
              <div
                key={item.id}
                className="bg-white rounded-2xl p-4 border border-amber-200 shadow-xs hover:shadow-md transition-all space-y-3 group"
              >
                <div className="flex items-start gap-3">
                  {/* Thumbnail Image */}
                  <div className="w-20 h-20 rounded-xl bg-stone-100 border border-stone-200 overflow-hidden shrink-0 flex items-center justify-center">
                    {item.image ? (
                      <img src={item.image} alt={item.metadata.title} className="w-full h-full object-cover" />
                    ) : (
                      <AlertCircle className="w-6 h-6 text-amber-500" />
                    )}
                  </div>

                  {/* Info */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-amber-100 text-amber-800">
                        {item.style}
                      </span>
                      <span className="text-[10px] text-stone-400 font-mono">
                        {new Date(item.createdAt).toLocaleDateString()}
                      </span>
                    </div>

                    <h4 className="text-sm font-bold text-stone-900 font-serif truncate mt-1">
                      {item.metadata.title}
                    </h4>

                    <p className="text-xs text-stone-600 line-clamp-2 mt-0.5 italic">
                      "{item.metadata.caption}"
                    </p>
                  </div>
                </div>

                {/* Color Swatch Preview strip */}
                <div className="flex items-center space-x-1.5 pt-1">
                  <span className="text-[10px] text-stone-400 font-semibold mr-1">Palette:</span>
                  {item.metadata.colorPalette.slice(0, 5).map((c, i) => (
                    <div
                      key={i}
                      className="w-4 h-4 rounded-full border border-black/10 shadow-2xs"
                      style={{ backgroundColor: c.hex }}
                      title={c.name}
                    />
                  ))}
                </div>

                {/* Card Actions */}
                <div className="flex items-center justify-between border-t border-stone-100 pt-2 text-xs">
                  <button
                    type="button"
                    onClick={() => {
                      onSelectConcept(item);
                      onClose();
                    }}
                    className="inline-flex items-center space-x-1 text-amber-700 font-bold hover:text-amber-900 cursor-pointer"
                  >
                    <span>Load Card</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </button>

                  <button
                    type="button"
                    onClick={() => onDeleteConcept(item.id)}
                    className="inline-flex items-center space-x-1 text-red-600 hover:text-red-800 font-medium cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Delete</span>
                  </button>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Drawer Footer */}
        {savedConcepts.length > 0 && (
          <div className="p-4 bg-amber-100/60 border-t border-amber-200 flex items-center justify-between">
            <button
              type="button"
              onClick={onClearAll}
              className="text-xs text-red-600 hover:text-red-800 font-semibold cursor-pointer"
            >
              Clear Collection
            </button>

            <button
              type="button"
              onClick={handleExportJSON}
              className="inline-flex items-center space-x-1.5 px-3 py-1.5 bg-amber-700 hover:bg-amber-800 text-white rounded-xl text-xs font-bold transition-all shadow-xs cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export Collection JSON</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
