import React from 'react';
import { AppDatabase, SeoConfig } from '../../types';
import { 
  Globe, Save, Sparkles, CheckCircle2, Eye, 
  Search, Share2, Layers, Check
} from 'lucide-react';

interface SeoManagerProps {
  db: AppDatabase;
  onUpdateDb: (updater: (prev: AppDatabase) => AppDatabase) => void;
  showToast: (msg: string, type?: 's' | 'e' | 'i') => void;
}

export const SeoManager: React.FC<SeoManagerProps> = ({
  db,
  onUpdateDb,
  showToast,
}) => {
  const seo = db.seo;

  const handleUpdate = (field: keyof SeoConfig, value: any) => {
    onUpdateDb((prev) => ({
      ...prev,
      seo: {
        ...prev.seo,
        [field]: value,
      },
    }));
  };

  return (
    <div className="space-y-6 max-w-4xl">
      {/* Header */}
      <div className="p-5 rounded-3xl bg-white/80 backdrop-blur-xl border border-white/80 shadow-md flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-2xl bg-orange-100 text-orange-600 font-bold">
            <Globe className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[10px] uppercase font-extrabold tracking-wider text-orange-600">
              Search Engine Optimization
            </span>
            <h3 className="font-extrabold text-base text-slate-900 font-['Outfit']">
              Global SEO & Social Graph Meta Tags
            </h3>
          </div>
        </div>

        <span className="px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 text-xs font-extrabold flex items-center gap-1">
          <CheckCircle2 className="w-3.5 h-3.5" />
          Live Search Engine Ready
        </span>
      </div>

      {/* SEO Form + Live Preview Simulators */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* FORM CONTROLS */}
        <div className="p-6 rounded-3xl bg-white/80 backdrop-blur-xl border border-white/80 shadow-md space-y-4">
          <h4 className="font-extrabold text-sm text-slate-900 font-['Outfit'] flex items-center gap-2">
            <Search className="w-4 h-4 text-orange-600" />
            <span>Search Engine Meta Tags</span>
          </h4>

          <div>
            <label className="block text-[11px] font-extrabold text-slate-700 uppercase mb-1">
              Global Meta Title (Max 60 chars)
            </label>
            <input
              type="text"
              value={seo?.metaTitle || seo?.title || ''}
              onChange={(e) => {
                handleUpdate('metaTitle', e.target.value);
                handleUpdate('title', e.target.value);
              }}
              className="w-full px-3 py-2 rounded-xl bg-white border border-slate-200 text-xs font-bold"
            />
            <div className="text-right text-[10px] text-slate-400 mt-0.5">
              {(seo?.metaTitle || seo?.title || '').length}/60 characters
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-extrabold text-slate-700 uppercase mb-1">
              Global Meta Description (Max 160 chars)
            </label>
            <textarea
              rows={3}
              value={seo?.metaDescription || seo?.metaDesc || ''}
              onChange={(e) => {
                handleUpdate('metaDescription', e.target.value);
                handleUpdate('metaDesc', e.target.value);
              }}
              className="w-full px-3 py-2 rounded-xl bg-white border border-slate-200 text-xs leading-relaxed"
            />
            <div className="text-right text-[10px] text-slate-400 mt-0.5">
              {(seo?.metaDescription || seo?.metaDesc || '').length}/160 characters
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-extrabold text-slate-700 uppercase mb-1">
              Keywords (Comma-separated)
            </label>
            <input
              type="text"
              value={seo?.metaKeywords || seo?.keywords || ''}
              onChange={(e) => {
                handleUpdate('metaKeywords', e.target.value);
                handleUpdate('keywords', e.target.value);
              }}
              className="w-full px-3 py-2 rounded-xl bg-white border border-slate-200 text-xs"
            />
          </div>

          <div>
            <label className="block text-[11px] font-extrabold text-slate-700 uppercase mb-1">
              Canonical URL
            </label>
            <input
              type="url"
              value={seo?.canonicalUrl || seo?.canonical || ''}
              onChange={(e) => {
                handleUpdate('canonicalUrl', e.target.value);
                handleUpdate('canonical', e.target.value);
              }}
              placeholder="https://aimasterhub.com"
              className="w-full px-3 py-2 rounded-xl bg-white border border-slate-200 text-xs font-mono"
            />
          </div>

          <div>
            <label className="block text-[11px] font-extrabold text-slate-700 uppercase mb-1">
              Search Engine Indexing (Robots)
            </label>
            <select
              value={seo?.robots || 'index, follow'}
              onChange={(e) => handleUpdate('robots', e.target.value)}
              className="w-full px-3 py-2 rounded-xl bg-white border border-slate-200 text-xs font-bold"
            >
              <option value="index, follow">Index & Follow (Recommended)</option>
              <option value="noindex, nofollow">No Index, No Follow (Private / Staging)</option>
            </select>
          </div>
        </div>

        {/* LIVE SIMULATORS */}
        <div className="space-y-4">
          {/* GOOGLE SERP PREVIEW */}
          <div className="p-5 rounded-3xl bg-white/80 backdrop-blur-xl border border-white/80 shadow-md space-y-3">
            <span className="text-[10px] uppercase font-extrabold text-slate-500 flex items-center gap-1.5">
              <Search className="w-3.5 h-3.5 text-blue-600" />
              <span>Google Search Result Snippet Preview</span>
            </span>

            <div className="p-4 rounded-2xl bg-white border border-slate-200 space-y-1">
              <div className="flex items-center gap-2 text-xs text-slate-700">
                <span className="w-4 h-4 rounded-full bg-slate-100 flex items-center justify-center text-[10px]">🌐</span>
                <span className="font-mono text-[11px] text-slate-600 truncate">{seo.canonicalUrl || 'https://aimasterhub.com'}</span>
              </div>
              <h4 className="text-base font-bold text-blue-700 hover:underline cursor-pointer truncate">
                {seo.metaTitle || 'AI Master Hub — Creative Video & Dubbing Suite'}
              </h4>
              <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">
                {seo.metaDescription || 'Create high-converting video commercials, cinematics, voice dubbing, and AI characters with one click.'}
              </p>
            </div>
          </div>

          {/* SOCIAL MEDIA SHARE CARD PREVIEW */}
          <div className="p-5 rounded-3xl bg-white/80 backdrop-blur-xl border border-white/80 shadow-md space-y-3">
            <span className="text-[10px] uppercase font-extrabold text-slate-500 flex items-center gap-1.5">
              <Share2 className="w-3.5 h-3.5 text-orange-600" />
              <span>Social Share Card (Open Graph / Twitter)</span>
            </span>

            <div className="rounded-2xl overflow-hidden border border-slate-200 bg-slate-50">
              <div className="h-32 bg-slate-900 relative overflow-hidden flex items-center justify-center">
                <img
                  src={seo.ogImage || db.logo}
                  alt="OG Banner"
                  className="w-full h-full object-cover opacity-80"
                />
              </div>
              <div className="p-3 bg-white space-y-1">
                <span className="text-[10px] uppercase font-bold text-slate-400">
                  aimasterhub.com
                </span>
                <h5 className="font-extrabold text-xs text-slate-900 truncate">
                  {seo.ogTitle || seo.metaTitle}
                </h5>
                <p className="text-[11px] text-slate-500 line-clamp-2">
                  {seo.ogDescription || seo.metaDescription}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
