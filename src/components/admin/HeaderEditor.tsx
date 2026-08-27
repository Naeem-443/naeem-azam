import React, { useState } from 'react';
import { AppDatabase, HeaderConfig } from '../../types';
import { 
  Sliders, Save, Sparkles, Image as ImageIcon, CheckCircle2, 
  ExternalLink, Eye, ArrowRight, Type, Check
} from 'lucide-react';
import { LOGO_URL, LOGO_FALLBACK_SVG } from '../../utils/db';

interface HeaderEditorProps {
  db: AppDatabase;
  onUpdateDb: (updater: (prev: AppDatabase) => AppDatabase) => void;
  showToast: (msg: string, type?: 's' | 'e' | 'i') => void;
}

export const HeaderEditor: React.FC<HeaderEditorProps> = ({
  db,
  onUpdateDb,
  showToast,
}) => {
  const header = db.header;

  const handleUpdate = (field: keyof HeaderConfig, value: any) => {
    onUpdateDb((prev) => ({
      ...prev,
      header: {
        ...prev.header,
        [field]: value,
      },
    }));
  };

  const handleLogoUpdate = (url: string) => {
    onUpdateDb((prev) => ({
      ...prev,
      logo: url,
      header: { ...prev.header, logoUrl: url },
    }));
    showToast('Website logo updated live!', 's');
  };

  return (
    <div className="space-y-6 max-w-4xl">
      {/* Header */}
      <div className="p-5 rounded-3xl bg-white/80 backdrop-blur-xl border border-white/80 shadow-md flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-2xl bg-orange-100 text-orange-600 font-bold">
            <Sliders className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[10px] uppercase font-extrabold tracking-wider text-orange-600">
              Navigation & Brand
            </span>
            <h3 className="font-extrabold text-base text-slate-900 font-['Outfit']">
              Website Header & Topbar Customizer
            </h3>
          </div>
        </div>

        <span className="px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 text-xs font-extrabold flex items-center gap-1">
          <CheckCircle2 className="w-3.5 h-3.5" />
          Live Changes Synced
        </span>
      </div>

      {/* Header Customization Form */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* LOGO & BRANDING */}
        <div className="p-6 rounded-3xl bg-white/80 backdrop-blur-xl border border-white/80 shadow-md space-y-4">
          <h4 className="font-extrabold text-sm text-slate-900 font-['Outfit'] flex items-center gap-2">
            <ImageIcon className="w-4 h-4 text-orange-600" />
            <span>Logo & Brand Icon</span>
          </h4>

          <div className="flex items-center gap-4">
            <img
              src={db.logo || LOGO_URL}
              onError={(e) => {
                (e.target as HTMLImageElement).src = LOGO_FALLBACK_SVG;
              }}
              alt="Logo"
              className="w-16 h-16 rounded-2xl object-cover border-2 border-orange-200 shadow-sm"
            />
            <div className="space-y-1 flex-1">
              <label className="block text-[11px] font-extrabold text-slate-700 uppercase">
                Direct Logo Image URL
              </label>
              <input
                type="url"
                value={db.logo || ''}
                onChange={(e) => handleLogoUpdate(e.target.value)}
                placeholder="https://..."
                className="w-full px-3 py-2 rounded-xl bg-white border border-slate-200 text-xs font-mono"
              />
            </div>
          </div>

          <div>
            <div className="flex justify-between text-xs font-bold text-slate-700 mb-1">
              <span>Logo Display Size</span>
              <span className="text-orange-600">{header.logoSize || 36}px</span>
            </div>
            <input
              type="range"
              min="24"
              max="64"
              value={header.logoSize || 36}
              onChange={(e) => handleUpdate('logoSize', parseInt(e.target.value))}
              className="w-full accent-orange-500 cursor-pointer"
            />
          </div>

          <div className="space-y-3 pt-2 border-t border-slate-100">
            <div>
              <label className="block text-[11px] font-extrabold text-slate-700 uppercase mb-1">
                Site Brand Title
              </label>
              <input
                type="text"
                value={header.siteTitle}
                onChange={(e) => {
                  handleUpdate('siteTitle', e.target.value);
                  onUpdateDb((prev) => ({
                    ...prev,
                    settings: { ...prev.settings, siteName: e.target.value },
                  }));
                }}
                className="w-full px-3 py-2 rounded-xl bg-white border border-slate-200 text-xs font-bold"
              />
            </div>

            <div>
              <label className="block text-[11px] font-extrabold text-slate-700 uppercase mb-1">
                Subtitle / Slogan
              </label>
              <input
                type="text"
                value={header.siteSubtitle}
                onChange={(e) => handleUpdate('siteSubtitle', e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-white border border-slate-200 text-xs"
              />
            </div>
          </div>
        </div>

        {/* HEADER STYLING & CTA */}
        <div className="p-6 rounded-3xl bg-white/80 backdrop-blur-xl border border-white/80 shadow-md space-y-4">
          <h4 className="font-extrabold text-sm text-slate-900 font-['Outfit'] flex items-center gap-2">
            <Sliders className="w-4 h-4 text-orange-600" />
            <span>Layout & Action Button</span>
          </h4>

          {/* Sticky Header Toggle */}
          <div className="flex items-center justify-between p-3 rounded-2xl bg-slate-50 border border-slate-200/80">
            <div>
              <h5 className="font-bold text-xs text-slate-900">Sticky Floating Header</h5>
              <p className="text-[11px] text-slate-500">Stays pinned to top during scrolling</p>
            </div>
            <input
              type="checkbox"
              checked={header.sticky}
              onChange={(e) => handleUpdate('sticky', e.target.checked)}
              className="w-4 h-4 accent-orange-500 rounded cursor-pointer"
            />
          </div>

          {/* Background Style */}
          <div>
            <label className="block text-[11px] font-extrabold text-slate-700 uppercase mb-1">
              Header Backdrop Style
            </label>
            <select
              value={header.bgStyle}
              onChange={(e) => handleUpdate('bgStyle', e.target.value as any)}
              className="w-full px-3 py-2 rounded-xl bg-white border border-slate-200 text-xs font-bold"
            >
              <option value="glass">Glassmorphism Blur (Recommended)</option>
              <option value="solid">Clean Solid White</option>
              <option value="gradient">Subtle Theme Gradient</option>
            </select>
          </div>

          {/* Header CTA Button */}
          <div className="space-y-3 pt-2 border-t border-slate-100">
            <div className="flex items-center justify-between">
              <label className="block text-[11px] font-extrabold text-slate-700 uppercase">
                Header CTA Button
              </label>
              <input
                type="checkbox"
                checked={header.showCtaButton}
                onChange={(e) => handleUpdate('showCtaButton', e.target.checked)}
                className="w-4 h-4 accent-orange-500 rounded cursor-pointer"
              />
            </div>

            <div className="grid grid-cols-2 gap-2">
              <input
                type="text"
                value={header.ctaText}
                onChange={(e) => handleUpdate('ctaText', e.target.value)}
                placeholder="Button Text"
                className="px-3 py-2 rounded-xl bg-white border border-slate-200 text-xs font-bold"
              />
              <input
                type="text"
                value={header.ctaLink}
                onChange={(e) => handleUpdate('ctaLink', e.target.value)}
                placeholder="Target Route (e.g. pricing)"
                className="px-3 py-2 rounded-xl bg-white border border-slate-200 text-xs font-mono"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
