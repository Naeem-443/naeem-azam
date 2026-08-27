import React, { useState } from 'react';
import { AppDatabase, FooterData } from '../../types';
import { 
  Sliders, Save, Sparkles, Phone, Mail, Globe, 
  MapPin, Clock, CheckCircle2, Youtube, Instagram, 
  Facebook, Twitter, Linkedin, Send, MessageCircle,
  Award, Image as ImageIcon, ExternalLink, ShieldCheck,
  Eye, Check, RefreshCw, Upload, Video, Palette, Maximize2, Trash2
} from 'lucide-react';
import { LOGO_URL, LOGO_FALLBACK_SVG } from '../../utils/db';

interface FooterEditorProps {
  db: AppDatabase;
  onUpdateDb: (updater: (prev: AppDatabase) => AppDatabase) => void;
  showToast: (msg: string, type?: 's' | 'e' | 'i') => void;
}

export const FooterEditor: React.FC<FooterEditorProps> = ({
  db,
  onUpdateDb,
  showToast,
}) => {
  const footer = db.footer;
  const [previewCertModal, setPreviewCertModal] = useState(false);

  const handleUpdate = (field: keyof FooterData, value: any) => {
    onUpdateDb((prev) => ({
      ...prev,
      footer: {
        ...prev.footer,
        [field]: value,
      },
    }));
  };

  const handleSaveAll = () => {
    onUpdateDb((prev) => ({ ...prev }));
    showToast('Footer settings, background, and certificate saved successfully!', 's');
  };

  const handleVisibilityUpdate = (key: string, value: boolean) => {
    onUpdateDb((prev) => ({
      ...prev,
      footer: {
        ...prev.footer,
        visibility: {
          ...(prev.footer.visibility || {
            showSocials: true,
            showContact: true,
            showQuickLinks: true,
            showNewsletter: true,
            showAdminButton: true,
          }),
          [key]: value,
        },
      },
    }));
  };

  const handleSocialUpdate = (platform: string, url: string) => {
    onUpdateDb((prev) => {
      const currentSocials = prev.footer.social || prev.footer.socials || {};
      const updatedSocials = {
        ...currentSocials,
        [platform]: url,
      };

      return {
        ...prev,
        footer: {
          ...prev.footer,
          social: updatedSocials,
          socials: updatedSocials,
        },
        site: {
          ...prev.site,
          social: {
            ...prev.site.social,
            [platform]: url,
          },
        },
      };
    });
  };

  // Image Upload Handlers
  const handleBgImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 8 * 1024 * 1024) {
      showToast('Image size should be less than 8MB', 'e');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        onUpdateDb((prev) => ({
          ...prev,
          footer: {
            ...prev.footer,
            bgType: 'image',
            bgImageUrl: reader.result as string,
          },
        }));
        showToast('Footer background image uploaded successfully!', 's');
      }
    };
    reader.readAsDataURL(file);
  };

  const handleCertificateUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 8 * 1024 * 1024) {
      showToast('Certificate file should be less than 8MB', 'e');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        onUpdateDb((prev) => ({
          ...prev,
          footer: {
            ...prev.footer,
            certificateImageUrl: reader.result as string,
            visibility: {
              ...(prev.footer.visibility || {}),
              showCertificate: true,
            },
          },
        }));
        showToast('Certificate picture uploaded successfully!', 's');
      }
    };
    reader.readAsDataURL(file);
  };

  const handleOrgLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        handleUpdate('orgLogo', reader.result as string);
        showToast('Organization logo uploaded!', 's');
      }
    };
    reader.readAsDataURL(file);
  };

  const footerBgPresets = [
    {
      name: 'Cinema Darkroom Studio',
      url: 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?w=1600&auto=format&fit=crop&q=80',
    },
    {
      name: 'AI Neural Matrix Waves',
      url: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=1600&auto=format&fit=crop&q=80',
    },
    {
      name: 'Golden Cyber Sparks',
      url: 'https://images.unsplash.com/photo-1550745165-9bc0b252726f?w=1600&auto=format&fit=crop&q=80',
    },
    {
      name: 'Deep Space Nebula',
      url: 'https://images.unsplash.com/photo-1506703719100-a0f3a48c0f86?w=1600&auto=format&fit=crop&q=80',
    },
  ];

  const certificatePresets = [
    {
      name: 'ISO 9001:2026 Gold Seal',
      url: 'https://images.unsplash.com/photo-1589829545856-d10d557cf95f?w=800&auto=format&fit=crop&q=80',
      title: 'ISO 9001:2026 Quality Certified AI Studio',
      subtitle: 'Accreditation ID: #AIM-2026-804804 • Globally Audited & Verified',
    },
    {
      name: 'Global AI Media Excellence',
      url: 'https://images.unsplash.com/photo-1579546929518-9e396f3cc809?w=800&auto=format&fit=crop&q=80',
      title: 'Global Generative AI Media Accreditation',
      subtitle: 'License #GAIMA-99210 • Official Cloud Processing License',
    },
    {
      name: 'Verified Creative Suite Certificate',
      url: 'https://images.unsplash.com/photo-1634017839464-5c339ebe3cb4?w=800&auto=format&fit=crop&q=80',
      title: 'Verified Master Video Production License',
      subtitle: 'Security Tier 1 • Certified Cloud GPU Pipeline',
    },
  ];

  const orgLogoPresets = [
    {
      name: 'Default Studio Logo',
      url: db.logo || LOGO_URL,
    },
    {
      name: 'Cyber Glass Orb',
      url: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=200&auto=format&fit=crop&q=80',
    },
    {
      name: 'Neural Golden Shield',
      url: 'https://images.unsplash.com/photo-1634017839464-5c339ebe3cb4?w=200&auto=format&fit=crop&q=80',
    },
    {
      name: 'Cinema 8K Emblem',
      url: 'https://images.unsplash.com/photo-1550745165-9bc0b252726f?w=200&auto=format&fit=crop&q=80',
    },
  ];

  return (
    <div className="space-y-6 max-w-6xl">
      {/* Top Header & Quick Save Bar */}
      <div className="p-5 rounded-3xl bg-white/90 backdrop-blur-xl border border-white/80 shadow-md flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="p-3 rounded-2xl bg-gradient-to-tr from-orange-500 to-amber-500 text-white font-bold shadow-md shadow-orange-500/20">
            <Sliders className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[10px] uppercase font-black tracking-wider text-orange-600">
              Footer & Visual Branding Studio
            </span>
            <h3 className="font-extrabold text-lg text-slate-900 font-['Outfit']">
              Website Footer Background, Certificate & Contacts
            </h3>
            <p className="text-xs text-slate-500">
              Set footer background photos/videos, upload official certificate pictures, manage contacts, and save changes with one click.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={handleSaveAll}
            className="py-2.5 px-5 rounded-2xl bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-white font-bold text-xs shadow-lg shadow-orange-500/20 flex items-center gap-2 transition cursor-pointer hover:scale-102"
          >
            <Save className="w-4 h-4" />
            <span>Save Footer Settings (محفوظ کریں)</span>
          </button>
        </div>
      </div>

      {/* FOOTER BACKGROUND STUDIO CARD */}
      <div className="p-6 rounded-3xl bg-white/90 backdrop-blur-xl border border-white/80 shadow-md space-y-5">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3 flex-wrap gap-2">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-orange-100 text-orange-600">
              <ImageIcon className="w-5 h-5" />
            </div>
            <div>
              <h4 className="font-extrabold text-base text-slate-900 font-['Outfit']">
                Footer Background Photo & Video Suite (فوٹر بیک گراؤنڈ سیٹ اپ)
              </h4>
              <p className="text-xs text-slate-500">
                Upload a custom background picture or paste a background video loop for the website footer
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-slate-600">Background Style:</span>
            <select
              value={footer.bgType || 'default'}
              onChange={(e) => handleUpdate('bgType', e.target.value)}
              className="px-3 py-1.5 rounded-xl bg-slate-50 border border-slate-300 text-xs font-bold text-slate-800 outline-none cursor-pointer"
            >
              <option value="default">Default Light Glass</option>
              <option value="transparent">Ultra Transparent</option>
              <option value="image">Custom Background Photo</option>
              <option value="video">Custom Background Video</option>
              <option value="gradient">Custom Dark Gradient</option>
            </select>
          </div>
        </div>

        {/* Background Image Upload & Presets */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="space-y-4">
            <div>
              <label className="block text-[11px] font-extrabold text-slate-700 uppercase mb-1 flex items-center justify-between">
                <span>Footer Background Picture URL / Upload</span>
                {footer.bgImageUrl && (
                  <button
                    type="button"
                    onClick={() => handleUpdate('bgImageUrl', '')}
                    className="text-[10px] text-rose-600 hover:underline flex items-center gap-1 font-bold"
                  >
                    <Trash2 className="w-3 h-3" /> Remove Photo
                  </button>
                )}
              </label>

              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={footer.bgImageUrl || ''}
                  onChange={(e) => {
                    handleUpdate('bgImageUrl', e.target.value);
                    if (e.target.value) handleUpdate('bgType', 'image');
                  }}
                  placeholder="Paste direct background image URL..."
                  className="flex-1 px-3 py-2 rounded-xl bg-slate-50 border border-slate-300 text-xs font-mono focus:bg-white focus:border-orange-500 focus:outline-none"
                />
                <label className="py-2 px-4 rounded-xl bg-orange-500 hover:bg-orange-600 text-white font-bold text-xs flex items-center gap-1.5 cursor-pointer shadow-xs shrink-0 transition">
                  <Upload className="w-3.5 h-3.5" />
                  <span>Upload Picture</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleBgImageUpload}
                    className="hidden"
                  />
                </label>
              </div>
            </div>

            {/* Background Video URL Option */}
            <div>
              <label className="block text-[11px] font-extrabold text-slate-700 uppercase mb-1 flex items-center gap-1.5">
                <Video className="w-3.5 h-3.5 text-blue-600" />
                <span>Footer Background Video (MP4 URL)</span>
              </label>
              <input
                type="text"
                value={footer.bgVideoUrl || ''}
                onChange={(e) => {
                  handleUpdate('bgVideoUrl', e.target.value);
                  if (e.target.value) handleUpdate('bgType', 'video');
                }}
                placeholder="https://assets.mixkit.co/.../particles.mp4"
                className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-300 text-xs font-mono focus:bg-white focus:border-orange-500 focus:outline-none"
              />
            </div>

            {/* Controls: Opacity & Blur */}
            <div className="grid grid-cols-2 gap-4 p-4 rounded-2xl bg-slate-50 border border-slate-200">
              <div>
                <div className="flex justify-between text-xs font-bold text-slate-700 mb-1">
                  <span>Background Opacity</span>
                  <span className="text-orange-600">{footer.bgOpacity ?? 90}%</span>
                </div>
                <input
                  type="range"
                  min="10"
                  max="100"
                  value={footer.bgOpacity ?? 90}
                  onChange={(e) => handleUpdate('bgOpacity', parseInt(e.target.value))}
                  className="w-full accent-orange-500 cursor-pointer"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs font-bold text-slate-700 mb-1">
                  <span>Background Blur</span>
                  <span className="text-orange-600">{footer.bgBlur ?? 8}px</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="30"
                  value={footer.bgBlur ?? 8}
                  onChange={(e) => handleUpdate('bgBlur', parseInt(e.target.value))}
                  className="w-full accent-orange-500 cursor-pointer"
                />
              </div>
            </div>

            {/* Background Presets */}
            <div>
              <span className="text-[10px] font-extrabold uppercase text-slate-500 block mb-1.5">
                Curated Footer Background Wallpapers:
              </span>
              <div className="grid grid-cols-2 gap-2">
                {footerBgPresets.map((bg, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => {
                      onUpdateDb((prev) => ({
                        ...prev,
                        footer: {
                          ...prev.footer,
                          bgType: 'image',
                          bgImageUrl: bg.url,
                        },
                      }));
                      showToast(`Applied ${bg.name} footer background!`, 's');
                    }}
                    className="p-2 rounded-xl bg-slate-100 hover:bg-orange-50 hover:border-orange-300 border border-slate-200 text-left flex items-center gap-2 transition cursor-pointer"
                  >
                    <img src={bg.url} alt={bg.name} className="w-8 h-8 rounded-lg object-cover" />
                    <span className="text-xs font-bold text-slate-800 truncate">{bg.name}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Footer Background Live Preview Box */}
          <div className="space-y-2">
            <span className="text-[11px] font-extrabold uppercase text-slate-700 block">
              Footer Live Canvas Preview:
            </span>
            <div className="relative h-64 rounded-2xl overflow-hidden border-2 border-slate-200 shadow-inner flex flex-col justify-end p-5 text-white">
              {footer.bgType === 'video' && footer.bgVideoUrl ? (
                <video
                  src={footer.bgVideoUrl}
                  autoPlay
                  loop
                  muted
                  playsInline
                  style={{
                    opacity: (footer.bgOpacity ?? 90) / 100,
                    filter: `blur(${footer.bgBlur ?? 8}px)`,
                  }}
                  className="absolute inset-0 w-full h-full object-cover -z-10"
                />
              ) : footer.bgImageUrl ? (
                <img
                  src={footer.bgImageUrl}
                  alt="Footer Background"
                  style={{
                    opacity: (footer.bgOpacity ?? 90) / 100,
                    filter: `blur(${footer.bgBlur ?? 8}px)`,
                  }}
                  className="absolute inset-0 w-full h-full object-cover -z-10"
                />
              ) : (
                <div className="absolute inset-0 bg-gradient-to-tr from-slate-900 via-slate-800 to-orange-950 -z-10" />
              )}
              <div className="absolute inset-0 bg-black/40 -z-10" />

              <div className="space-y-1 relative z-10">
                <div className="flex items-center gap-2">
                  <span className="px-2 py-0.5 rounded-full bg-orange-500 text-white font-extrabold text-[10px] uppercase tracking-wider">
                    {footer.badge || 'AI MASTER SUITE'}
                  </span>
                  <span className="text-[10px] text-emerald-300 font-bold flex items-center gap-1">
                    <CheckCircle2 className="w-3 h-3" /> Live Render
                  </span>
                </div>
                <h5 className="font-extrabold text-base font-['Outfit'] text-white">
                  {db.settings.siteName}
                </h5>
                <p className="text-xs text-slate-200 line-clamp-2 max-w-md">
                  {footer.about}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* OFFICIAL CERTIFICATE PICTURE UPLOAD & VERIFICATION SUITE */}
      <div className="p-6 rounded-3xl bg-white/90 backdrop-blur-xl border border-white/80 shadow-md space-y-5">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3 flex-wrap gap-2">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-amber-100 text-amber-700">
              <Award className="w-5 h-5" />
            </div>
            <div>
              <h4 className="font-extrabold text-base text-slate-900 font-['Outfit']">
                Official Certificate Picture & Accreditation (سرٹیفکیٹ فوٹو اپلوڈ)
              </h4>
              <p className="text-xs text-slate-500">
                Upload your company certificate photo so users can view and verify official licensing
              </p>
            </div>
          </div>

          <label className="flex items-center gap-2 cursor-pointer bg-amber-50 px-3 py-1.5 rounded-xl border border-amber-200">
            <input
              type="checkbox"
              checked={footer.visibility?.showCertificate ?? true}
              onChange={(e) => handleVisibilityUpdate('showCertificate', e.target.checked)}
              className="rounded text-amber-600 focus:ring-amber-500 w-4 h-4"
            />
            <span className="text-xs font-bold text-amber-900">Show Certificate on Website</span>
          </label>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Certificate Picture Upload Controls */}
          <div className="space-y-4">
            <div>
              <label className="block text-[11px] font-extrabold text-slate-700 uppercase mb-1 flex items-center justify-between">
                <span>Certificate Image URL / Upload Picture</span>
                {footer.certificateImageUrl && (
                  <button
                    type="button"
                    onClick={() => setPreviewCertModal(true)}
                    className="text-[10px] text-amber-700 hover:underline flex items-center gap-1 font-bold"
                  >
                    <Maximize2 className="w-3 h-3" /> View Fullscreen
                  </button>
                )}
              </label>

              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={footer.certificateImageUrl || ''}
                  onChange={(e) => handleUpdate('certificateImageUrl', e.target.value)}
                  placeholder="Paste direct certificate image URL..."
                  className="flex-1 px-3 py-2 rounded-xl bg-slate-50 border border-slate-300 text-xs font-mono focus:bg-white focus:border-amber-500 focus:outline-none"
                />
                <label className="py-2 px-4 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold text-xs flex items-center gap-1.5 cursor-pointer shadow-xs shrink-0 transition">
                  <Upload className="w-3.5 h-3.5" />
                  <span>Upload Certificate</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleCertificateUpload}
                    className="hidden"
                  />
                </label>
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-extrabold text-slate-700 uppercase mb-1">
                Certificate / Accreditation Title
              </label>
              <input
                type="text"
                value={footer.certificateTitle || ''}
                onChange={(e) => handleUpdate('certificateTitle', e.target.value)}
                placeholder="ISO 9001:2026 Certified AI Studio"
                className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-300 text-xs font-bold focus:bg-white focus:border-amber-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-[11px] font-extrabold text-slate-700 uppercase mb-1">
                Certificate Subtitle / Accreditation Registration ID
              </label>
              <input
                type="text"
                value={footer.certificateSubtitle || ''}
                onChange={(e) => handleUpdate('certificateSubtitle', e.target.value)}
                placeholder="Accreditation ID: #AIM-2026-804804 • Globally Audited"
                className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-300 text-xs font-medium focus:bg-white focus:border-amber-500 focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-extrabold text-slate-700 uppercase mb-1">
                  Issuing Authority / Board
                </label>
                <input
                  type="text"
                  value={footer.certificateIssuer || ''}
                  onChange={(e) => handleUpdate('certificateIssuer', e.target.value)}
                  placeholder="Global AI Media Standards Board"
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-300 text-xs font-semibold"
                />
              </div>

              <div>
                <label className="block text-[11px] font-extrabold text-slate-700 uppercase mb-1">
                  Verification URL / Link
                </label>
                <input
                  type="url"
                  value={footer.certificateUrl || ''}
                  onChange={(e) => handleUpdate('certificateUrl', e.target.value)}
                  placeholder="https://aimasterhub.com/verify"
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-300 text-xs font-mono"
                />
              </div>
            </div>

            {/* Ready-Made Certificate Templates */}
            <div>
              <span className="text-[10px] font-extrabold uppercase text-slate-500 block mb-1.5">
                Ready-Made Certificate Seal Presets:
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                {certificatePresets.map((cp, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => {
                      onUpdateDb((prev) => ({
                        ...prev,
                        footer: {
                          ...prev.footer,
                          certificateImageUrl: cp.url,
                          certificateTitle: cp.title,
                          certificateSubtitle: cp.subtitle,
                          visibility: {
                            ...(prev.footer.visibility || {}),
                            showCertificate: true,
                          },
                        },
                      }));
                      showToast(`Applied ${cp.name}!`, 's');
                    }}
                    className="p-2 rounded-xl bg-slate-100 hover:bg-amber-50 hover:border-amber-300 border border-slate-200 text-left space-y-1 transition cursor-pointer"
                  >
                    <img src={cp.url} alt={cp.name} className="w-full h-12 rounded-lg object-cover" />
                    <span className="text-[11px] font-bold text-slate-800 block truncate">{cp.name}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Certificate Live Preview & Card */}
          <div className="space-y-3">
            <span className="text-[11px] font-extrabold uppercase text-slate-700 block">
              Certificate Picture Live Preview:
            </span>

            <div className="p-4 rounded-3xl bg-gradient-to-br from-amber-500/15 via-orange-500/10 to-yellow-500/20 border-2 border-amber-300 shadow-md space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="p-2 rounded-xl bg-amber-500 text-slate-950 shadow-sm">
                    <Award className="w-5 h-5" />
                  </div>
                  <div>
                    <span className="text-[10px] font-black uppercase tracking-wider text-amber-800 block">
                      Officially Certified & Verified
                    </span>
                    <h5 className="font-extrabold text-sm text-slate-900">
                      {footer.certificateTitle || 'ISO 9001:2026 Certified AI Studio'}
                    </h5>
                  </div>
                </div>
                <span className="px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-800 text-[10px] font-black flex items-center gap-1">
                  <ShieldCheck className="w-3 h-3 text-emerald-600" />
                  Verified
                </span>
              </div>

              {/* Certificate Image Thumbnail */}
              {footer.certificateImageUrl ? (
                <div
                  onClick={() => setPreviewCertModal(true)}
                  className="relative group cursor-pointer rounded-2xl overflow-hidden border border-amber-200 bg-white shadow-sm"
                >
                  <img
                    src={footer.certificateImageUrl}
                    alt="Certificate Document"
                    className="w-full h-44 object-cover group-hover:scale-105 transition duration-300"
                  />
                  <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition flex items-center justify-center text-white gap-1.5 font-bold text-xs">
                    <Maximize2 className="w-4 h-4" />
                    <span>Click to View High-Res Certificate</span>
                  </div>
                </div>
              ) : (
                <div className="h-36 rounded-2xl border-2 border-dashed border-amber-300 flex flex-col items-center justify-center text-amber-800/60 p-4 text-center">
                  <ImageIcon className="w-8 h-8 mb-1" />
                  <span className="text-xs font-bold">No Certificate Picture Uploaded Yet</span>
                  <span className="text-[10px]">Upload a picture or choose a preset on the left</span>
                </div>
              )}

              <p className="text-xs text-slate-700 font-medium">
                {footer.certificateSubtitle || 'Accreditation ID: #AIM-2026-804804 • Globally Audited & Verified'}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* CONTACT DESK & SOCIAL MEDIA */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* CARD: DIRECT CONTACT DESK */}
        <div className="p-6 rounded-3xl bg-white/90 backdrop-blur-xl border border-white/80 shadow-md space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <div className="flex items-center gap-2.5">
              <div className="p-2 rounded-xl bg-rose-100 text-rose-700">
                <Mail className="w-4 h-4" />
              </div>
              <div>
                <h4 className="font-extrabold text-sm text-slate-900 font-['Outfit']">
                  Gmail & Contact Phone Details
                </h4>
                <p className="text-[11px] text-slate-500">
                  Displayed in the Contact section of the website footer
                </p>
              </div>
            </div>
          </div>

          <div className="space-y-3.5">
            {/* Official Gmail */}
            <div>
              <label className="block text-[11px] font-extrabold text-slate-700 uppercase mb-1 flex items-center justify-between">
                <span>Official Support Gmail Address</span>
                {footer.email && (
                  <a
                    href={`mailto:${footer.email}`}
                    className="text-[10px] text-rose-600 font-bold hover:underline flex items-center gap-0.5"
                  >
                    <span>Test Mail</span>
                    <ExternalLink className="w-2.5 h-2.5" />
                  </a>
                )}
              </label>
              <input
                type="email"
                value={footer.email}
                onChange={(e) => handleUpdate('email', e.target.value)}
                placeholder="naeemazam732@gmail.com"
                className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-300 text-xs font-mono font-semibold focus:bg-white focus:border-rose-500 focus:outline-none transition"
              />
            </div>

            {/* Official Phone / WhatsApp */}
            <div>
              <label className="block text-[11px] font-extrabold text-slate-700 uppercase mb-1 flex items-center justify-between">
                <span>Direct Hotline / WhatsApp Phone</span>
                {footer.phone && (
                  <a
                    href={`tel:${footer.phone}`}
                    className="text-[10px] text-emerald-600 font-bold hover:underline flex items-center gap-0.5"
                  >
                    <span>Call</span>
                    <ExternalLink className="w-2.5 h-2.5" />
                  </a>
                )}
              </label>
              <input
                type="tel"
                value={footer.phone}
                onChange={(e) => handleUpdate('phone', e.target.value)}
                placeholder="+92 300 1234567"
                className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-300 text-xs font-mono font-semibold focus:bg-white focus:border-emerald-500 focus:outline-none transition"
              />
            </div>

            {/* Physical Address */}
            <div>
              <label className="block text-[11px] font-extrabold text-slate-700 uppercase mb-1">
                Office / Studio Headquarters Address
              </label>
              <input
                type="text"
                value={footer.address}
                onChange={(e) => handleUpdate('address', e.target.value)}
                placeholder="Silicon Valley Innovation Hub, San Francisco, CA"
                className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-300 text-xs font-semibold focus:bg-white focus:border-slate-900 focus:outline-none transition"
              />
            </div>

            {/* Working Hours */}
            <div>
              <label className="block text-[11px] font-extrabold text-slate-700 uppercase mb-1">
                Support Hours & Cloud Server Schedule
              </label>
              <input
                type="text"
                value={footer.hours}
                onChange={(e) => handleUpdate('hours', e.target.value)}
                placeholder="24/7 Cloud AI GPU Processing & Support"
                className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-300 text-xs font-semibold focus:bg-white focus:border-slate-900 focus:outline-none transition"
              />
            </div>

            {/* About / Bio Text */}
            <div>
              <label className="block text-[11px] font-extrabold text-slate-700 uppercase mb-1">
                Company Footer Description / About
              </label>
              <textarea
                rows={3}
                value={footer.about}
                onChange={(e) => handleUpdate('about', e.target.value)}
                placeholder="Enter description of AI Master Hub..."
                className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-300 text-xs leading-relaxed focus:bg-white focus:border-orange-500 focus:outline-none transition"
              />
            </div>
          </div>
        </div>

        {/* CARD: SOCIAL MEDIA CHANNELS */}
        <div className="p-6 rounded-3xl bg-white/90 backdrop-blur-xl border border-white/80 shadow-md space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <div className="flex items-center gap-2.5">
              <div className="p-2 rounded-xl bg-blue-100 text-blue-700">
                <Youtube className="w-4 h-4 text-red-600" />
              </div>
              <div>
                <h4 className="font-extrabold text-sm text-slate-900 font-['Outfit']">
                  Social Media Handles & Links
                </h4>
                <p className="text-[11px] text-slate-500">
                  Connect your YouTube channel, TikTok, Facebook, Instagram & WhatsApp
                </p>
              </div>
            </div>
          </div>

          <div className="space-y-3">
            {/* YouTube */}
            <div>
              <label className="block text-[11px] font-extrabold text-slate-700 uppercase mb-1 flex items-center justify-between">
                <span className="flex items-center gap-1.5">
                  <Youtube className="w-3.5 h-3.5 text-red-600" />
                  <span>YouTube Channel Link</span>
                </span>
                {(footer.social?.youtube || footer.socials?.youtube) && (
                  <a
                    href={footer.social?.youtube || footer.socials?.youtube}
                    target="_blank"
                    rel="noreferrer"
                    className="text-[10px] text-red-600 font-bold hover:underline flex items-center gap-0.5"
                  >
                    <span>Open</span>
                    <ExternalLink className="w-2.5 h-2.5" />
                  </a>
                )}
              </label>
              <input
                type="url"
                value={footer.social?.youtube || footer.socials?.youtube || ''}
                onChange={(e) => handleSocialUpdate('youtube', e.target.value)}
                placeholder="https://youtube.com/@aimasterhub"
                className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-300 text-xs font-mono focus:bg-white focus:border-red-500 focus:outline-none transition"
              />
            </div>

            {/* TikTok */}
            <div>
              <label className="block text-[11px] font-extrabold text-slate-700 uppercase mb-1 flex items-center justify-between">
                <span className="flex items-center gap-1.5">
                  <span className="font-black text-slate-900">♬</span>
                  <span>TikTok Profile Link</span>
                </span>
                {(footer.social?.tiktok || footer.socials?.tiktok) && (
                  <a
                    href={footer.social?.tiktok || footer.socials?.tiktok}
                    target="_blank"
                    rel="noreferrer"
                    className="text-[10px] text-slate-900 font-bold hover:underline flex items-center gap-0.5"
                  >
                    <span>Open</span>
                    <ExternalLink className="w-2.5 h-2.5" />
                  </a>
                )}
              </label>
              <input
                type="url"
                value={footer.social?.tiktok || footer.socials?.tiktok || ''}
                onChange={(e) => handleSocialUpdate('tiktok', e.target.value)}
                placeholder="https://tiktok.com/@aimasterhub"
                className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-300 text-xs font-mono focus:bg-white focus:border-slate-900 focus:outline-none transition"
              />
            </div>

            {/* Facebook */}
            <div>
              <label className="block text-[11px] font-extrabold text-slate-700 uppercase mb-1 flex items-center justify-between">
                <span className="flex items-center gap-1.5">
                  <Facebook className="w-3.5 h-3.5 text-blue-600" />
                  <span>Facebook Page / Group</span>
                </span>
                {(footer.social?.facebook || footer.socials?.facebook) && (
                  <a
                    href={footer.social?.facebook || footer.socials?.facebook}
                    target="_blank"
                    rel="noreferrer"
                    className="text-[10px] text-blue-600 font-bold hover:underline flex items-center gap-0.5"
                  >
                    <span>Open</span>
                    <ExternalLink className="w-2.5 h-2.5" />
                  </a>
                )}
              </label>
              <input
                type="url"
                value={footer.social?.facebook || footer.socials?.facebook || ''}
                onChange={(e) => handleSocialUpdate('facebook', e.target.value)}
                placeholder="https://facebook.com/aimasterhub"
                className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-300 text-xs font-mono focus:bg-white focus:border-blue-600 focus:outline-none transition"
              />
            </div>

            {/* Instagram */}
            <div>
              <label className="block text-[11px] font-extrabold text-slate-700 uppercase mb-1 flex items-center justify-between">
                <span className="flex items-center gap-1.5">
                  <Instagram className="w-3.5 h-3.5 text-rose-500" />
                  <span>Instagram Profile</span>
                </span>
                {(footer.social?.instagram || footer.socials?.instagram) && (
                  <a
                    href={footer.social?.instagram || footer.socials?.instagram}
                    target="_blank"
                    rel="noreferrer"
                    className="text-[10px] text-rose-500 font-bold hover:underline flex items-center gap-0.5"
                  >
                    <span>Open</span>
                    <ExternalLink className="w-2.5 h-2.5" />
                  </a>
                )}
              </label>
              <input
                type="url"
                value={footer.social?.instagram || footer.socials?.instagram || ''}
                onChange={(e) => handleSocialUpdate('instagram', e.target.value)}
                placeholder="https://instagram.com/aimasterhub"
                className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-300 text-xs font-mono focus:bg-white focus:border-rose-500 focus:outline-none transition"
              />
            </div>

            {/* WhatsApp Direct Chat */}
            <div>
              <label className="block text-[11px] font-extrabold text-slate-700 uppercase mb-1 flex items-center justify-between">
                <span className="flex items-center gap-1.5">
                  <MessageCircle className="w-3.5 h-3.5 text-emerald-600" />
                  <span>WhatsApp Direct Chat Link</span>
                </span>
                {(footer.social?.whatsapp || footer.socials?.whatsapp) && (
                  <a
                    href={footer.social?.whatsapp || footer.socials?.whatsapp}
                    target="_blank"
                    rel="noreferrer"
                    className="text-[10px] text-emerald-600 font-bold hover:underline flex items-center gap-0.5"
                  >
                    <span>Chat</span>
                    <ExternalLink className="w-2.5 h-2.5" />
                  </a>
                )}
              </label>
              <input
                type="url"
                value={footer.social?.whatsapp || footer.socials?.whatsapp || ''}
                onChange={(e) => handleSocialUpdate('whatsapp', e.target.value)}
                placeholder="https://wa.me/923001234567"
                className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-300 text-xs font-mono focus:bg-white focus:border-emerald-500 focus:outline-none transition"
              />
            </div>
          </div>
        </div>
      </div>

      {/* FINAL STICKY SAVE BAR */}
      <div className="p-4 rounded-3xl bg-white/90 backdrop-blur-xl border border-white/80 shadow-md flex items-center justify-between gap-4">
        <div className="flex items-center gap-2 text-xs font-bold text-slate-700">
          <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          <span>All footer modifications are reflected instantly in real-time across the website.</span>
        </div>
        <button
          type="button"
          onClick={handleSaveAll}
          className="py-2.5 px-6 rounded-2xl bg-orange-500 hover:bg-orange-600 text-white font-bold text-xs shadow-md shadow-orange-500/20 flex items-center gap-2 transition cursor-pointer"
        >
          <Save className="w-4 h-4" />
          <span>Save Footer Changes</span>
        </button>
      </div>

      {/* CERTIFICATE FULLSCREEN LIGHTBOX MODAL */}
      {previewCertModal && footer.certificateImageUrl && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fadeIn">
          <div className="relative max-w-3xl w-full bg-white rounded-3xl overflow-hidden shadow-2xl p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <Award className="w-5 h-5 text-amber-500" />
                <h3 className="font-extrabold text-base text-slate-900 font-['Outfit']">
                  {footer.certificateTitle || 'Official Certificate & Accreditation'}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setPreviewCertModal(false)}
                className="p-2 rounded-full hover:bg-slate-100 text-slate-500"
              >
                ✕
              </button>
            </div>

            <div className="rounded-2xl overflow-hidden border border-slate-200 max-h-[70vh] flex items-center justify-center bg-slate-900">
              <img
                src={footer.certificateImageUrl}
                alt="Official Certificate"
                className="max-h-[68vh] w-auto object-contain"
              />
            </div>

            <div className="flex items-center justify-between text-xs text-slate-600">
              <span>{footer.certificateSubtitle || 'Accreditation ID: #AIM-2026-804804'}</span>
              <button
                type="button"
                onClick={() => setPreviewCertModal(false)}
                className="px-4 py-2 rounded-xl bg-orange-500 text-white font-bold"
              >
                Close Preview
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
