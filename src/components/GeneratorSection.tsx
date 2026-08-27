import React, { useState, useEffect, useRef } from 'react';
import { 
  Sparkles, Play, Download, RotateCcw, Video, Layers, Wand2, 
  Check, RefreshCw, AlertCircle 
} from 'lucide-react';
import { AppDatabase, SessionUser } from '../types';
import { AI } from '../utils/ai';
import { getTodayStr } from '../utils/db';

interface GeneratorSectionProps {
  db: AppDatabase;
  session: SessionUser | null;
  onUseQuota?: () => boolean;
  onAddContent?: (title: string, type: 'video') => void;
  showToast: (msg: string, type?: 's' | 'e' | 'i') => void;
  onOpenAuth?: (mode: 'login' | 'signup') => void;
  onOpenPricing?: () => void;
}

export const GeneratorSection: React.FC<GeneratorSectionProps> = ({
  db,
  session,
  onUseQuota,
  onAddContent,
  showToast,
  onOpenAuth,
  onOpenPricing,
}) => {
  const [prompt, setPrompt] = useState('Cinematic aerial drone flying through misty mountain valley at sunrise, golden morning light rays, photorealistic 8k');
  const [style, setStyle] = useState(db.tools.genStyles[0] || 'Cinematic');
  const [duration, setDuration] = useState(db.tools.genDurations[0] || '5s');
  const [resolution, setResolution] = useState(db.tools.genRes[1] || '1080p Full HD');
  const [ratio, setRatio] = useState(db.tools.genRatios[0] || '16:9 Landscape');

  const [loading, setLoading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [statusMsg, setStatusMsg] = useState('');
  const [frames, setFrames] = useState<string[]>([]);
  const [activeFrameIndex, setActiveFrameIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);

  const playbackTimer = useRef<any>(null);

  useEffect(() => {
    if (isPlaying && frames.length > 1) {
      playbackTimer.current = setInterval(() => {
        setActiveFrameIndex((prev) => (prev + 1) % frames.length);
      }, 750);
    } else {
      clearInterval(playbackTimer.current);
    }
    return () => clearInterval(playbackTimer.current);
  }, [isPlaying, frames]);

  const handleGenerate = async () => {
    if (!prompt.trim()) {
      showToast('Please enter a descriptive prompt first', 'e');
      return;
    }

    // Check usage quota
    const canProceed = onUseQuota ? onUseQuota() : true;
    if (!canProceed) return;

    setLoading(true);
    setProgress(5);
    setStatusMsg('Analyzing prompt with AI creative model...');
    setIsPlaying(false);

    try {
      // Dimensions based on ratio
      let width = 1280;
      let height = 720;
      if (ratio.includes('9:16')) {
        width = 720;
        height = 1280;
      } else if (ratio.includes('1:1')) {
        width = 1024;
        height = 1024;
      } else if (ratio.includes('4:3')) {
        width = 1024;
        height = 768;
      }

      setProgress(25);
      setStatusMsg('Synthesizing cinematic camera motion...');

      const numFrames = duration.includes('5s') ? 2 : duration.includes('10s') ? 3 : 4;
      const generatedFrames: string[] = [];

      for (let i = 0; i < numFrames; i++) {
        setProgress(30 + Math.round(((i + 1) / numFrames) * 60));
        setStatusMsg(`Rendering AI keyframe sequence (${i + 1}/${numFrames})...`);
        const frameUrl = await AI.image(
          `${prompt}, ${style} aesthetic, camera motion frame ${i + 1}, ultra detailed, ${resolution}`,
          width,
          height
        );
        generatedFrames.push(frameUrl);
      }

      setFrames(generatedFrames);
      setActiveFrameIndex(0);
      setProgress(100);
      setStatusMsg('Video render completed!');
      setIsPlaying(true);
      showToast('AI Video keyframes generated successfully! Playing preview.', 's');

      onAddContent(prompt.slice(0, 32) + '...', 'video');
    } catch (e) {
      showToast('Generation request timed out. Please try again.', 'e');
    } finally {
      setLoading(false);
    }
  };

  const handleDownload = async () => {
    if (!frames.length) return;
    try {
      const url = frames[activeFrameIndex] || frames[0];
      const res = await fetch(url);
      const blob = await res.blob();
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = `ai-masterhub-video-${Date.now()}.jpg`;
      a.click();
      showToast('Frame downloaded successfully!', 's');
    } catch (e) {
      window.open(frames[0], '_blank');
    }
  };

  return (
    <div className="max-w-xl mx-auto px-4 py-4 space-y-5 animate-fadeIn">
      {/* Title */}
      <div>
        <h2 className="text-2xl font-black text-slate-900 font-['Outfit']">
          {db.site.pages.generator.title}
        </h2>
        <p className="text-xs text-slate-500 mt-0.5">
          {db.site.pages.generator.sub}
        </p>
      </div>

      {/* Inputs Card */}
      <div className="p-5 rounded-3xl bg-white/70 backdrop-blur-xl border border-white/80 shadow-md space-y-4">
        {/* Prompt */}
        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5 flex items-center justify-between">
            <span>Video Prompt</span>
            <span className="text-[10px] text-orange-600 font-normal">Real AI Generation</span>
          </label>
          <textarea
            rows={3}
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="Describe your scene in detail..."
            className="w-full p-3 rounded-2xl bg-white border border-slate-300 focus:border-orange-500 focus:ring-4 focus:ring-orange-500/20 text-xs sm:text-sm text-slate-900 outline-none transition"
          />
        </div>

        {/* Style & Duration */}
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Visual Style</label>
            <select
              value={style}
              onChange={(e) => setStyle(e.target.value)}
              className="w-full px-3 py-2 text-xs rounded-xl bg-white border border-slate-300 outline-none"
            >
              {db.tools.genStyles.map((s, i) => (
                <option key={i} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Duration</label>
            <select
              value={duration}
              onChange={(e) => setDuration(e.target.value)}
              className="w-full px-3 py-2 text-xs rounded-xl bg-white border border-slate-300 outline-none"
            >
              {db.tools.genDurations.map((d, i) => (
                <option key={i} value={d}>
                  {d}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Resolution & Aspect Ratio */}
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Resolution</label>
            <select
              value={resolution}
              onChange={(e) => setResolution(e.target.value)}
              className="w-full px-3 py-2 text-xs rounded-xl bg-white border border-slate-300 outline-none"
            >
              {db.tools.genRes.map((r, i) => (
                <option key={i} value={r}>
                  {r}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Frame Ratio</label>
            <select
              value={ratio}
              onChange={(e) => setRatio(e.target.value)}
              className="w-full px-3 py-2 text-xs rounded-xl bg-white border border-slate-300 outline-none"
            >
              {db.tools.genRatios.map((ra, i) => (
                <option key={i} value={ra}>
                  {ra}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Submit */}
        <button
          type="button"
          onClick={handleGenerate}
          disabled={loading}
          className="w-full py-3.5 px-6 rounded-2xl bg-gradient-to-r from-orange-500 via-orange-600 to-amber-600 hover:from-orange-600 hover:to-amber-700 text-white font-extrabold text-sm shadow-lg shadow-orange-500/25 flex items-center justify-center gap-2 cursor-pointer transition disabled:opacity-60"
        >
          {loading ? (
            <>
              <RefreshCw className="w-4 h-4 animate-spin" />
              <span>{statusMsg || 'Generating Video...'}</span>
            </>
          ) : (
            <>
              <Wand2 className="w-4 h-4" />
              <span>Generate AI Video</span>
            </>
          )}
        </button>
      </div>

      {/* Result Player & Preview */}
      <div className="p-5 rounded-3xl bg-white/70 backdrop-blur-xl border border-white/80 shadow-md space-y-3">
        <div className="flex items-center justify-between">
          <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700 flex items-center gap-1.5">
            <Video className="w-4 h-4 text-orange-600" />
            AI Video Player Preview
          </h4>
          {frames.length > 0 && (
            <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-mono font-bold">
              {frames.length} KEYFRAMES READY
            </span>
          )}
        </div>

        {/* Player Viewport */}
        <div className="relative aspect-video rounded-2xl bg-slate-900 overflow-hidden shadow-inner flex items-center justify-center">
          {frames.length > 0 ? (
            <>
              <img
                src={frames[activeFrameIndex]}
                alt="AI Video Frame"
                className="w-full h-full object-cover transition-opacity duration-300"
              />
              <button
                type="button"
                onClick={() => setIsPlaying(!isPlaying)}
                className="absolute inset-0 m-auto w-14 h-14 rounded-full bg-orange-600/90 hover:bg-orange-600 text-white flex items-center justify-center shadow-xl backdrop-blur-sm transition transform hover:scale-110 active:scale-95"
              >
                <Play className={`w-6 h-6 ml-0.5 ${isPlaying ? 'opacity-80' : ''}`} />
              </button>
              <div className="absolute bottom-2 left-2 px-2 py-1 rounded bg-black/60 backdrop-blur-md text-[10px] text-white font-mono">
                Frame {activeFrameIndex + 1} / {frames.length} ({isPlaying ? 'PLAYING' : 'PAUSED'})
              </div>
            </>
          ) : (
            <div className="text-center p-6 text-slate-400 space-y-2">
              <Video className="w-10 h-10 mx-auto opacity-30" />
              <p className="text-xs">Generated video frames appear here</p>
            </div>
          )}
        </div>

        {/* Progress Bar while rendering */}
        {loading && (
          <div className="space-y-1.5 pt-1">
            <div className="flex justify-between text-xs font-semibold text-slate-600">
              <span>{statusMsg}</span>
              <span className="font-mono">{progress}%</span>
            </div>
            <div className="w-full h-2 rounded-full bg-slate-200 overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-orange-500 to-emerald-500 transition-all duration-300"
                style={{ width: `${progress}%` }}
              ></div>
            </div>
          </div>
        )}

        {/* Frame thumbs and actions */}
        {frames.length > 0 && (
          <div className="space-y-3 pt-2">
            <div className="flex gap-2">
              {frames.map((f, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => {
                    setActiveFrameIndex(i);
                    setIsPlaying(false);
                  }}
                  className={`relative flex-1 aspect-video rounded-xl overflow-hidden border-2 transition ${
                    activeFrameIndex === i ? 'border-orange-500 ring-2 ring-orange-400/40' : 'border-transparent opacity-70 hover:opacity-100'
                  }`}
                >
                  <img src={f} alt="" className="w-full h-full object-cover" />
                  <span className="absolute bottom-1 right-1 text-[8px] bg-black/70 text-white px-1 rounded">
                    #{i + 1}
                  </span>
                </button>
              ))}
            </div>

            <div className="flex gap-2">
              <button
                type="button"
                onClick={handleDownload}
                className="flex-1 py-2 px-3 rounded-xl bg-orange-500 hover:bg-orange-600 text-white font-bold text-xs flex items-center justify-center gap-1.5 shadow"
              >
                <Download className="w-4 h-4" /> Download Keyframe
              </button>
              <button
                type="button"
                onClick={handleGenerate}
                className="flex-1 py-2 px-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-xs flex items-center justify-center gap-1.5"
              >
                <RotateCcw className="w-4 h-4" /> Re-Generate
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
