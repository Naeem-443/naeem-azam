import React from 'react';
import { AppDatabase, ThemeDesignConfig } from '../../types';
import { 
  Palette, Sliders, Check, Sparkles, CheckCircle2, 
  RotateCcw, Eye, Sun, Moon, Layout, Upload, Image as ImageIcon,
  Video, Maximize2, Shield, Flame, Trash2, Award
} from 'lucide-react';
import { LOGO_URL, LOGO_FALLBACK_SVG } from '../../utils/db';

interface ThemeEditorProps {
  db: AppDatabase;
  onUpdateDb: (updater: (prev: AppDatabase) => AppDatabase) => void;
  showToast: (msg: string, type?: 's' | 'e' | 'i') => void;
}

export const ThemeEditor: React.FC<ThemeEditorProps> = ({
  db,
  onUpdateDb,
  showToast,
}) => {
  const theme = db.themeDesign || {
    bgPreset: 'warm-sunset',
    bgGradientFrom: '#FFF5F0',
    bgGradientVia: '#FFFDF9',
    bgGradientTo: '#F0FAF7',
    bgAngle: 135,
    bgMeshPattern: false,
    glassOpacity: 85,
    glassBlur: 16,
    glassBorderOpacity: 60,
    primaryColor: '#F97316',
    secondaryColor: '#10B981',
    accentGlow: '#F97316',
    cardRadius: 'rounded-3xl',
  };

  const presets = [
    {
      name: 'Sunset Coral (Default)',
      from: '#FFF5F0',
      via: '#FFFDF9',
      to: '#F0FAF7',
      angle: 135,
      primary: '#F97316',
      secondary: '#10B981',
    },
    {
      name: 'Emerald Aurora',
      from: '#ECFDF5',
      via: '#F0FDFA',
      to: '#EFF6FF',
      angle: 120,
      primary: '#059669',
      secondary: '#0284C7',
    },
    {
      name: 'Royal Amethyst',
      from: '#FAF5FF',
      via: '#FDF2F8',
      to: '#FFF1F2',
      angle: 140,
      primary: '#9333EA',
      secondary: '#E11D48',
    },
    {
      name: 'Cyberpunk Neon Glow',
      from: '#FFF7ED',
      via: '#FDF4FF',
      to: '#F0FDF4',
      angle: 90,
      primary: '#EA580C',
      secondary: '#8B5CF6',
    },
    {
      name: 'Clean Studio Minimal',
      from: '#FAFAFA',
      via: '#FFFFFF',
      to: '#F4F4F5',
      angle: 180,
      primary: '#0F172A',
      secondary: '#F97316',
    },
    {
      name: 'Warm Honey Cream',
      from: '#FEFCE8',
      via: '#FFFBEB',
      to: '#FFF7ED',
      angle: 135,
      primary: '#D97706',
      secondary: '#EA580C',
    },
    {
      name: 'Midnight Cinematic Obsidian',
      from: '#090D16',
      via: '#0F172A',
      to: '#1E1B4B',
      angle: 135,
      primary: '#F97316',
      secondary: '#38BDF8',
    },
  ];

  const wallpaperPresets = [
    {
      name: 'Cyber Studio Neon Waves',
      url: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=1920&auto=format&fit=crop&q=80',
    },
    {
      name: 'Neural AI Glow Particles',
      url: 'https://images.unsplash.com/photo-1550745165-9bc0b252726f?w=1920&auto=format&fit=crop&q=80',
    },
    {
      name: 'Deep Cosmos Nebula',
      url: 'https://images.unsplash.com/photo-1506703719100-a0f3a48c0f86?w=1920&auto=format&fit=crop&q=80',
    },
    {
      name: 'Minimal Clean Gradient Silk',
      url: 'https://images.unsplash.com/photo-1579546929518-9e396f3cc809?w=1920&auto=format&fit=crop&q=80',
    },
  ];

  const applyPreset = (p: typeof presets[0]) => {
    onUpdateDb((prev) => ({
      ...prev,
      theme: {
        ...prev.theme,
        primary: p.primary,
        secondary: p.secondary,
      },
      themeDesign: {
        ...(prev.themeDesign || {}),
        bgGradientFrom: p.from,
        bgGradientVia: p.via,
        bgGradientTo: p.to,
        bgAngle: p.angle,
        primaryColor: p.primary,
        secondaryColor: p.secondary,
      },
    }));
    showToast(`Applied "${p.name}" theme preset!`, 's');
  };

  const handleUpdate = (field: keyof ThemeDesignConfig, value: any) => {
    onUpdateDb((prev) => ({
      ...prev,
      themeDesign: {
        ...(prev.themeDesign || {
          bgPreset: 'warm-sunset',
          bgGradientFrom: '#FFF5F0',
          bgGradientVia: '#FFFDF9',
          bgGradientTo: '#F0FAF7',
          bgAngle: 135,
          bgMeshPattern: false,
          glassOpacity: 85,
          glassBlur: 16,
          glassBorderOpacity: 60,
          primaryColor: '#F97316',
          secondaryColor: '#10B981',
          accentGlow: '#F97316',
          cardRadius: 'rounded-3xl',
        }),
        [field]: value,
      },
    }));
  };

  const handleWallpaperUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 8 * 1024 * 1024) {
      showToast('Wallpaper image should be less than 8MB', 'e');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        handleUpdate('bgImageUrl', reader.result as string);
        showToast('Background wallpaper photo uploaded successfully!', 's');
      }
    };
    reader.readAsDataURL(file);
  };

  const handleBgLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        handleUpdate('bgLogoUrl', reader.result as string);
        showToast('Background watermark logo uploaded successfully!', 's');
      }
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="space-y-6 max-w-5xl">
      {/* Header */}
      <div className="p-5 rounded-3xl bg-white/90 backdrop-blur-xl border border-white/80 shadow-md flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-2xl bg-gradient-to-tr from-purple-500 to-indigo-500 text-white font-bold shadow-md shadow-purple-500/20">
            <Palette className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[10px] uppercase font-extrabold tracking-wider text-purple-600">
              Theme & Visual Engine
            </span>
            <h3 className="font-extrabold text-base text-slate-900 font-['Outfit']">
              Global Website Styling, Full Glass Mode & Background Wallpaper
            </h3>
          </div>
        </div>

        <button
          type="button"
          onClick={() => {
            onUpdateDb((prev) => ({ ...prev }));
            showToast('All theme and glass styling saved to website!', 's');
          }}
          className="px-4 py-2 rounded-2xl bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white text-xs font-black shadow-md shadow-purple-500/20 transition flex items-center gap-1.5 cursor-pointer"
        >
          <CheckCircle2 className="w-4 h-4" />
          <span>Save Theme Changes</span>
        </button>
      </div>

      {/* CARD 1: FULL GLASS MODE & ULTRA TRANSPARENT GLASSMORPHISM */}
      <div className="p-6 rounded-3xl bg-white/90 backdrop-blur-xl border border-white/80 shadow-md space-y-4">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3 flex-wrap gap-2">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-purple-100 text-purple-700">
              <Sparkles className="w-4 h-4" />
            </div>
            <div>
              <h4 className="font-extrabold text-sm text-slate-900 font-['Outfit']">
                Full Glass Mode (فل گلاس موڈ) & Transparency
              </h4>
              <p className="text-[11px] text-slate-500">
                Makes the entire website use crystal clear transparent glass cards over your background picture
              </p>
            </div>
          </div>

          <label className="flex items-center gap-2 p-2 px-3 rounded-2xl bg-purple-50 border border-purple-200 cursor-pointer">
            <input
              type="checkbox"
              checked={theme.fullGlassMode ?? false}
              onChange={(e) => {
                const checked = e.target.checked;
                handleUpdate('fullGlassMode', checked);
                if (checked) {
                  handleUpdate('glassOpacity', 35);
                  handleUpdate('glassBlur', 24);
                  showToast('Full Glass Mode enabled! Ultra transparent glassmorphism activated.', 's');
                } else {
                  handleUpdate('glassOpacity', 85);
                  showToast('Full Glass Mode disabled. Restored standard opacity.', 'i');
                }
              }}
              className="rounded text-purple-600 focus:ring-purple-500 w-4 h-4"
            />
            <span className="text-xs font-black text-purple-950">Enable Full Glass Look</span>
          </label>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-2">
            <div className="flex justify-between text-xs font-bold text-slate-700">
              <span>Card Background Opacity</span>
              <span className="text-purple-600">{theme.glassOpacity ?? 85}%</span>
            </div>
            <input
              type="range"
              min="10"
              max="100"
              value={theme.glassOpacity ?? 85}
              onChange={(e) => handleUpdate('glassOpacity', parseInt(e.target.value))}
              className="w-full accent-purple-500 cursor-pointer"
            />
            <span className="text-[10px] text-slate-500 block">
              Lower percentage = more transparent & crystal glass look
            </span>
          </div>

          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-2">
            <div className="flex justify-between text-xs font-bold text-slate-700">
              <span>Backdrop Frosting Blur</span>
              <span className="text-purple-600">{theme.glassBlur ?? 16}px</span>
            </div>
            <input
              type="range"
              min="0"
              max="40"
              value={theme.glassBlur ?? 16}
              onChange={(e) => handleUpdate('glassBlur', parseInt(e.target.value))}
              className="w-full accent-purple-500 cursor-pointer"
            />
            <span className="text-[10px] text-slate-500 block">
              Creates frosted glass depth effect behind cards
            </span>
          </div>

          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-2">
            <div className="flex justify-between text-xs font-bold text-slate-700">
              <span>Darkness Overlay</span>
              <span className="text-purple-600">{theme.bgOverlayDarkness ?? 10}%</span>
            </div>
            <input
              type="range"
              min="0"
              max="90"
              value={theme.bgOverlayDarkness ?? 10}
              onChange={(e) => handleUpdate('bgOverlayDarkness', parseInt(e.target.value))}
              className="w-full accent-purple-500 cursor-pointer"
            />
            <span className="text-[10px] text-slate-500 block">
              Tints vibrant background wallpapers for crisp text readability
            </span>
          </div>
        </div>
      </div>

      {/* CARD 2: GLOBAL BACKGROUND WALLPAPER & VIDEO (بیک گراؤنڈ پکچر / ویڈیو) */}
      <div className="p-6 rounded-3xl bg-white/90 backdrop-blur-xl border border-white/80 shadow-md space-y-4">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3 flex-wrap gap-2">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-orange-100 text-orange-700">
              <ImageIcon className="w-4 h-4" />
            </div>
            <div>
              <h4 className="font-extrabold text-sm text-slate-900 font-['Outfit']">
                Global Background Wallpaper & Video (ویب سائٹ بیک گراؤنڈ تصویر / ویڈیو)
              </h4>
              <p className="text-[11px] text-slate-500">
                Upload a custom background picture or video that sits behind the entire website
              </p>
            </div>
          </div>

          {theme.bgImageUrl && (
            <button
              type="button"
              onClick={() => {
                handleUpdate('bgImageUrl', '');
                showToast('Removed custom background picture', 'i');
              }}
              className="text-xs text-rose-600 hover:text-rose-700 font-bold flex items-center gap-1"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Remove Wallpaper</span>
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Upload or URL */}
          <div className="space-y-3">
            <label className="block text-[11px] font-extrabold text-slate-700 uppercase">
              Wallpaper Picture URL or File Upload
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                value={theme.bgImageUrl || ''}
                onChange={(e) => handleUpdate('bgImageUrl', e.target.value)}
                placeholder="https://images.unsplash.com/photo-..."
                className="flex-1 px-3 py-2 text-xs font-mono rounded-xl bg-slate-50 border border-slate-300 focus:bg-white focus:border-orange-500 outline-none"
              />
              <label className="px-3.5 py-2 rounded-xl bg-gradient-to-r from-orange-500 to-amber-500 text-white font-bold text-xs flex items-center gap-1.5 shadow-sm cursor-pointer hover:opacity-90 transition">
                <Upload className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Upload</span>
                <input type="file" accept="image/*" onChange={handleWallpaperUpload} className="hidden" />
              </label>
            </div>

            {/* Quick Presets */}
            <div>
              <span className="text-[10px] font-extrabold uppercase text-slate-500 block mb-1.5">
                Curated Wallpaper Presets:
              </span>
              <div className="grid grid-cols-2 gap-2">
                {wallpaperPresets.map((wp, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => {
                      handleUpdate('bgImageUrl', wp.url);
                      showToast(`Selected wallpaper: ${wp.name}`, 's');
                    }}
                    className="p-2 rounded-xl bg-slate-100 hover:bg-orange-50 hover:border-orange-300 border border-slate-200 text-left flex items-center gap-2 transition cursor-pointer"
                  >
                    <img src={wp.url} alt={wp.name} className="w-7 h-7 rounded-lg object-cover flex-shrink-0" />
                    <span className="text-xs font-bold text-slate-800 truncate">{wp.name}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Background Video URL */}
            <div className="pt-2">
              <label className="block text-[11px] font-extrabold text-slate-700 uppercase mb-1 flex items-center gap-1.5">
                <Video className="w-3.5 h-3.5 text-blue-600" />
                <span>Background Video MP4 URL (Optional)</span>
              </label>
              <input
                type="text"
                value={theme.bgVideoUrl || ''}
                onChange={(e) => handleUpdate('bgVideoUrl', e.target.value)}
                placeholder="https://assets.mixkit.co/videos/preview/mixkit-nebula-..."
                className="w-full px-3 py-2 text-xs font-mono rounded-xl bg-slate-50 border border-slate-300 focus:bg-white focus:border-blue-500 outline-none"
              />
            </div>
          </div>

          {/* Wallpaper Preview Card */}
          <div className="p-4 rounded-2xl bg-slate-100 border border-slate-200 flex flex-col items-center justify-center min-h-[180px] relative overflow-hidden">
            {theme.bgImageUrl ? (
              <>
                <img
                  src={theme.bgImageUrl}
                  alt="Wallpaper Preview"
                  className="absolute inset-0 w-full h-full object-cover"
                />
                <div
                  className="absolute inset-0"
                  style={{ backgroundColor: `rgba(0, 0, 0, ${(theme.bgOverlayDarkness ?? 10) / 100})` }}
                />
                <div className="relative z-10 p-3 rounded-xl bg-white/40 backdrop-blur-md border border-white/60 text-slate-950 text-center font-bold text-xs shadow-lg">
                  <span>Live Wallpaper Active</span>
                </div>
              </>
            ) : (
              <div className="text-center text-slate-400 space-y-1">
                <ImageIcon className="w-8 h-8 mx-auto stroke-1" />
                <p className="text-xs font-semibold">No custom wallpaper selected</p>
                <p className="text-[10px]">Using custom gradient colors below</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* CARD 3: BACKGROUND WATERMARK LOGO (پیچھے لوگو لگانے کا آپشن) */}
      <div className="p-6 rounded-3xl bg-white/90 backdrop-blur-xl border border-white/80 shadow-md space-y-4">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3 flex-wrap gap-2">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-emerald-100 text-emerald-700">
              <Shield className="w-4 h-4" />
            </div>
            <div>
              <h4 className="font-extrabold text-sm text-slate-900 font-['Outfit']">
                Background Logo Watermark (ویب سائٹ کے پیچھے لوگو واٹر مارک)
              </h4>
              <p className="text-[11px] text-slate-500">
                Display your official brand logo subtly in the background behind the website content
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              handleUpdate('bgLogoUrl', db.logo || LOGO_URL);
              handleUpdate('bgLogoOpacity', 15);
              showToast('Set official studio logo as background watermark!', 's');
            }}
            className="text-xs px-3 py-1.5 rounded-xl bg-emerald-50 text-emerald-800 border border-emerald-200 font-bold hover:bg-emerald-100 transition"
          >
            Use Official Studio Logo
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-3">
            <label className="block text-[11px] font-extrabold text-slate-700 uppercase">
              Background Logo Image URL
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                value={theme.bgLogoUrl || ''}
                onChange={(e) => handleUpdate('bgLogoUrl', e.target.value)}
                placeholder="Paste logo URL..."
                className="flex-1 px-3 py-2 text-xs font-mono rounded-xl bg-slate-50 border border-slate-300 focus:border-emerald-500 outline-none"
              />
              <label className="px-3 py-2 rounded-xl bg-emerald-600 text-white font-bold text-xs flex items-center gap-1 cursor-pointer hover:bg-emerald-700 transition">
                <Upload className="w-3.5 h-3.5" />
                <input type="file" accept="image/*" onChange={handleBgLogoUpload} className="hidden" />
              </label>
            </div>

            <div className="grid grid-cols-2 gap-3 pt-1">
              <div>
                <div className="flex justify-between text-xs font-bold text-slate-700 mb-1">
                  <span>Watermark Opacity</span>
                  <span className="text-emerald-600">{theme.bgLogoOpacity ?? 12}%</span>
                </div>
                <input
                  type="range"
                  min="5"
                  max="60"
                  value={theme.bgLogoOpacity ?? 12}
                  onChange={(e) => handleUpdate('bgLogoOpacity', parseInt(e.target.value))}
                  className="w-full accent-emerald-500 cursor-pointer"
                />
              </div>

              <div>
                <label className="block text-[11px] font-extrabold text-slate-700 uppercase mb-1">
                  Logo Position
                </label>
                <select
                  value={theme.bgLogoPosition || 'center'}
                  onChange={(e) => handleUpdate('bgLogoPosition', e.target.value as any)}
                  className="w-full px-2.5 py-1.5 rounded-xl bg-slate-50 border border-slate-300 text-xs font-bold"
                >
                  <option value="center">Center Backdrop</option>
                  <option value="bottom-right">Bottom Right Corner</option>
                  <option value="top-right">Top Right Corner</option>
                  <option value="pattern">Tiled Subtle Pattern</option>
                </select>
              </div>
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 flex items-center justify-center relative min-h-[140px] overflow-hidden">
            {theme.bgLogoUrl ? (
              <div className="text-center space-y-2">
                <img
                  src={theme.bgLogoUrl}
                  onError={(e) => {
                    (e.target as HTMLImageElement).src = LOGO_FALLBACK_SVG;
                  }}
                  alt="Watermark Preview"
                  style={{ opacity: (theme.bgLogoOpacity ?? 12) / 100 }}
                  className="w-24 h-24 object-contain mx-auto"
                />
                <span className="text-[10px] font-bold text-slate-500 block">
                  Background Watermark Active ({theme.bgLogoPosition || 'center'})
                </span>
              </div>
            ) : (
              <p className="text-xs text-slate-400 font-semibold text-center">
                No background watermark logo configured
              </p>
            )}
          </div>
        </div>
      </div>

      {/* CARD 4: THEME PRESET CARDS */}
      <div className="p-6 rounded-3xl bg-white/90 backdrop-blur-xl border border-white/80 shadow-md space-y-4">
        <h4 className="font-extrabold text-sm text-slate-900 font-['Outfit'] flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-orange-600" />
          <span>Curated Theme & Gradient Presets (1-Click Apply)</span>
        </h4>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
          {presets.map((p, idx) => (
            <div
              key={idx}
              onClick={() => applyPreset(p)}
              className="p-3.5 rounded-2xl border border-slate-200/80 hover:border-orange-500 cursor-pointer shadow-xs hover:shadow-md transition group space-y-2"
              style={{
                background: `linear-gradient(${p.angle}deg, ${p.from}, ${p.via}, ${p.to})`,
              }}
            >
              <div className="flex items-center justify-between">
                <span className="font-extrabold text-xs text-slate-900 group-hover:text-orange-700 font-['Outfit'] truncate">
                  {p.name}
                </span>
                <div className="flex items-center gap-1 flex-shrink-0">
                  <span className="w-3 h-3 rounded-full shadow-xs" style={{ backgroundColor: p.primary }}></span>
                  <span className="w-3 h-3 rounded-full shadow-xs" style={{ backgroundColor: p.secondary }}></span>
                </div>
              </div>
              <div className="h-6 rounded-lg bg-white/70 backdrop-blur-sm border border-white flex items-center justify-center text-[10px] font-bold text-slate-600">
                Apply Theme
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* CARD 5: CUSTOM GRADIENT & CORNERS */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* BACKGROUND GRADIENT */}
        <div className="p-6 rounded-3xl bg-white/90 backdrop-blur-xl border border-white/80 shadow-md space-y-4">
          <h4 className="font-extrabold text-sm text-slate-900 font-['Outfit'] flex items-center gap-2">
            <Palette className="w-4 h-4 text-orange-600" />
            <span>Custom Gradient Colors</span>
          </h4>

          <div className="grid grid-cols-3 gap-2">
            <div>
              <label className="block text-[10px] font-extrabold text-slate-600 uppercase mb-1">
                Start Color
              </label>
              <input
                type="color"
                value={theme.bgGradientFrom || '#FFF5F0'}
                onChange={(e) => handleUpdate('bgGradientFrom', e.target.value)}
                className="w-full h-10 rounded-xl cursor-pointer"
              />
            </div>
            <div>
              <label className="block text-[10px] font-extrabold text-slate-600 uppercase mb-1">
                Middle Color
              </label>
              <input
                type="color"
                value={theme.bgGradientVia || '#FFFDF9'}
                onChange={(e) => handleUpdate('bgGradientVia', e.target.value)}
                className="w-full h-10 rounded-xl cursor-pointer"
              />
            </div>
            <div>
              <label className="block text-[10px] font-extrabold text-slate-600 uppercase mb-1">
                End Color
              </label>
              <input
                type="color"
                value={theme.bgGradientTo || '#F0FAF7'}
                onChange={(e) => handleUpdate('bgGradientTo', e.target.value)}
                className="w-full h-10 rounded-xl cursor-pointer"
              />
            </div>
          </div>

          <div>
            <div className="flex justify-between text-xs font-bold text-slate-700 mb-1">
              <span>Gradient Angle</span>
              <span className="text-orange-600">{theme.bgAngle || 135}°</span>
            </div>
            <input
              type="range"
              min="0"
              max="360"
              value={theme.bgAngle || 135}
              onChange={(e) => handleUpdate('bgAngle', parseInt(e.target.value))}
              className="w-full accent-orange-500 cursor-pointer"
            />
          </div>
        </div>

        {/* CARD CORNER RADIUS & PRIMARY ACCENT */}
        <div className="p-6 rounded-3xl bg-white/90 backdrop-blur-xl border border-white/80 shadow-md space-y-4">
          <h4 className="font-extrabold text-sm text-slate-900 font-['Outfit'] flex items-center gap-2">
            <Sliders className="w-4 h-4 text-orange-600" />
            <span>Card Shapes & Primary Accents</span>
          </h4>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-[10px] font-extrabold text-slate-600 uppercase mb-1">
                Primary Brand Color
              </label>
              <div className="flex items-center gap-2">
                <input
                  type="color"
                  value={theme.primaryColor || '#F97316'}
                  onChange={(e) => handleUpdate('primaryColor', e.target.value)}
                  className="w-10 h-10 rounded-xl cursor-pointer flex-shrink-0"
                />
                <input
                  type="text"
                  value={theme.primaryColor || '#F97316'}
                  onChange={(e) => handleUpdate('primaryColor', e.target.value)}
                  className="w-full px-2.5 py-2 rounded-xl bg-slate-50 border border-slate-300 text-xs font-mono"
                />
              </div>
            </div>

            <div>
              <label className="block text-[10px] font-extrabold text-slate-600 uppercase mb-1">
                Secondary Accent Color
              </label>
              <div className="flex items-center gap-2">
                <input
                  type="color"
                  value={theme.secondaryColor || '#10B981'}
                  onChange={(e) => handleUpdate('secondaryColor', e.target.value)}
                  className="w-10 h-10 rounded-xl cursor-pointer flex-shrink-0"
                />
                <input
                  type="text"
                  value={theme.secondaryColor || '#10B981'}
                  onChange={(e) => handleUpdate('secondaryColor', e.target.value)}
                  className="w-full px-2.5 py-2 rounded-xl bg-slate-50 border border-slate-300 text-xs font-mono"
                />
              </div>
            </div>
          </div>

          <div>
            <label className="block text-[10px] font-extrabold text-slate-600 uppercase mb-1.5">
              Card Corner Curvature
            </label>
            <div className="grid grid-cols-3 gap-2">
              {(['rounded-xl', 'rounded-2xl', 'rounded-3xl'] as const).map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => handleUpdate('cardRadius', r)}
                  className={`py-2 px-2 rounded-xl text-xs font-bold border transition ${
                    theme.cardRadius === r
                      ? 'bg-orange-50 border-orange-500 text-orange-700'
                      : 'bg-white border-slate-200 text-slate-600'
                  }`}
                >
                  {r.replace('rounded-', '')}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

