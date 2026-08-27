import React, { useState, useEffect, useRef } from 'react';
import { Bold, Italic, Palette, Check, X, Sparkles, Type, AlignLeft, AlignCenter, AlignRight } from 'lucide-react';

interface InlineTextEditorProps {
  initialText: string;
  isOpen: boolean;
  onSave: (newText: string, styling?: { bold?: boolean; italic?: boolean; color?: string; gradient?: boolean; align?: string }) => void;
  onClose: () => void;
  title?: string;
  multiline?: boolean;
}

export const InlineTextEditor: React.FC<InlineTextEditorProps> = ({
  initialText,
  isOpen,
  onSave,
  onClose,
  title = 'Edit Text',
  multiline = false,
}) => {
  const [text, setText] = useState(initialText);
  const [isBold, setIsBold] = useState(false);
  const [isItalic, setIsItalic] = useState(false);
  const [isGradient, setIsGradient] = useState(false);
  const [align, setAlign] = useState<'left' | 'center' | 'right'>('left');
  const [color, setColor] = useState('#1e293b');
  const inputRef = useRef<HTMLInputElement | HTMLTextAreaElement | null>(null);

  useEffect(() => {
    setText(initialText);
    if (isOpen) {
      setTimeout(() => {
        if (inputRef.current) {
          inputRef.current.focus();
          inputRef.current.select();
        }
      }, 50);
    }
  }, [initialText, isOpen]);

  if (!isOpen) return null;

  const handleSave = () => {
    onSave(text, { bold: isBold, italic: isItalic, color, gradient: isGradient, align });
    onClose();
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !multiline) {
      e.preventDefault();
      handleSave();
    } else if (e.key === 'Escape') {
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-fadeIn">
      <div 
        className="w-full max-w-lg rounded-2xl bg-white shadow-2xl border border-slate-200 p-5 space-y-4 text-slate-900"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <div className="flex items-center gap-2">
            <div className="p-1.5 rounded-lg bg-orange-100 text-orange-600">
              <Type className="w-4 h-4" />
            </div>
            <span className="font-bold text-sm text-slate-800">{title}</span>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Micro Formatting Bar */}
        <div className="flex items-center gap-1.5 p-1.5 rounded-xl bg-slate-100 text-xs font-semibold">
          <button
            type="button"
            onClick={() => setIsBold(!isBold)}
            className={`p-1.5 rounded-lg transition ${isBold ? 'bg-white text-orange-600 shadow-xs' : 'text-slate-600 hover:text-slate-900'}`}
            title="Bold"
          >
            <Bold className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => setIsItalic(!isItalic)}
            className={`p-1.5 rounded-lg transition ${isItalic ? 'bg-white text-orange-600 shadow-xs' : 'text-slate-600 hover:text-slate-900'}`}
            title="Italic"
          >
            <Italic className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => setIsGradient(!isGradient)}
            className={`p-1.5 px-2 rounded-lg flex items-center gap-1 transition ${isGradient ? 'bg-gradient-to-r from-orange-500 to-amber-500 text-white shadow-xs' : 'text-slate-600 hover:text-slate-900'}`}
            title="Gradient Accent Text"
          >
            <Sparkles className="w-3 h-3" />
            <span className="text-[10px]">Gradient</span>
          </button>

          <div className="h-4 w-px bg-slate-300 mx-1" />

          {/* Alignment */}
          <button
            type="button"
            onClick={() => setAlign('left')}
            className={`p-1.5 rounded-lg transition ${align === 'left' ? 'bg-white text-orange-600 shadow-xs' : 'text-slate-600'}`}
          >
            <AlignLeft className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => setAlign('center')}
            className={`p-1.5 rounded-lg transition ${align === 'center' ? 'bg-white text-orange-600 shadow-xs' : 'text-slate-600'}`}
          >
            <AlignCenter className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => setAlign('right')}
            className={`p-1.5 rounded-lg transition ${align === 'right' ? 'bg-white text-orange-600 shadow-xs' : 'text-slate-600'}`}
          >
            <AlignRight className="w-3.5 h-3.5" />
          </button>

          <div className="h-4 w-px bg-slate-300 mx-1" />

          {/* Quick Color presets */}
          <div className="flex items-center gap-1 ml-auto">
            {['#0f172a', '#f97316', '#059669', '#2563eb', '#7c3aed'].map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setColor(c)}
                className={`w-4 h-4 rounded-full border border-white shadow-xs transition ${color === c ? 'scale-125 ring-2 ring-orange-500' : 'hover:scale-110'}`}
                style={{ backgroundColor: c }}
              />
            ))}
          </div>
        </div>

        {/* Input Field */}
        <div>
          {multiline ? (
            <textarea
              ref={inputRef as any}
              rows={4}
              value={text}
              onChange={(e) => setText(e.target.value)}
              onKeyDown={handleKeyDown}
              className={`w-full p-3 rounded-xl border border-slate-300 focus:border-orange-500 focus:ring-2 focus:ring-orange-500/20 text-slate-800 text-sm outline-none transition ${
                isBold ? 'font-bold' : 'font-normal'
              } ${isItalic ? 'italic' : ''}`}
              placeholder="Enter text..."
            />
          ) : (
            <input
              ref={inputRef as any}
              type="text"
              value={text}
              onChange={(e) => setText(e.target.value)}
              onKeyDown={handleKeyDown}
              className={`w-full p-3 rounded-xl border border-slate-300 focus:border-orange-500 focus:ring-2 focus:ring-orange-500/20 text-slate-800 text-sm outline-none transition ${
                isBold ? 'font-bold' : 'font-normal'
              } ${isItalic ? 'italic' : ''}`}
              placeholder="Enter text..."
            />
          )}
        </div>

        {/* Action Buttons */}
        <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
          <button
            type="button"
            onClick={onClose}
            className="py-2 px-4 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-100 font-semibold text-xs transition"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleSave}
            className="py-2 px-5 rounded-xl bg-orange-600 hover:bg-orange-700 text-white font-bold text-xs shadow-md shadow-orange-500/20 flex items-center gap-1.5 transition cursor-pointer"
          >
            <Check className="w-3.5 h-3.5" />
            <span>Apply Changes</span>
          </button>
        </div>
      </div>
    </div>
  );
};
