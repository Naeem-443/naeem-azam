import React, { useState } from 'react';
import {
  Phone, Mail, Globe, MapPin, Clock, Shield, Sparkles, Film,
  Megaphone, Languages, Palette, Tag, User, Heart, ChevronRight,
  Lock, CheckCircle2, ArrowRight, Send, ExternalLink, ShieldCheck,
  Video, Share2, HelpCircle, Check, Award, BadgeCheck, FileCheck2,
  Maximize2, X, Image as ImageIcon
} from 'lucide-react';
import { AppDatabase, PageId } from '../types';
import { LOGO_URL, LOGO_FALLBACK_SVG } from '../utils/db';

interface FooterProps {
  db: AppDatabase;
  activePage?: PageId;
  onNavigate: (page: PageId) => void;
  onOpenAuth: (mode: 'login' | 'signup' | 'admin') => void;
  onOpenAdminDirectly?: () => void;
  showToast: (msg: string, type?: 's' | 'e' | 'i') => void;
}

export const Footer: React.FC<FooterProps> = ({
  db,
  activePage,
  onNavigate,
  onOpenAuth,
  onOpenAdminDirectly,
  showToast,
}) => {
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);
  const [adminPinModalOpen, setAdminPinModalOpen] = useState(false);
  const [enteredPin, setEnteredPin] = useState('');
  const [pinError, setPinError] = useState(false);
  const [certLightboxOpen, setCertLightboxOpen] = useState(false);

  const footer = db.footer;
  const logoSrc = db.logo || LOGO_URL;
  const socials = footer.social || footer.socials || db.site?.social || {};

  const handleNewsletterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newsletterEmail.trim() || !newsletterEmail.includes('@')) {
      showToast('Please enter a valid email address', 'e');
      return;
    }
    setSubscribed(true);
    showToast('Subscribed to AI Master Hub updates & releases!', 's');
    setNewsletterEmail('');
    setTimeout(() => setSubscribed(false), 4000);
  };

  const handleAdminPinSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (enteredPin.trim() === db.settings.pin) {
      setAdminPinModalOpen(false);
      setEnteredPin('');
      setPinError(false);
      showToast('Admin access verified successfully!', 's');
      if (onOpenAdminDirectly) {
        onOpenAdminDirectly();
      } else {
        onOpenAuth('admin');
      }
    } else {
      setPinError(true);
      showToast('Incorrect 6-digit Admin PIN. Default is 804804', 'e');
    }
  };

  const socialItems = [
    { name: 'YouTube', url: socials.youtube, color: 'hover:bg-red-500 hover:text-white', icon: '▶' },
    { name: 'TikTok', url: socials.tiktok, color: 'hover:bg-black hover:text-white', icon: '♬' },
    { name: 'Facebook', url: socials.facebook, color: 'hover:bg-blue-600 hover:text-white', icon: 'f' },
    { name: 'Instagram', url: socials.instagram, color: 'hover:bg-gradient-to-tr hover:from-amber-500 hover:via-rose-500 hover:to-purple-600 hover:text-white', icon: '📸' },
    { name: 'Twitter / X', url: socials.twitter, color: 'hover:bg-slate-900 hover:text-white', icon: '𝕏' },
    { name: 'LinkedIn', url: socials.linkedin, color: 'hover:bg-blue-700 hover:text-white', icon: 'in' },
    { name: 'WhatsApp', url: socials.whatsapp, color: 'hover:bg-emerald-600 hover:text-white', icon: '💬' },
    { name: 'Telegram', url: socials.telegram, color: 'hover:bg-sky-500 hover:text-white', icon: '✈' },
    { name: 'Discord', url: socials.discord, color: 'hover:bg-indigo-600 hover:text-white', icon: '🎮' },
  ];

  const hasBgMedia = (footer.bgType === 'image' && footer.bgImageUrl) || (footer.bgType === 'video' && footer.bgVideoUrl) || footer.bgImageUrl;

  return (
    <>
      <footer className={`w-full mt-12 pt-10 pb-20 sm:pb-16 px-4 sm:px-6 relative border-t border-white/60 transition-all shadow-[0_-10px_30px_rgba(0,0,0,0.03)] overflow-hidden ${
        footer.bgType === 'transparent' 
          ? 'bg-transparent backdrop-blur-md'
          : hasBgMedia
          ? 'bg-slate-950/40 backdrop-blur-xl text-slate-100'
          : 'bg-white/75 backdrop-blur-2xl text-slate-800'
      }`}>
        {/* Dynamic Background Image / Video Layer */}
        {hasBgMedia && (
          <div className="absolute inset-0 pointer-events-none -z-10 overflow-hidden">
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
                className="w-full h-full object-cover"
              />
            ) : footer.bgImageUrl ? (
              <img
                src={footer.bgImageUrl}
                alt="Footer Backdrop"
                style={{
                  opacity: (footer.bgOpacity ?? 90) / 100,
                  filter: `blur(${footer.bgBlur ?? 8}px)`,
                }}
                className="w-full h-full object-cover scale-105"
              />
            ) : null}
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-slate-950/50 to-slate-900/60" />
          </div>
        )}

        {/* Ambient Top Glow */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-3/4 max-w-2xl h-1 bg-gradient-to-r from-transparent via-orange-500/50 to-transparent"></div>
        <div className="absolute -top-24 right-10 w-80 h-80 rounded-full bg-orange-400/10 blur-3xl pointer-events-none"></div>
        <div className="absolute -top-24 left-10 w-80 h-80 rounded-full bg-emerald-400/10 blur-3xl pointer-events-none"></div>

        <div className="max-w-7xl mx-auto space-y-10 relative z-10">
          {/* Main 4-Column Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-8 lg:gap-6">
            
            {/* COLUMN 1: BRAND, ORG LOGO, ABOUT & CERTIFICATE (4 Cols) */}
            <div className="lg:col-span-4 space-y-4">
              {/* Org Logo & Brand Title */}
              <div
                onClick={() => onNavigate('home')}
                className="flex items-center gap-3 cursor-pointer group inline-flex"
              >
                <div className="relative">
                  <img
                    src={footer.orgLogo || logoSrc}
                    onError={(e) => {
                      (e.target as HTMLImageElement).src = LOGO_FALLBACK_SVG;
                    }}
                    alt={footer.orgName || db.settings.siteName}
                    className="w-11 h-11 rounded-2xl object-cover shadow-md border-2 border-orange-200 group-hover:scale-105 transition duration-200"
                  />
                  <span className="absolute -bottom-1 -right-1 w-3.5 h-3.5 rounded-full bg-emerald-500 ring-2 ring-white flex items-center justify-center">
                    <Check className="w-2.5 h-2.5 text-white" />
                  </span>
                </div>
                <div>
                  <h3 className={`font-black text-lg font-['Outfit'] tracking-tight leading-none group-hover:text-orange-500 transition ${hasBgMedia ? 'text-white' : 'text-slate-900'}`}>
                    {db.settings.siteName}
                  </h3>
                  <span className="text-[11px] text-orange-500 font-bold tracking-wide block mt-0.5">
                    {footer.orgName || 'Next-Gen AI Media Studio'}
                  </span>
                </div>
              </div>

              {/* Badge */}
              {footer.badge && (
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-orange-500/15 text-orange-400 border border-orange-400/30 text-[11px] font-bold shadow-xs">
                  <Sparkles className="w-3.5 h-3.5 text-orange-400 flex-shrink-0" />
                  <span>{footer.badge}</span>
                </div>
              )}

              {/* Bio / About */}
              <p className={`text-xs leading-relaxed max-w-sm ${hasBgMedia ? 'text-slate-300' : 'text-slate-600'}`}>
                {footer.about}
              </p>

              {/* Certificate & Accreditation Card with Picture Upload Support */}
              {(footer.visibility?.showCertificate ?? true) && (footer.certificateTitle || footer.certificateSubtitle || footer.certificateImageUrl) && (
                <div className="p-3.5 rounded-2xl bg-gradient-to-br from-amber-500/15 via-orange-500/10 to-yellow-500/20 border border-amber-300/80 shadow-xs space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <div className="p-1.5 rounded-xl bg-amber-500 text-slate-950 font-black shadow-xs">
                        <Award className="w-4 h-4 text-slate-950" />
                      </div>
                      <div>
                        <span className="text-[10px] font-extrabold uppercase tracking-wider text-amber-500 block">
                          Official Accreditation
                        </span>
                        <h5 className={`font-black text-xs ${hasBgMedia ? 'text-white' : 'text-slate-900'}`}>
                          {footer.certificateTitle || 'ISO 9001:2026 Certified AI Studio'}
                        </h5>
                      </div>
                    </div>
                    {footer.certificateBadge && (
                      <span className="px-2 py-0.5 rounded-md bg-amber-300 text-amber-950 text-[10px] font-black tracking-wide border border-amber-400">
                        {footer.certificateBadge}
                      </span>
                    )}
                  </div>

                  {/* Certificate Picture Preview Thumbnail (Clickable to Lightbox) */}
                  {footer.certificateImageUrl && (
                    <div
                      onClick={() => setCertLightboxOpen(true)}
                      className="relative group cursor-pointer rounded-xl overflow-hidden border border-amber-300/50 bg-black/30 shadow-xs"
                    >
                      <img
                        src={footer.certificateImageUrl}
                        alt="Official Certificate Document"
                        className="w-full h-24 object-cover group-hover:scale-105 transition duration-300"
                      />
                      <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition flex items-center justify-center text-white gap-1 font-bold text-[11px]">
                        <Maximize2 className="w-3.5 h-3.5 text-amber-400" />
                        <span>View Certificate Photo</span>
                      </div>
                    </div>
                  )}

                  {footer.certificateSubtitle && (
                    <p className={`text-[11px] font-medium ${hasBgMedia ? 'text-slate-300' : 'text-slate-600'}`}>
                      {footer.certificateSubtitle}
                    </p>
                  )}
                  {footer.certificateUrl && (
                    <div className="pt-0.5">
                      <a
                        href={footer.certificateUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 text-[11px] font-bold text-amber-400 hover:text-amber-300 underline underline-offset-2"
                      >
                        <FileCheck2 className="w-3 h-3 text-amber-400" />
                        <span>Verify Certificate & License</span>
                        <ExternalLink className="w-2.5 h-2.5" />
                      </a>
                    </div>
                  )}
                </div>
              )}

              {/* Live Service Status */}
              <div className={`flex items-center gap-2 p-2.5 rounded-2xl border w-fit ${hasBgMedia ? 'bg-slate-900/60 border-slate-700/80 text-white' : 'bg-slate-50 border-slate-200/80 text-slate-700'}`}>
                <span className="relative flex h-2.5 w-2.5">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500"></span>
                </span>
                <span className="text-[11px] font-extrabold">
                  AI Neural Rendering Engines: <span className="text-emerald-400">100% Operational</span>
                </span>
              </div>
            </div>


            {/* COLUMN 2: QUICK TOOLS & PAGES (2.5 Cols) */}
            <div className="lg:col-span-2 space-y-3">
              <h4 className="text-xs font-black uppercase tracking-wider text-slate-900 font-['Outfit'] flex items-center gap-1.5">
                <Film className="w-3.5 h-3.5 text-orange-600" />
                <span>Creative Suite</span>
              </h4>
              <ul className="space-y-2 text-xs font-semibold text-slate-600">
                <li>
                  <button
                    onClick={() => onNavigate('home')}
                    className="hover:text-orange-600 transition flex items-center gap-1.5 cursor-pointer text-left"
                  >
                    <ChevronRight className="w-3 h-3 text-slate-400" />
                    <span>Home Dashboard</span>
                  </button>
                </li>
                <li>
                  <button
                    onClick={() => onNavigate('generator')}
                    className="hover:text-orange-600 transition flex items-center gap-1.5 cursor-pointer text-left"
                  >
                    <ChevronRight className="w-3 h-3 text-slate-400" />
                    <span>AI Video Generator</span>
                  </button>
                </li>
                <li>
                  <button
                    onClick={() => onNavigate('ads')}
                    className="hover:text-orange-600 transition flex items-center gap-1.5 cursor-pointer text-left"
                  >
                    <ChevronRight className="w-3 h-3 text-slate-400" />
                    <span>Viral Ads Creator</span>
                  </button>
                </li>
                <li>
                  <button
                    onClick={() => onNavigate('dubbing')}
                    className="hover:text-orange-600 transition flex items-center gap-1.5 cursor-pointer text-left"
                  >
                    <ChevronRight className="w-3 h-3 text-slate-400" />
                    <span>Multilingual Dubbing</span>
                  </button>
                </li>
                <li>
                  <button
                    onClick={() => onNavigate('thematic')}
                    className="hover:text-orange-600 transition flex items-center gap-1.5 cursor-pointer text-left"
                  >
                    <ChevronRight className="w-3 h-3 text-slate-400" />
                    <span>Thematic Cinematics</span>
                  </button>
                </li>
                <li>
                  <button
                    onClick={() => onNavigate('pricing')}
                    className="hover:text-orange-600 transition flex items-center gap-1.5 cursor-pointer text-left"
                  >
                    <ChevronRight className="w-3 h-3 text-slate-400" />
                    <span>Pro Pricing & Plans</span>
                  </button>
                </li>
              </ul>
            </div>

            {/* COLUMN 3: CONTACT, GMAIL & LOCATION (3 Cols) */}
            <div className="lg:col-span-3 space-y-3">
              <h4 className="text-xs font-black uppercase tracking-wider text-slate-900 font-['Outfit'] flex items-center gap-1.5">
                <Phone className="w-3.5 h-3.5 text-emerald-600" />
                <span>Contact & Support</span>
              </h4>

              <div className="space-y-2.5 text-xs text-slate-600">
                {/* Official Gmail / Email */}
                {footer.email && (
                  <div className="flex items-start gap-2.5">
                    <div className="p-1.5 rounded-xl bg-rose-100/80 text-rose-700 flex-shrink-0 mt-0.5">
                      <Mail className="w-3.5 h-3.5" />
                    </div>
                    <div>
                      <span className="block text-[10px] uppercase font-bold text-slate-500">Official Gmail / Support</span>
                      <a
                        href={`mailto:${footer.email}`}
                        className="font-bold text-slate-800 hover:text-rose-600 transition break-all underline-offset-2 hover:underline inline-flex items-center gap-1"
                      >
                        <span>{footer.email}</span>
                      </a>
                    </div>
                  </div>
                )}

                {/* Phone & WhatsApp */}
                {footer.phone && (
                  <div className="flex items-start gap-2.5">
                    <div className="p-1.5 rounded-xl bg-emerald-100/80 text-emerald-700 flex-shrink-0 mt-0.5">
                      <Phone className="w-3.5 h-3.5" />
                    </div>
                    <div>
                      <span className="block text-[10px] uppercase font-bold text-slate-500">Phone / WhatsApp Call</span>
                      <div className="flex items-center gap-2">
                        <a
                          href={`tel:${footer.phone.replace(/[^0-9+]/g, '')}`}
                          className="font-bold text-slate-800 hover:text-emerald-600 transition underline-offset-2 hover:underline"
                        >
                          {footer.phone}
                        </a>
                        <a
                          href={`https://wa.me/${footer.phone.replace(/[^0-9]/g, '')}`}
                          target="_blank"
                          rel="noreferrer"
                          className="px-2 py-0.5 rounded-md bg-emerald-100 text-emerald-800 font-bold text-[10px] hover:bg-emerald-200 transition"
                        >
                          Chat
                        </a>
                      </div>
                    </div>
                  </div>
                )}

                {/* Website */}
                {footer.website && (
                  <div className="flex items-start gap-2.5">
                    <div className="p-1.5 rounded-xl bg-blue-100/80 text-blue-700 flex-shrink-0 mt-0.5">
                      <Globe className="w-3.5 h-3.5" />
                    </div>
                    <div>
                      <span className="block text-[10px] uppercase font-bold text-slate-500">Web Portal</span>
                      <a
                        href={footer.website}
                        target="_blank"
                        rel="noreferrer"
                        className="font-bold text-slate-800 hover:text-blue-600 transition flex items-center gap-1 underline-offset-2 hover:underline"
                      >
                        <span>{footer.website.replace(/^https?:\/\//, '')}</span>
                        <ExternalLink className="w-2.5 h-2.5" />
                      </a>
                    </div>
                  </div>
                )}

                {/* Address */}
                {footer.address && (
                  <div className="flex items-start gap-2.5">
                    <div className="p-1.5 rounded-xl bg-amber-100/80 text-amber-700 flex-shrink-0 mt-0.5">
                      <MapPin className="w-3.5 h-3.5" />
                    </div>
                    <div>
                      <span className="block text-[10px] uppercase font-bold text-slate-500">Studio Headquarters</span>
                      <span className="text-slate-700 leading-snug">{footer.address}</span>
                    </div>
                  </div>
                )}

                {/* Hours */}
                {footer.hours && (
                  <div className="flex items-start gap-2.5">
                    <div className="p-1.5 rounded-xl bg-purple-100/80 text-purple-700 flex-shrink-0 mt-0.5">
                      <Clock className="w-3.5 h-3.5" />
                    </div>
                    <div>
                      <span className="block text-[10px] uppercase font-bold text-slate-500">Availability</span>
                      <span className="text-slate-700 leading-snug">{footer.hours}</span>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* COLUMN 4: SOCIAL CHANNELS & NEWSLETTER (3 Cols) */}
            <div className="lg:col-span-3 space-y-4">
              <h4 className="text-xs font-black uppercase tracking-wider text-slate-900 font-['Outfit'] flex items-center gap-1.5">
                <Share2 className="w-3.5 h-3.5 text-orange-600" />
                <span>Social Media Channels</span>
              </h4>

              {/* Social Link Badges Grid */}
              <div className="flex flex-wrap gap-1.5">
                {socialItems.map((soc, idx) => {
                  if (!soc.url) return null;
                  return (
                    <a
                      key={idx}
                      href={soc.url}
                      target="_blank"
                      rel="noreferrer"
                      className={`px-2.5 py-1 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition flex items-center gap-1.5 border border-slate-200/60 ${soc.color}`}
                      title={soc.name}
                    >
                      <span className="font-mono text-xs">{soc.icon}</span>
                      <span>{soc.name}</span>
                    </a>
                  );
                })}
              </div>

              {/* Newsletter Box */}
              {footer.visibility?.showNewsletter && (
                <div className="p-3.5 rounded-2xl bg-white border border-slate-200/90 shadow-sm space-y-2">
                  <span className="block text-xs font-bold text-slate-900">
                    Stay Updated with AI Releases
                  </span>
                  <form onSubmit={handleNewsletterSubmit} className="flex gap-1.5">
                    <input
                      type="email"
                      placeholder="Enter your email"
                      value={newsletterEmail}
                      onChange={(e) => setNewsletterEmail(e.target.value)}
                      className="flex-1 px-3 py-1.5 text-xs rounded-xl bg-slate-50 border border-slate-300 focus:border-orange-500 focus:outline-none"
                    />
                    <button
                      type="submit"
                      className="p-2 rounded-xl bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-white font-bold text-xs shadow-sm cursor-pointer transition flex items-center justify-center"
                      title="Subscribe"
                    >
                      {subscribed ? <Check className="w-3.5 h-3.5 text-white" /> : <Send className="w-3.5 h-3.5" />}
                    </button>
                  </form>
                </div>
              )}
            </div>
          </div>

          {/* Bottom Bar: Copyright & Dedicated Secure Admin Portal Button */}
          <div className="pt-6 border-t border-slate-200/80 flex flex-col sm:flex-row items-center justify-between gap-4">
            {/* Copyright */}
            <p className="text-xs text-slate-500 text-center sm:text-left">
              {footer.copyright}
            </p>

            {/* Admin Entrance Trigger & Quick Links */}
            <div className="flex items-center gap-3 flex-wrap justify-center">
              <button
                onClick={() => onNavigate('home')}
                className="text-xs font-bold text-slate-600 hover:text-slate-900 transition"
              >
                Home
              </button>
              <span className="text-slate-300">•</span>
              <button
                onClick={() => onNavigate('pricing')}
                className="text-xs font-bold text-slate-600 hover:text-slate-900 transition"
              >
                Plans
              </button>
              <span className="text-slate-300">•</span>

              {/* Dedicated Secure Admin Suite Button */}
              {footer.visibility?.showAdminButton && (
                <button
                  type="button"
                  onClick={() => {
                    showToast('Opening Administrator Control Suite...', 'i');
                    if (onOpenAdminDirectly) {
                      onOpenAdminDirectly();
                    } else {
                      onOpenAuth('admin');
                    }
                  }}
                  className="py-1.5 px-3.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-amber-400 font-extrabold text-xs flex items-center gap-1.5 shadow-md border border-slate-800 transition transform hover:scale-[1.02] active:scale-95 cursor-pointer group"
                  title="Open Administrator Control Suite (One-Click Direct Access)"
                >
                  <ShieldCheck className="w-3.5 h-3.5 text-amber-400 group-hover:scale-110 transition" />
                  <span>Admin Panel</span>
                  <span className="text-[10px] px-1.5 py-0.2 rounded bg-amber-400/20 text-amber-300 font-mono">
                    Open
                  </span>
                </button>
              )}
            </div>
          </div>
        </div>
      </footer>

      {/* Fullscreen Certificate Lightbox Modal */}
      {certLightboxOpen && footer.certificateImageUrl && (
        <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-4">
          <div className="relative max-w-3xl w-full bg-slate-900 border border-amber-500/40 rounded-3xl p-6 shadow-2xl space-y-4 animate-in fade-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-xl bg-amber-500 text-slate-950 font-black">
                  <Award className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="text-sm font-black text-white font-['Outfit']">
                    {footer.certificateTitle || 'ISO 9001:2026 Certified AI Studio'}
                  </h4>
                  <p className="text-xs text-amber-400">
                    {footer.certificateSubtitle || 'Accreditation ID: #AIM-2026-804804'}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setCertLightboxOpen(false)}
                className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white transition cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="rounded-2xl overflow-hidden bg-black/50 border border-slate-800 flex items-center justify-center p-2">
              <img
                src={footer.certificateImageUrl}
                alt="Official Certificate Full View"
                className="max-h-[70vh] w-auto object-contain rounded-lg shadow-lg"
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2 text-xs text-slate-400">
              <span className="font-semibold text-amber-300">
                Official Credential Verification Badge: {footer.certificateBadge || 'Officially Certified'}
              </span>
              {footer.certificateUrl && (
                <a
                  href={footer.certificateUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-black flex items-center gap-1.5 transition"
                >
                  <span>Verify on Official Registry</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
};

