import React, { useState } from 'react';
import { 
  Palette, Upload, Download, RotateCcw, RefreshCw, 
  Sparkles, FileVideo, X, Wand2 
} from 'lucide-react';
import { AppDatabase, SessionUser } from '../types';
import { AI } from '../utils/ai';
import { DynamicIcon } from './DynamicIcon';

interface ThematicSectionProps {
  db: AppDatabase;
  session: SessionUser | null;
  onUseQuota?: () => boolean;
  onAddContent?: (title: string, type: 'thematic') => void;
  showToast: (msg: string, type?: 's' | 'e' | 'i') => void;
  onOpenAuth?: (mode: 'login' | 'signup') => void;
  onOpenPricing?: () => void;
}

export const ThematicSection: React.FC<ThematicSectionProps> = ({
  db,
  session,
  onUseQuota,
  onAddContent,
  showToast,
  onOpenAuth,
  onOpenPricing,
}) => {
  const [selectedThemeIndex, setSelectedThemeIndex] = useState(0);
  const [intensity, setIntensity] = useState(db.tools.intensities[1] || 'Moderate Balance (50%)');
  const [sceneDesc, setSceneDesc] = useState('Crowded Tokyo street with neon signs reflecting in rain puddles');
  const [videoFile, setVideoFile] = useState<File | null>(null);

  const [loading, setLoading] = useState(false);
  const [themedImage, setThemedImage] = useState('');

  const themes = db.tools.themes;
  const currentTheme = themes[selectedThemeIndex] || themes[0];

  const handleApplyTheme = async () => {
    if (!sceneDesc.trim()) {
      showToast('Please describe the video scene or upload a file', 'e');
      return;
    }

    const canProceed = onUseQuota ? onUseQuota() : true;
    if (!canProceed) return;

    setLoading(true);
    setThemedImage('');

    try {
      const prompt = `${sceneDesc}, ${currentTheme.n} cinematic color grading, ${currentTheme.c} lighting aesthetic, ${intensity} color grade, volumetric lighting, photorealistic, 8k, cinematic camera`;
      const resultUrl = await AI.image(prompt, 1280, 720);

      setThemedImage(resultUrl);
      showToast(`${currentTheme.n} theme applied successfully!`, 's');

      onAddContent(`${currentTheme.n} Thematic Edit`, 'thematic');
    } catch (e) {
      showToast('Theme render timed out. Please try again.', 'e');
    } finally {
      setLoading(false);
    }
  };

  const handleDownloadThemed = async () => {
    if (!themedImage) return;
    try {
      const res = await fetch(themedImage);
      const blob = await res.blob();
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      const safeThemeName = (currentTheme?.n || 'theme').toLowerCase().replace(/\s+/g, '-');
      a.download = `ai-thematic-${safeThemeName}.jpg`;
      a.click();
      showToast('Themed visual downloaded!', 's');
    } catch (e) {
      window.open(themedImage, '_blank');
    }
  };

  return (
    <div className="max-w-xl mx-auto px-4 py-4 space-y-5 animate-fadeIn">
      <div>
        <h2 className="text-2xl font-black text-slate-900 font-['Outfit']">
          {db.site.pages.thematic.title}
        </h2>
        <p className="text-xs text-slate-500 mt-0.5">
          {db.site.pages.thematic.sub}
        </p>
      </div>

      <div className="p-5 rounded-3xl bg-white/70 backdrop-blur-xl border border-white/80 shadow-md space-y-4">
        {/* Upload Clip (Optional) */}
        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
            Input Video / Base Footage (Optional)
          </label>
          {videoFile ? (
            <div className="p-3 rounded-2xl bg-orange-50 border border-orange-200 flex items-center justify-between">
              <div className="flex items-center gap-2 min-w-0">
                <FileVideo className="w-5 h-5 text-orange-600 flex-shrink-0" />
                <div className="truncate">
                  <p className="text-xs font-bold text-slate-900 truncate">{videoFile.name}</p>
                  <p className="text-[10px] text-slate-500">{(videoFile.size / 1024 / 1024).toFixed(1)} MB</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setVideoFile(null)}
                className="p-1 text-slate-400 hover:text-slate-700"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <label className="flex flex-col items-center justify-center p-4 rounded-2xl border-2 border-dashed border-slate-300 hover:border-orange-500 bg-white/50 hover:bg-orange-50/30 cursor-pointer transition">
              <Upload className="w-5 h-5 text-slate-400 mb-1" />
              <p className="text-xs font-semibold text-slate-700">Click or drag source video</p>
              <input type="file" accept="video/*" onChange={(e) => e.target.files?.[0] && setVideoFile(e.target.files[0])} className="hidden" />
            </label>
          )}
        </div>

        {/* Cinematic Themes Grid */}
        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-2">
            Select Cinematic Theme
          </label>
          <div className="grid grid-cols-4 gap-2">
            {themes.map((th, idx) => {
              const isSelected = selectedThemeIndex === idx;
              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setSelectedThemeIndex(idx)}
                  className={`p-2.5 rounded-2xl border-2 flex flex-col items-center justify-center text-center transition-all ${
                    isSelected
                      ? 'bg-orange-500/10 border-orange-500 shadow-md scale-105'
                      : 'bg-white border-slate-200 hover:border-slate-300'
                  }`}
                >
                  <div
                    style={{ color: th.c }}
                    className="w-8 h-8 rounded-xl bg-slate-100 flex items-center justify-center mb-1 shadow-inner"
                  >
                    <DynamicIcon name={th.i} className="w-4 h-4" />
                  </div>
                  <span className="text-[10px] font-bold text-slate-800 line-clamp-1">
                    {th.n}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Intensity */}
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">
            Grading Intensity
          </label>
          <select
            value={intensity}
            onChange={(e) => setIntensity(e.target.value)}
            className="w-full px-3 py-2 text-xs rounded-xl bg-white border border-slate-300 outline-none"
          >
            {db.tools.intensities.map((item, i) => (
              <option key={i} value={item}>
                {item}
              </option>
            ))}
          </select>
        </div>

        {/* Scene description */}
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">
            Scene Description for Thematic Rendering
          </label>
          <input
            type="text"
            value={sceneDesc}
            onChange={(e) => setSceneDesc(e.target.value)}
            placeholder="e.g. City street at night with reflections"
            className="w-full px-3 py-2.5 text-xs sm:text-sm rounded-xl bg-white border border-slate-300 focus:border-orange-500 focus:ring-2 focus:ring-orange-500/20 outline-none"
          />
        </div>

        {/* Submit */}
        <button
          type="button"
          onClick={handleApplyTheme}
          disabled={loading}
          className="w-full py-3.5 px-6 rounded-2xl bg-gradient-to-r from-orange-500 via-orange-600 to-amber-600 hover:from-orange-600 hover:to-amber-700 text-white font-extrabold text-sm shadow-lg shadow-orange-500/25 flex items-center justify-center gap-2 cursor-pointer transition disabled:opacity-60"
        >
          {loading ? (
            <>
              <RefreshCw className="w-4 h-4 animate-spin" />
              <span>Rendering Thematic Grade...</span>
            </>
          ) : (
            <>
              <Palette className="w-4 h-4" />
              <span>Apply {currentTheme.n} Theme</span>
            </>
          )}
        </button>
      </div>

      {/* Result Display */}
      <div className="p-5 rounded-3xl bg-white/70 backdrop-blur-xl border border-white/80 shadow-md space-y-4">
        <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700 flex items-center gap-1.5">
          <Sparkles className="w-4 h-4 text-orange-600" />
          Themed Visual Preview
        </h4>

        <div className="relative aspect-video rounded-2xl bg-slate-900 overflow-hidden shadow-inner flex items-center justify-center">
          {themedImage ? (
            <>
              <img src={themedImage} alt="Themed output" className="w-full h-full object-cover" />
              <span
                style={{ backgroundColor: currentTheme.c }}
                className="absolute top-2 left-2 px-2.5 py-1 rounded-md text-white text-[10px] font-extrabold shadow"
              >
                {currentTheme.n.toUpperCase()}
              </span>
            </>
          ) : (
            <div className="text-center p-6 text-slate-400 space-y-2">
              <Palette className="w-10 h-10 mx-auto opacity-30" />
              <p className="text-xs">Themed color graded frame appears here</p>
            </div>
          )}
        </div>

        {themedImage && (
          <div className="flex gap-2">
            <button
              type="button"
              onClick={handleDownloadThemed}
              className="flex-1 py-2.5 rounded-xl bg-orange-500 hover:bg-orange-600 text-white font-bold text-xs flex items-center justify-center gap-1.5 shadow"
            >
              <Download className="w-4 h-4" /> Download Themed Frame
            </button>
            <button
              type="button"
              onClick={handleApplyTheme}
              className="flex-1 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-xs flex items-center justify-center gap-1.5"
            >
              <RotateCcw className="w-4 h-4" /> Re-Apply
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
