import React, { useState } from 'react';
import { X, Sliders, Palette, Layout, Check, Sparkles } from 'lucide-react';
import { PageSection } from '../../types';

interface SectionSettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  section: PageSection | null;
  onSaveStyles: (styles: Record<string, any>) => void;
}

export const SectionSettingsModal: React.FC<SectionSettingsModalProps> = ({
  isOpen,
  onClose,
  section,
  onSaveStyles,
}) => {
  if (!isOpen || !section) return null;

  const currentStyles = section.styles || {};
  const [paddingY, setPaddingY] = useState(currentStyles.paddingY || 'py-12');
  const [paddingX, setPaddingX] = useState(currentStyles.paddingX || 'px-4');
  const [bgType, setBgType] = useState(currentStyles.bgType || 'transparent');
  const [bgColor, setBgColor] = useState(currentStyles.bgColor || '#ffffff');
  const [borderRadius, setBorderRadius] = useState(currentStyles.borderRadius || 'rounded-3xl');
  const [maxWidth, setMaxWidth] = useState(currentStyles.maxWidth || 'max-w-6xl');
  const [textAlign, setTextAlign] = useState(currentStyles.textAlign || 'text-center');

  const handleApply = (e: React.FormEvent) => {
    e.preventDefault();
    onSaveStyles({
      ...currentStyles,
      paddingY,
      paddingX,
      bgType,
      bgColor,
      borderRadius,
      maxWidth,
      textAlign,
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/65 backdrop-blur-xs animate-fadeIn">
      <div 
        className="w-full max-w-lg rounded-3xl bg-white shadow-2xl border border-slate-200 overflow-hidden text-slate-900 flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="p-5 border-b border-slate-100 flex items-center justify-between bg-slate-50/80">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-orange-100 text-orange-600">
              <Sliders className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-extrabold text-base text-slate-900 font-['Outfit']">Section Design & Layout</h3>
              <p className="text-xs text-slate-500">Configure "{section.title}" styling, spacing and background.</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-200 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleApply} className="p-5 space-y-4 max-h-[75vh] overflow-y-auto">
          {/* Vertical Padding */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">Vertical Padding (Height)</label>
            <div className="grid grid-cols-4 gap-2">
              {[
                { id: 'py-4', label: 'Tight (16px)' },
                { id: 'py-8', label: 'Medium (32px)' },
                { id: 'py-12', label: 'Spacious (48px)' },
                { id: 'py-20', label: 'Hero (80px)' },
              ].map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => setPaddingY(p.id)}
                  className={`p-2 rounded-xl text-center text-xs font-bold border transition ${
                    paddingY === p.id ? 'bg-orange-50 border-orange-500 text-orange-600' : 'bg-slate-50 border-slate-200 text-slate-700'
                  }`}
                >
                  {p.label}
                </button>
              ))}
            </div>
          </div>

          {/* Background Styling */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">Background Theme</label>
            <div className="grid grid-cols-3 gap-2">
              {[
                { id: 'transparent', label: 'Transparent', class: 'bg-transparent border border-dashed border-slate-300' },
                { id: 'white', label: 'Clean White', class: 'bg-white shadow-xs' },
                { id: 'glass-light', label: 'Frosted Glass', class: 'bg-white/70 backdrop-blur-md' },
                { id: 'dark-luxury', label: 'Dark Slate Glass', class: 'bg-slate-900 text-white' },
                { id: 'warm-gradient', label: 'Warm Glow', class: 'bg-gradient-to-r from-amber-100 to-orange-100' },
                { id: 'cyber-gradient', label: 'Emerald Mesh', class: 'bg-gradient-to-r from-emerald-900 to-slate-900 text-white' },
              ].map((bg) => (
                <button
                  key={bg.id}
                  type="button"
                  onClick={() => setBgType(bg.id)}
                  className={`p-2.5 rounded-xl border text-left transition ${
                    bgType === bg.id ? 'border-orange-500 ring-2 ring-orange-500/20' : 'border-slate-200'
                  }`}
                >
                  <div className={`h-6 rounded-lg mb-1.5 flex items-center justify-center text-[10px] font-bold ${bg.class}`}>
                    Preview
                  </div>
                  <span className="text-[11px] font-bold text-slate-800">{bg.label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Container Width & Border Radius */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Max Container Width</label>
              <select
                value={maxWidth}
                onChange={(e) => setMaxWidth(e.target.value)}
                className="w-full p-2.5 rounded-xl border border-slate-300 focus:border-orange-500 text-xs text-slate-800 bg-white"
              >
                <option value="max-w-4xl">Narrow (max-w-4xl)</option>
                <option value="max-w-5xl">Standard (max-w-5xl)</option>
                <option value="max-w-6xl">Spacious (max-w-6xl)</option>
                <option value="max-w-7xl">Wide (max-w-7xl)</option>
                <option value="w-full">Full Bleed (100%)</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Card Border Radius</label>
              <select
                value={borderRadius}
                onChange={(e) => setBorderRadius(e.target.value)}
                className="w-full p-2.5 rounded-xl border border-slate-300 focus:border-orange-500 text-xs text-slate-800 bg-white"
              >
                <option value="rounded-none">Square (rounded-none)</option>
                <option value="rounded-xl">Subtle (rounded-xl)</option>
                <option value="rounded-2xl">Modern (rounded-2xl)</option>
                <option value="rounded-3xl">Pill Smooth (rounded-3xl)</option>
              </select>
            </div>
          </div>

          {/* Text Alignment */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">Text Alignment</label>
            <div className="flex rounded-xl bg-slate-100 p-1">
              {[
                { id: 'text-left', label: 'Left Aligned' },
                { id: 'text-center', label: 'Centered' },
                { id: 'text-right', label: 'Right Aligned' },
              ].map((al) => (
                <button
                  key={al.id}
                  type="button"
                  onClick={() => setTextAlign(al.id)}
                  className={`flex-1 py-1.5 text-xs font-bold rounded-lg transition ${
                    textAlign === al.id ? 'bg-white text-orange-600 shadow-xs' : 'text-slate-600'
                  }`}
                >
                  {al.label}
                </button>
              ))}
            </div>
          </div>

          {/* Footer Buttons */}
          <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              className="py-2 px-4 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-100 font-semibold text-xs transition"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="py-2 px-5 rounded-xl bg-orange-600 hover:bg-orange-700 text-white font-bold text-xs shadow-md shadow-orange-500/20 flex items-center gap-1.5 transition cursor-pointer"
            >
              <Check className="w-3.5 h-3.5" />
              <span>Save Styling</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
