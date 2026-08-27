import React, { useState } from 'react';
import { X, Link as LinkIcon, ExternalLink, Check, Sparkles, ArrowRight } from 'lucide-react';
import { CmsPage } from '../../types';

interface LinkEditorModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialText: string;
  initialUrl: string;
  initialStyle?: string;
  initialTarget?: string;
  cmsPages?: CmsPage[];
  onSave: (data: { text: string; url: string; style: string; target: string }) => void;
  title?: string;
}

export const LinkEditorModal: React.FC<LinkEditorModalProps> = ({
  isOpen,
  onClose,
  initialText,
  initialUrl,
  initialStyle = 'gradient',
  initialTarget = '_self',
  cmsPages = [],
  onSave,
  title = 'Configure Button & Link Action',
}) => {
  const [text, setText] = useState(initialText);
  const [url, setUrl] = useState(initialUrl);
  const [style, setStyle] = useState(initialStyle);
  const [target, setTarget] = useState(initialTarget);

  if (!isOpen) return null;

  const handleApply = (e: React.FormEvent) => {
    e.preventDefault();
    onSave({ text: text.trim(), url: url.trim(), style, target });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/65 backdrop-blur-xs animate-fadeIn">
      <div 
        className="w-full max-w-md rounded-3xl bg-white shadow-2xl border border-slate-200 overflow-hidden text-slate-900 flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="p-5 border-b border-slate-100 flex items-center justify-between bg-slate-50/80">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-orange-100 text-orange-600">
              <LinkIcon className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-extrabold text-base text-slate-900 font-['Outfit']">{title}</h3>
              <p className="text-xs text-slate-500">Edit button label, target destination, and visual theme.</p>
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
        <form onSubmit={handleApply} className="p-5 space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Button / CTA Label</label>
            <input
              type="text"
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="e.g. Start Free Trial, View Pricing, Explore Tools"
              className="w-full p-2.5 rounded-xl border border-slate-300 focus:border-orange-500 focus:ring-2 focus:ring-orange-500/20 text-slate-800 text-xs outline-none"
              required
            />
          </div>

          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="block text-xs font-bold text-slate-700">Target Destination (URL or Page)</label>
              {cmsPages.length > 0 && (
                <span className="text-[10px] text-orange-600 font-semibold">Or pick internal page</span>
              )}
            </div>
            <input
              type="text"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="e.g. pricing, generator, about, or https://example.com"
              className="w-full p-2.5 rounded-xl border border-slate-300 focus:border-orange-500 focus:ring-2 focus:ring-orange-500/20 text-slate-800 text-xs outline-none font-mono"
              required
            />

            {/* Quick Page Picker Pills */}
            <div className="flex flex-wrap gap-1.5 mt-2">
              {['home', 'generator', 'ads', 'dubbing', 'thematic', 'pricing', 'about', 'services', 'faq'].map((slug) => (
                <button
                  key={slug}
                  type="button"
                  onClick={() => setUrl(slug)}
                  className={`text-[10px] py-1 px-2.5 rounded-lg border font-medium transition ${
                    url === slug
                      ? 'bg-orange-500 text-white border-orange-500'
                      : 'bg-slate-100 text-slate-600 border-slate-200 hover:bg-slate-200'
                  }`}
                >
                  /{slug}
                </button>
              ))}
            </div>
          </div>

          {/* Style Selector */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">Button Appearance Style</label>
            <div className="grid grid-cols-3 gap-2">
              {[
                { id: 'gradient', label: 'Gradient Glow', class: 'bg-gradient-to-r from-orange-500 to-amber-500 text-white' },
                { id: 'solid', label: 'Solid Emerald', class: 'bg-emerald-600 text-white' },
                { id: 'outline', label: 'Outline Dark', class: 'border-2 border-slate-800 text-slate-800' },
              ].map((st) => (
                <button
                  key={st.id}
                  type="button"
                  onClick={() => setStyle(st.id)}
                  className={`p-2 rounded-xl text-center text-xs font-bold border transition ${
                    style === st.id ? 'border-orange-500 ring-2 ring-orange-500/30' : 'border-slate-200'
                  }`}
                >
                  <div className={`py-1 rounded-lg text-[10px] mb-1 ${st.class}`}>Preview</div>
                  <span className="text-[11px] text-slate-700">{st.label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Open in new tab toggle */}
          <div className="flex items-center justify-between p-3 rounded-xl bg-slate-50 border border-slate-200">
            <span className="text-xs font-bold text-slate-700">Open Link in New Tab</span>
            <input
              type="checkbox"
              checked={target === '_blank'}
              onChange={(e) => setTarget(e.target.checked ? '_blank' : '_self')}
              className="h-4 w-4 rounded text-orange-600 focus:ring-orange-500 border-slate-300"
            />
          </div>

          {/* Submit */}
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
              <span>Apply Button</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
