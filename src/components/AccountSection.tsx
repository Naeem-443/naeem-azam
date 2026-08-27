import React from 'react';
import { 
  User, Shield, LogOut, CheckCircle2, AlertCircle, 
  ArrowUpRight, Sparkles, Film, Tag 
} from 'lucide-react';
import { AppDatabase, SessionUser } from '../types';
import { getTodayStr } from '../utils/db';

interface AccountSectionProps {
  db: AppDatabase;
  session: SessionUser | null;
  onLogout: () => void;
  onOpenPricing: () => void;
  onOpenAuth: (mode: 'login' | 'signup') => void;
}

export const AccountSection: React.FC<AccountSectionProps> = ({
  db,
  session,
  onLogout,
  onOpenPricing,
  onOpenAuth,
}) => {
  if (!session) {
    return (
      <div className="max-w-xl mx-auto px-4 py-8 text-center space-y-4 animate-fadeIn">
        <div className="w-16 h-16 rounded-3xl bg-orange-100 text-orange-600 flex items-center justify-center mx-auto shadow-inner">
          <User className="w-8 h-8" />
        </div>
        <h2 className="text-xl font-bold text-slate-900 font-['Outfit']">
          Sign In to Access Your Account
        </h2>
        <p className="text-xs text-slate-500 max-w-sm mx-auto">
          Manage your active subscription plan, check daily AI video generation quotas, and download your creations.
        </p>
        <div className="flex justify-center gap-2 pt-2">
          <button
            onClick={() => onOpenAuth('login')}
            className="py-2.5 px-5 rounded-2xl bg-orange-500 hover:bg-orange-600 text-white font-bold text-xs shadow-md shadow-orange-500/20"
          >
            Sign In
          </button>
          <button
            onClick={() => onOpenAuth('signup')}
            className="py-2.5 px-5 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-xs"
          >
            Create Free Account
          </button>
        </div>
      </div>
    );
  }

  const user = (db.users || []).find((u) => u && u.id === session.id);
  if (!user) return null;

  const todayStr = getTodayStr();
  const currentUsage = user.usageDate === todayStr ? user.used : 0;
  const maxQuota =
    user.plan === 'Studio'
      ? 999999
      : user.plan === 'Pro'
      ? db.settings.proLimit
      : db.settings.freeLimit;

  const quotaPercent = maxQuota === 999999 ? 100 : Math.min(100, Math.round((currentUsage / maxQuota) * 100));
  const planObj = (db.plans || []).find((p) => p && p.name === user.plan);

  return (
    <div className="max-w-xl mx-auto px-4 py-4 space-y-5 animate-fadeIn">
      <div>
        <h2 className="text-2xl font-black text-slate-900 font-['Outfit']">
          My Account & Quotas
        </h2>
        <p className="text-xs text-slate-500 mt-0.5">
          Profile details, daily render limits and plan features.
        </p>
      </div>

      {/* Profile Card */}
      <div className="p-5 rounded-3xl bg-white/70 backdrop-blur-xl border border-white/80 shadow-md flex items-center gap-4 flex-wrap">
        <div className="w-16 h-16 rounded-2xl bg-gradient-to-r from-orange-500 to-amber-500 text-white font-black text-2xl flex items-center justify-center shadow-lg shadow-orange-500/25">
          {user.name.charAt(0).toUpperCase()}
        </div>
        <div className="flex-1 min-w-[160px]">
          <h3 className="text-base font-extrabold text-slate-900 font-['Outfit']">
            {user.name}
          </h3>
          <p className="text-xs text-slate-500">{user.email}</p>
          <p className="text-[10px] text-slate-400 mt-1">Joined: {user.joined}</p>
        </div>
        <div className="text-right">
          <span className={`inline-block px-3 py-1 rounded-full text-xs font-black uppercase tracking-wide ${
            user.plan === 'Studio'
              ? 'bg-purple-100 text-purple-700'
              : user.plan === 'Pro'
              ? 'bg-orange-100 text-orange-700'
              : 'bg-slate-100 text-slate-700'
          }`}>
            {user.plan} Tier
          </span>
        </div>
      </div>

      {/* Daily Usage Quota Card */}
      <div className="p-5 rounded-3xl bg-white/70 backdrop-blur-xl border border-white/80 shadow-md space-y-3">
        <div className="flex items-center justify-between text-xs font-bold text-slate-800">
          <span>Today's AI Generation Quota</span>
          <span className="font-mono">
            {currentUsage} / {maxQuota === 999999 ? 'Unlimited (∞)' : maxQuota} Renders
          </span>
        </div>
        <div className="w-full h-3 rounded-full bg-slate-200 overflow-hidden">
          <div
            className={`h-full transition-all duration-300 ${
              quotaPercent >= 100 && maxQuota !== 999999
                ? 'bg-rose-500'
                : 'bg-gradient-to-r from-orange-500 to-emerald-500'
            }`}
            style={{ width: `${quotaPercent}%` }}
          ></div>
        </div>
        {quotaPercent >= 100 && maxQuota !== 999999 && (
          <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center justify-between">
            <span className="flex items-center gap-1.5 font-semibold">
              <AlertCircle className="w-4 h-4" /> Daily limit reached!
            </span>
            <button
              onClick={onOpenPricing}
              className="underline font-bold hover:text-rose-900"
            >
              Upgrade Plan
            </button>
          </div>
        )}
      </div>

      {/* Plan Features & Upgrade CTA */}
      <div className="p-5 rounded-3xl bg-white/70 backdrop-blur-xl border border-white/80 shadow-md space-y-4">
        <div className="flex items-center justify-between">
          <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700">
            Included in your {user.plan} Plan
          </h4>
          {user.plan !== 'Studio' && (
            <button
              onClick={onOpenPricing}
              className="text-xs font-bold text-orange-600 hover:text-orange-700 flex items-center gap-1"
            >
              <span>Upgrade Tier</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        <div className="space-y-2">
          {planObj?.features.map((f, i) => (
            <div key={i} className="flex items-center gap-2 text-xs text-slate-700">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 flex-shrink-0" />
              <span>{f}</span>
            </div>
          ))}
        </div>

        <div className="pt-3 border-t border-slate-100 flex gap-2">
          <button
            onClick={onLogout}
            className="w-full py-2.5 px-4 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 font-bold text-xs flex items-center justify-center gap-1.5 transition"
          >
            <LogOut className="w-4 h-4" /> Sign Out
          </button>
        </div>
      </div>
    </div>
  );
};
