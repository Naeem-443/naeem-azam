import React from 'react';
import { Sparkles, ArrowRight, Star, Gift, CheckCircle2, Shield, Lock, ExternalLink } from 'lucide-react';
import { AppDatabase, PageId, SessionUser } from '../types';
import { LOGO_URL, LOGO_FALLBACK_SVG } from '../utils/db';
import { DynamicIcon } from './DynamicIcon';

interface HomeSectionProps {
  db: AppDatabase;
  session: SessionUser | null;
  onNavigate: (page: PageId) => void;
  onOpenAuth: (mode: 'login' | 'signup' | 'admin') => void;
}

export const HomeSection: React.FC<HomeSectionProps> = ({
  db,
  session,
  onNavigate,
  onOpenAuth,
}) => {
  const hero = db.site.hero;
  const logoSrc = db.logo || LOGO_URL;

  const colorStyles: Record<string, { bg: string; text: string; ring: string }> = {
    o: { bg: 'bg-orange-500/10', text: 'text-orange-600', ring: 'border-orange-200' },
    g: { bg: 'bg-emerald-500/10', text: 'text-emerald-600', ring: 'border-emerald-200' },
    r: { bg: 'bg-rose-500/10', text: 'text-rose-600', ring: 'border-rose-200' },
    p: { bg: 'bg-purple-500/10', text: 'text-purple-600', ring: 'border-purple-200' },
  };

  return (
    <div className="max-w-xl mx-auto px-4 py-6 space-y-8 animate-fadeIn">
      {/* Hero Central Header */}
      <div className="text-center space-y-4">
        {/* Prominent Centerpiece Logo */}
        <div className="relative inline-block mx-auto group">
          <div className="absolute -inset-2 rounded-full bg-gradient-to-r from-orange-400 to-emerald-400 opacity-40 blur-lg group-hover:opacity-75 transition duration-500"></div>
          <img
            src={logoSrc}
            onError={(e) => {
              (e.target as HTMLImageElement).src = LOGO_FALLBACK_SVG;
            }}
            alt="AI Master Hub"
            className="relative w-24 h-24 sm:w-28 sm:h-28 rounded-3xl object-cover border-4 border-white/80 shadow-2xl shadow-orange-500/20"
          />
        </div>

        {/* Badge */}
        <div>
          <span className="inline-flex items-center gap-1.5 py-1 px-3.5 rounded-full bg-white/70 backdrop-blur-md border border-orange-200/80 text-xs font-bold text-orange-600 shadow-sm">
            <span className="w-2 h-2 rounded-full bg-orange-500 animate-ping"></span>
            {hero.badge}
          </span>
        </div>

        {/* Main Display Typography */}
        <h1 className="text-3xl sm:text-4xl md:text-5xl font-black text-slate-900 tracking-tight leading-[1.08] font-['Outfit']">
          {hero.t1} <br />
          <span className="bg-gradient-to-r from-orange-500 via-amber-500 to-emerald-600 bg-clip-text text-transparent">
            {hero.t2}
          </span>{' '}
          <br />
          {hero.t3}
        </h1>

        {/* Subtitle */}
        <p className="text-xs sm:text-sm text-slate-600 max-w-md mx-auto leading-relaxed">
          {hero.sub}
        </p>

        {/* Live Counters */}
        <div className="flex items-center justify-center gap-6 pt-2">
          {hero.stats.map((st, i) => (
            <div key={i} className="text-center">
              <span className="font-extrabold text-base sm:text-lg text-slate-900 font-['Outfit'] block">
                {st.v}
              </span>
              <span className="text-[11px] text-slate-500 uppercase tracking-wider font-semibold">
                {st.l}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Feature Cards Grid (4 Tools) */}
      <div className="grid grid-cols-2 gap-3 sm:gap-4">
        {db.site.cards.map((card, idx) => {
          const style = colorStyles[card.color] || colorStyles.o;
          return (
            <div
              key={idx}
              onClick={() => onNavigate(card.page)}
              className="p-4 rounded-2xl bg-white/60 hover:bg-white/90 backdrop-blur-xl border border-white/70 hover:border-orange-300/60 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 cursor-pointer group"
            >
              <div className={`w-10 h-10 rounded-xl ${style.bg} ${style.text} flex items-center justify-center mb-3 shadow-inner group-hover:scale-110 transition duration-300`}>
                <DynamicIcon name={card.icon} className="w-5 h-5" />
              </div>
              <h4 className="font-extrabold text-xs sm:text-sm text-slate-900 group-hover:text-orange-600 transition font-['Outfit']">
                {card.t}
              </h4>
              <p className="text-[11px] text-slate-500 mt-0.5 line-clamp-2">
                {card.d}
              </p>
            </div>
          );
        })}
      </div>

      {/* CTA Button */}
      <div className="text-center pt-2">
        <button
          onClick={() => onNavigate('pricing')}
          className="py-3 px-6 rounded-2xl bg-gradient-to-r from-orange-500 via-orange-600 to-amber-600 hover:from-orange-600 hover:to-amber-700 text-white font-bold text-xs sm:text-sm shadow-xl shadow-orange-500/25 hover:shadow-2xl hover:shadow-orange-500/35 hover:-translate-y-0.5 active:translate-y-0 transition-all inline-flex items-center gap-2"
        >
          <span>{hero.cta}</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>

      {/* Guest Notice (if not logged in) */}
      {!session && (
        <div className="p-4 rounded-2xl bg-white/70 backdrop-blur-md border border-orange-200/80 shadow-sm flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-orange-100 text-orange-600 flex-shrink-0">
            <Gift className="w-5 h-5" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-xs font-bold text-slate-900">
              Guest Quota: {db.settings.guestLimit} Generation / Day
            </p>
            <p className="text-[11px] text-slate-500">
              Sign up free to unlock {db.settings.freeLimit} generations daily and save your creations!
            </p>
          </div>
          <button
            onClick={() => onOpenAuth('signup')}
            className="py-1.5 px-3 rounded-xl bg-orange-500 hover:bg-orange-600 text-white font-bold text-xs shadow-sm flex-shrink-0"
          >
            Sign Up
          </button>
        </div>
      )}
    </div>
  );
};
