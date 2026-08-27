import React, { useEffect } from 'react';
import { AdItem, AdPosition, AppDatabase } from '../types';
import { ExternalLink, Sparkles } from 'lucide-react';

interface AdBannerProps {
  ads?: AdItem[];
  db?: AppDatabase;
  position: AdPosition;
  currentPage?: string;
  onNavigate?: (url: string) => void;
  onTrackClick?: (adId: string) => void;
  onTrackImpression?: (adId: string) => void;
  onUpdateDb?: (updater: (prev: AppDatabase) => AppDatabase) => void;
  className?: string;
}

export const AdBanner: React.FC<AdBannerProps> = ({
  ads,
  db,
  position,
  currentPage,
  onNavigate,
  onTrackClick,
  onTrackImpression,
  onUpdateDb,
  className = '',
}) => {
  const adList = Array.isArray(ads) ? ads : Array.isArray(db?.ads) ? db!.ads : [];

  // Find active ad for this position & page
  const activeAd = adList.find((a) => {
    if (!a || !a.enabled) return false;
    
    // Position match
    const posMatch = a.position === position || 
      (position === 'header_top' && a.position === 'header-top') ||
      (position === 'header-top' && a.position === 'header_top') ||
      (position === 'in_content' && a.position === 'homepage-mid') ||
      (position === 'sidebar' && (a.position === 'sidebar_left' || a.position === 'sidebar_right'));

    if (!posMatch) return false;

    // Page match
    if (currentPage && a.targetPage && a.targetPage !== 'all' && a.targetPage !== currentPage) {
      return false;
    }

    return true;
  });

  useEffect(() => {
    if (activeAd) {
      if (onTrackImpression) {
        onTrackImpression(activeAd.id);
      } else if (onUpdateDb) {
        onUpdateDb((prev) => ({
          ...prev,
          ads: (prev.ads || []).map((a) =>
            a.id === activeAd.id ? { ...a, impressions: (a.impressions || 0) + 1 } : a
          ),
        }));
      }
    }
  }, [activeAd?.id, onTrackImpression, onUpdateDb]);

  if (!activeAd) return null;

  const handleClick = (e: React.MouseEvent) => {
    if (onTrackClick) {
      onTrackClick(activeAd.id);
    } else if (onUpdateDb) {
      onUpdateDb((prev) => ({
        ...prev,
        ads: (prev.ads || []).map((a) =>
          a.id === activeAd.id ? { ...a, clicks: (a.clicks || 0) + 1 } : a
        ),
      }));
    }

    const targetLink = activeAd.link || activeAd.targetUrl;
    if (targetLink) {
      if (targetLink.startsWith('http')) {
        window.open(targetLink, activeAd.target || '_blank');
      } else if (onNavigate) {
        onNavigate(targetLink);
      }
    }
  };

  // Custom Ad Code (HTML/AdSense)
  if (activeAd.code && activeAd.code.trim()) {
    return (
      <div 
        className={`w-full max-w-7xl mx-auto my-4 p-2 rounded-2xl bg-white/60 backdrop-blur-md border border-orange-200/60 shadow-sm overflow-hidden ${className}`}
        dangerouslySetInnerHTML={{ __html: activeAd.code }}
      />
    );
  }

  const bannerImg = activeAd.image || activeAd.imageUrl;

  // Image / Custom Styled Banner
  return (
    <div
      onClick={handleClick}
      className={`w-full max-w-7xl mx-auto my-4 rounded-2xl overflow-hidden cursor-pointer group transition-all duration-300 hover:shadow-xl hover:-translate-y-0.5 border border-white/80 bg-gradient-to-r from-orange-500/10 via-amber-500/10 to-emerald-500/10 backdrop-blur-xl shadow-sm ${className}`}
    >
      {bannerImg ? (
        <div className="relative overflow-hidden">
          <img
            src={bannerImg}
            alt={activeAd.title}
            className="w-full h-28 sm:h-36 md:h-44 object-cover group-hover:scale-102 transition duration-500"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent flex flex-col justify-end p-4 text-white">
            <div className="flex items-center justify-between">
              <div>
                <span className="text-[10px] uppercase tracking-wider font-extrabold bg-orange-500/90 text-white px-2 py-0.5 rounded-md shadow-xs">
                  Sponsored • {activeAd.title}
                </span>
                <h4 className="font-extrabold text-sm sm:text-base font-['Outfit'] mt-1 text-white drop-shadow-sm">
                  {activeAd.title}
                </h4>
              </div>
              <span className="p-2 rounded-xl bg-white/20 hover:bg-white/30 backdrop-blur-md text-white text-xs font-bold flex items-center gap-1">
                <span>Learn More</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </span>
            </div>
          </div>
        </div>
      ) : (
        <div className="p-4 sm:p-5 flex flex-col sm:flex-row items-center justify-between gap-3 text-slate-800">
          <div className="flex items-center gap-3 text-center sm:text-left">
            <div className="p-2.5 rounded-xl bg-gradient-to-br from-orange-500 to-amber-500 text-white shadow-md shadow-orange-500/20">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <span className="text-[10px] uppercase tracking-widest font-extrabold text-orange-600 bg-orange-100/80 px-2 py-0.5 rounded-md">
                Featured Promotion
              </span>
              <h4 className="font-black text-sm sm:text-base text-slate-900 font-['Outfit'] mt-0.5">
                {activeAd.title}
              </h4>
            </div>
          </div>
          <button
            type="button"
            className="py-2 px-4 rounded-xl bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-white font-bold text-xs shadow-md shadow-orange-500/20 flex items-center gap-1.5 flex-shrink-0 transition"
          >
            <span>Explore Offer</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </button>
        </div>
      )}
    </div>
  );
};
