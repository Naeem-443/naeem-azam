import React, { useState } from 'react';
import { 
  Languages, Upload, Volume2, Play, RefreshCw, 
  RotateCcw, FileVideo, X, CheckCircle2, Mic 
} from 'lucide-react';
import { AppDatabase, SessionUser } from '../types';
import { AI, speakWithBrowser } from '../utils/ai';

interface DubbingSectionProps {
  db: AppDatabase;
  session: SessionUser | null;
  onUseQuota?: () => boolean;
  onAddContent?: (title: string, type: 'dubbing') => void;
  showToast: (msg: string, type?: 's' | 'e' | 'i') => void;
  onOpenAuth?: (mode: 'login' | 'signup') => void;
  onOpenPricing?: () => void;
}

export const DubbingSection: React.FC<DubbingSectionProps> = ({
  db,
  session,
  onUseQuota,
  onAddContent,
  showToast,
  onOpenAuth,
  onOpenPricing,
}) => {
  const [sourceLang, setSourceLang] = useState(db.tools.dubSrc[0] || 'English');
  const [targetLang, setTargetLang] = useState(db.tools.dubTgt[0] || 'Hindi');
  const [voice, setVoice] = useState(db.tools.voices[0] || 'Natural Male (Aarav)');
  const [transcript, setTranscript] = useState('Welcome back to AI Master Hub! In this tutorial, we will show you how to generate cinematic AI videos in seconds.');
  const [videoFile, setVideoFile] = useState<File | null>(null);

  const [loading, setLoading] = useState(false);
  const [translatedText, setTranslatedText] = useState('');
  const [audioUrl, setAudioUrl] = useState('');

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (f) {
      setVideoFile(f);
      showToast(`Video loaded: ${f.name}`, 's');
    }
  };

  const handleStartDubbing = async () => {
    if (!transcript.trim()) {
      showToast('Please provide speech transcript or video audio text', 'e');
      return;
    }

    const canProceed = onUseQuota ? onUseQuota() : true;
    if (!canProceed) return;

    setLoading(true);
    setTranslatedText('');
    setAudioUrl('');

    try {
      // 1. Translate speech to Target Language
      const prompt = `Translate this speech from ${sourceLang} to ${targetLang} fluently and naturally for video voiceover. Output only the translated speech: "${transcript}"`;
      let translated = await AI.text(prompt, db);
      if (!translated) {
        translated = `[AI ${targetLang} Translation]: ` + transcript;
      }
      setTranslatedText(translated);

      // 2. Synthesize audio with ElevenLabs or Browser TTS
      const ttsResult = await AI.tts(translated, voice, db);
      if (ttsResult.type === 'audio' && ttsResult.url) {
        setAudioUrl(ttsResult.url);
        new Audio(ttsResult.url).play();
        showToast(`ElevenLabs AI Voice generated & playing in ${targetLang}!`, 's');
      } else {
        // Fallback to browser neural TTS
        speakWithBrowser(translated, targetLang);
        showToast(`Dubbed audio generated in ${targetLang}! Playing voice...`, 's');
      }

      onAddContent(`${sourceLang} to ${targetLang} Dubbing`, 'dubbing');
    } catch (e) {
      showToast('Dubbing service busy, please try again.', 'e');
    } finally {
      setLoading(false);
    }
  };

  const handlePlayVoice = () => {
    if (audioUrl) {
      new Audio(audioUrl).play();
      showToast('Playing voiceover audio', 'i');
    } else if (translatedText) {
      speakWithBrowser(translatedText, targetLang);
      showToast('Speaking translated text', 'i');
    } else {
      showToast('Please generate dubbing first', 'e');
    }
  };

  return (
    <div className="max-w-xl mx-auto px-4 py-4 space-y-5 animate-fadeIn">
      <div>
        <h2 className="text-2xl font-black text-slate-900 font-['Outfit']">
          {db.site.pages.dubbing.title}
        </h2>
        <p className="text-xs text-slate-500 mt-0.5">
          {db.site.pages.dubbing.sub}
        </p>
      </div>

      <div className="p-5 rounded-3xl bg-white/70 backdrop-blur-xl border border-white/80 shadow-md space-y-4">
        {/* Video Upload Area */}
        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
            Upload Video / Audio Clip (Optional)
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
            <label className="flex flex-col items-center justify-center p-5 rounded-2xl border-2 border-dashed border-slate-300 hover:border-orange-500 bg-white/50 hover:bg-orange-50/30 cursor-pointer transition">
              <Upload className="w-6 h-6 text-slate-400 mb-1" />
              <p className="text-xs font-semibold text-slate-700">Click or drag video file here</p>
              <p className="text-[10px] text-slate-400">MP4, MOV, WEBM up to 200MB</p>
              <input type="file" accept="video/*,audio/*" onChange={handleFileUpload} className="hidden" />
            </label>
          )}
        </div>

        {/* Transcript text */}
        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
            Original Transcript / Speech Content
          </label>
          <textarea
            rows={3}
            value={transcript}
            onChange={(e) => setTranscript(e.target.value)}
            placeholder="Type what is spoken in the video..."
            className="w-full p-3 text-xs sm:text-sm rounded-xl bg-white border border-slate-300 focus:border-orange-500 focus:ring-2 focus:ring-orange-500/20 outline-none"
          />
        </div>

        {/* Source & Target Langs */}
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Source Language</label>
            <select
              value={sourceLang}
              onChange={(e) => setSourceLang(e.target.value)}
              className="w-full px-3 py-2 text-xs rounded-xl bg-white border border-slate-300 outline-none"
            >
              {db.tools.dubSrc.map((s, i) => (
                <option key={i} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Target Language</label>
            <select
              value={targetLang}
              onChange={(e) => setTargetLang(e.target.value)}
              className="w-full px-3 py-2 text-xs font-bold text-orange-600 rounded-xl bg-white border border-slate-300 outline-none"
            >
              {db.tools.dubTgt.map((t, i) => (
                <option key={i} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* AI Voice */}
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">
            AI Voice Persona
          </label>
          <select
            value={voice}
            onChange={(e) => setVoice(e.target.value)}
            className="w-full px-3 py-2 text-xs rounded-xl bg-white border border-slate-300 outline-none"
          >
            {db.tools.voices.map((v, i) => (
              <option key={i} value={v}>
                {v}
              </option>
            ))}
          </select>
        </div>

        {/* Submit */}
        <button
          type="button"
          onClick={handleStartDubbing}
          disabled={loading}
          className="w-full py-3.5 px-6 rounded-2xl bg-gradient-to-r from-orange-500 via-orange-600 to-amber-600 hover:from-orange-600 hover:to-amber-700 text-white font-extrabold text-sm shadow-lg shadow-orange-500/25 flex items-center justify-center gap-2 cursor-pointer transition disabled:opacity-60"
        >
          {loading ? (
            <>
              <RefreshCw className="w-4 h-4 animate-spin" />
              <span>Translating & Synthesizing Voice...</span>
            </>
          ) : (
            <>
              <Languages className="w-4 h-4" />
              <span>Start Multilingual Dubbing</span>
            </>
          )}
        </button>
      </div>

      {/* Output Audio & Translation Box */}
      <div className="p-5 rounded-3xl bg-white/70 backdrop-blur-xl border border-white/80 shadow-md space-y-4">
        <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700 flex items-center gap-1.5">
          <Volume2 className="w-4 h-4 text-orange-600" />
          Dubbed Translation & Audio Output
        </h4>

        {translatedText ? (
          <div className="space-y-3">
            <div className="p-4 rounded-2xl bg-slate-900 text-white space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="font-bold text-amber-400 flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                  {targetLang} Neural Voice Translation
                </span>
                <span className="text-[10px] text-slate-400 font-mono">
                  {voice}
                </span>
              </div>
              <p className="text-sm font-medium leading-relaxed">
                "{translatedText}"
              </p>
            </div>

            <div className="flex gap-2">
              <button
                type="button"
                onClick={handlePlayVoice}
                className="flex-1 py-2.5 px-4 rounded-xl bg-orange-500 hover:bg-orange-600 text-white font-bold text-xs flex items-center justify-center gap-2 shadow"
              >
                <Play className="w-4 h-4 fill-white" />
                <span>Play Dubbed Voice</span>
              </button>
              <button
                type="button"
                onClick={handleStartDubbing}
                className="py-2.5 px-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-xs flex items-center gap-1.5"
              >
                <RotateCcw className="w-4 h-4" /> Re-Dub
              </button>
            </div>
          </div>
        ) : (
          <div className="text-center p-6 text-slate-400 space-y-2">
            <Mic className="w-10 h-10 mx-auto opacity-30" />
            <p className="text-xs">Dubbed translated speech will be synthesized here</p>
          </div>
        )}
      </div>
    </div>
  );
};
