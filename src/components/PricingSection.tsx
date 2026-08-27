import React, { useState } from 'react';
import { Check, Star, Zap, Shield, ArrowRight, Sparkles, Tag, Flame, Clock, Building2, CheckCircle2 } from 'lucide-react';
import { AppDatabase, Plan, SessionUser } from '../types';

interface PricingSectionProps {
  db: AppDatabase;
  session: SessionUser | null;
  onUpgradePlan: (planName: string) => void;
  onOpenPaymentModal: (plan: Plan, billingCycle: 'monthly' | 'yearly') => void;
  onOpenAuth: (mode: 'login' | 'signup') => void;
}

export const PricingSection: React.FC<PricingSectionProps> = ({
  db,
  session,
  onUpgradePlan,
  onOpenPaymentModal,
  onOpenAuth,
}) => {
  const [billingCycle, setBillingCycle] = useState<'monthly' | 'yearly'>('monthly');

  const currentUser = session ? (db.users || []).find((u) => u && u.id === session.id) : null;
  const plans = (db.plans || []).filter((p) => p.active !== false);

  return (
    <div className="max-w-xl mx-auto px-4 py-4 space-y-6 animate-fadeIn">
      {/* Title */}
      <div className="text-center space-y-1">
        <h2 className="text-2xl sm:text-3xl font-black text-slate-900 font-['Outfit']">
          {db.site.pages.pricing.title}
        </h2>
        <p className="text-xs sm:text-sm text-slate-500 max-w-sm mx-auto">
          {db.site.pages.pricing.sub}
        </p>
      </div>

      {/* Monthly / Yearly Switch */}
      <div className="flex justify-center">
        <div className="p-1 rounded-2xl bg-slate-200/80 border border-slate-300/60 inline-flex items-center gap-1 text-xs font-bold">
          <button
            type="button"
            onClick={() => setBillingCycle('monthly')}
            className={`py-1.5 px-4 rounded-xl transition ${
              billingCycle === 'monthly'
                ? 'bg-orange-500 text-white shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Monthly
          </button>
          <button
            type="button"
            onClick={() => setBillingCycle('yearly')}
            className={`py-1.5 px-4 rounded-xl transition flex items-center gap-1 ${
              billingCycle === 'yearly'
                ? 'bg-orange-500 text-white shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <span>Yearly</span>
            <span className="text-[9px] px-1.5 py-0.2 rounded-full bg-emerald-400 text-emerald-950 uppercase font-black">
              Save 20%
            </span>
          </button>
        </div>
      </div>

      {/* Plans Stack */}
      <div className="space-y-4">
        {plans.map((plan) => {
          const isMonthly = billingCycle === 'monthly';
          const price = isMonthly ? plan.priceM : plan.priceY;
          const isCurrentPlan = currentUser?.plan === plan.name;
          const isFreePlan = plan.isFree === true || plan.planType === 'free' || plan.priceM === 0;

          return (
            <div
              key={plan.id}
              className={`p-6 rounded-3xl backdrop-blur-xl border-2 transition-all duration-300 relative shadow-md ${
                plan.popular
                  ? 'bg-white/90 border-orange-500 ring-4 ring-orange-500/10'
                  : 'bg-white/70 border-white/80'
              }`}
            >
              {plan.popular && (
                <span className="absolute -top-3 right-6 px-3 py-0.5 rounded-full bg-gradient-to-r from-orange-500 to-amber-500 text-white font-black text-[10px] uppercase tracking-wider shadow-md">
                  MOST POPULAR
                </span>
              )}

              <div className="flex items-center gap-2 flex-wrap mb-2">
                {isFreePlan ? (
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-100 border border-emerald-200 text-emerald-800 font-extrabold text-[10px] uppercase tracking-wide">
                    <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                    Instant Free Activation
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-blue-100 border border-blue-200 text-blue-800 font-extrabold text-[10px] uppercase tracking-wide">
                    <Building2 className="w-3 h-3 text-blue-600" />
                    Bank Deposit Transfer
                  </span>
                )}

                {plan.discountBadge && (
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-rose-100 border border-rose-200 text-rose-700 font-extrabold text-[10px] uppercase tracking-wide">
                    <Flame className="w-3 h-3 text-rose-600" />
                    {plan.discountBadge}
                  </span>
                )}
              </div>

              <div className="flex items-start justify-between mb-3">
                <div>
                  <h3 className="text-lg font-black text-slate-900 font-['Outfit']">
                    {plan.name} Plan
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    {plan.description || (
                      plan.name === 'Free'
                        ? 'Essential tools for testing and small projects'
                        : plan.name === 'Pro'
                        ? 'High-speed 1080p generation for creators & influencers'
                        : 'Unrestricted 4K pipeline with multi-seat and API access'
                    )}
                  </p>
                </div>
              </div>

              <div className="flex items-baseline gap-1 my-3">
                <span className="text-3xl sm:text-4xl font-black text-slate-900 font-['Outfit']">
                  ${price}
                </span>
                <span className="text-xs text-slate-500 font-semibold">
                  {price === 0 ? 'forever free' : isMonthly ? '/month' : '/year'}
                </span>
              </div>

              {plan.offerText && (
                <div className="p-2.5 rounded-xl bg-orange-50/70 border border-orange-200 text-orange-900 text-xs font-semibold flex items-center justify-between my-2">
                  <span>{plan.offerText}</span>
                  {plan.offerExpires && (
                    <span className="text-[10px] font-bold text-orange-700 flex items-center gap-1">
                      <Clock className="w-3 h-3" /> Ends {plan.offerExpires}
                    </span>
                  )}
                </div>
              )}

              <div className="space-y-2 my-4 pt-3 border-t border-slate-100">
                {(plan.features || []).map((feat, i) => (
                  <div key={i} className="flex items-center gap-2 text-xs text-slate-700">
                    <Check className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                    <span>{feat}</span>
                  </div>
                ))}
              </div>

              <button
                type="button"
                disabled={isCurrentPlan}
                onClick={() => {
                  if (!session) {
                    onOpenAuth('login');
                    return;
                  }

                  if (isFreePlan) {
                    // Auto-activate immediately
                    onUpgradePlan(plan.name);
                  } else {
                    // Open manual bank transfer deposit checkout modal
                    onOpenPaymentModal(plan, billingCycle);
                  }
                }}
                className={`w-full py-3 px-4 rounded-2xl font-bold text-xs sm:text-sm flex items-center justify-center gap-2 transition-all shadow-md ${
                  isCurrentPlan
                    ? 'bg-emerald-100 text-emerald-800 cursor-default shadow-none'
                    : plan.popular
                    ? 'bg-gradient-to-r from-orange-500 to-amber-600 hover:from-orange-600 hover:to-amber-700 text-white shadow-orange-500/25'
                    : 'bg-slate-900 hover:bg-slate-800 text-white'
                }`}
              >
                {isCurrentPlan ? (
                  <span>Currently Active Plan</span>
                ) : isFreePlan ? (
                  <>
                    <span>Switch to Free Tier (Auto Active)</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                ) : (
                  <>
                    <Building2 className="w-4 h-4" />
                    <span>Pay via Bank Transfer / EasyPaisa / JazzCash</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
};

