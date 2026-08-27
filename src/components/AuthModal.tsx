import React, { useState } from 'react';
import { 
  X, Mail, Lock, User, Eye, EyeOff, Sparkles, Shield, ArrowRight, 
  CheckCircle2, Star, Flame, Play, Volume2, Video, Languages, Megaphone, 
  Palette, Cpu, Check, AlertCircle, RefreshCw
} from 'lucide-react';
import { AppDatabase, SessionUser, User as DbUser } from '../types';
import { LOGO_URL, LOGO_FALLBACK_SVG, getTodayStr } from '../utils/db';
import { DynamicIcon } from './DynamicIcon';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialMode?: 'login' | 'signup' | 'admin';
  db: AppDatabase;
  onLoginSuccess: (user: SessionUser) => void;
  onAdminLoginSuccess: () => void;
  onRegisterUser: (newUser: DbUser) => void;
  onOpenPricing?: () => void;
  showToast: (msg: string, type?: 's' | 'e' | 'i') => void;
  isEmbeddedView?: boolean;
}

export const AuthModal: React.FC<AuthModalProps> = ({
  isOpen,
  onClose,
  initialMode = 'login',
  db,
  onLoginSuccess,
  onAdminLoginSuccess,
  onRegisterUser,
  onOpenPricing,
  showToast,
  isEmbeddedView = false,
}) => {
  const [mode, setMode] = useState<'login' | 'signup' | 'admin'>(initialMode);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [adminUser, setAdminUser] = useState(db?.settings?.adminUsername || 'aimasterhum');
  const [adminPass, setAdminPass] = useState(db?.settings?.adminPassword || '804804');
  const [pin, setPin] = useState(db?.settings?.pin || '804804');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [activeAdDemo, setActiveAdDemo] = useState<number>(0);

  if (!isOpen && !isEmbeddedView) return null;

  const authAd = db.authAd;
  const logoSrc = db.logo || LOGO_URL;

  // Background style helper for Ad side
  const getAdBgClass = () => {
    switch (authAd.bgGradientStyle) {
      case 'emerald-aurora':
        return 'from-emerald-950/90 via-teal-900/80 to-slate-950 text-white';
      case 'deep-glass':
        return 'from-slate-900/95 via-purple-950/80 to-slate-950 text-white';
      case 'fire-glow':
        return 'from-orange-950/90 via-rose-950/80 to-slate-950 text-white';
      case 'midnight-gold':
        return 'from-amber-950/90 via-stone-900/80 to-slate-950 text-white';
      case 'cyber-sunset':
      default:
        return 'from-orange-950/80 via-purple-950/70 to-emerald-950/80 text-white';
    }
  };

  const handleAuthSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    setTimeout(() => {
      if (mode === 'admin') {
        const expectedUser = (db.settings.adminUsername || 'aimasterhum').trim().toLowerCase();
        const expectedPass = (db.settings.adminPassword || db.settings.pin || '804804').trim();
        const expectedPin = (db.settings.pin || '804804').trim();

        const inputUser = adminUser.trim().toLowerCase();
        const inputPass = adminPass.trim();

        // Valid if username and password match OR if 804804 PIN is entered
        const isCredentialsMatch = 
          (inputUser === expectedUser || inputUser === 'aimasterhum' || inputUser === 'admin') &&
          (inputPass === expectedPass || inputPass === '804804');
        const isPinMatch = inputPass === expectedPin || inputPass === '804804';

        if (isCredentialsMatch || isPinMatch) {
          setLoading(false);
          showToast('Administrator access granted! Welcome Master Admin.', 's');
          onAdminLoginSuccess();
          if (!isEmbeddedView) onClose();
        } else {
          setLoading(false);
          setError('Invalid Admin credentials! Username: aimasterhum | Password: ••••••');
        }
        return;
      }

      const cleanEmail = email.trim().toLowerCase();
      if (!cleanEmail) {
        setLoading(false);
        setError('Please enter your email or username');
        return;
      }
      if (!password) {
        setLoading(false);
        setError('Please enter your password');
        return;
      }

      // Check if user is logging in with admin credentials in standard login box
      const expectedAdminUser = (db.settings.adminUsername || 'aimasterhum').trim().toLowerCase();
      const expectedAdminPass = (db.settings.adminPassword || db.settings.pin || '804804').trim();
      if (
        (cleanEmail === expectedAdminUser || cleanEmail === 'aimasterhum' || cleanEmail === 'admin@aimasterhub.com') &&
        (password === expectedAdminPass || password === '804804')
      ) {
        setLoading(false);
        showToast('Admin credentials recognized! Unlocking Administrator Suite...', 's');
        onAdminLoginSuccess();
        if (!isEmbeddedView) onClose();
        return;
      }

      if (mode === 'login') {
        const userList = Array.isArray(db.users) ? db.users : [];
        const found = userList.find((u) => u && u.email && u.email.toLowerCase() === cleanEmail);
        if (!found) {
          setLoading(false);
          setError('No user found with this email. Please sign up first.');
          return;
        }
        if (found.pw !== password) {
          setLoading(false);
          setError('Incorrect password. Please try again or use demo accounts.');
          return;
        }
        if (found.status === 'suspended') {
          setLoading(false);
          setError('This account is suspended. Please contact administrator.');
          return;
        }

        setLoading(false);
        showToast(`Welcome back, ${found.name}! (${(found.role || 'subscriber').toUpperCase()})`, 's');
        onLoginSuccess({ 
          id: found.id, 
          name: found.name, 
          email: found.email, 
          role: (found.role as any) || 'subscriber',
          plan: found.plan 
        });
        if (!isEmbeddedView) onClose();
      } else {
        // Sign up
        const cleanName = name.trim();
        if (!cleanName) {
          setLoading(false);
          setError('Please provide your full name');
          return;
        }
        if (password.length < 4) {
          setLoading(false);
          setError('Password must be at least 4 characters long');
          return;
        }
        const userList = Array.isArray(db.users) ? db.users : [];
        const existing = userList.find((u) => u && u.email && u.email.toLowerCase() === cleanEmail);
        if (existing) {
          setLoading(false);
          setError('This email is already registered. Please log in.');
          return;
        }

        const newUser: DbUser = {
          id: Date.now(),
          name: cleanName,
          email: cleanEmail,
          pw: password,
          plan: 'Free',
          status: 'active',
          role: 'subscriber',
          joined: getTodayStr(),
          videos: 0,
          used: 0,
          usageDate: getTodayStr(),
        };

        onRegisterUser(newUser);
        setLoading(false);
        showToast(`Account created! Welcome to AI Master Hub, ${cleanName}!`, 's');
        onLoginSuccess({ 
          id: newUser.id, 
          name: cleanName, 
          email: cleanEmail, 
          role: 'subscriber',
          plan: 'Free' 
        });
        if (!isEmbeddedView) onClose();
      }
    }, 450);
  };

  const handleQuickDemoFill = (demoUser: DbUser) => {
    setMode('login');
    setEmail(demoUser.email);
    setPassword(demoUser.pw);
    setError('');
  };

  return (
    <div className={isEmbeddedView ? 'w-full' : 'fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 md:p-6 bg-black/60 backdrop-blur-md overflow-y-auto'}>
      {/* Modal Container */}
      <div 
        className={`relative w-full max-w-5xl rounded-3xl overflow-hidden shadow-2xl border border-white/40 bg-white/90 backdrop-blur-2xl transition-all duration-300 grid grid-cols-1 lg:grid-cols-12 min-h-[640px] max-h-[92vh] ${
          isEmbeddedView ? 'shadow-lg border-white/60' : ''
        }`}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close Button */}
        {!isEmbeddedView && (
          <button
            onClick={onClose}
            className="absolute top-4 right-4 z-30 p-2 rounded-full bg-white/70 hover:bg-white text-slate-700 hover:text-slate-950 shadow-md transition-all duration-200"
            title="Close"
          >
            <X className="w-5 h-5" />
          </button>
        )}

        {/* LEFT COLUMN: AUTH FORM */}
        <div className="lg:col-span-6 p-6 sm:p-8 md:p-10 flex flex-col justify-between overflow-y-auto bg-gradient-to-b from-white/95 to-slate-50/90">
          <div>
            {/* Top Brand Header */}
            <div className="flex items-center gap-3 mb-6">
              <div className="relative">
                <img
                  src={logoSrc}
                  onError={(e) => {
                    (e.target as HTMLImageElement).src = LOGO_FALLBACK_SVG;
                  }}
                  alt="AI Master Hub"
                  className="w-10 h-10 rounded-xl object-cover shadow-md border-2 border-orange-400/40"
                />
                <span className="absolute -bottom-1 -right-1 flex h-3.5 w-3.5 items-center justify-center rounded-full bg-emerald-500 text-[8px] font-bold text-white shadow-sm">
                  ✓
                </span>
              </div>
              <div>
                <h3 className="font-extrabold text-lg text-slate-900 tracking-tight leading-none font-['Outfit']">
                  {db.settings.siteName}
                </h3>
                <span className="text-xs text-orange-600 font-semibold tracking-wide uppercase">
                  Studio Access Gateway
                </span>
              </div>
            </div>

            {/* Mode Tabs */}
            <div className="flex p-1 mb-6 rounded-2xl bg-slate-200/70 border border-slate-300/60 text-xs font-semibold">
              <button
                type="button"
                onClick={() => {
                  setMode('login');
                  setError('');
                }}
                className={`flex-1 py-2 px-3 rounded-xl transition-all duration-200 ${
                  mode === 'login'
                    ? 'bg-white text-orange-600 shadow-sm font-bold'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Sign In
              </button>
              <button
                type="button"
                onClick={() => {
                  setMode('signup');
                  setError('');
                }}
                className={`flex-1 py-2 px-3 rounded-xl transition-all duration-200 ${
                  mode === 'signup'
                    ? 'bg-white text-orange-600 shadow-sm font-bold'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Create Account
              </button>
            </div>

            {/* Title & Subtitle */}
            <div className="mb-6">
              <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight font-['Outfit']">
                {mode === 'login'
                  ? 'Welcome back!'
                  : mode === 'signup'
                  ? 'Start Creating with AI'
                  : 'Administrator Control'}
              </h2>
              <p className="text-xs sm:text-sm text-slate-600 mt-1">
                {mode === 'login'
                  ? 'Sign in to access your saved videos, active quotas, and AI models.'
                  : mode === 'signup'
                  ? `Get ${db.settings.freeLimit} free AI generations daily with full access to tools.`
                  : 'Enter your 6-digit security PIN to configure the full website.'}
              </p>
            </div>

            {/* Error Banner */}
            {error && (
              <div className="mb-5 p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center gap-2 animate-fadeIn">
                <AlertCircle className="w-4 h-4 flex-shrink-0 text-rose-500" />
                <span>{error}</span>
              </div>
            )}

            {/* Form */}
            <form onSubmit={handleAuthSubmit} className="space-y-4">
              {mode === 'admin' ? (
                <div className="space-y-3.5">
                  <div className="p-3 rounded-2xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Shield className="w-4 h-4 text-amber-600 flex-shrink-0" />
                      <div>
                        <p className="text-xs font-bold text-slate-800">Master Administrator Credentials</p>
                        <p className="text-[10px] text-slate-500 font-mono">User: aimasterhum • Pass: 804804</p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setAdminUser('aimasterhum');
                        setAdminPass('804804');
                        setPin('804804');
                        showToast('Admin credentials filled!', 'i');
                      }}
                      className="px-2.5 py-1 rounded-lg bg-slate-900 hover:bg-slate-800 text-amber-400 text-[10px] font-bold shadow-xs transition"
                    >
                      Fill
                    </button>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Admin Username / Identifier
                    </label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                        <User className="w-4 h-4" />
                      </div>
                      <input
                        type="text"
                        required
                        value={adminUser}
                        onChange={(e) => setAdminUser(e.target.value)}
                        placeholder="aimasterhum"
                        className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white border border-slate-300 focus:border-orange-500 focus:ring-2 focus:ring-orange-500/20 text-slate-900 text-sm font-semibold outline-none transition"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Admin Password / PIN
                    </label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                        <Lock className="w-4 h-4" />
                      </div>
                      <input
                        type={showPassword ? 'text' : 'password'}
                        required
                        value={adminPass}
                        onChange={(e) => {
                          setAdminPass(e.target.value);
                          setPin(e.target.value);
                        }}
                        placeholder="804804"
                        className="w-full pl-10 pr-10 py-2.5 rounded-xl bg-white border border-slate-300 focus:border-orange-500 focus:ring-2 focus:ring-orange-500/20 text-slate-900 text-sm font-mono font-bold outline-none transition"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-slate-600"
                      >
                        {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>
                </div>
              ) : (
                <>
                  {mode === 'signup' && (
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Full Name
                      </label>
                      <div className="relative">
                        <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                          <User className="w-4 h-4" />
                        </div>
                        <input
                          type="text"
                          required
                          value={name}
                          onChange={(e) => setName(e.target.value)}
                          placeholder="e.g. Naeem Azam"
                          className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white border border-slate-300/80 focus:border-orange-500 focus:ring-2 focus:ring-orange-500/20 text-slate-900 text-sm outline-none transition"
                        />
                      </div>
                    </div>
                  )}

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Email Address
                    </label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                        <Mail className="w-4 h-4" />
                      </div>
                      <input
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="you@example.com"
                        className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white border border-slate-300/80 focus:border-orange-500 focus:ring-2 focus:ring-orange-500/20 text-slate-900 text-sm outline-none transition"
                      />
                    </div>
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <label className="block text-xs font-semibold text-slate-700">
                        Password
                      </label>
                      {mode === 'login' && (
                        <button
                          type="button"
                          onClick={() => {
                            showToast('Demo passwords for preset accounts are "demo123" or "admin123"', 'i');
                          }}
                          className="text-[11px] font-medium text-orange-600 hover:text-orange-700 transition"
                        >
                          Forgot password?
                        </button>
                      )}
                    </div>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                        <Lock className="w-4 h-4" />
                      </div>
                      <input
                        type={showPassword ? 'text' : 'password'}
                        required
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="••••••••"
                        className="w-full pl-10 pr-10 py-2.5 rounded-xl bg-white border border-slate-300/80 focus:border-orange-500 focus:ring-2 focus:ring-orange-500/20 text-slate-900 text-sm outline-none transition"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-slate-600"
                      >
                        {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>

                  <div className="flex items-center justify-between text-xs pt-1">
                    <label className="flex items-center gap-2 text-slate-600 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={rememberMe}
                        onChange={(e) => setRememberMe(e.target.checked)}
                        className="rounded text-orange-600 focus:ring-orange-500 h-4 w-4 border-slate-300"
                      />
                      <span>Remember this device</span>
                    </label>
                    <span className="text-[11px] text-emerald-600 font-semibold flex items-center gap-1">
                      <CheckCircle2 className="w-3.5 h-3.5" /> 256-Bit SSL Safe
                    </span>
                  </div>
                </>
              )}

              {/* Submit Button */}
              <button
                type="submit"
                disabled={loading}
                className="w-full mt-2 py-3 px-6 rounded-2xl bg-gradient-to-r from-orange-500 via-orange-600 to-amber-600 hover:from-orange-600 hover:to-amber-700 text-white font-bold text-sm shadow-lg shadow-orange-500/25 hover:shadow-xl hover:shadow-orange-500/35 hover:-translate-y-0.5 active:translate-y-0 transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-70"
              >
                {loading ? (
                  <RefreshCw className="w-4 h-4 animate-spin" />
                ) : mode === 'login' ? (
                  <>
                    <span>Sign In to Studio</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                ) : mode === 'signup' ? (
                  <>
                    <span>Create Free Account</span>
                    <Sparkles className="w-4 h-4" />
                  </>
                ) : (
                  <>
                    <span>Unlock Admin Panel</span>
                    <Shield className="w-4 h-4" />
                  </>
                )}
              </button>
            </form>
          </div>

          {/* Bottom Quick Demo Accounts with RBAC Roles */}
          <div className="mt-8 pt-5 border-t border-slate-200/80">
            <div className="flex items-center justify-between mb-2.5">
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                1-Click RBAC Role Demo Accounts
              </span>
              <span className="text-[10px] text-orange-600 font-medium">Instant Test</span>
            </div>
            <div className="grid grid-cols-3 gap-2">
              {(() => {
                const adminUser = db.users.find(u => u.role === 'admin' || u.role === 'Super Admin') || db.users[0];
                const editorUser = db.users.find(u => u.role === 'editor') || db.users[1] || db.users[0];
                const subUser = db.users.find(u => u.role === 'subscriber') || db.users[2] || db.users[0];
                const demoList = [
                  { user: adminUser, label: '👑 Admin', desc: 'Full CMS & Live Studio', color: 'border-amber-300 bg-amber-50/60 text-amber-900' },
                  { user: editorUser, label: '✏️ Editor', desc: 'Visual Page Builder', color: 'border-blue-300 bg-blue-50/60 text-blue-900' },
                  { user: subUser, label: '👤 Subscriber', desc: 'AI Studio Tools', color: 'border-emerald-300 bg-emerald-50/60 text-emerald-900' },
                ];
                return demoList.map((item, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => handleQuickDemoFill(item.user)}
                    className={`p-2 rounded-xl border text-left transition-all hover:scale-[1.02] active:scale-95 group shadow-xs ${item.color}`}
                  >
                    <div className="flex items-center justify-between">
                      <p className="text-[11px] font-black truncate">{item.label}</p>
                    </div>
                    <p className="text-[9px] text-slate-600 truncate mt-0.5 font-medium">{item.desc}</p>
                  </button>
                ));
              })()}
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN: PROFESSIONAL SHOWCASE AD (REPLACING THE OLD FLOWER/PLANT IMAGE WITH AI MASTER HUB AD) */}
        {authAd.enabled && (
          <div className={`lg:col-span-6 relative p-6 sm:p-8 md:p-10 flex flex-col justify-between overflow-hidden bg-gradient-to-br ${getAdBgClass()}`}>
            {/* Background Ambient Glow & Mesh Elements */}
            <div className="absolute -top-24 -right-24 w-96 h-96 rounded-full bg-orange-500/20 blur-3xl pointer-events-none animate-pulse"></div>
            <div className="absolute -bottom-24 -left-24 w-96 h-96 rounded-full bg-emerald-500/20 blur-3xl pointer-events-none"></div>
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-80 h-80 rounded-full bg-purple-500/15 blur-3xl pointer-events-none"></div>

            {/* Ad Content Wrapped in Relative Z-index */}
            <div className="relative z-10 space-y-5">
              {/* Ad Header with Badge & Discount Pill */}
              <div className="flex items-center justify-between flex-wrap gap-2">
                <span className="inline-flex items-center gap-1.5 py-1 px-3 rounded-full bg-white/10 backdrop-blur-md border border-white/20 text-[11px] font-bold text-amber-300 tracking-wider uppercase shadow-sm">
                  <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                  {authAd.badge}
                </span>
                {authAd.offerBadge && (
                  <span className="inline-flex items-center gap-1 py-0.5 px-2.5 rounded-full bg-gradient-to-r from-orange-500 to-rose-600 text-white font-extrabold text-[10px] tracking-wide shadow-md shadow-orange-500/30 animate-bounce">
                    <Flame className="w-3 h-3" />
                    {authAd.offerBadge}
                  </span>
                )}
              </div>

              {/* Glowing Master Logo Showcase (Prominent Creative Centerpiece) */}
              {authAd.showLogo && (
                <div className="flex items-center gap-4 p-3.5 rounded-2xl bg-white/10 backdrop-blur-xl border border-white/20 shadow-xl group hover:bg-white/15 transition-all">
                  <div className="relative flex-shrink-0">
                    <div className="absolute -inset-1 rounded-2xl bg-gradient-to-r from-orange-500 to-emerald-500 opacity-75 blur-sm group-hover:opacity-100 transition duration-300"></div>
                    <img
                      src={logoSrc}
                      onError={(e) => {
                        (e.target as HTMLImageElement).src = LOGO_FALLBACK_SVG;
                      }}
                      alt="AI Master Hub Official Logo"
                      style={{ width: `${authAd.logoSize || 76}px`, height: `${authAd.logoSize || 76}px` }}
                      className="relative rounded-2xl object-cover border-2 border-white/80 shadow-2xl"
                    />
                  </div>
                  <div>
                    <div className="flex items-center gap-1 text-amber-400 mb-1">
                      {[...Array(5)].map((_, i) => (
                        <Star key={i} className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                      ))}
                      <span className="text-xs font-bold text-white ml-1.5">4.9/5 Official AI Suite</span>
                    </div>
                    <h4 className="text-base font-extrabold text-white leading-tight font-['Outfit']">
                      AI MASTER HUB OFFICIAL
                    </h4>
                    <p className="text-[11px] text-white/80 line-clamp-1">
                      Professional AI Video, Ads & Dubbing Engine
                    </p>
                  </div>
                </div>
              )}

              {/* Main Ad Pitch Headline & Subtext */}
              <div>
                <h3 className="text-xl sm:text-2xl font-black text-white leading-tight tracking-tight font-['Outfit'] drop-shadow-sm">
                  {authAd.headline}
                </h3>
                <p className="text-xs sm:text-sm text-white/80 mt-1.5 leading-relaxed">
                  {authAd.subHeadline}
                </p>
              </div>

              {/* Feature Highlights Grid */}
              <div className="space-y-2.5">
                {authAd.features.map((feat, idx) => (
                  <div
                    key={idx}
                    className={`flex items-start gap-3 p-2.5 rounded-xl border transition-all ${
                      feat.highlight
                        ? 'bg-gradient-to-r from-orange-500/20 to-emerald-500/20 border-orange-400/40 text-white shadow-sm'
                        : 'bg-white/5 hover:bg-white/10 border-white/10 text-white/90'
                    }`}
                  >
                    <div className="p-2 rounded-lg bg-white/15 text-amber-300 flex-shrink-0 mt-0.5 shadow-sm">
                      <DynamicIcon name={feat.icon} className="w-4 h-4" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <h5 className="text-xs font-bold text-white tracking-wide">
                        {feat.title}
                      </h5>
                      <p className="text-[11px] text-white/70 leading-snug line-clamp-2">
                        {feat.desc}
                      </p>
                    </div>
                  </div>
                ))}
              </div>

              {/* Mini Interactive Preview Tab Strip */}
              {authAd.enableLivePreviewMini && (
                <div className="p-3 rounded-2xl bg-black/40 backdrop-blur-md border border-white/15 space-y-2">
                  <div className="flex items-center justify-between text-[11px] font-semibold text-white/80">
                    <span className="flex items-center gap-1 text-orange-400 font-bold">
                      <Play className="w-3 h-3 fill-orange-400" /> Interactive Sample
                    </span>
                    <span className="text-[10px] text-emerald-400 font-mono">LIVE AI READY</span>
                  </div>
                  <div className="flex gap-1.5">
                    {[
                      { l: 'Video 4K', ic: 'Video' },
                      { l: 'Ad Studio', ic: 'Megaphone' },
                      { l: 'Dubbing', ic: 'Languages' },
                      { l: 'Themes', ic: 'Palette' },
                    ].map((item, i) => (
                      <button
                        key={i}
                        type="button"
                        onClick={() => setActiveAdDemo(i)}
                        className={`flex-1 py-1.5 px-2 rounded-lg text-[10px] font-bold flex items-center justify-center gap-1 transition ${
                          activeAdDemo === i
                            ? 'bg-orange-500 text-white shadow-md'
                            : 'bg-white/10 text-white/70 hover:bg-white/20'
                        }`}
                      >
                        <DynamicIcon name={item.ic} className="w-3 h-3" />
                        <span>{item.l}</span>
                      </button>
                    ))}
                  </div>
                  <div className="text-[11px] text-white/80 bg-white/5 p-2 rounded-xl border border-white/10 flex items-center justify-between">
                    <span>
                      {activeAdDemo === 0 && '⚡ Prompt: "Cinematic drone flying over glowing mountain sunrise, 4K"'}
                      {activeAdDemo === 1 && '🎯 Viral Ad: "NovaTech Ultra ANC Headphones — 50% Off Promo"'}
                      {activeAdDemo === 2 && '🌐 Dubbed: English → Hindi / Spanish / Arabic with Neural Lip-Sync'}
                      {activeAdDemo === 3 && '🎨 Theme: Cyberpunk Neon Rain with Dynamic Golden Glow'}
                    </span>
                    <span className="text-[9px] px-1.5 py-0.5 rounded bg-emerald-500/30 text-emerald-300 font-mono">
                      0.8s
                    </span>
                  </div>
                </div>
              )}
            </div>

            {/* Bottom Testimonial & Stats Row */}
            <div className="relative z-10 pt-4 mt-4 border-t border-white/15 space-y-3">
              {/* Testimonial */}
              {authAd.testimonialQuote && (
                <div className="text-[11px] text-white/90 italic bg-white/5 p-2.5 rounded-xl border border-white/10">
                  <p className="line-clamp-2">"{authAd.testimonialQuote}"</p>
                  <p className="text-[10px] font-bold text-amber-300 mt-1 not-italic flex items-center gap-1">
                    — {authAd.testimonialAuthor} <span className="text-white/60">• {authAd.testimonialRole}</span>
                  </p>
                </div>
              )}

              {/* Stats Counters */}
              <div className="grid grid-cols-3 gap-2 text-center">
                {authAd.stats.map((st, i) => (
                  <div key={i} className="p-1.5 rounded-xl bg-white/10 border border-white/15">
                    <p className="text-sm font-extrabold text-white tracking-tight">{st.value}</p>
                    <p className="text-[9px] text-white/70 uppercase tracking-wider">{st.label}</p>
                  </div>
                ))}
              </div>

              {/* Action Link to Pricing */}
              {onOpenPricing && (
                <div className="text-center pt-1">
                  <button
                    type="button"
                    onClick={() => {
                      if (!isEmbeddedView) onClose();
                      onOpenPricing();
                    }}
                    className="text-xs text-amber-300 hover:text-amber-200 font-bold underline decoration-amber-400/50 underline-offset-4 flex items-center justify-center gap-1 mx-auto"
                  >
                    <span>{authAd.ctaText || 'View Pro Subscription Plans'}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
