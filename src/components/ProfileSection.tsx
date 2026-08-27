import React, { useState } from 'react';
import { 
  User as UserIcon, Shield, LogOut, CheckCircle2, AlertCircle, 
  ArrowUpRight, Sparkles, Film, Tag, Edit3, Lock, Key, 
  Settings, Sliders, Play, Download, Trash2, Camera, RefreshCw, 
  Save, Eye, EyeOff, Check, Video, Megaphone, Languages, Palette,
  Layers, ExternalLink, Zap, Star, Clock, UserCheck, Heart
} from 'lucide-react';
import { AppDatabase, SessionUser, User, PageId } from '../types';
import { getTodayStr } from '../utils/db';
import { DynamicIcon } from './DynamicIcon';

interface ProfileSectionProps {
  db: AppDatabase;
  session: SessionUser | null;
  onUpdateUser: (updatedData: Partial<User>) => void;
  onLogout: () => void;
  onOpenPricing: () => void;
  onOpenAuth: (mode: 'login' | 'signup' | 'admin') => void;
  onNavigate: (page: PageId) => void;
  onDeleteContent?: (id: number) => void;
  showToast: (msg: string, type?: 's' | 'e' | 'i') => void;
}

type ProfileTab = 'overview' | 'edit' | 'history' | 'preferences' | 'security' | 'billing';

const AVATAR_GRADIENTS = [
  { name: 'Sunset Blaze', bg: 'from-orange-500 to-amber-500' },
  { name: 'Emerald Wave', bg: 'from-emerald-500 to-teal-600' },
  { name: 'Cyber Purple', bg: 'from-purple-600 to-indigo-600' },
  { name: 'Rose Quartz', bg: 'from-rose-500 to-pink-600' },
  { name: 'Ocean Blue', bg: 'from-blue-600 to-cyan-500' },
  { name: 'Dark Titanium', bg: 'from-slate-800 to-slate-950' },
];

export const ProfileSection: React.FC<ProfileSectionProps> = ({
  db,
  session,
  onUpdateUser,
  onLogout,
  onOpenPricing,
  onOpenAuth,
  onNavigate,
  onDeleteContent,
  showToast,
}) => {
  const [activeTab, setActiveTab] = useState<ProfileTab>('overview');

  // Form states for Edit Profile
  const currentUser = session ? (db.users || []).find((u) => u && u.id === session.id) : null;
  const [name, setName] = useState(currentUser?.name || '');
  const [email, setEmail] = useState(currentUser?.email || '');
  const [bio, setBio] = useState(currentUser?.bio || 'Passionate AI Video Creator & Digital Storyteller');
  const [role, setRole] = useState(currentUser?.role || 'Creator');
  const [avatarColor, setAvatarColor] = useState(currentUser?.avatarColor || AVATAR_GRADIENTS[0].bg);
  const [avatarUrl, setAvatarUrl] = useState(currentUser?.avatarUrl || '');

  // Form states for Preferences
  const [prefRes, setPrefRes] = useState(currentUser?.prefRes || db.tools.genRes[1] || '1080p Full HD');
  const [prefRatio, setPrefRatio] = useState(currentUser?.prefRatio || db.tools.genRatios[0] || '16:9 Landscape');
  const [prefVoice, setPrefVoice] = useState(currentUser?.prefVoice || db.tools.voices[0] || 'Natural Male (Aarav)');
  const [autoPlay, setAutoPlay] = useState(currentUser?.autoPlay ?? true);

  // Form states for Security
  const [currentPw, setCurrentPw] = useState('');
  const [newPw, setNewPw] = useState('');
  const [confirmPw, setConfirmPw] = useState('');
  const [showPw, setShowPw] = useState(false);

  // Filter for my content history
  const [historyFilter, setHistoryFilter] = useState<'all' | 'video' | 'ads' | 'dubbing' | 'thematic'>('all');

  // If not logged in, show polished guest welcome portal
  if (!session || !currentUser) {
    return (
      <div className="max-w-xl mx-auto px-4 py-6 space-y-5 animate-fadeIn">
        {/* Title */}
        <div className="text-center space-y-1">
          <div className="w-16 h-16 rounded-3xl bg-gradient-to-tr from-orange-500 to-amber-500 text-white flex items-center justify-center mx-auto shadow-lg shadow-orange-500/25">
            <UserIcon className="w-8 h-8" />
          </div>
          <h2 className="text-2xl font-black text-slate-900 font-['Outfit'] pt-2">
            User Profile & Studio Hub
          </h2>
          <p className="text-xs text-slate-500 max-w-sm mx-auto">
            Sign in to personalize your profile, track daily render quotas, manage HD creations, and configure custom AI presets.
          </p>
        </div>

        {/* Auth CTA Card */}
        <div className="p-6 rounded-3xl bg-white/70 backdrop-blur-xl border border-white/80 shadow-md text-center space-y-4">
          <div className="flex justify-center gap-3">
            <button
              onClick={() => onOpenAuth('login')}
              className="py-3 px-6 rounded-2xl bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-white font-extrabold text-xs sm:text-sm shadow-md shadow-orange-500/20 transition transform hover:scale-[1.02] cursor-pointer"
            >
              Sign In to Your Profile
            </button>
            <button
              onClick={() => onOpenAuth('signup')}
              className="py-3 px-6 rounded-2xl bg-white hover:bg-slate-50 text-slate-800 font-bold text-xs sm:text-sm border border-slate-200 shadow-sm transition transform hover:scale-[1.02] cursor-pointer"
            >
              Create Free Account
            </button>
          </div>

          <div className="pt-4 border-t border-slate-100">
            <p className="text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-2.5">
              Or 1-Click Test Demo Profiles:
            </p>
            <div className="grid grid-cols-3 gap-2 text-left">
              {db.users.slice(0, 3).map((u) => (
                <button
                  key={u.id}
                  onClick={() => {
                    onUpdateUser({}); // trigger refresh
                    // Sign in with demo user
                    localStorage.setItem('aimh_session_v4', JSON.stringify({ id: u.id, name: u.name }));
                    window.location.reload();
                  }}
                  className="p-2.5 rounded-2xl bg-slate-50 hover:bg-orange-50 border border-slate-200 hover:border-orange-300 transition text-left group"
                >
                  <div className="flex items-center gap-1.5 mb-1">
                    <div className="w-5 h-5 rounded-full bg-orange-500 text-white text-[9px] font-bold flex items-center justify-center">
                      {u.name.charAt(0)}
                    </div>
                    <span className="text-[10px] font-extrabold text-slate-800 truncate group-hover:text-orange-600">
                      {u.name.split(' ')[0]}
                    </span>
                  </div>
                  <span className={`inline-block px-1.5 py-0.2 rounded text-[8px] font-black uppercase ${
                    u.plan === 'Studio' ? 'bg-purple-100 text-purple-700' : u.plan === 'Pro' ? 'bg-orange-100 text-orange-700' : 'bg-slate-200 text-slate-700'
                  }`}>
                    {u.plan} Tier
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Feature Highlights for Logged-In Users */}
        <div className="grid grid-cols-2 gap-3">
          <div className="p-4 rounded-2xl bg-white/60 backdrop-blur-md border border-white/80 space-y-1">
            <Sparkles className="w-5 h-5 text-orange-500" />
            <h4 className="text-xs font-bold text-slate-900">Custom AI Presets</h4>
            <p className="text-[11px] text-slate-500">Save default 4K resolution and frame ratios.</p>
          </div>
          <div className="p-4 rounded-2xl bg-white/60 backdrop-blur-md border border-white/80 space-y-1">
            <Film className="w-5 h-5 text-emerald-500" />
            <h4 className="text-xs font-bold text-slate-900">Cloud Generation Log</h4>
            <p className="text-[11px] text-slate-500">Access and download your past video renders.</p>
          </div>
        </div>
      </div>
    );
  }

  // Quota computations
  const todayStr = getTodayStr();
  const currentUsage = currentUser.usageDate === todayStr ? currentUser.used : 0;
  const maxQuota =
    currentUser.plan === 'Studio'
      ? 999999
      : currentUser.plan === 'Pro'
      ? db.settings.proLimit
      : db.settings.freeLimit;

  const quotaPercent = maxQuota === 999999 ? 100 : Math.min(100, Math.round((currentUsage / maxQuota) * 100));
  const remainingQuota = maxQuota === 999999 ? 'Unlimited (∞)' : Math.max(0, maxQuota - currentUsage);

  // User's own content safely checked
  const currentUserName = (currentUser?.name || '').trim().toLowerCase();
  const myContent = (db?.content || []).filter(
    (c) => c && c.user && (c.user.toLowerCase() === currentUserName || c.user === currentUser?.name)
  );
  const filteredContent = historyFilter === 'all' 
    ? myContent 
    : myContent.filter((c) => c.type === historyFilter);

  // Handlers
  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim()) {
      showToast('Name and email cannot be empty', 'e');
      return;
    }
    onUpdateUser({
      name: name.trim(),
      email: email.trim(),
      bio: bio.trim(),
      role: role.trim(),
      avatarColor,
      avatarUrl: avatarUrl.trim(),
    });
    showToast('Profile information updated successfully!', 's');
  };

  const handleSavePreferences = () => {
    onUpdateUser({
      prefRes,
      prefRatio,
      prefVoice,
      autoPlay,
    });
    showToast('AI Generation preferences saved!', 's');
  };

  const handleUpdatePassword = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentPw) {
      showToast('Please enter your current password', 'e');
      return;
    }
    if (currentPw !== currentUser.pw) {
      showToast('Incorrect current password', 'e');
      return;
    }
    if (newPw.length < 5) {
      showToast('New password must be at least 5 characters', 'e');
      return;
    }
    if (newPw !== confirmPw) {
      showToast('New passwords do not match', 'e');
      return;
    }
    onUpdateUser({ pw: newPw });
    setCurrentPw('');
    setNewPw('');
    setConfirmPw('');
    showToast('Password changed successfully!', 's');
  };

  return (
    <div className="max-w-xl mx-auto px-4 py-4 space-y-5 animate-fadeIn">
      {/* Title & Top Breadcrumb */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-black text-slate-900 font-['Outfit']">
            {db.site.pages.profile?.title || 'User Profile & Settings'}
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Manage your account details, render quotas, and creative preferences.
          </p>
        </div>
        <button
          onClick={onLogout}
          className="py-1.5 px-3 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 font-bold text-xs flex items-center gap-1.5 transition"
        >
          <LogOut className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">Sign Out</span>
        </button>
      </div>

      {/* Main Profile Hero Card */}
      <div className="p-6 rounded-3xl bg-white/80 backdrop-blur-xl border border-white/90 shadow-lg space-y-4 relative overflow-hidden">
        {/* Background ambient gradient glow */}
        <div className="absolute top-0 right-0 -mr-16 -mt-16 w-44 h-44 rounded-full bg-orange-400/15 blur-2xl pointer-events-none"></div>

        <div className="flex items-start gap-4 flex-wrap sm:flex-nowrap relative z-10">
          {/* User Avatar */}
          <div className="relative group">
            {currentUser.avatarUrl ? (
              <img
                src={currentUser.avatarUrl}
                alt={currentUser.name}
                className="w-18 h-18 sm:w-20 sm:h-20 rounded-3xl object-cover shadow-md ring-4 ring-white border border-slate-200"
              />
            ) : (
              <div
                className={`w-18 h-18 sm:w-20 sm:h-20 rounded-3xl bg-gradient-to-tr ${
                  currentUser.avatarColor || 'from-orange-500 to-amber-500'
                } text-white font-black text-2xl sm:text-3xl flex items-center justify-center shadow-lg shadow-orange-500/20 ring-4 ring-white`}
              >
                {currentUser.name.charAt(0).toUpperCase()}
              </div>
            )}
            <button
              onClick={() => setActiveTab('edit')}
              className="absolute -bottom-1 -right-1 p-1.5 rounded-full bg-white text-slate-700 hover:text-orange-600 shadow-md border border-slate-200 transition group-hover:scale-110"
              title="Change Avatar"
            >
              <Camera className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* User Info */}
          <div className="flex-1 min-w-[170px]">
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className="text-lg font-black text-slate-900 font-['Outfit']">
                {currentUser.name}
              </h3>
              <span className="flex items-center gap-1 text-[10px] px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-bold">
                <CheckCircle2 className="w-3 h-3" /> Verified
              </span>
            </div>
            <p className="text-xs text-slate-600 mt-0.5">{currentUser.email}</p>
            <p className="text-[11px] text-slate-500 italic mt-1">{currentUser.bio || bio}</p>

            <div className="flex items-center gap-2 mt-2.5 flex-wrap">
              <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider ${
                currentUser.plan === 'Studio'
                  ? 'bg-purple-100 text-purple-700 border border-purple-200'
                  : currentUser.plan === 'Pro'
                  ? 'bg-orange-100 text-orange-700 border border-orange-200'
                  : 'bg-slate-100 text-slate-700 border border-slate-200'
              }`}>
                {currentUser.plan} Tier
              </span>
              <span className="text-[10px] text-slate-400">
                Joined: {currentUser.joined}
              </span>
            </div>
          </div>

          {/* Upgrade Action */}
          {currentUser.plan !== 'Studio' && (
            <button
              onClick={onOpenPricing}
              className="py-2 px-3 rounded-2xl bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-white font-black text-xs shadow-md shadow-orange-500/25 flex items-center gap-1 self-start sm:self-center transition"
            >
              <Zap className="w-3.5 h-3.5" />
              <span>Upgrade</span>
            </button>
          )}
        </div>

        {/* Quick Stats Grid */}
        <div className="grid grid-cols-3 gap-2 pt-3 border-t border-slate-100/80 text-center">
          <div className="p-2.5 rounded-2xl bg-slate-50 border border-slate-100">
            <span className="block text-base font-black text-slate-900 font-['Outfit']">
              {currentUser.videos}
            </span>
            <span className="text-[10px] font-bold text-slate-500 uppercase tracking-tight">
              Total Renders
            </span>
          </div>
          <div className="p-2.5 rounded-2xl bg-slate-50 border border-slate-100">
            <span className="block text-base font-black text-orange-600 font-['Outfit']">
              {remainingQuota}
            </span>
            <span className="text-[10px] font-bold text-slate-500 uppercase tracking-tight">
              Quota Left
            </span>
          </div>
          <div className="p-2.5 rounded-2xl bg-slate-50 border border-slate-100">
            <span className="block text-base font-black text-emerald-600 font-['Outfit']">
              {myContent.length}
            </span>
            <span className="text-[10px] font-bold text-slate-500 uppercase tracking-tight">
              Saved Assets
            </span>
          </div>
        </div>
      </div>

      {/* Navigation Sub-Tabs */}
      <div className="flex items-center gap-1.5 p-1.5 rounded-2xl bg-slate-200/70 border border-slate-300/50 backdrop-blur-md overflow-x-auto no-scrollbar">
        <button
          type="button"
          onClick={() => setActiveTab('overview')}
          className={`py-1.5 px-3.5 rounded-xl text-xs font-bold whitespace-nowrap transition ${
            activeTab === 'overview'
              ? 'bg-orange-500 text-white shadow-sm'
              : 'text-slate-700 hover:text-slate-900 hover:bg-white/50'
          }`}
        >
          Overview & Quotas
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('edit')}
          className={`py-1.5 px-3.5 rounded-xl text-xs font-bold whitespace-nowrap transition flex items-center gap-1 ${
            activeTab === 'edit'
              ? 'bg-orange-500 text-white shadow-sm'
              : 'text-slate-700 hover:text-slate-900 hover:bg-white/50'
          }`}
        >
          <Edit3 className="w-3 h-3" />
          <span>Edit Profile</span>
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('history')}
          className={`py-1.5 px-3.5 rounded-xl text-xs font-bold whitespace-nowrap transition flex items-center gap-1 ${
            activeTab === 'history'
              ? 'bg-orange-500 text-white shadow-sm'
              : 'text-slate-700 hover:text-slate-900 hover:bg-white/50'
          }`}
        >
          <Film className="w-3 h-3" />
          <span>My Creations</span>
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('preferences')}
          className={`py-1.5 px-3.5 rounded-xl text-xs font-bold whitespace-nowrap transition flex items-center gap-1 ${
            activeTab === 'preferences'
              ? 'bg-orange-500 text-white shadow-sm'
              : 'text-slate-700 hover:text-slate-900 hover:bg-white/50'
          }`}
        >
          <Sliders className="w-3 h-3" />
          <span>AI Defaults</span>
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('billing')}
          className={`py-1.5 px-3.5 rounded-xl text-xs font-bold whitespace-nowrap transition flex items-center gap-1 ${
            activeTab === 'billing'
              ? 'bg-orange-500 text-white shadow-sm'
              : 'text-slate-700 hover:text-slate-900 hover:bg-white/50'
          }`}
        >
          <Tag className="w-3 h-3" />
          <span>Billing & Deposits</span>
          {(db.paymentRequests || []).some((r) => r.userId === session.id && r.status === 'pending') && (
            <span className="w-2 h-2 rounded-full bg-amber-400 animate-pulse"></span>
          )}
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('security')}
          className={`py-1.5 px-3.5 rounded-xl text-xs font-bold whitespace-nowrap transition flex items-center gap-1 ${
            activeTab === 'security'
              ? 'bg-orange-500 text-white shadow-sm'
              : 'text-slate-700 hover:text-slate-900 hover:bg-white/50'
          }`}
        >
          <Lock className="w-3 h-3" />
          <span>Security</span>
        </button>
      </div>

      {/* TAB 1: OVERVIEW & QUOTAS */}
      {activeTab === 'overview' && (
        <div className="space-y-4 animate-fadeIn">
          {/* Daily Quota Card */}
          <div className="p-5 rounded-3xl bg-white/70 backdrop-blur-xl border border-white/80 shadow-md space-y-3">
            <div className="flex items-center justify-between text-xs font-bold text-slate-800">
              <span className="flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-orange-600" />
                Today's Generation Quota
              </span>
              <span className="font-mono">
                {currentUsage} / {maxQuota === 999999 ? 'Unlimited (∞)' : `${maxQuota} Renders`}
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

            <div className="flex items-center justify-between text-[11px] text-slate-500">
              <span>Resets nightly at 00:00 UTC</span>
              <span className="font-semibold text-slate-700">
                {maxQuota === 999999 ? 'Unlimited Studio Access' : `${remainingQuota} left today`}
              </span>
            </div>

            {quotaPercent >= 100 && maxQuota !== 999999 && (
              <div className="p-3 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-center justify-between">
                <span className="flex items-center gap-1.5 font-semibold">
                  <AlertCircle className="w-4 h-4" /> Daily limit reached
                </span>
                <button
                  onClick={onOpenPricing}
                  className="font-bold underline hover:text-rose-950"
                >
                  Upgrade to Pro
                </button>
              </div>
            )}
          </div>

          {/* Quick Creation Launchers */}
          <div className="p-5 rounded-3xl bg-white/70 backdrop-blur-xl border border-white/80 shadow-md space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700">
              Quick AI Creation Launchers
            </h4>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              <button
                onClick={() => onNavigate('generator')}
                className="p-3 rounded-2xl bg-orange-50 hover:bg-orange-100 border border-orange-200/70 text-center transition group flex flex-col items-center justify-center"
              >
                <Film className="w-5 h-5 text-orange-600 mb-1 group-hover:scale-110 transition" />
                <span className="text-xs font-bold text-slate-900">AI Video</span>
                <span className="text-[10px] text-slate-500">Text to Keyframes</span>
              </button>
              <button
                onClick={() => onNavigate('ads')}
                className="p-3 rounded-2xl bg-emerald-50 hover:bg-emerald-100 border border-emerald-200/70 text-center transition group flex flex-col items-center justify-center"
              >
                <Megaphone className="w-5 h-5 text-emerald-600 mb-1 group-hover:scale-110 transition" />
                <span className="text-xs font-bold text-slate-900">Ad Studio</span>
                <span className="text-[10px] text-slate-500">Copy & Visuals</span>
              </button>
              <button
                onClick={() => onNavigate('dubbing')}
                className="p-3 rounded-2xl bg-rose-50 hover:bg-rose-100 border border-rose-200/70 text-center transition group flex flex-col items-center justify-center"
              >
                <Languages className="w-5 h-5 text-rose-600 mb-1 group-hover:scale-110 transition" />
                <span className="text-xs font-bold text-slate-900">Dubbing</span>
                <span className="text-[10px] text-slate-500">40+ Languages</span>
              </button>
              <button
                onClick={() => onNavigate('thematic')}
                className="p-3 rounded-2xl bg-purple-50 hover:bg-purple-100 border border-purple-200/70 text-center transition group flex flex-col items-center justify-center"
              >
                <Palette className="w-5 h-5 text-purple-600 mb-1 group-hover:scale-110 transition" />
                <span className="text-xs font-bold text-slate-900">Thematic</span>
                <span className="text-[10px] text-slate-500">Cinematic Color</span>
              </button>
            </div>
          </div>

          {/* Active Plan Perks */}
          <div className="p-5 rounded-3xl bg-white/70 backdrop-blur-xl border border-white/80 shadow-md space-y-3">
            <div className="flex items-center justify-between">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700">
                Included in Your {currentUser.plan} Plan
              </h4>
              <button
                onClick={onOpenPricing}
                className="text-xs font-bold text-orange-600 hover:text-orange-700 flex items-center gap-1"
              >
                <span>View All Plans</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </button>
            </div>
            <div className="space-y-2">
              {((db.plans || []).find((p) => p && p.name === currentUser?.plan)?.features || []).map((f, i) => (
                <div key={i} className="flex items-center gap-2 text-xs text-slate-700">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                  <span>{f}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: EDIT PROFILE */}
      {activeTab === 'edit' && (
        <form onSubmit={handleSaveProfile} className="p-5 rounded-3xl bg-white/70 backdrop-blur-xl border border-white/80 shadow-md space-y-4 animate-fadeIn">
          <div>
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-1.5 mb-1">
              <Edit3 className="w-4 h-4 text-orange-600" />
              Edit Personal Profile
            </h3>
            <p className="text-[11px] text-slate-500">Update your public identity and avatar styling.</p>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Full Name</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-3.5 py-2.5 text-xs sm:text-sm rounded-xl bg-white border border-slate-300 focus:border-orange-500 focus:ring-2 focus:ring-orange-500/20 outline-none"
              required
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Email Address</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-3.5 py-2.5 text-xs sm:text-sm rounded-xl bg-white border border-slate-300 focus:border-orange-500 focus:ring-2 focus:ring-orange-500/20 outline-none"
              required
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Role / Headline</label>
            <input
              type="text"
              value={role}
              onChange={(e) => setRole(e.target.value)}
              placeholder="e.g. AI Video Creator, Filmmaker, Marketer"
              className="w-full px-3.5 py-2.5 text-xs sm:text-sm rounded-xl bg-white border border-slate-300 focus:border-orange-500 focus:ring-2 focus:ring-orange-500/20 outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Bio / About You</label>
            <textarea
              rows={2}
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              placeholder="Brief description about your projects..."
              className="w-full p-3 text-xs sm:text-sm rounded-xl bg-white border border-slate-300 focus:border-orange-500 focus:ring-2 focus:ring-orange-500/20 outline-none"
            />
          </div>

          {/* Avatar Color Gradient Selector */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">Avatar Color Theme</label>
            <div className="flex gap-2 flex-wrap">
              {AVATAR_GRADIENTS.map((g, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => {
                    setAvatarColor(g.bg);
                    setAvatarUrl('');
                  }}
                  className={`w-8 h-8 rounded-full bg-gradient-to-tr ${g.bg} ring-2 transition flex items-center justify-center text-white ${
                    avatarColor === g.bg && !avatarUrl ? 'ring-orange-500 scale-110' : 'ring-transparent'
                  }`}
                  title={g.name}
                >
                  {avatarColor === g.bg && !avatarUrl && <Check className="w-3.5 h-3.5" />}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Custom Photo URL (Optional)</label>
            <input
              type="url"
              value={avatarUrl}
              onChange={(e) => setAvatarUrl(e.target.value)}
              placeholder="https://images.unsplash.com/photo-..."
              className="w-full px-3.5 py-2.5 text-xs sm:text-sm rounded-xl bg-white border border-slate-300 focus:border-orange-500 focus:ring-2 focus:ring-orange-500/20 outline-none"
            />
          </div>

          <button
            type="submit"
            className="w-full py-3 px-6 rounded-2xl bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-white font-extrabold text-xs sm:text-sm shadow-md shadow-orange-500/20 flex items-center justify-center gap-2 cursor-pointer transition"
          >
            <Save className="w-4 h-4" />
            <span>Save Profile Information</span>
          </button>
        </form>
      )}

      {/* TAB 3: MY CREATIONS */}
      {activeTab === 'history' && (
        <div className="p-5 rounded-3xl bg-white/70 backdrop-blur-xl border border-white/80 shadow-md space-y-4 animate-fadeIn">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <div>
              <h3 className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
                <Film className="w-4 h-4 text-orange-600" />
                My AI Generated Creations
              </h3>
              <p className="text-[11px] text-slate-500">{myContent.length} items created under your account.</p>
            </div>

            {/* Filter pills */}
            <div className="flex gap-1">
              {(['all', 'video', 'ads', 'dubbing', 'thematic'] as const).map((ft) => (
                <button
                  key={ft}
                  type="button"
                  onClick={() => setHistoryFilter(ft)}
                  className={`px-2 py-1 rounded-lg text-[10px] font-bold uppercase transition ${
                    historyFilter === ft ? 'bg-orange-500 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  {ft}
                </button>
              ))}
            </div>
          </div>

          {filteredContent.length > 0 ? (
            <div className="space-y-2.5">
              {filteredContent.map((item) => (
                <div
                  key={item.id}
                  className="p-3.5 rounded-2xl bg-white border border-slate-200/80 shadow-sm flex items-center justify-between gap-3 hover:border-orange-300 transition"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${
                      item.type === 'video' ? 'bg-orange-100 text-orange-600' :
                      item.type === 'ads' ? 'bg-emerald-100 text-emerald-600' :
                      item.type === 'dubbing' ? 'bg-rose-100 text-rose-600' :
                      'bg-purple-100 text-purple-600'
                    }`}>
                      {item.type === 'video' && <Video className="w-5 h-5" />}
                      {item.type === 'ads' && <Megaphone className="w-5 h-5" />}
                      {item.type === 'dubbing' && <Languages className="w-5 h-5" />}
                      {item.type === 'thematic' && <Palette className="w-5 h-5" />}
                    </div>
                    <div className="truncate">
                      <p className="text-xs font-extrabold text-slate-900 truncate">{item.title}</p>
                      <div className="flex items-center gap-2 text-[10px] text-slate-400 mt-0.5">
                        <span className="uppercase font-bold text-slate-600">{item.type}</span>
                        <span>•</span>
                        <span>{item.date}</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 flex-shrink-0">
                    <button
                      type="button"
                      onClick={() => {
                        onNavigate(item.type === 'video' ? 'generator' : item.type);
                        showToast(`Opened ${item.title}`, 'i');
                      }}
                      className="p-2 rounded-xl bg-slate-100 hover:bg-orange-100 hover:text-orange-600 text-slate-600 transition"
                      title="Open Tool"
                    >
                      <Play className="w-3.5 h-3.5" />
                    </button>
                    {onDeleteContent && (
                      <button
                        type="button"
                        onClick={() => {
                          onDeleteContent(item.id);
                          showToast('Item removed from history', 'i');
                        }}
                        className="p-2 rounded-xl bg-slate-100 hover:bg-rose-100 hover:text-rose-600 text-slate-400 transition"
                        title="Delete"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8 px-4 text-slate-400 space-y-2">
              <Film className="w-10 h-10 mx-auto opacity-30" />
              <p className="text-xs font-semibold">No content generated yet in this category.</p>
              <button
                onClick={() => onNavigate('generator')}
                className="py-1.5 px-3.5 rounded-xl bg-orange-500 text-white font-bold text-xs shadow-sm hover:bg-orange-600"
              >
                Create First Video
              </button>
            </div>
          )}
        </div>
      )}

      {/* TAB 4: PREFERENCES & DEFAULTS */}
      {activeTab === 'preferences' && (
        <div className="p-5 rounded-3xl bg-white/70 backdrop-blur-xl border border-white/80 shadow-md space-y-4 animate-fadeIn">
          <div>
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-1.5 mb-1">
              <Sliders className="w-4 h-4 text-orange-600" />
              AI Creative Preferences
            </h3>
            <p className="text-[11px] text-slate-500">Configure your default render resolutions and voice models.</p>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Default Video Resolution</label>
            <select
              value={prefRes}
              onChange={(e) => setPrefRes(e.target.value)}
              className="w-full px-3.5 py-2.5 text-xs rounded-xl bg-white border border-slate-300 outline-none"
            >
              {db.tools.genRes.map((r, i) => (
                <option key={i} value={r}>{r}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Default Aspect Ratio</label>
            <select
              value={prefRatio}
              onChange={(e) => setPrefRatio(e.target.value)}
              className="w-full px-3.5 py-2.5 text-xs rounded-xl bg-white border border-slate-300 outline-none"
            >
              {db.tools.genRatios.map((ra, i) => (
                <option key={i} value={ra}>{ra}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Preferred Dubbing Voice Model</label>
            <select
              value={prefVoice}
              onChange={(e) => setPrefVoice(e.target.value)}
              className="w-full px-3.5 py-2.5 text-xs rounded-xl bg-white border border-slate-300 outline-none"
            >
              {db.tools.voices.map((v, i) => (
                <option key={i} value={v}>{v}</option>
              ))}
            </select>
          </div>

          <div className="flex items-center justify-between p-3 rounded-2xl bg-white border border-slate-200">
            <div>
              <span className="block text-xs font-bold text-slate-900">Auto-Play Video Previews</span>
              <span className="text-[10px] text-slate-500">Automatically play synthesized keyframe loops</span>
            </div>
            <input
              type="checkbox"
              checked={autoPlay}
              onChange={(e) => setAutoPlay(e.target.checked)}
              className="w-4 h-4 text-orange-600 rounded focus:ring-orange-500"
            />
          </div>

          <button
            type="button"
            onClick={handleSavePreferences}
            className="w-full py-3 px-6 rounded-2xl bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-white font-extrabold text-xs sm:text-sm shadow-md shadow-orange-500/20 flex items-center justify-center gap-2 cursor-pointer transition"
          >
            <Save className="w-4 h-4" />
            <span>Save Preferences</span>
          </button>
        </div>
      )}

      {/* TAB 5: SECURITY */}
      {activeTab === 'security' && (
        <form onSubmit={handleUpdatePassword} className="p-5 rounded-3xl bg-white/70 backdrop-blur-xl border border-white/80 shadow-md space-y-4 animate-fadeIn">
          <div>
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-1.5 mb-1">
              <Lock className="w-4 h-4 text-orange-600" />
              Security & Password
            </h3>
            <p className="text-[11px] text-slate-500">Ensure your account credentials remain safe and private.</p>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Current Password</label>
            <div className="relative">
              <input
                type={showPw ? 'text' : 'password'}
                value={currentPw}
                onChange={(e) => setCurrentPw(e.target.value)}
                placeholder="Enter current password"
                className="w-full px-3.5 py-2.5 text-xs sm:text-sm rounded-xl bg-white border border-slate-300 focus:border-orange-500 outline-none pr-10"
                required
              />
              <button
                type="button"
                onClick={() => setShowPw(!showPw)}
                className="absolute right-3 top-3 text-slate-400 hover:text-slate-600"
              >
                {showPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">New Password</label>
            <input
              type={showPw ? 'text' : 'password'}
              value={newPw}
              onChange={(e) => setNewPw(e.target.value)}
              placeholder="Minimum 5 characters"
              className="w-full px-3.5 py-2.5 text-xs sm:text-sm rounded-xl bg-white border border-slate-300 focus:border-orange-500 outline-none"
              required
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Confirm New Password</label>
            <input
              type={showPw ? 'text' : 'password'}
              value={confirmPw}
              onChange={(e) => setConfirmPw(e.target.value)}
              placeholder="Re-type new password"
              className="w-full px-3.5 py-2.5 text-xs sm:text-sm rounded-xl bg-white border border-slate-300 focus:border-orange-500 outline-none"
              required
            />
          </div>

          <button
            type="submit"
            className="w-full py-3 px-6 rounded-2xl bg-slate-900 hover:bg-slate-800 text-white font-extrabold text-xs sm:text-sm shadow-md flex items-center justify-center gap-2 cursor-pointer transition"
          >
            <Key className="w-4 h-4 text-amber-400" />
            <span>Update Password</span>
          </button>
        </form>
      )}

      {/* TAB 6: BILLING & PAYMENT DEPOSITS */}
      {activeTab === 'billing' && (
        <div className="space-y-4 animate-fadeIn">
          {/* Current Subscription Card */}
          <div className="p-5 rounded-3xl bg-white/70 backdrop-blur-xl border border-white/80 shadow-md space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <span className="text-[10px] uppercase font-extrabold text-slate-400 tracking-wider block">
                  Active Subscription Tier
                </span>
                <h3 className="text-xl font-black text-slate-900 font-['Outfit']">
                  {currentUser.plan} Tier
                </h3>
              </div>
              <button
                onClick={onOpenPricing}
                className="py-2 px-3.5 rounded-xl bg-orange-500 hover:bg-orange-600 text-white text-xs font-bold shadow-md shadow-orange-500/20 flex items-center gap-1 transition"
              >
                <span>Upgrade Plan</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 pt-2 border-t border-slate-100 text-xs">
              <div className="p-2 rounded-xl bg-slate-50 border border-slate-100">
                <span className="text-[10px] text-slate-500 block">Daily Limit</span>
                <span className="font-bold text-slate-900">
                  {currentUser.plan === 'Studio' ? 'Unlimited (∞)' : currentUser.plan === 'Pro' ? `${db.settings.proLimit} Renders` : `${db.settings.freeLimit} Renders`}
                </span>
              </div>
              <div className="p-2 rounded-xl bg-slate-50 border border-slate-100">
                <span className="text-[10px] text-slate-500 block">Export Quality</span>
                <span className="font-bold text-slate-900">
                  {currentUser.plan === 'Studio' ? '4K Ultra-HD' : currentUser.plan === 'Pro' ? '1080p Full HD' : '720p HD'}
                </span>
              </div>
              <div className="p-2 rounded-xl bg-slate-50 border border-slate-100 col-span-2 sm:col-span-1">
                <span className="text-[10px] text-slate-500 block">Account Status</span>
                <span className="font-bold text-emerald-600 flex items-center gap-1">
                  <CheckCircle2 className="w-3 h-3" /> Active & Verified
                </span>
              </div>
            </div>
          </div>

          {/* Payment Requests & Verification Status */}
          <div className="p-5 rounded-3xl bg-white/70 backdrop-blur-xl border border-white/80 shadow-md space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <h4 className="text-xs font-black text-slate-900 uppercase tracking-wider flex items-center gap-1.5">
                  <Tag className="w-3.5 h-3.5 text-orange-600" />
                  My Bank Transfer Deposits & History
                </h4>
                <p className="text-[11px] text-slate-500">Track payment verification status and transaction records.</p>
              </div>
            </div>

            {(() => {
              const myRequests = (db.paymentRequests || []).filter((r) => r.userId === session.id);
              if (myRequests.length === 0) {
                return (
                  <div className="text-center py-6 px-4 rounded-2xl bg-slate-50 border border-slate-100 space-y-2">
                    <p className="text-xs font-semibold text-slate-600">No bank payment submissions yet.</p>
                    <p className="text-[11px] text-slate-400">When you buy a paid plan via Bank / EasyPaisa / JazzCash, your receipt tracking will appear here.</p>
                    <button
                      onClick={onOpenPricing}
                      className="inline-flex items-center gap-1 py-1.5 px-3 rounded-xl bg-orange-50 text-orange-700 hover:bg-orange-100 text-xs font-bold transition mt-1"
                    >
                      <span>Explore Subscription Plans</span>
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                );
              }

              return (
                <div className="space-y-2.5">
                  {myRequests.map((req) => (
                    <div
                      key={req.id}
                      className="p-3.5 rounded-2xl bg-white border border-slate-200/80 shadow-sm space-y-2 text-xs"
                    >
                      <div className="flex items-center justify-between flex-wrap gap-2">
                        <div className="flex items-center gap-2">
                          <span className="font-mono font-bold text-slate-900 bg-slate-100 px-2 py-0.5 rounded-lg text-[11px]">
                            {req.id}
                          </span>
                          <span className="font-extrabold text-slate-900 font-['Outfit']">
                            {req.planName} Plan ({req.billingCycle})
                          </span>
                        </div>
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider ${
                            req.status === 'approved'
                              ? 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                              : req.status === 'rejected'
                              ? 'bg-rose-100 text-rose-800 border border-rose-200'
                              : 'bg-amber-100 text-amber-800 border border-amber-200 animate-pulse'
                          }`}
                        >
                          {req.status === 'approved' ? '✅ Approved' : req.status === 'rejected' ? '❌ Rejected' : '⏳ Pending Review'}
                        </span>
                      </div>

                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-[11px] text-slate-600 bg-slate-50 p-2.5 rounded-xl border border-slate-100">
                        <div>
                          <span className="text-[10px] text-slate-400 block">Amount:</span>
                          <span className="font-bold text-slate-900">${req.amount} {req.currency}</span>
                        </div>
                        <div>
                          <span className="text-[10px] text-slate-400 block">Method / Bank:</span>
                          <span className="font-medium text-slate-800 truncate block">{req.bankName}</span>
                        </div>
                        <div className="col-span-2 sm:col-span-2">
                          <span className="text-[10px] text-slate-400 block">Transaction ID:</span>
                          <span className="font-mono font-bold text-orange-600 break-all">{req.transactionId}</span>
                        </div>
                      </div>

                      {req.adminNotes && (
                        <div className="p-2 rounded-xl bg-blue-50/70 border border-blue-200/60 text-[11px] text-blue-900">
                          <span className="font-bold">Admin Note: </span>
                          {req.adminNotes}
                        </div>
                      )}

                      <div className="flex items-center justify-between text-[10px] text-slate-400 pt-1">
                        <span>Submitted on: {req.createdAt}</span>
                        {req.screenshotUrl && (
                          <a
                            href={req.screenshotUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-orange-600 hover:text-orange-700 font-bold flex items-center gap-1"
                          >
                            <span>View Proof Receipt</span>
                            <ExternalLink className="w-3 h-3" />
                          </a>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              );
            })()}
          </div>
        </div>
      )}
    </div>
  );
};
