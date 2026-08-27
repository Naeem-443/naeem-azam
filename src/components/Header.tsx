import React, { useState, useRef, useEffect } from 'react';
import { 
  Shield, User, LogIn, UserPlus, Sparkles, X, ChevronDown, 
  Film, Settings, Tag, LogOut, CheckCircle2, Zap, LayoutDashboard
} from 'lucide-react';
import { AppDatabase, SessionUser, PageId } from '../types';
import { LOGO_URL, LOGO_FALLBACK_SVG } from '../utils/db';

interface HeaderProps {
  db: AppDatabase;
  session: SessionUser | null;
  activePage?: PageId;
  onOpenAuth: (mode: 'login' | 'signup' | 'admin') => void;
  onNavigate: (page: PageId) => void;
  onLogout?: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  db,
  session,
  activePage = 'home',
  onOpenAuth,
  onNavigate,
  onLogout,
}) => {
  const [dismissAnnouncement, setDismissAnnouncement] = useState(false);
  const [userDropdownOpen, setUserDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const showAn = db.announcement.enabled && !!db.announcement.text.trim() && !dismissAnnouncement;
  const logoSrc = db.logo || LOGO_URL;
  const user = session ? (db.users || []).find((u) => u && u.id === session.id) : null;

  // Close dropdown on outside click
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setUserDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <header className="fixed top-0 left-0 right-0 z-40 bg-white/80 backdrop-blur-xl border-b border-white/70 shadow-sm transition-all">
      {/* Top Announcement Bar */}
      {showAn && (
        <div className="bg-gradient-to-r from-orange-500 via-amber-500 to-emerald-600 text-white text-[11px] font-semibold py-1.5 px-4 flex items-center justify-between shadow-inner">
          <div className="flex-1 text-center font-medium truncate">
            {db.announcement.text}
          </div>
          <button
            onClick={() => setDismissAnnouncement(true)}
            className="p-1 hover:bg-white/20 rounded-full transition ml-2"
          >
            <X className="w-3 h-3" />
          </button>
        </div>
      )}

      {/* Main Header Container */}
      <div className="max-w-7xl mx-auto px-3 sm:px-6 h-15 flex items-center justify-between gap-3">
        {/* Brand Logo & Name */}
        <div
          onClick={() => onNavigate('home')}
          className="flex items-center gap-2.5 cursor-pointer group flex-shrink-0"
        >
          <div className="relative">
            <img
              src={logoSrc}
              onError={(e) => {
                (e.target as HTMLImageElement).src = LOGO_FALLBACK_SVG;
              }}
              alt="Logo"
              className="w-8.5 h-8.5 rounded-xl object-cover shadow-sm border border-orange-200 group-hover:scale-105 transition duration-200"
            />
            <span className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-emerald-500 ring-2 ring-white"></span>
          </div>
          <div className="flex flex-col">
            <span className="font-extrabold text-sm sm:text-base text-slate-900 font-['Outfit'] tracking-tight leading-none group-hover:text-orange-600 transition">
              {db.settings.siteName}
            </span>
            <span className="text-[10px] text-slate-500 font-medium tracking-wide">
              AI Video & Content Studio
            </span>
          </div>
        </div>

        {/* Desktop Navigation Links */}
        <nav className="hidden md:flex items-center gap-1 bg-slate-100/80 p-1 rounded-2xl border border-slate-200/60 shadow-inner">
          <button
            onClick={() => onNavigate('home')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition ${
              activePage === 'home'
                ? 'bg-white text-orange-600 shadow-sm'
                : 'text-slate-600 hover:text-slate-900 hover:bg-white/50'
            }`}
          >
            Home
          </button>
          <button
            onClick={() => onNavigate('generator')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition ${
              activePage === 'generator'
                ? 'bg-white text-orange-600 shadow-sm'
                : 'text-slate-600 hover:text-slate-900 hover:bg-white/50'
            }`}
          >
            AI Generator
          </button>
          <button
            onClick={() => onNavigate('ads')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition ${
              activePage === 'ads'
                ? 'bg-white text-orange-600 shadow-sm'
                : 'text-slate-600 hover:text-slate-900 hover:bg-white/50'
            }`}
          >
            Ads Studio
          </button>
          <button
            onClick={() => onNavigate('dubbing')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition ${
              activePage === 'dubbing'
                ? 'bg-white text-orange-600 shadow-sm'
                : 'text-slate-600 hover:text-slate-900 hover:bg-white/50'
            }`}
          >
            Dubbing
          </button>
          <button
            onClick={() => onNavigate('thematic')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition ${
              activePage === 'thematic'
                ? 'bg-white text-orange-600 shadow-sm'
                : 'text-slate-600 hover:text-slate-900 hover:bg-white/50'
            }`}
          >
            Thematic
          </button>
          <button
            onClick={() => onNavigate('pricing')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition ${
              activePage === 'pricing'
                ? 'bg-white text-orange-600 shadow-sm'
                : 'text-slate-600 hover:text-slate-900 hover:bg-white/50'
            }`}
          >
            Pricing
          </button>
          <button
            onClick={() => onNavigate('profile')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition flex items-center gap-1.5 ${
              activePage === 'profile' || activePage === 'account'
                ? 'bg-orange-500 text-white shadow-sm'
                : 'text-slate-700 hover:text-orange-600 hover:bg-white/50'
            }`}
          >
            <User className="w-3.5 h-3.5" />
            <span>Profile</span>
          </button>
        </nav>

        {/* Right Actions: Profile Button, Auth & Admin Suite */}
        <div className="flex items-center gap-2">
          {session ? (
            /* Logged-In User Profile Button with Dropdown */
            <div className="relative" ref={dropdownRef}>
              <button
                type="button"
                onClick={() => setUserDropdownOpen(!userDropdownOpen)}
                className={`flex items-center gap-2 p-1 pl-1.5 pr-2.5 rounded-full border shadow-sm transition group cursor-pointer ${
                  activePage === 'profile' || activePage === 'account'
                    ? 'bg-orange-50 border-orange-300 ring-2 ring-orange-400/30'
                    : 'bg-white/90 hover:bg-white border-slate-200 hover:border-orange-300'
                }`}
                title="Open Profile Menu"
              >
                {/* Avatar */}
                {user?.avatarUrl ? (
                  <img
                    src={user.avatarUrl}
                    alt={session.name}
                    className="w-7 h-7 rounded-full object-cover shadow-sm ring-1 ring-white"
                  />
                ) : (
                  <div className={`w-7 h-7 rounded-full bg-gradient-to-tr ${
                    user?.avatarColor || 'from-orange-500 to-amber-500'
                  } text-white font-black text-xs flex items-center justify-center shadow-sm`}>
                    {(session.name || 'U').charAt(0).toUpperCase()}
                  </div>
                )}

                <div className="flex flex-col text-left hidden sm:flex">
                  <span className="text-xs font-extrabold text-slate-800 leading-tight max-w-[100px] truncate">
                    {session.name}
                  </span>
                  <span className="text-[9px] font-bold text-orange-600 uppercase tracking-tight">
                    {user?.plan || 'Free'} Plan
                  </span>
                </div>

                <ChevronDown className={`w-3.5 h-3.5 text-slate-400 transition-transform duration-200 ${
                  userDropdownOpen ? 'rotate-180 text-orange-600' : ''
                }`} />
              </button>

              {/* User Dropdown Menu */}
              {userDropdownOpen && (
                <div className="absolute right-0 mt-2 w-56 p-2 rounded-2xl bg-white/95 backdrop-blur-2xl border border-slate-200/90 shadow-2xl space-y-1 animate-fadeIn z-50">
                  {/* Dropdown Header */}
                  <div className="p-2.5 rounded-xl bg-orange-50/80 border border-orange-100 mb-1">
                    <p className="text-xs font-black text-slate-900 truncate font-['Outfit']">
                      {session.name}
                    </p>
                    <p className="text-[10px] text-slate-500 truncate">{user?.email}</p>
                    <div className="flex items-center justify-between mt-1.5 pt-1.5 border-t border-orange-200/60">
                      <span className="text-[9px] font-extrabold px-1.5 py-0.2 rounded bg-orange-200 text-orange-900 uppercase">
                        {user?.plan || 'Free'} Tier
                      </span>
                      <span className="text-[10px] text-orange-700 font-bold">
                        {user?.videos || 0} Renders
                      </span>
                    </div>
                  </div>

                  {/* Links */}
                  <button
                    onClick={() => {
                      setUserDropdownOpen(false);
                      onNavigate('profile');
                    }}
                    className="w-full p-2 rounded-xl text-left text-xs font-bold text-slate-700 hover:bg-orange-50 hover:text-orange-600 flex items-center gap-2 transition"
                  >
                    <User className="w-4 h-4 text-orange-500" />
                    <span>My Profile & Settings</span>
                  </button>

                  <button
                    onClick={() => {
                      setUserDropdownOpen(false);
                      onNavigate('generator');
                    }}
                    className="w-full p-2 rounded-xl text-left text-xs font-bold text-slate-700 hover:bg-orange-50 hover:text-orange-600 flex items-center gap-2 transition"
                  >
                    <Film className="w-4 h-4 text-emerald-500" />
                    <span>Create AI Video</span>
                  </button>

                  <button
                    onClick={() => {
                      setUserDropdownOpen(false);
                      onNavigate('pricing');
                    }}
                    className="w-full p-2 rounded-xl text-left text-xs font-bold text-slate-700 hover:bg-orange-50 hover:text-orange-600 flex items-center gap-2 transition"
                  >
                    <Zap className="w-4 h-4 text-amber-500" />
                    <span>Upgrade Plan & Quotas</span>
                  </button>

                  <div className="pt-1 border-t border-slate-100">
                    <button
                      onClick={() => {
                        setUserDropdownOpen(false);
                        if (onLogout) onLogout();
                      }}
                      className="w-full p-2 rounded-xl text-left text-xs font-bold text-rose-600 hover:bg-rose-50 flex items-center gap-2 transition"
                    >
                      <LogOut className="w-4 h-4" />
                      <span>Sign Out</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            /* Logged-Out / Guest Menu Actions */
            <div className="flex items-center gap-1.5">
              {/* Direct Profile Button for Guest */}
              <button
                onClick={() => onNavigate('profile')}
                className={`py-1.5 px-3 rounded-xl font-bold text-xs border shadow-sm flex items-center gap-1.5 transition ${
                  activePage === 'profile' || activePage === 'account'
                    ? 'bg-orange-500 text-white border-orange-600'
                    : 'bg-white/80 hover:bg-white text-slate-700 border-slate-200'
                }`}
                title="Open Profile Page"
              >
                <User className="w-3.5 h-3.5 text-orange-600" />
                <span className="hidden xs:inline">Profile</span>
              </button>

              <button
                onClick={() => onOpenAuth('login')}
                className="py-1.5 px-3 rounded-xl bg-white/80 hover:bg-white text-slate-700 font-bold text-xs border border-slate-200 shadow-sm flex items-center gap-1.5 transition"
              >
                <LogIn className="w-3.5 h-3.5 text-orange-600" />
                <span className="hidden sm:inline">Sign In</span>
              </button>

              <button
                onClick={() => onOpenAuth('signup')}
                className="py-1.5 px-3.5 rounded-xl bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-white font-extrabold text-xs shadow-md shadow-orange-500/20 flex items-center gap-1.5 transition"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Sign Up</span>
                <span className="sm:hidden">Join</span>
              </button>
            </div>
          )}

          {/* Quick Admin Security Shield Icon */}
          <button
            onClick={() => onOpenAuth('admin')}
            className="p-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-amber-400 shadow-sm transition group"
            title="Administrator Control Panel (User: aimasterhum | Pass: 804804)"
          >
            <Shield className="w-4 h-4 group-hover:scale-110 transition" />
          </button>
        </div>
      </div>
    </header>
  );
};
