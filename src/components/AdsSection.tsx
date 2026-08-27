import React, { useState } from 'react';
import { 
  Megaphone, Wand2, Download, RotateCcw, RefreshCw, 
  Sparkles, Check, Play, Copy 
} from 'lucide-react';
import { AppDatabase, SessionUser } from '../types';
import { AI } from '../utils/ai';

interface AdsSectionProps {
  db: AppDatabase;
  session: SessionUser | null;
  onUseQuota?: () => boolean;
  onAddContent?: (title: string, type: 'ads') => void;
  showToast: (msg: string, type?: 's' | 'e' | 'i') => void;
  onOpenAuth?: (mode: 'login' | 'signup') => void;
  onOpenPricing?: () => void;
}

export const AdsSection: React.FC<AdsSectionProps> = ({
  db,
  session,
  onUseQuota,
  onAddContent,
  showToast,
  onOpenAuth,
  onOpenPricing,
}) => {
  const [brand, setBrand] = useState('NovaTech Audio');
  const [description, setDescription] = useState('Premium wireless noise-cancelling headphones with 40-hour battery life and spatial audio.');
  const [platform, setPlatform] = useState(db.tools.adPlatforms[0] || 'Instagram Reels / Feed');
  const [tone, setTone] = useState(db.tools.adTones[0] || 'High-Energy & Urgent');
  const [cta, setCta] = useState('Shop Now — 50% Off Flash Sale!');

  const [loading, setLoading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [script, setScript] = useState('');
  const [adImage, setAdImage] = useState('');

  const handleGenerateAd = async () => {
    if (!brand.trim() || !description.trim()) {
      showToast('Brand name and product description are required', 'e');
      return;
    }

    const canProceed = onUseQuota ? onUseQuota() : true;
    if (!canProceed) return;

    setLoading(true);
    setProgress(15);
    setScript('');
    setAdImage('');

    try {
      // 1. Generate Ad Script using AI text
      setProgress(35);
      const prompt = `Write a viral high-converting ${tone} video advertisement script for "${brand}" (${description}). Platform: ${platform}. CTA: ${cta}. Structure with: [HOOK (0-3s)], [BODY/BENEFITS], and [STRONG CALL TO ACTION]. Keep under 70 words total.`;
      
      let generatedScript = await AI.text(prompt, db);
      if (!generatedScript) {
        generatedScript = `🎬 [HOOK]: Stop compromising on your sound.\n✨ [BODY]: ${brand} delivers crisp acoustics, 40hr battery, and deep studio bass.\n🔥 [CALL TO ACTION]: ${cta}`;
      }
      setScript(generatedScript);

      // 2. Generate Commercial Product Visual using Pollinations
      setProgress(65);
      const visualPrompt = `Professional product commercial photography of ${brand} ${description}, studio lighting, advertising campaign aesthetic, 8k resolution, photorealistic, ${tone} mood, commercial advertisement`;
      const imageUrl = await AI.image(visualPrompt, 1280, 720);

      setAdImage(imageUrl);
      setProgress(100);
      showToast('Ad script & commercial visual generated!', 's');

      onAddContent(`${brand} Ad Campaign`, 'ads');
    } catch (e) {
      showToast('Generation failed. Please retry.', 'e');
    } finally {
      setLoading(false);
    }
  };

  const handleDownloadImage = async () => {
    if (!adImage) return;
    try {
      const res = await fetch(adImage);
      const blob = await res.blob();
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      const safeBrand = (brand || 'ad').toLowerCase().replace(/\s+/g, '-');
      a.download = `ai-masterhub-ad-${safeBrand}.jpg`;
      a.click();
      showToast('Ad image downloaded!', 's');
    } catch (e) {
      window.open(adImage, '_blank');
    }
  };

  return (
    <div className="max-w-xl mx-auto px-4 py-4 space-y-5 animate-fadeIn">
      <div>
        <h2 className="text-2xl font-black text-slate-900 font-['Outfit']">
          {db.site.pages.ads.title}
        </h2>
        <p className="text-xs text-slate-500 mt-0.5">
          {db.site.pages.ads.sub}
        </p>
      </div>

      <div className="p-5 rounded-3xl bg-white/70 backdrop-blur-xl border border-white/80 shadow-md space-y-4">
        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
            Brand / Product Name
          </label>
          <input
            type="text"
            value={brand}
            onChange={(e) => setBrand(e.target.value)}
            placeholder="e.g. NovaTech"
            className="w-full px-3 py-2.5 text-xs sm:text-sm rounded-xl bg-white border border-slate-300 focus:border-orange-500 focus:ring-2 focus:ring-orange-500/20 outline-none"
          />
        </div>

        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
            Key Features & Offer Details
          </label>
          <textarea
            rows={3}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="What makes this product special? Any discounts?"
            className="w-full p-3 text-xs sm:text-sm rounded-xl bg-white border border-slate-300 focus:border-orange-500 focus:ring-2 focus:ring-orange-500/20 outline-none"
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Target Channel</label>
            <select
              value={platform}
              onChange={(e) => setPlatform(e.target.value)}
              className="w-full px-3 py-2 text-xs rounded-xl bg-white border border-slate-300 outline-none"
            >
              {db.tools.adPlatforms.map((p, i) => (
                <option key={i} value={p}>
                  {p}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Marketing Tone</label>
            <select
              value={tone}
              onChange={(e) => setTone(e.target.value)}
              className="w-full px-3 py-2 text-xs rounded-xl bg-white border border-slate-300 outline-none"
            >
              {db.tools.adTones.map((t, i) => (
                <option key={i} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">
            Call To Action (CTA)
          </label>
          <input
            type="text"
            value={cta}
            onChange={(e) => setCta(e.target.value)}
            placeholder="e.g. Shop Now — Limited Stock"
            className="w-full px-3 py-2 text-xs rounded-xl bg-white border border-slate-300 outline-none"
          />
        </div>

        <button
          type="button"
          onClick={handleGenerateAd}
          disabled={loading}
          className="w-full py-3.5 px-6 rounded-2xl bg-gradient-to-r from-orange-500 via-orange-600 to-amber-600 hover:from-orange-600 hover:to-amber-700 text-white font-extrabold text-sm shadow-lg shadow-orange-500/25 flex items-center justify-center gap-2 cursor-pointer transition disabled:opacity-60"
        >
          {loading ? (
            <>
              <RefreshCw className="w-4 h-4 animate-spin" />
              <span>Synthesizing Ad Campaign...</span>
            </>
          ) : (
            <>
              <Megaphone className="w-4 h-4" />
              <span>Generate AI Ad Campaign</span>
            </>
          )}
        </button>
      </div>

      {/* Ad Output */}
      <div className="p-5 rounded-3xl bg-white/70 backdrop-blur-xl border border-white/80 shadow-md space-y-4">
        <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700 flex items-center gap-1.5">
          <Sparkles className="w-4 h-4 text-orange-600" />
          Generated Ad Assets
        </h4>

        {/* Ad Visual Preview */}
        <div className="relative aspect-video rounded-2xl bg-slate-900 overflow-hidden shadow-inner flex items-center justify-center">
          {adImage ? (
            <>
              <img src={adImage} alt="Ad Visual" className="w-full h-full object-cover" />
              <span className="absolute top-2 left-2 px-2.5 py-1 rounded-md bg-orange-600 text-white text-[10px] font-extrabold shadow">
                {brand.toUpperCase()} AD
              </span>
            </>
          ) : (
            <div className="text-center p-6 text-slate-400 space-y-2">
              <Megaphone className="w-10 h-10 mx-auto opacity-30" />
              <p className="text-xs">Generated commercial ad creative appears here</p>
            </div>
          )}
        </div>

        {/* Script Box */}
        {script && (
          <div className="p-4 rounded-2xl bg-slate-900 text-white space-y-2 shadow-inner">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold text-amber-400 uppercase tracking-wider">
                AI Voiceover & Copy Script
              </span>
              <button
                type="button"
                onClick={() => {
                  navigator.clipboard.writeText(script);
                  showToast('Script copied to clipboard!', 's');
                }}
                className="p-1 text-slate-400 hover:text-white"
                title="Copy script"
              >
                <Copy className="w-3.5 h-3.5" />
              </button>
            </div>
            <p className="text-xs sm:text-sm whitespace-pre-wrap leading-relaxed font-mono">
              {script}
            </p>
          </div>
        )}

        {/* Action buttons */}
        {adImage && (
          <div className="flex gap-2">
            <button
              type="button"
              onClick={handleDownloadImage}
              className="flex-1 py-2.5 rounded-xl bg-orange-500 hover:bg-orange-600 text-white font-bold text-xs flex items-center justify-center gap-1.5 shadow"
            >
              <Download className="w-4 h-4" /> Download Ad Creative
            </button>
            <button
              type="button"
              onClick={handleGenerateAd}
              className="flex-1 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-xs flex items-center justify-center gap-1.5"
            >
              <RotateCcw className="w-4 h-4" /> Re-Generate
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
