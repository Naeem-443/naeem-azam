import React, { useState } from 'react';
import { 
  Megaphone, 
  Palette, 
  Sparkles, 
  Globe, 
  Edit3, 
  CheckCircle2, 
  Layers, 
  Sliders, 
  ArrowRight,
  Monitor,
  Layout,
  Type,
  FileCode,
  Server
} from 'lucide-react';
import { AppDatabase } from '../../../types';
import { LiveAdsLinksStudio } from './LiveAdsLinksStudio';
import { LiveFullWebsiteStudio } from './LiveFullWebsiteStudio';

export type PrimaryStudioMode = 'ads-links' | 'full-website';

interface HostingStudioHubProps {
  db: AppDatabase;
  onUpdateDb: (updater: (prev: AppDatabase) => AppDatabase) => void;
  showToast?: (msg: string, type?: 's' | 'e' | 'i') => void;
  initialMode?: PrimaryStudioMode;
  onReturnToLiveSite?: () => void;
}

export const HostingStudioHub: React.FC<HostingStudioHubProps> = ({
  db,
  onUpdateDb,
  showToast = (_msg?: string, _type?: 's' | 'e' | 'i') => {},
  initialMode = 'ads-links',
  onReturnToLiveSite,
}) => {
  const [studioMode, setStudioMode] = useState<PrimaryStudioMode>(initialMode);

  return (
    <div className="space-y-6">
      {/* ========================================================================= */}
      {/* 2-OPTION TOP HERO SELECTION SUITE */}
      {/* ========================================================================= */}
      <div className="bg-gradient-to-r from-slate-900 via-slate-950 to-slate-900 text-white p-5 sm:p-6 rounded-3xl border border-slate-800 shadow-xl space-y-5">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-orange-500/20 text-orange-400 text-xs font-black uppercase tracking-wider mb-2 border border-orange-500/30">
              <Sparkles className="w-3.5 h-3.5" /> Official Hosting & Live Website Studio
            </div>
            <h2 className="text-xl sm:text-2xl md:text-3xl font-black font-['Outfit'] tracking-tight">
              Website Live Editor & Management Suite
            </h2>
            <p className="text-xs sm:text-sm text-slate-300 max-w-2xl mt-1 leading-relaxed">
              Choose your dedicated live editing mode below. Edit all pages, text colors, background gradients, custom buttons, navigation links, and ad banners with live preview and 1-click publish.
            </p>
          </div>
        </div>

        {/* 2 PRIMARY INTERACTIVE MODE CARDS */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 sm:gap-4 pt-1">
          {/* OPTION 1: LIVE ADS & LINKS STUDIO */}
          <div
            onClick={() => setStudioMode('ads-links')}
            className={`p-4 sm:p-5 rounded-2xl border-2 transition-all duration-300 cursor-pointer text-left relative group ${
              studioMode === 'ads-links'
                ? 'bg-gradient-to-br from-orange-500/20 to-amber-500/10 border-orange-500 shadow-lg shadow-orange-500/10'
                : 'bg-slate-800/60 hover:bg-slate-800 border-slate-700/80 hover:border-slate-600'
            }`}
          >
            <div className="flex items-start justify-between gap-3 mb-3">
              <div className={`w-12 h-12 rounded-2xl flex items-center justify-center transition ${
                studioMode === 'ads-links'
                  ? 'bg-gradient-to-br from-orange-500 to-amber-600 text-white shadow-md shadow-orange-500/30'
                  : 'bg-slate-700 text-slate-300 group-hover:text-white group-hover:bg-slate-600'
              }`}>
                <Megaphone className="w-6 h-6" />
              </div>
              <span className={`text-[11px] font-black px-2.5 py-1 rounded-full uppercase tracking-wider border ${
                studioMode === 'ads-links'
                  ? 'bg-orange-500 text-white border-orange-400'
                  : 'bg-slate-700 text-slate-400 border-slate-600'
              }`}>
                Option 1
              </span>
            </div>

            <h3 className="text-base sm:text-lg font-black text-white font-['Outfit'] flex items-center gap-2">
              <span>لائیو ویب سائٹ ایڈیٹر ود ایڈز اور لنکس</span>
            </h3>
            <p className="text-xs text-orange-400 font-bold mt-0.5">
              Live Website Editor with Ads & Links Manager
            </p>
            <p className="text-xs text-slate-300 mt-2 leading-relaxed">
              Full interactive website dashboard with real-time Ad banner management, header & footer navigation links, social profile URLs, custom redirects, and dynamic pages.
            </p>

            <div className="mt-4 flex items-center justify-between pt-3 border-t border-slate-700/60 text-xs">
              <span className="text-slate-400 font-medium">
                {db.ads?.length || 0} Ad Campaigns Active
              </span>
              <span className={`font-bold flex items-center gap-1 ${
                studioMode === 'ads-links' ? 'text-orange-400' : 'text-slate-400 group-hover:text-white'
              }`}>
                <span>{studioMode === 'ads-links' ? 'Active Mode' : 'Switch to Option 1'}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </span>
            </div>
          </div>

          {/* OPTION 2: LIVE FULL WEBSITE CUSTOMIZER */}
          <div
            onClick={() => setStudioMode('full-website')}
            className={`p-4 sm:p-5 rounded-2xl border-2 transition-all duration-300 cursor-pointer text-left relative group ${
              studioMode === 'full-website'
                ? 'bg-gradient-to-br from-purple-500/20 to-indigo-500/10 border-purple-500 shadow-lg shadow-purple-500/10'
                : 'bg-slate-800/60 hover:bg-slate-800 border-slate-700/80 hover:border-slate-600'
            }`}
          >
            <div className="flex items-start justify-between gap-3 mb-3">
              <div className={`w-12 h-12 rounded-2xl flex items-center justify-center transition ${
                studioMode === 'full-website'
                  ? 'bg-gradient-to-br from-purple-500 to-indigo-600 text-white shadow-md shadow-purple-500/30'
                  : 'bg-slate-700 text-slate-300 group-hover:text-white group-hover:bg-slate-600'
              }`}>
                <Palette className="w-6 h-6" />
              </div>
              <span className={`text-[11px] font-black px-2.5 py-1 rounded-full uppercase tracking-wider border ${
                studioMode === 'full-website'
                  ? 'bg-purple-600 text-white border-purple-500'
                  : 'bg-slate-700 text-slate-400 border-slate-600'
              }`}>
                Option 2
              </span>
            </div>

            <h3 className="text-base sm:text-lg font-black text-white font-['Outfit'] flex items-center gap-2">
              <span>لائیو ایڈیٹر ویب سائٹ ود ٹیکسٹ، بیک گراؤنڈ اینڈ فوٹر</span>
            </h3>
            <p className="text-xs text-purple-400 font-bold mt-0.5">
              Live Full Website Editor (Text, Backgrounds, Buttons & Footer)
            </p>
            <p className="text-xs text-slate-300 mt-2 leading-relaxed">
              Complete hands-on design suite: change typography, font sizes, heading copy, background colors, custom gradients, button styling, corner radius, and footer business details.
            </p>

            <div className="mt-4 flex items-center justify-between pt-3 border-t border-slate-700/60 text-xs">
              <span className="text-slate-400 font-medium">
                Theme: {db.theme?.bgPreset || 'Warm Sunset'}
              </span>
              <span className={`font-bold flex items-center gap-1 ${
                studioMode === 'full-website' ? 'text-purple-400' : 'text-slate-400 group-hover:text-white'
              }`}>
                <span>{studioMode === 'full-website' ? 'Active Mode' : 'Switch to Option 2'}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* ACTIVE STUDIO INTERFACE */}
      {/* ========================================================================= */}
      <div className="pt-2">
        {studioMode === 'ads-links' && (
          <LiveAdsLinksStudio
            db={db}
            onUpdateDb={onUpdateDb}
            showToast={showToast}
            onReturnToLiveSite={onReturnToLiveSite}
          />
        )}

        {studioMode === 'full-website' && (
          <LiveFullWebsiteStudio
            db={db}
            onUpdateDb={onUpdateDb}
            showToast={showToast}
            onReturnToLiveSite={onReturnToLiveSite}
          />
        )}
      </div>
    </div>
  );
};
