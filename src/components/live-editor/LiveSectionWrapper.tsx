import React, { useState } from 'react';
import { 
  ArrowUp, ArrowDown, Plus, Copy, Settings, Trash2, 
  GripVertical, Eye, EyeOff, Sparkles, Layers
} from 'lucide-react';
import { PageSection } from '../../types';

interface LiveSectionWrapperProps {
  section: PageSection;
  index: number;
  totalSections: number;
  isEditMode: boolean;
  onMoveUp: (index: number) => void;
  onMoveDown: (index: number) => void;
  onAddAbove: (index: number) => void;
  onAddBelow: (index: number) => void;
  onDuplicate: (index: number) => void;
  onOpenSettings: (section: PageSection) => void;
  onDelete: (index: number) => void;
  children: React.ReactNode;
}

export const LiveSectionWrapper: React.FC<LiveSectionWrapperProps> = ({
  section,
  index,
  totalSections,
  isEditMode,
  onMoveUp,
  onMoveDown,
  onAddAbove,
  onAddBelow,
  onDuplicate,
  onOpenSettings,
  onDelete,
  children,
}) => {
  const [isHovered, setIsHovered] = useState(false);

  if (!isEditMode) {
    return <>{children}</>;
  }

  const getSectionBgStyle = () => {
    const st = section.styles || {};
    switch (st.bgType) {
      case 'white':
        return 'bg-white text-slate-900 shadow-sm';
      case 'glass-light':
        return 'bg-white/80 backdrop-blur-md text-slate-900 border border-white/60';
      case 'dark-luxury':
        return 'bg-slate-900/90 backdrop-blur-md text-white border border-slate-800';
      case 'warm-gradient':
        return 'bg-gradient-to-r from-amber-100/90 via-orange-50/80 to-amber-100/90 text-slate-900';
      case 'cyber-gradient':
        return 'bg-gradient-to-r from-emerald-950/90 via-slate-900/90 to-emerald-950/90 text-white';
      case 'transparent':
      default:
        return 'bg-transparent';
    }
  };

  const paddingY = section.styles?.paddingY || 'py-8';
  const paddingX = section.styles?.paddingX || 'px-4';
  const borderRadius = section.styles?.borderRadius || 'rounded-3xl';
  const maxWidth = section.styles?.maxWidth || 'max-w-6xl';

  return (
    <div
      className={`relative group transition-all duration-200 my-4 ${
        isHovered ? 'ring-2 ring-orange-500/70 ring-offset-4 ring-offset-slate-900/20' : 'ring-1 ring-transparent hover:ring-orange-400/40'
      }`}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* Elementor-Style Floating Header Bar */}
      <div 
        className={`absolute -top-4 left-1/2 -translate-x-1/2 z-40 flex items-center gap-1 py-1 px-3 rounded-full bg-slate-900/95 text-white border border-orange-500/50 shadow-xl backdrop-blur-md transition-all duration-200 ${
          isHovered ? 'opacity-100 scale-100' : 'opacity-80 scale-95 md:opacity-0 group-hover:opacity-100'
        }`}
      >
        {/* Section Handle & Label */}
        <div className="flex items-center gap-1.5 pr-2 border-r border-slate-700 text-[11px] font-bold text-orange-400">
          <GripVertical className="w-3.5 h-3.5 text-slate-400" />
          <span className="truncate max-w-[130px]">{section.title || section.type}</span>
          <span className="text-[9px] px-1 py-0.2 rounded bg-slate-800 text-slate-400 uppercase">
            {section.type}
          </span>
        </div>

        {/* Move Up */}
        <button
          type="button"
          disabled={index === 0}
          onClick={() => onMoveUp(index)}
          className="p-1 rounded hover:bg-slate-800 text-slate-300 hover:text-white disabled:opacity-30 transition"
          title="Move Section Up"
        >
          <ArrowUp className="w-3.5 h-3.5" />
        </button>

        {/* Move Down */}
        <button
          type="button"
          disabled={index === totalSections - 1}
          onClick={() => onMoveDown(index)}
          className="p-1 rounded hover:bg-slate-800 text-slate-300 hover:text-white disabled:opacity-30 transition"
          title="Move Section Down"
        >
          <ArrowDown className="w-3.5 h-3.5" />
        </button>

        {/* Add Above (+) */}
        <button
          type="button"
          onClick={() => onAddAbove(index)}
          className="p-1 rounded hover:bg-slate-800 text-emerald-400 hover:text-emerald-300 transition"
          title="Add Section Above"
        >
          <Plus className="w-3.5 h-3.5" />
        </button>

        {/* Section Design / Settings */}
        <button
          type="button"
          onClick={() => onOpenSettings(section)}
          className="p-1 rounded hover:bg-slate-800 text-blue-400 hover:text-blue-300 transition"
          title="Section Styles & Background"
        >
          <Settings className="w-3.5 h-3.5" />
        </button>

        {/* Duplicate */}
        <button
          type="button"
          onClick={() => onDuplicate(index)}
          className="p-1 rounded hover:bg-slate-800 text-amber-400 hover:text-amber-300 transition"
          title="Duplicate Section"
        >
          <Copy className="w-3.5 h-3.5" />
        </button>

        {/* Delete */}
        <button
          type="button"
          onClick={() => onDelete(index)}
          className="p-1 rounded hover:bg-rose-950 text-rose-400 hover:text-rose-300 transition"
          title="Delete Section"
        >
          <Trash2 className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Section Content Wrapper with Custom Styling */}
      <div className={`w-full ${maxWidth} mx-auto ${paddingY} ${paddingX} ${borderRadius} ${getSectionBgStyle()}`}>
        {children}
      </div>

      {/* Quick Add Below Button on Bottom Border */}
      <div className={`absolute -bottom-3 left-1/2 -translate-x-1/2 z-30 transition-all ${
        isHovered ? 'opacity-100' : 'opacity-0'
      }`}>
        <button
          type="button"
          onClick={() => onAddBelow(index)}
          className="py-1 px-3 rounded-full bg-orange-600 hover:bg-orange-700 text-white font-bold text-[10px] flex items-center gap-1 shadow-md shadow-orange-500/30 transition hover:scale-105 active:scale-95 cursor-pointer"
        >
          <Plus className="w-3 h-3" />
          <span>Add Section Below</span>
        </button>
      </div>
    </div>
  );
};
