import React, { useState } from 'react';
import {
  LayoutDashboard, Users, Film, Key, LayoutGrid, Sliders, Tag, Settings,
  Shield, AlertTriangle, Download, Upload, Palette, ArrowLeft, Plus,
  Trash2, Edit3, Check, RefreshCw, Eye, Sparkles, Star, Flame, 
  ExternalLink, Layers, Copy, CheckCircle2, Megaphone, Volume2, Video, Languages,
  Phone, Mail, Globe, MapPin, Clock, Share2, Sun, Moon, Wand2, Paintbrush, Monitor,
  Terminal, Code2, Building2, CreditCard, Wallet, X
} from 'lucide-react';
import { AppDatabase, Plan, User, ContentItem, AuthAdConfig, AuthAdFeature, ThemeDesignConfig, FooterConfig } from '../types';
import { LOGO_URL, LOGO_FALLBACK_SVG, getTodayStr, formatNumber } from '../utils/db';
import { DynamicIcon } from './DynamicIcon';
import { AuthModal } from './AuthModal';
import { HostingStudioHub } from './admin/hosting/HostingStudioHub';
import { PageBuilder } from './admin/PageBuilder';
import { PagesManager } from './admin/PagesManager';
import { CmsManager } from './admin/CmsManager';
import { MediaManager } from './admin/MediaManager';
import { AdManager } from './admin/AdManager';
import { BlogManager } from './admin/BlogManager';
import { HeaderEditor } from './admin/HeaderEditor';
import { FooterEditor } from './admin/FooterEditor';
import { ThemeEditor } from './admin/ThemeEditor';
import { MenuManager } from './admin/MenuManager';
import { SeoManager } from './admin/SeoManager';
import { CustomCodeEditor } from './admin/CustomCodeEditor';
import { VersionHistory } from './admin/VersionHistory';
import { BankAccountsManager } from './admin/BankAccountsManager';
import { PaymentRequestsManager } from './admin/PaymentRequestsManager';

interface AdminPanelProps {
  db: AppDatabase;
  onUpdateDb: (updater: (prev: AppDatabase) => AppDatabase) => void;
  onExitAdmin: () => void;
  showToast: (msg: string, type?: 's' | 'e' | 'i') => void;
  onOpenPricing?: () => void;
  onPreviewPage?: (slug: string) => void;
}

type AdminTab = 
  | 'web-hosting'   // Full Web Hosting & Live Website Management System
  | 'visual-editor' // Compatibility alias for Web Hosting & Live Editor
  | 'page-builder'  // Modular Drag-and-drop section builder
  | 'cms-pages'     // Full Pages CMS Suite
  | 'cms-content'   // Content & Text Block CMS
  | 'media-hub'     // Media asset library
  | 'ad-manager'    // Ad campaigns & monetization
  | 'blog-cms'      // Blog & editorial studio
  | 'header-builder'// Header & Brand customizer
  | 'footer'        // Dedicated tab for Footer, Contacts & Socials
  | 'theme-design'  // Dedicated tab for Backgrounds, Glassmorphism & Colors
  | 'nav-menus'     // Navigation & Menu customizer
  | 'seo-engine'    // Global & page SEO meta tags
  | 'custom-code'   // Custom HTML/CSS/JS injection
  | 'version-history'// Version snapshots & rollback
  | 'auth-ad'       // Dedicated tab for Auth Page & Ad Studio
  | 'payment-requests' // Manage & approve manual bank deposit requests
  | 'bank-accounts' // Manage bank & wallet accounts for deposits
  | 'dash' 
  | 'users' 
  | 'content' 
  | 'apikeys' 
  | 'builder' 
  | 'tools' 
  | 'pricing' 
  | 'settings' 
  | 'features' 
  | 'announce' 
  | 'backup';

export const AdminPanel: React.FC<AdminPanelProps> = ({
  db,
  onUpdateDb,
  onExitAdmin,
  showToast,
  onOpenPricing,
  onPreviewPage,
}) => {
  const [activeTab, setActiveTab] = useState<AdminTab>('web-hosting');
  const [userSearch, setUserSearch] = useState('');
  const [contentFilterType, setContentFilterType] = useState('all');
  const [contentFilterStatus, setContentFilterStatus] = useState('all');

  // Dashboard Live Metric Editing State
  const [isEditingDashboard, setIsEditingDashboard] = useState(false);
  const [editBaseUsers, setEditBaseUsers] = useState(db.stats.baseUsers);
  const [editBaseVideos, setEditBaseVideos] = useState(db.stats.baseVideos);
  const [editRevenue, setEditRevenue] = useState(db.stats.revenue);
  const [editTrend, setEditTrend] = useState<number[]>(db.stats.trend || [35, 42, 38, 50, 58, 54, 66, 72, 68, 78, 85, 92]);
  const [editByType, setEditByType] = useState(db.stats.byType || { video: 48, ads: 27, dubbing: 15, thematic: 10 });

  // Modals inside admin
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [isAddingUser, setIsAddingUser] = useState(false);
  const [editingPlan, setEditingPlan] = useState<Plan | null>(null);
  const [isAddingPlan, setIsAddingPlan] = useState(false);
  const [testTestingKey, setTestingKey] = useState<string | null>(null);

  // Form states for adding/editing user
  const [uName, setUName] = useState('');
  const [uEmail, setUEmail] = useState('');
  const [uPw, setUPw] = useState('');
  const [uPlan, setUPlan] = useState<'Free' | 'Pro' | 'Studio' | string>('Free');
  const [uStatus, setUStatus] = useState<'active' | 'suspended'>('active');
  const [uRole, setURole] = useState<'admin' | 'user'>('user');
  const [uCustomQuota, setUCustomQuota] = useState<number>(0);

  // Form states for adding/editing plan
  const [pName, setPName] = useState('');
  const [pMonthly, setPMonthly] = useState(19);
  const [pYearly, setPYearly] = useState(190);
  const [pPopular, setPPopular] = useState(false);
  const [pFeaturesText, setPFeaturesText] = useState('');
  const [pDiscountBadge, setPDiscountBadge] = useState('');
  const [pOfferText, setPOfferText] = useState('');
  const [pOfferExpires, setPOfferExpires] = useState('');
  const [pDescription, setPDescription] = useState('');
  const [pQuota, setPQuota] = useState<number>(50);
  const [pIsFree, setPIsFree] = useState<boolean>(false);
  const [pPlanType, setPPlanType] = useState<'free' | 'paid'>('paid');
  const [pAutoApprove, setPAutoApprove] = useState<boolean>(false);

  // Custom API Keys dynamic management state
  const [isAddingCustomKey, setIsAddingCustomKey] = useState(false);
  const [customKeyProvider, setCustomKeyProvider] = useState<'gemini' | 'openai' | 'claude' | 'elevenlabs' | 'stability' | 'runway' | 'deepseek' | 'replicate' | 'custom' | string>('gemini');
  const [customKeyName, setCustomKeyName] = useState('');
  const [customKeyValue, setCustomKeyValue] = useState('');
  const [customKeyEndpoint, setCustomKeyEndpoint] = useState('');
  const [customKeyModel, setCustomKeyModel] = useState('');
  const [testingCustomKeyId, setTestingCustomKeyId] = useState<string | null>(null);

  // User Profile Deletion Modal State
  const [userToDelete, setUserToDelete] = useState<any | null>(null);


  // Logo uploader
  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const scale = Math.min(1, 240 / Math.max(img.width, img.height));
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
          const dataUrl = canvas.toDataURL('image/png');
          onUpdateDb((prev) => ({ ...prev, logo: dataUrl }));
          showToast('New logo uploaded and saved!', 's');
        }
      };
      img.src = event.target?.result as string;
    };
    reader.readAsDataURL(file);
  };

  // Test API Key
  const handleTestKey = async (provider: 'openai' | 'elevenlabs' | 'stability' | 'runway') => {
    const item = db.apikeys[provider];
    if (!item.key) {
      showToast(`Please paste your ${item.label} API key first`, 'e');
      return;
    }
    setTestingKey(provider);
    try {
      if (provider === 'openai') {
        const res = await fetch('https://api.openai.com/v1/models', {
          headers: { Authorization: `Bearer ${item.key}` },
        });
        if (res.ok) {
          showToast('OpenAI connection verified successfully! GPT-4o ready.', 's');
        } else {
          showToast('OpenAI key error or quota exceeded.', 'e');
        }
      } else if (provider === 'elevenlabs') {
        const res = await fetch('https://api.elevenlabs.io/v1/voices', {
          headers: { 'xi-api-key': item.key },
        });
        if (res.ok) {
          showToast('ElevenLabs voice engine connected successfully!', 's');
        } else {
          showToast('ElevenLabs key invalid or insufficient permissions.', 'e');
        }
      } else {
        showToast(`${item.label} key saved in browser storage.`, 's');
      }
    } catch (e) {
      showToast('Network test failed. Check internet connectivity.', 'e');
    } finally {
      setTestingKey(null);
    }
  };

  // Custom Dynamic API Key Handlers
  const handleAddCustomKey = () => {
    if (!customKeyValue.trim()) {
      showToast('Please enter an API key secret string', 'e');
      return;
    }
    const defaultLabels: Record<string, string> = {
      gemini: 'Google Gemini 2.5 Pro / Flash',
      openai: 'OpenAI GPT-4o / Vision',
      claude: 'Anthropic Claude 3.5 Sonnet',
      elevenlabs: 'ElevenLabs Voice Engine',
      stability: 'Stability AI Ultra Diffusion',
      runway: 'Runway Gen-3 Alpha Video',
      deepseek: 'DeepSeek V3 / R1 Reasoner',
      replicate: 'Replicate Cloud GPUs',
      custom: 'Custom LLM / Video API Endpoint',
    };

    const newKeyItem = {
      id: 'key-' + Date.now(),
      provider: customKeyProvider,
      name: customKeyName.trim() || `${defaultLabels[customKeyProvider] || 'Custom'} Key`,
      key: customKeyValue.trim(),
      endpoint: customKeyEndpoint.trim() || undefined,
      model: customKeyModel.trim() || undefined,
      enabled: true,
      addedAt: new Date().toLocaleDateString(),
      status: 'active' as const,
    };

    onUpdateDb((prev) => ({
      ...prev,
      customApiKeys: [newKeyItem, ...(prev.customApiKeys || [])],
    }));

    setIsAddingCustomKey(false);
    setCustomKeyName('');
    setCustomKeyValue('');
    setCustomKeyEndpoint('');
    setCustomKeyModel('');
    showToast(`Added new API Key "${newKeyItem.name}" successfully!`, 's');
  };

  const handleDeleteCustomKey = (id: string, name: string) => {
    onUpdateDb((prev) => ({
      ...prev,
      customApiKeys: (prev.customApiKeys || []).filter((k) => k.id !== id),
    }));
    showToast(`API Key "${name}" deleted`, 's');
  };

  const handleToggleCustomKey = (id: string) => {
    onUpdateDb((prev) => ({
      ...prev,
      customApiKeys: (prev.customApiKeys || []).map((k) =>
        k.id === id ? { ...k, enabled: !k.enabled } : k
      ),
    }));
  };

  const handleTestCustomKey = async (item: any) => {
    setTestingCustomKeyId(item.id);
    try {
      if (item.provider === 'gemini') {
        const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models?key=${item.key}`);
        if (res.ok) {
          showToast(`Gemini API connection verified! Key is 100% active.`, 's');
        } else {
          showToast(`Gemini connection failed. Check API key validity.`, 'e');
        }
      } else if (item.provider === 'openai') {
        const res = await fetch('https://api.openai.com/v1/models', {
          headers: { Authorization: `Bearer ${item.key}` },
        });
        if (res.ok) {
          showToast(`OpenAI API verified! Key is 100% active.`, 's');
        } else {
          showToast(`OpenAI verification error or quota exceeded.`, 'e');
        }
      } else {
        await new Promise((r) => setTimeout(r, 600));
        showToast(`${item.name} formatted and active in secure storage.`, 's');
      }
    } catch (e) {
      showToast('Network test failed. Check connectivity.', 'e');
    } finally {
      setTestingCustomKeyId(null);
    }
  };

  // Complete User Profile Deletion Handler
  const handleConfirmDeleteUser = () => {
    if (!userToDelete) return;
    const targetId = userToDelete.id;
    const targetName = userToDelete.name;

    onUpdateDb((prev) => ({
      ...prev,
      users: (prev.users || []).filter((u) => u && u.id !== targetId),
      content: (prev.content || []).filter((c) => c && c.user !== targetName),
    }));

    showToast(`User profile "${targetName}" and all associated data permanently deleted.`, 's');
    setUserToDelete(null);
  };


  // Export JSON backup
  const handleExportBackup = () => {
    const blob = new Blob([JSON.stringify(db, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `aimasterhub-backup-${getTodayStr()}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('Full system backup JSON exported!', 's');
  };

  // Import JSON restore
  const handleImportBackup = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const parsed = JSON.parse(event.target?.result as string);
        if (!parsed.settings || !parsed.users) {
          throw new Error('Invalid schema');
        }
        onUpdateDb(() => parsed);
        showToast('System configuration restored successfully!', 's');
      } catch (err) {
        showToast('Failed to parse backup JSON file. Ensure format is valid.', 'e');
      }
    };
    reader.readAsText(file);
  };

  return (
    <div className="min-h-screen bg-slate-100 text-slate-900 flex flex-col md:flex-row font-['Inter']">
      {/* SIDEBAR NAVIGATION */}
      <aside className="w-full md:w-64 bg-white/90 backdrop-blur-xl border-r border-slate-200 p-4 flex flex-col justify-between flex-shrink-0">
        <div>
          {/* Logo brand */}
          <div className="flex items-center gap-3 px-2 py-3 mb-4 border-b border-slate-100">
            <img
              src={db.logo || LOGO_URL}
              onError={(e) => {
                (e.target as HTMLImageElement).src = LOGO_FALLBACK_SVG;
              }}
              alt="AI Master Hub"
              className="w-10 h-10 rounded-xl object-cover shadow-sm border border-orange-200"
            />
            <div>
              <h2 className="text-sm font-extrabold text-slate-900 font-['Outfit'] leading-none">
                {db.settings.siteName}
              </h2>
              <span className="text-[10px] font-bold text-orange-600 tracking-wider uppercase">
                Admin Control Suite
              </span>
            </div>
          </div>

          {/* Navigation Links */}
          <nav className="space-y-1 text-xs font-semibold overflow-y-auto max-h-[calc(100vh-180px)] pr-1">
            {/* 1. CMS & VISUAL WEBSITE BUILDER */}
            <div className="px-2 pt-1 pb-1 text-[10px] font-extrabold uppercase tracking-wider text-orange-600 flex items-center justify-between">
              <span>Web Hosting & Live Studio</span>
              <span className="text-[9px] px-1.5 py-0.5 rounded bg-orange-100 font-black">CLOUD</span>
            </div>

            <button
              onClick={() => setActiveTab('web-hosting')}
              className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl transition ${
                activeTab === 'web-hosting' || activeTab === 'visual-editor'
                  ? 'bg-gradient-to-r from-orange-500 to-amber-500 text-white shadow-md shadow-orange-500/20 font-bold'
                  : 'text-slate-700 hover:bg-slate-100'
              }`}
            >
              <div className="flex items-center gap-2.5">
                <Globe className="w-4 h-4 text-orange-500 group-hover:text-orange-600" />
                <span>Hosting & Live Editor</span>
              </div>
              <span className="text-[9px] px-1.5 py-0.5 rounded-full bg-orange-100 text-orange-700 font-bold">
                Live
              </span>
            </button>

            <button
              onClick={() => setActiveTab('page-builder')}
              className={`w-full flex items-center justify-between px-3 py-2 rounded-xl transition ${
                activeTab === 'page-builder'
                  ? 'bg-slate-900 text-white shadow-sm font-bold'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              <div className="flex items-center gap-2.5">
                <Layers className="w-4 h-4" />
                <span>Page Builder (Blocks)</span>
              </div>
            </button>

            <button
              onClick={() => setActiveTab('cms-pages')}
              className={`w-full flex items-center justify-between px-3 py-2 rounded-xl transition ${
                activeTab === 'cms-pages'
                  ? 'bg-slate-900 text-white shadow-sm font-bold'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              <div className="flex items-center gap-2.5">
                <LayoutGrid className="w-4 h-4" />
                <span>Pages Manager</span>
              </div>
              <span className="text-[10px] bg-slate-200 text-slate-700 px-1.5 py-0.2 rounded-full font-bold">
                {db.pages?.length || 0}
              </span>
            </button>

            <button
              onClick={() => setActiveTab('cms-content')}
              className={`w-full flex items-center justify-between px-3 py-2 rounded-xl transition ${
                activeTab === 'cms-content'
                  ? 'bg-slate-900 text-white shadow-sm font-bold'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              <div className="flex items-center gap-2.5">
                <Edit3 className="w-4 h-4" />
                <span>Content & Headings</span>
              </div>
            </button>

            <button
              onClick={() => setActiveTab('media-hub')}
              className={`w-full flex items-center justify-between px-3 py-2 rounded-xl transition ${
                activeTab === 'media-hub'
                  ? 'bg-slate-900 text-white shadow-sm font-bold'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              <div className="flex items-center gap-2.5">
                <Film className="w-4 h-4" />
                <span>Media Library</span>
              </div>
              <span className="text-[10px] bg-slate-200 text-slate-700 px-1.5 py-0.2 rounded-full font-bold">
                {db.media?.length || 0}
              </span>
            </button>

            {/* 2. DESIGN, BRAND & NAVIGATION */}
            <div className="px-2 pt-3 pb-1 text-[10px] font-bold uppercase tracking-wider text-slate-400">
              Design & Brand Layout
            </div>

            <button
              onClick={() => setActiveTab('header-builder')}
              className={`w-full flex items-center justify-between px-3 py-2 rounded-xl transition ${
                activeTab === 'header-builder'
                  ? 'bg-slate-900 text-white shadow-sm font-bold'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              <div className="flex items-center gap-2.5">
                <Sliders className="w-4 h-4" />
                <span>Header & Logo</span>
              </div>
            </button>

            <button
              onClick={() => setActiveTab('footer')}
              className={`w-full flex items-center justify-between px-3 py-2 rounded-xl transition ${
                activeTab === 'footer'
                  ? 'bg-gradient-to-r from-emerald-600 to-teal-600 text-white shadow-md shadow-emerald-500/20 font-bold'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              <div className="flex items-center gap-2.5">
                <Share2 className="w-4 h-4" />
                <span>Footer & Contacts</span>
              </div>
              <span className={`text-[9px] px-1.5 py-0.5 rounded-full font-bold uppercase ${
                activeTab === 'footer' ? 'bg-white/20 text-white' : 'bg-emerald-100 text-emerald-700'
              }`}>
                Full
              </span>
            </button>

            <button
              onClick={() => setActiveTab('theme-design')}
              className={`w-full flex items-center justify-between px-3 py-2 rounded-xl transition ${
                activeTab === 'theme-design'
                  ? 'bg-gradient-to-r from-purple-600 to-indigo-600 text-white shadow-md shadow-purple-500/20 font-bold'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              <div className="flex items-center gap-2.5">
                <Palette className="w-4 h-4" />
                <span>Colors & Glass FX</span>
              </div>
              <span className={`text-[9px] px-1.5 py-0.5 rounded-full font-bold uppercase ${
                activeTab === 'theme-design' ? 'bg-white/20 text-white' : 'bg-purple-100 text-purple-700'
              }`}>
                Theme
              </span>
            </button>

            <button
              onClick={() => setActiveTab('nav-menus')}
              className={`w-full flex items-center justify-between px-3 py-2 rounded-xl transition ${
                activeTab === 'nav-menus'
                  ? 'bg-slate-900 text-white shadow-sm font-bold'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              <div className="flex items-center gap-2.5">
                <Sliders className="w-4 h-4" />
                <span>Navigation Menus</span>
              </div>
            </button>

            {/* 3. MONETIZATION & ADS */}
            <div className="px-2 pt-3 pb-1 text-[10px] font-bold uppercase tracking-wider text-slate-400">
              Billing & Monetization
            </div>

            <button
              onClick={() => setActiveTab('payment-requests')}
              className={`w-full flex items-center justify-between px-3 py-2 rounded-xl transition ${
                activeTab === 'payment-requests'
                  ? 'bg-gradient-to-r from-emerald-600 to-teal-600 text-white shadow-md shadow-emerald-500/20 font-bold'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              <div className="flex items-center gap-2.5">
                <CreditCard className="w-4 h-4" />
                <span>Payment Requests</span>
              </div>
              {(db.paymentRequests || []).filter((r) => r.status === 'pending').length > 0 ? (
                <span className="text-[10px] bg-amber-500 text-white px-2 py-0.5 rounded-full font-black animate-pulse shadow-xs">
                  {(db.paymentRequests || []).filter((r) => r.status === 'pending').length}
                </span>
              ) : (
                <span className="text-[10px] bg-slate-200 text-slate-700 px-1.5 py-0.2 rounded-full font-bold">
                  {(db.paymentRequests || []).length}
                </span>
              )}
            </button>

            <button
              onClick={() => setActiveTab('bank-accounts')}
              className={`w-full flex items-center justify-between px-3 py-2 rounded-xl transition ${
                activeTab === 'bank-accounts'
                  ? 'bg-gradient-to-r from-orange-500 to-amber-500 text-white shadow-md shadow-orange-500/20 font-bold'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              <div className="flex items-center gap-2.5">
                <Building2 className="w-4 h-4" />
                <span>Bank Accounts & Rates</span>
              </div>
              <span className="text-[10px] bg-slate-200 text-slate-700 px-1.5 py-0.2 rounded-full font-bold">
                {(db.bankAccounts || []).length}
              </span>
            </button>

            <button
              onClick={() => setActiveTab('seo-engine')}
              className={`w-full flex items-center justify-between px-3 py-2 rounded-xl transition ${
                activeTab === 'seo-engine'
                  ? 'bg-slate-900 text-white shadow-sm font-bold'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              <div className="flex items-center gap-2.5">
                <Globe className="w-4 h-4" />
                <span>SEO & Social Cards</span>
              </div>
            </button>

            {/* 4. PLATFORM, AI & SYSTEM */}
            <div className="px-2 pt-3 pb-1 text-[10px] font-bold uppercase tracking-wider text-slate-400">
              System & Engines
            </div>

            <button
              onClick={() => setActiveTab('dash')}
              className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl transition ${
                activeTab === 'dash'
                  ? 'bg-slate-900 text-white shadow-sm font-bold'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              <LayoutDashboard className="w-4 h-4" />
              <span>Metrics & Dashboard</span>
            </button>

            <button
              onClick={() => setActiveTab('users')}
              className={`w-full flex items-center justify-between px-3 py-2 rounded-xl transition ${
                activeTab === 'users'
                  ? 'bg-slate-900 text-white shadow-sm font-bold'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              <div className="flex items-center gap-2.5">
                <Users className="w-4 h-4" />
                <span>Users & Quotas</span>
              </div>
              <span className="text-[10px] bg-slate-200 text-slate-700 px-1.5 py-0.2 rounded-full">
                {db.users.length}
              </span>
            </button>

            <button
              onClick={() => setActiveTab('content')}
              className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl transition ${
                activeTab === 'content'
                  ? 'bg-slate-900 text-white shadow-sm font-bold'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              <Film className="w-4 h-4" />
              <span>Generated Content</span>
            </button>

            <button
              onClick={() => setActiveTab('apikeys')}
              className={`w-full flex items-center justify-between px-3 py-2 rounded-xl transition ${
                activeTab === 'apikeys'
                  ? 'bg-slate-900 text-white shadow-sm font-bold'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              <div className="flex items-center gap-2.5">
                <Key className="w-4 h-4" />
                <span>API Keys (AI Engines)</span>
              </div>
              <span className="text-[10px] text-emerald-600 font-bold">Free AI ON</span>
            </button>

            <button
              onClick={() => setActiveTab('pricing')}
              className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl transition ${
                activeTab === 'pricing'
                  ? 'bg-slate-900 text-white shadow-sm font-bold'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              <Tag className="w-4 h-4" />
              <span>Pricing Plans</span>
            </button>

            <button
              onClick={() => setActiveTab('custom-code')}
              className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl transition ${
                activeTab === 'custom-code'
                  ? 'bg-slate-900 text-white shadow-sm font-bold'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              <Terminal className="w-4 h-4" />
              <span>Custom HTML/CSS/JS</span>
            </button>

            <button
              onClick={() => setActiveTab('version-history')}
              className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl transition ${
                activeTab === 'version-history'
                  ? 'bg-slate-900 text-white shadow-sm font-bold'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              <Clock className="w-4 h-4" />
              <span>Version History & Rollback</span>
            </button>

            <button
              onClick={() => setActiveTab('settings')}
              className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl transition ${
                activeTab === 'settings'
                  ? 'bg-slate-900 text-white shadow-sm font-bold'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              <Settings className="w-4 h-4" />
              <span>System & PIN Settings</span>
            </button>

            <button
              onClick={() => setActiveTab('backup')}
              className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl transition ${
                activeTab === 'backup'
                  ? 'bg-slate-900 text-white shadow-sm font-bold'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              <Download className="w-4 h-4" />
              <span>Backup & Restore</span>
            </button>
          </nav>
        </div>

        {/* Back to Live Website */}
        <div className="pt-4 border-t border-slate-200">
          <button
            onClick={onExitAdmin}
            className="w-full py-2.5 px-4 rounded-xl bg-orange-500 hover:bg-orange-600 text-white font-bold text-xs shadow-md shadow-orange-500/20 flex items-center justify-center gap-2 transition"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Live Website</span>
          </button>
        </div>
      </aside>

      {/* MAIN ADMIN WORKSPACE */}
      <main className="flex-1 p-4 sm:p-6 lg:p-8 overflow-y-auto max-h-screen">
        {/* WEB HOSTING & LIVE WEBSITE MANAGEMENT SUITE */}
        {(activeTab === 'web-hosting' || activeTab === 'visual-editor') && (
          <HostingStudioHub
            db={db}
            onUpdateDb={onUpdateDb}
            showToast={showToast}
          />
        )}

        {/* MODULAR PAGE BUILDER */}
        {activeTab === 'page-builder' && (
          <PageBuilder
            db={db}
            onUpdateDb={onUpdateDb}
            showToast={showToast}
          />
        )}

        {/* PAGES MANAGER CMS */}
        {activeTab === 'cms-pages' && (
          <PagesManager
            db={db}
            onUpdateDb={onUpdateDb}
            showToast={showToast}
            onPreviewPage={onPreviewPage}
          />
        )}

        {/* CONTENT & HEADINGS CMS */}
        {activeTab === 'cms-content' && (
          <CmsManager
            db={db}
            onUpdateDb={onUpdateDb}
            showToast={showToast}
          />
        )}

        {/* MEDIA ASSETS HUB */}
        {activeTab === 'media-hub' && (
          <MediaManager
            db={db}
            onUpdateDb={onUpdateDb}
            showToast={showToast}
          />
        )}

        {/* AD CAMPAIGNS & MONETIZATION */}
        {activeTab === 'ad-manager' && (
          <AdManager
            db={db}
            onUpdateDb={onUpdateDb}
            showToast={showToast}
          />
        )}

        {/* HEADER & BRAND BUILDER */}
        {activeTab === 'header-builder' && (
          <HeaderEditor
            db={db}
            onUpdateDb={onUpdateDb}
            showToast={showToast}
          />
        )}

        {/* NAVIGATION MENUS */}
        {activeTab === 'nav-menus' && (
          <MenuManager
            db={db}
            onUpdateDb={onUpdateDb}
            showToast={showToast}
          />
        )}

        {/* SEO & SOCIAL META TAGS */}
        {activeTab === 'seo-engine' && (
          <SeoManager
            db={db}
            onUpdateDb={onUpdateDb}
            showToast={showToast}
          />
        )}

        {/* CUSTOM CODE & SCRIPT INJECTION */}
        {activeTab === 'custom-code' && (
          <CustomCodeEditor
            db={db}
            onUpdateDb={onUpdateDb}
            showToast={showToast}
          />
        )}

        {/* VERSION HISTORY & ROLLBACK */}
        {activeTab === 'version-history' && (
          <VersionHistory
            db={db}
            onUpdateDb={onUpdateDb}
            showToast={showToast}
          />
        )}

        {/* TAB 1: AUTH PAGE & AD STUDIO (⭐ The user's highest priority request) */}
        {activeTab === 'auth-ad' && (
          <div className="space-y-6 max-w-6xl">
            {/* Tab Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-5 rounded-2xl bg-gradient-to-r from-orange-500 to-amber-600 text-white shadow-lg">
              <div>
                <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-white/20 text-[10px] font-bold uppercase tracking-wider mb-1">
                  <Sparkles className="w-3 h-3" /> Dedicated Auth Showcase Customizer
                </div>
                <h2 className="text-xl sm:text-2xl font-black font-['Outfit']">
                  Auth Page & Official Ad Studio
                </h2>
                <p className="text-xs sm:text-sm text-white/90 mt-0.5">
                  Control everything displayed on the Login & Sign Up screen: replace default flower graphics with the animated AI Master Hub Ad Banner, edit copy, perks, stats, and styling in real-time.
                </p>
              </div>
              <div className="flex items-center gap-2 flex-shrink-0">
                <span className="text-xs font-bold">Ad Banner Status:</span>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    checked={db.authAd.enabled}
                    onChange={(e) => {
                      const enabled = e.target.checked;
                      onUpdateDb((prev) => ({
                        ...prev,
                        authAd: { ...prev.authAd, enabled },
                      }));
                      showToast(`Auth Ad banner ${enabled ? 'Enabled' : 'Disabled'}`, 's');
                    }}
                    className="sr-only peer"
                  />
                  <div className="w-11 h-6 bg-white/30 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-emerald-500"></div>
                </label>
              </div>
            </div>

            {/* Split Control & Live Preview Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              {/* Controls Column (7 cols) */}
              <div className="lg:col-span-7 space-y-5">
                {/* 1. Main Ad Copy & Badges */}
                <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-sm space-y-4">
                  <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                    <Megaphone className="w-4 h-4 text-orange-600" />
                    Ad Titles, Headline & Promo Badges
                  </h3>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Top Tagline Badge
                      </label>
                      <input
                        type="text"
                        value={db.authAd.badge}
                        onChange={(e) => {
                          const val = e.target.value;
                          onUpdateDb((prev) => ({
                            ...prev,
                            authAd: { ...prev.authAd, badge: val },
                          }));
                        }}
                        className="w-full px-3 py-2 text-xs rounded-xl bg-slate-50 border border-slate-300 focus:border-orange-500 focus:ring-2 focus:ring-orange-500/20 outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Special Offer / Discount Pill
                      </label>
                      <input
                        type="text"
                        value={db.authAd.offerBadge}
                        onChange={(e) => {
                          const val = e.target.value;
                          onUpdateDb((prev) => ({
                            ...prev,
                            authAd: { ...prev.authAd, offerBadge: val },
                          }));
                        }}
                        className="w-full px-3 py-2 text-xs rounded-xl bg-slate-50 border border-slate-300 focus:border-orange-500 focus:ring-2 focus:ring-orange-500/20 outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Main Compelling Headline
                    </label>
                    <input
                      type="text"
                      value={db.authAd.headline}
                      onChange={(e) => {
                        const val = e.target.value;
                        onUpdateDb((prev) => ({
                          ...prev,
                          authAd: { ...prev.authAd, headline: val },
                        }));
                      }}
                      className="w-full px-3 py-2 text-xs font-bold rounded-xl bg-slate-50 border border-slate-300 focus:border-orange-500 focus:ring-2 focus:ring-orange-500/20 outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Supporting Subtitle / Value Proposition
                    </label>
                    <textarea
                      rows={2}
                      value={db.authAd.subHeadline}
                      onChange={(e) => {
                        const val = e.target.value;
                        onUpdateDb((prev) => ({
                          ...prev,
                          authAd: { ...prev.authAd, subHeadline: val },
                        }));
                      }}
                      className="w-full px-3 py-2 text-xs rounded-xl bg-slate-50 border border-slate-300 focus:border-orange-500 focus:ring-2 focus:ring-orange-500/20 outline-none"
                    />
                  </div>
                </div>

                {/* 2. Logo & Visual Style */}
                <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-sm space-y-4">
                  <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                    <Palette className="w-4 h-4 text-orange-600" />
                    Logo Showcase & Aesthetic Theme
                  </h3>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Show Glowing Logo
                      </label>
                      <select
                        value={db.authAd.showLogo ? 'yes' : 'no'}
                        onChange={(e) => {
                          const showLogo = e.target.value === 'yes';
                          onUpdateDb((prev) => ({
                            ...prev,
                            authAd: { ...prev.authAd, showLogo },
                          }));
                        }}
                        className="w-full px-3 py-2 text-xs rounded-xl bg-slate-50 border border-slate-300 outline-none"
                      >
                        <option value="yes">Enabled (Showcase Logo)</option>
                        <option value="no">Disabled</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Logo Dimension (px)
                      </label>
                      <input
                        type="number"
                        min={48}
                        max={120}
                        value={db.authAd.logoSize || 76}
                        onChange={(e) => {
                          const logoSize = Number(e.target.value) || 76;
                          onUpdateDb((prev) => ({
                            ...prev,
                            authAd: { ...prev.authAd, logoSize },
                          }));
                        }}
                        className="w-full px-3 py-2 text-xs rounded-xl bg-slate-50 border border-slate-300 outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Background Gradient Preset
                      </label>
                      <select
                        value={db.authAd.bgGradientStyle}
                        onChange={(e) => {
                          const bgGradientStyle = e.target.value as any;
                          onUpdateDb((prev) => ({
                            ...prev,
                            authAd: { ...prev.authAd, bgGradientStyle },
                          }));
                        }}
                        className="w-full px-3 py-2 text-xs rounded-xl bg-slate-50 border border-slate-300 outline-none"
                      >
                        <option value="cyber-sunset">Cyber Sunset (Orange + Purple)</option>
                        <option value="emerald-aurora">Emerald Aurora (Teal + Green)</option>
                        <option value="fire-glow">Fire Glow (Rose + Orange)</option>
                        <option value="deep-glass">Deep Sci-Fi Glass (Slate + Violet)</option>
                        <option value="midnight-gold">Midnight Luxury Gold</option>
                      </select>
                    </div>
                  </div>
                </div>

                {/* 3. Feature Highlights Manager */}
                <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-sm space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                      <Layers className="w-4 h-4 text-orange-600" />
                      Ad Feature Perks List ({db.authAd.features.length})
                    </h3>
                    <button
                      type="button"
                      onClick={() => {
                        const newFeat: AuthAdFeature = {
                          icon: 'Sparkles',
                          title: 'New AI Capability',
                          desc: 'High speed generation and automated creative enhancements.',
                          highlight: false,
                        };
                        onUpdateDb((prev) => ({
                          ...prev,
                          authAd: {
                            ...prev.authAd,
                            features: [...prev.authAd.features, newFeat],
                          },
                        }));
                        showToast('New perk added to Auth Ad banner', 's');
                      }}
                      className="py-1 px-3 rounded-lg bg-orange-100 hover:bg-orange-200 text-orange-800 text-xs font-bold flex items-center gap-1 transition"
                    >
                      <Plus className="w-3 h-3" /> Add Perk
                    </button>
                  </div>

                  <div className="space-y-3">
                    {db.authAd.features.map((feat, idx) => (
                      <div key={idx} className="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-2 flex-1">
                            <input
                              type="text"
                              value={feat.icon}
                              onChange={(e) => {
                                const val = e.target.value;
                                onUpdateDb((prev) => {
                                  const copy = [...prev.authAd.features];
                                  copy[idx] = { ...copy[idx], icon: val };
                                  return { ...prev, authAd: { ...prev.authAd, features: copy } };
                                });
                              }}
                              placeholder="Icon name (e.g. Video)"
                              className="w-24 px-2 py-1 text-xs rounded bg-white border border-slate-300"
                            />
                            <input
                              type="text"
                              value={feat.title}
                              onChange={(e) => {
                                const val = e.target.value;
                                onUpdateDb((prev) => {
                                  const copy = [...prev.authAd.features];
                                  copy[idx] = { ...copy[idx], title: val };
                                  return { ...prev, authAd: { ...prev.authAd, features: copy } };
                                });
                              }}
                              placeholder="Title"
                              className="flex-1 px-2 py-1 text-xs font-bold rounded bg-white border border-slate-300"
                            />
                          </div>
                          <div className="flex items-center gap-2">
                            <label className="text-[11px] font-semibold text-slate-600 flex items-center gap-1 cursor-pointer">
                              <input
                                type="checkbox"
                                checked={!!feat.highlight}
                                onChange={(e) => {
                                  const checked = e.target.checked;
                                  onUpdateDb((prev) => {
                                    const copy = [...prev.authAd.features];
                                    copy[idx] = { ...copy[idx], highlight: checked };
                                    return { ...prev, authAd: { ...prev.authAd, features: copy } };
                                  });
                                }}
                              />
                              Highlight
                            </label>
                            <button
                              type="button"
                              onClick={() => {
                                onUpdateDb((prev) => ({
                                  ...prev,
                                  authAd: {
                                    ...prev.authAd,
                                    features: prev.authAd.features.filter((_, i) => i !== idx),
                                  },
                                }));
                              }}
                              className="p-1 text-rose-500 hover:text-rose-700"
                              title="Delete"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                        <input
                          type="text"
                          value={feat.desc}
                          onChange={(e) => {
                            const val = e.target.value;
                            onUpdateDb((prev) => {
                              const copy = [...prev.authAd.features];
                              copy[idx] = { ...copy[idx], desc: val };
                              return { ...prev, authAd: { ...prev.authAd, features: copy } };
                            });
                          }}
                          placeholder="Description"
                          className="w-full px-2 py-1 text-xs rounded bg-white border border-slate-300"
                        />
                      </div>
                    ))}
                  </div>
                </div>

                {/* 4. Stats & Testimonial */}
                <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-sm space-y-4">
                  <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                    <Star className="w-4 h-4 text-orange-600" />
                    Social Proof & Key Statistics
                  </h3>

                  <div className="grid grid-cols-3 gap-2">
                    {db.authAd.stats.map((st, idx) => (
                      <div key={idx} className="p-2 rounded-xl bg-slate-50 border border-slate-200">
                        <label className="text-[10px] font-bold text-slate-500 uppercase block mb-1">
                          Stat #{idx + 1}
                        </label>
                        <input
                          type="text"
                          value={st.value}
                          onChange={(e) => {
                            const val = e.target.value;
                            onUpdateDb((prev) => {
                              const copy = [...prev.authAd.stats];
                              copy[idx] = { ...copy[idx], value: val };
                              return { ...prev, authAd: { ...prev.authAd, stats: copy } };
                            });
                          }}
                          placeholder="Value (e.g. 50K+)"
                          className="w-full px-2 py-1 text-xs font-bold rounded bg-white border border-slate-300 mb-1"
                        />
                        <input
                          type="text"
                          value={st.label}
                          onChange={(e) => {
                            const val = e.target.value;
                            onUpdateDb((prev) => {
                              const copy = [...prev.authAd.stats];
                              copy[idx] = { ...copy[idx], label: val };
                              return { ...prev, authAd: { ...prev.authAd, stats: copy } };
                            });
                          }}
                          placeholder="Label"
                          className="w-full px-2 py-1 text-[11px] rounded bg-white border border-slate-300"
                        />
                      </div>
                    ))}
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Customer Quote / Testimonial
                    </label>
                    <textarea
                      rows={2}
                      value={db.authAd.testimonialQuote}
                      onChange={(e) => {
                        const val = e.target.value;
                        onUpdateDb((prev) => ({
                          ...prev,
                          authAd: { ...prev.authAd, testimonialQuote: val },
                        }));
                      }}
                      className="w-full px-3 py-2 text-xs rounded-xl bg-slate-50 border border-slate-300 outline-none"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Author Name
                      </label>
                      <input
                        type="text"
                        value={db.authAd.testimonialAuthor}
                        onChange={(e) => {
                          const val = e.target.value;
                          onUpdateDb((prev) => ({
                            ...prev,
                            authAd: { ...prev.authAd, testimonialAuthor: val },
                          }));
                        }}
                        className="w-full px-3 py-2 text-xs rounded-xl bg-slate-50 border border-slate-300 outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Author Role / Organization
                      </label>
                      <input
                        type="text"
                        value={db.authAd.testimonialRole}
                        onChange={(e) => {
                          const val = e.target.value;
                          onUpdateDb((prev) => ({
                            ...prev,
                            authAd: { ...prev.authAd, testimonialRole: val },
                          }));
                        }}
                        className="w-full px-3 py-2 text-xs rounded-xl bg-slate-50 border border-slate-300 outline-none"
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* Live Preview Column (5 cols) */}
              <div className="lg:col-span-5 space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
                    <Eye className="w-3.5 h-3.5 text-orange-500" /> Live Interactive Preview
                  </h3>
                  <span className="text-[10px] text-emerald-600 font-mono font-bold bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                    REALTIME SYNC
                  </span>
                </div>

                {/* Embedded live modal renderer */}
                <div className="rounded-3xl border-2 border-orange-400/50 shadow-xl overflow-hidden bg-slate-950 p-1">
                  <AuthModal
                    isOpen={true}
                    isEmbeddedView={true}
                    onClose={() => {}}
                    db={db}
                    onLoginSuccess={() => showToast('Login successful test', 's')}
                    onAdminLoginSuccess={() => showToast('Admin access test', 's')}
                    onRegisterUser={() => {}}
                    showToast={showToast}
                    onOpenPricing={onOpenPricing}
                  />
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB: FOOTER & CONTACT MANAGER (فروٹر و رابطہ کنٹرول) */}
        {activeTab === 'footer' && (
          <FooterEditor
            db={db}
            onUpdateDb={onUpdateDb}
            showToast={showToast}
          />
        )}

        {/* OLD FOOTER INNER */}
        {false && activeTab === 'footer' && (
          <div className="space-y-6 max-w-6xl">
            {/* Header Banner */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-5 rounded-2xl bg-gradient-to-r from-emerald-600 to-teal-700 text-white shadow-lg">
              <div>
                <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-white/20 text-[10px] font-bold uppercase tracking-wider mb-1">
                  <Share2 className="w-3 h-3" /> All Pages Footer & Communication Suite
                </div>
                <h2 className="text-xl sm:text-2xl font-black font-['Outfit']">
                  Footer & Contact Manager (فروٹر کنٹرول)
                </h2>
                <p className="text-xs sm:text-sm text-emerald-100 mt-0.5">
                  Control all footer elements rendered at the bottom of the dashboard and every page: Phone, Gmail/Email, Website URL, Studio Location, Hours, Social Media Networks (YouTube, TikTok, Facebook, Instagram, Twitter/X, WhatsApp, etc.), and Visibility Toggles.
                </p>
              </div>
            </div>

            {/* Main Form Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* CARD 1: Direct Contact & Headquarters */}
              <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-sm space-y-4">
                <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                  <div className="flex items-center gap-2">
                    <div className="p-2 rounded-xl bg-emerald-100 text-emerald-700">
                      <Phone className="w-4 h-4" />
                    </div>
                    <div>
                      <h3 className="text-sm font-bold text-slate-900">Direct Contact & Studio Address</h3>
                      <p className="text-[11px] text-slate-500">Contact details displayed across all footer instances</p>
                    </div>
                  </div>
                </div>

                <div className="space-y-3 text-xs">
                  <div>
                    <label className="block font-bold text-slate-700 mb-1 flex items-center gap-1.5">
                      <Phone className="w-3.5 h-3.5 text-emerald-600" />
                      <span>Contact Phone Number / WhatsApp</span>
                    </label>
                    <input
                      type="text"
                      value={db.footer?.phone || ''}
                      onChange={(e) => {
                        const phone = e.target.value;
                        onUpdateDb((prev) => ({
                          ...prev,
                          footer: { ...prev.footer, phone },
                        }));
                      }}
                      placeholder="+92 300 1234567 or +1 (800) 555-0199"
                      className="w-full px-3.5 py-2 rounded-xl bg-slate-50 border border-slate-300 focus:border-emerald-500 focus:bg-white font-medium"
                    />
                  </div>

                  <div>
                    <label className="block font-bold text-slate-700 mb-1 flex items-center gap-1.5">
                      <Mail className="w-3.5 h-3.5 text-rose-600" />
                      <span>Official Gmail / Support Email</span>
                    </label>
                    <input
                      type="email"
                      value={db.footer?.email || ''}
                      onChange={(e) => {
                        const email = e.target.value;
                        onUpdateDb((prev) => ({
                          ...prev,
                          footer: { ...prev.footer, email },
                          settings: { ...prev.settings, email },
                        }));
                      }}
                      placeholder="naeemazam732@gmail.com"
                      className="w-full px-3.5 py-2 rounded-xl bg-slate-50 border border-slate-300 focus:border-rose-500 focus:bg-white font-medium"
                    />
                  </div>

                  <div>
                    <label className="block font-bold text-slate-700 mb-1 flex items-center gap-1.5">
                      <Globe className="w-3.5 h-3.5 text-blue-600" />
                      <span>Official Website URL</span>
                    </label>
                    <input
                      type="url"
                      value={db.footer?.website || ''}
                      onChange={(e) => {
                        const website = e.target.value;
                        onUpdateDb((prev) => ({
                          ...prev,
                          footer: { ...prev.footer, website },
                        }));
                      }}
                      placeholder="https://aimasterhub.com"
                      className="w-full px-3.5 py-2 rounded-xl bg-slate-50 border border-slate-300 focus:border-blue-500 focus:bg-white font-medium"
                    />
                  </div>

                  <div>
                    <label className="block font-bold text-slate-700 mb-1 flex items-center gap-1.5">
                      <MapPin className="w-3.5 h-3.5 text-amber-600" />
                      <span>Studio Headquarters / Physical Address</span>
                    </label>
                    <input
                      type="text"
                      value={db.footer?.address || ''}
                      onChange={(e) => {
                        const address = e.target.value;
                        onUpdateDb((prev) => ({
                          ...prev,
                          footer: { ...prev.footer, address },
                        }));
                      }}
                      placeholder="Silicon Valley Innovation Hub, Creative Suite 400, San Francisco, CA"
                      className="w-full px-3.5 py-2 rounded-xl bg-slate-50 border border-slate-300 focus:border-amber-500 focus:bg-white font-medium"
                    />
                  </div>

                  <div>
                    <label className="block font-bold text-slate-700 mb-1 flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5 text-purple-600" />
                      <span>Support Availability & Working Hours</span>
                    </label>
                    <input
                      type="text"
                      value={db.footer?.hours || ''}
                      onChange={(e) => {
                        const hours = e.target.value;
                        onUpdateDb((prev) => ({
                          ...prev,
                          footer: { ...prev.footer, hours },
                        }));
                      }}
                      placeholder="24/7 Cloud AI GPU Processing & Support"
                      className="w-full px-3.5 py-2 rounded-xl bg-slate-50 border border-slate-300 focus:border-purple-500 focus:bg-white font-medium"
                    />
                  </div>
                </div>
              </div>

              {/* CARD 2: Brand Copy & Tagline */}
              <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-sm space-y-4">
                <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                  <div className="flex items-center gap-2">
                    <div className="p-2 rounded-xl bg-orange-100 text-orange-700">
                      <Sparkles className="w-4 h-4" />
                    </div>
                    <div>
                      <h3 className="text-sm font-bold text-slate-900">Brand Identity & Copywriting</h3>
                      <p className="text-[11px] text-slate-500">Taglines, badges, about summary and legal notice</p>
                    </div>
                  </div>
                </div>

                <div className="space-y-3 text-xs">
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">
                      Footer Badge / Header Highlight Tagline
                    </label>
                    <input
                      type="text"
                      value={db.footer?.badge || ''}
                      onChange={(e) => {
                        const badge = e.target.value;
                        onUpdateDb((prev) => ({
                          ...prev,
                          footer: { ...prev.footer, badge },
                        }));
                      }}
                      placeholder="⚡ Powered by Advanced Generative AI Neural Engines"
                      className="w-full px-3.5 py-2 rounded-xl bg-slate-50 border border-slate-300 focus:border-orange-500 focus:bg-white font-medium"
                    />
                  </div>

                  <div>
                    <label className="block font-bold text-slate-700 mb-1">
                      About Studio / Footer Description
                    </label>
                    <textarea
                      rows={3}
                      value={db.footer?.about || ''}
                      onChange={(e) => {
                        const about = e.target.value;
                        onUpdateDb((prev) => ({
                          ...prev,
                          footer: { ...prev.footer, about },
                        }));
                      }}
                      placeholder="Describe your studio services and mission..."
                      className="w-full px-3.5 py-2 rounded-xl bg-slate-50 border border-slate-300 focus:border-orange-500 focus:bg-white font-medium leading-relaxed"
                    />
                  </div>

                  <div>
                    <label className="block font-bold text-slate-700 mb-1">
                      Copyright & Legal Notice
                    </label>
                    <input
                      type="text"
                      value={db.footer?.copyright || ''}
                      onChange={(e) => {
                        const copyright = e.target.value;
                        onUpdateDb((prev) => ({
                          ...prev,
                          footer: { ...prev.footer, copyright },
                          settings: { ...prev.settings, footer: copyright },
                        }));
                      }}
                      placeholder="© 2026 AI Master Hub. All Rights Reserved."
                      className="w-full px-3.5 py-2 rounded-xl bg-slate-50 border border-slate-300 focus:border-orange-500 focus:bg-white font-medium"
                    />
                  </div>

                  {/* Section Visibility Controls */}
                  <div className="pt-2 border-t border-slate-100">
                    <label className="block font-bold text-slate-700 mb-2">
                      Footer Component Toggles
                    </label>
                    <div className="grid grid-cols-2 gap-2 text-xs">
                      <label className="flex items-center gap-2 p-2 rounded-xl bg-slate-50 border border-slate-200 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={db.footer?.visibility?.showSocials ?? true}
                          onChange={(e) => {
                            const val = e.target.checked;
                            onUpdateDb((prev) => ({
                              ...prev,
                              footer: {
                                ...prev.footer,
                                visibility: { ...prev.footer.visibility, showSocials: val },
                              },
                            }));
                          }}
                          className="rounded text-emerald-600"
                        />
                        <span className="font-semibold text-slate-700">Social Badges</span>
                      </label>

                      <label className="flex items-center gap-2 p-2 rounded-xl bg-slate-50 border border-slate-200 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={db.footer?.visibility?.showContact ?? true}
                          onChange={(e) => {
                            const val = e.target.checked;
                            onUpdateDb((prev) => ({
                              ...prev,
                              footer: {
                                ...prev.footer,
                                visibility: { ...prev.footer.visibility, showContact: val },
                              },
                            }));
                          }}
                          className="rounded text-emerald-600"
                        />
                        <span className="font-semibold text-slate-700">Contact Block</span>
                      </label>

                      <label className="flex items-center gap-2 p-2 rounded-xl bg-slate-50 border border-slate-200 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={db.footer?.visibility?.showNewsletter ?? true}
                          onChange={(e) => {
                            const val = e.target.checked;
                            onUpdateDb((prev) => ({
                              ...prev,
                              footer: {
                                ...prev.footer,
                                visibility: { ...prev.footer.visibility, showNewsletter: val },
                              },
                            }));
                          }}
                          className="rounded text-emerald-600"
                        />
                        <span className="font-semibold text-slate-700">Newsletter Box</span>
                      </label>

                      <label className="flex items-center gap-2 p-2 rounded-xl bg-slate-50 border border-slate-200 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={db.footer?.visibility?.showAdminButton ?? true}
                          onChange={(e) => {
                            const val = e.target.checked;
                            onUpdateDb((prev) => ({
                              ...prev,
                              footer: {
                                ...prev.footer,
                                visibility: { ...prev.footer.visibility, showAdminButton: val },
                              },
                            }));
                          }}
                          className="rounded text-emerald-600"
                        />
                        <span className="font-semibold text-slate-700">Admin Suite Button</span>
                      </label>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* CARD 3: Complete Social Media Networks Suite */}
            <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-sm space-y-4">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <div className="flex items-center gap-2">
                  <div className="p-2 rounded-xl bg-blue-100 text-blue-700">
                    <Share2 className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-slate-900">Social Media & Community Channels</h3>
                    <p className="text-[11px] text-slate-500">Enter links for YouTube, TikTok, Facebook, Instagram, Twitter/X, WhatsApp, etc.</p>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 text-xs">
                {/* YouTube */}
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-1">
                  <label className="font-bold text-slate-800 flex items-center gap-1.5">
                    <span className="text-red-600 font-black">▶</span> YouTube Channel
                  </label>
                  <input
                    type="url"
                    value={db.footer?.social?.youtube || ''}
                    onChange={(e) => {
                      const youtube = e.target.value;
                      onUpdateDb((prev) => ({
                        ...prev,
                        footer: {
                          ...prev.footer,
                          social: { ...prev.footer.social, youtube },
                        },
                        site: {
                          ...prev.site,
                          social: { ...prev.site.social, youtube },
                        },
                      }));
                    }}
                    placeholder="https://youtube.com/@channel"
                    className="w-full px-2.5 py-1.5 rounded-lg bg-white border border-slate-300 text-xs"
                  />
                </div>

                {/* TikTok */}
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-1">
                  <label className="font-bold text-slate-800 flex items-center gap-1.5">
                    <span className="text-slate-900 font-black">♬</span> TikTok Profile
                  </label>
                  <input
                    type="url"
                    value={db.footer?.social?.tiktok || ''}
                    onChange={(e) => {
                      const tiktok = e.target.value;
                      onUpdateDb((prev) => ({
                        ...prev,
                        footer: {
                          ...prev.footer,
                          social: { ...prev.footer.social, tiktok },
                        },
                        site: {
                          ...prev.site,
                          social: { ...prev.site.social, tiktok },
                        },
                      }));
                    }}
                    placeholder="https://tiktok.com/@creator"
                    className="w-full px-2.5 py-1.5 rounded-lg bg-white border border-slate-300 text-xs"
                  />
                </div>

                {/* Facebook */}
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-1">
                  <label className="font-bold text-slate-800 flex items-center gap-1.5">
                    <span className="text-blue-600 font-black">f</span> Facebook Page
                  </label>
                  <input
                    type="url"
                    value={db.footer?.social?.facebook || ''}
                    onChange={(e) => {
                      const facebook = e.target.value;
                      onUpdateDb((prev) => ({
                        ...prev,
                        footer: {
                          ...prev.footer,
                          social: { ...prev.footer.social, facebook },
                        },
                        site: {
                          ...prev.site,
                          social: { ...prev.site.social, facebook },
                        },
                      }));
                    }}
                    placeholder="https://facebook.com/page"
                    className="w-full px-2.5 py-1.5 rounded-lg bg-white border border-slate-300 text-xs"
                  />
                </div>

                {/* Instagram */}
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-1">
                  <label className="font-bold text-slate-800 flex items-center gap-1.5">
                    <span className="text-rose-500 font-black">📸</span> Instagram Handle
                  </label>
                  <input
                    type="url"
                    value={db.footer?.social?.instagram || ''}
                    onChange={(e) => {
                      const instagram = e.target.value;
                      onUpdateDb((prev) => ({
                        ...prev,
                        footer: {
                          ...prev.footer,
                          social: { ...prev.footer.social, instagram },
                        },
                        site: {
                          ...prev.site,
                          social: { ...prev.site.social, instagram },
                        },
                      }));
                    }}
                    placeholder="https://instagram.com/profile"
                    className="w-full px-2.5 py-1.5 rounded-lg bg-white border border-slate-300 text-xs"
                  />
                </div>

                {/* Twitter / X */}
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-1">
                  <label className="font-bold text-slate-800 flex items-center gap-1.5">
                    <span className="text-slate-900 font-black">𝕏</span> Twitter / X
                  </label>
                  <input
                    type="url"
                    value={db.footer?.social?.twitter || ''}
                    onChange={(e) => {
                      const twitter = e.target.value;
                      onUpdateDb((prev) => ({
                        ...prev,
                        footer: {
                          ...prev.footer,
                          social: { ...prev.footer.social, twitter },
                        },
                      }));
                    }}
                    placeholder="https://twitter.com/handle"
                    className="w-full px-2.5 py-1.5 rounded-lg bg-white border border-slate-300 text-xs"
                  />
                </div>

                {/* LinkedIn */}
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-1">
                  <label className="font-bold text-slate-800 flex items-center gap-1.5">
                    <span className="text-blue-700 font-black">in</span> LinkedIn
                  </label>
                  <input
                    type="url"
                    value={db.footer?.social?.linkedin || ''}
                    onChange={(e) => {
                      const linkedin = e.target.value;
                      onUpdateDb((prev) => ({
                        ...prev,
                        footer: {
                          ...prev.footer,
                          social: { ...prev.footer.social, linkedin },
                        },
                      }));
                    }}
                    placeholder="https://linkedin.com/company/profile"
                    className="w-full px-2.5 py-1.5 rounded-lg bg-white border border-slate-300 text-xs"
                  />
                </div>

                {/* WhatsApp */}
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-1">
                  <label className="font-bold text-slate-800 flex items-center gap-1.5">
                    <span className="text-emerald-600 font-black">💬</span> WhatsApp Chat
                  </label>
                  <input
                    type="url"
                    value={db.footer?.social?.whatsapp || ''}
                    onChange={(e) => {
                      const whatsapp = e.target.value;
                      onUpdateDb((prev) => ({
                        ...prev,
                        footer: {
                          ...prev.footer,
                          social: { ...prev.footer.social, whatsapp },
                        },
                      }));
                    }}
                    placeholder="https://wa.me/923001234567"
                    className="w-full px-2.5 py-1.5 rounded-lg bg-white border border-slate-300 text-xs"
                  />
                </div>

                {/* Telegram */}
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-1">
                  <label className="font-bold text-slate-800 flex items-center gap-1.5">
                    <span className="text-sky-500 font-black">✈</span> Telegram Channel
                  </label>
                  <input
                    type="url"
                    value={db.footer?.social?.telegram || ''}
                    onChange={(e) => {
                      const telegram = e.target.value;
                      onUpdateDb((prev) => ({
                        ...prev,
                        footer: {
                          ...prev.footer,
                          social: { ...prev.footer.social, telegram },
                        },
                      }));
                    }}
                    placeholder="https://t.me/channel"
                    className="w-full px-2.5 py-1.5 rounded-lg bg-white border border-slate-300 text-xs"
                  />
                </div>

                {/* Discord */}
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-1">
                  <label className="font-bold text-slate-800 flex items-center gap-1.5">
                    <span className="text-indigo-600 font-black">🎮</span> Discord Server
                  </label>
                  <input
                    type="url"
                    value={db.footer?.social?.discord || ''}
                    onChange={(e) => {
                      const discord = e.target.value;
                      onUpdateDb((prev) => ({
                        ...prev,
                        footer: {
                          ...prev.footer,
                          social: { ...prev.footer.social, discord },
                        },
                      }));
                    }}
                    placeholder="https://discord.gg/community"
                    className="w-full px-2.5 py-1.5 rounded-lg bg-white border border-slate-300 text-xs"
                  />
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB: VISUAL APPEARANCE, BACKGROUNDS & GLASS FX (بیک گراؤنڈ، گلاس اور ڈیزائن کنٹرول) */}
        {activeTab === 'theme-design' && (
          <div className="space-y-6 max-w-6xl">
            {/* Header Banner */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-5 rounded-2xl bg-gradient-to-r from-purple-600 via-indigo-600 to-purple-800 text-white shadow-lg">
              <div>
                <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-white/20 text-[10px] font-bold uppercase tracking-wider mb-1">
                  <Palette className="w-3 h-3" /> Full-Site Visual Experience Studio
                </div>
                <h2 className="text-xl sm:text-2xl font-black font-['Outfit']">
                  Appearance, Backgrounds & Glass FX (ڈیزائن کنٹرول)
                </h2>
                <p className="text-xs sm:text-sm text-purple-100 mt-0.5">
                  Configure atmospheric wallpapers, gradient meshes, glass card blur, transparency, card border glow, and main brand accent colors with live real-time updates.
                </p>
              </div>
            </div>

            {/* SECTION 1: 1-Click Curated Background Presets */}
            <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-sm space-y-4">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <div className="flex items-center gap-2">
                  <div className="p-2 rounded-xl bg-purple-100 text-purple-700">
                    <Wand2 className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-slate-900">Curated Atmospheric Background Presets</h3>
                    <p className="text-[11px] text-slate-500">1-Click instant atmosphere transformations for your entire application</p>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {[
                  {
                    id: 'warm-sunset',
                    name: 'Warm Sunset',
                    desc: 'Amber, Peach & Rose',
                    from: '#fef3c7',
                    via: '#f0fdf4',
                    to: '#fff7ed',
                    angle: 135,
                    primary: '#f97316',
                    secondary: '#059669',
                  },
                  {
                    id: 'emerald-aurora',
                    name: 'Emerald Aurora',
                    desc: 'Mint Jade & Forest Glow',
                    from: '#ecfdf5',
                    via: '#d1fae5',
                    to: '#f0fdf4',
                    angle: 135,
                    primary: '#059669',
                    secondary: '#0284c7',
                  },
                  {
                    id: 'cyberpunk-neon',
                    name: 'Cyberpunk Neon',
                    desc: 'Electric Violet & Magenta',
                    from: '#fdf4ff',
                    via: '#fae8ff',
                    to: '#ede9fe',
                    angle: 145,
                    primary: '#9333ea',
                    secondary: '#e11d48',
                  },
                  {
                    id: 'midnight-nebula',
                    name: 'Midnight Nebula',
                    desc: 'Cosmic Slate & Twilight',
                    from: '#f1f5f9',
                    via: '#e2e8f0',
                    to: '#f8fafc',
                    angle: 135,
                    primary: '#2563eb',
                    secondary: '#7c3aed',
                  },
                  {
                    id: 'royal-amethyst',
                    name: 'Royal Amethyst',
                    desc: 'Regal Lavender & Velvet',
                    from: '#faf5ff',
                    via: '#f3e8ff',
                    to: '#fdf2f8',
                    angle: 120,
                    primary: '#7e22ce',
                    secondary: '#ec4899',
                  },
                  {
                    id: 'classic-glass',
                    name: 'Classic Glass',
                    desc: 'Frost Crystal & Ice',
                    from: '#ffffff',
                    via: '#f8fafc',
                    to: '#f1f5f9',
                    angle: 135,
                    primary: '#f97316',
                    secondary: '#059669',
                  },
                  {
                    id: 'deep-twilight',
                    name: 'Deep Twilight',
                    desc: 'Dark Mode Slate',
                    from: '#0f172a',
                    via: '#1e293b',
                    to: '#020617',
                    angle: 135,
                    primary: '#f97316',
                    secondary: '#10b981',
                  },
                  {
                    id: 'clean-minimal',
                    name: 'Clean Minimal',
                    desc: 'Studio Porcelain Pearl',
                    from: '#fbfbfa',
                    via: '#f5f5f4',
                    to: '#fafaf9',
                    angle: 180,
                    primary: '#ea580c',
                    secondary: '#0d9488',
                  },
                ].map((preset) => {
                  const isSelected = db.themeDesign?.bgPreset === preset.id;
                  return (
                    <div
                      key={preset.id}
                      onClick={() => {
                        onUpdateDb((prev) => ({
                          ...prev,
                          themeDesign: {
                            ...prev.themeDesign,
                            bgPreset: preset.id as any,
                            bgGradientFrom: preset.from,
                            bgGradientVia: preset.via,
                            bgGradientTo: preset.to,
                            bgAngle: preset.angle,
                            primaryColor: preset.primary,
                            secondaryColor: preset.secondary,
                          },
                          theme: {
                            primary: preset.primary,
                            secondary: preset.secondary,
                          },
                        }));
                        showToast(`Theme preset applied: ${preset.name}`, 's');
                      }}
                      className={`p-3 rounded-2xl border-2 cursor-pointer transition-all duration-200 text-left relative overflow-hidden group hover:scale-[1.02] ${
                        isSelected
                          ? 'border-purple-600 ring-2 ring-purple-500/20 shadow-md'
                          : 'border-slate-200 hover:border-purple-300'
                      }`}
                    >
                      {/* Swatch Preview Bar */}
                      <div
                        className="w-full h-12 rounded-xl mb-2.5 shadow-inner border border-black/10 flex items-center justify-center relative overflow-hidden"
                        style={{
                          background: `linear-gradient(${preset.angle}deg, ${preset.from}, ${preset.via}, ${preset.to})`,
                        }}
                      >
                        <div
                          className="px-2 py-0.5 rounded-full text-[9px] font-bold shadow-xs text-white"
                          style={{ backgroundColor: preset.primary }}
                        >
                          Accent
                        </div>
                      </div>

                      <div className="flex items-center justify-between">
                        <span className="font-extrabold text-xs text-slate-900 block font-['Outfit']">
                          {preset.name}
                        </span>
                        {isSelected && (
                          <span className="flex h-4 w-4 items-center justify-center rounded-full bg-purple-600 text-white text-[9px]">
                            ✓
                          </span>
                        )}
                      </div>
                      <span className="text-[10px] text-slate-500 block leading-tight mt-0.5">
                        {preset.desc}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* SECTION 2 & 3: Custom Gradient Studio + Glassmorphism Controls */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Custom Gradient Studio */}
              <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-sm space-y-4">
                <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                  <div className="flex items-center gap-2">
                    <div className="p-2 rounded-xl bg-orange-100 text-orange-700">
                      <Paintbrush className="w-4 h-4" />
                    </div>
                    <div>
                      <h3 className="text-sm font-bold text-slate-900">Custom Gradient & Angle Studio</h3>
                      <p className="text-[11px] text-slate-500">Fine-tune custom gradient angles and color stops</p>
                    </div>
                  </div>
                </div>

                <div className="space-y-3.5 text-xs">
                  {/* Angle slider */}
                  <div>
                    <div className="flex justify-between font-bold text-slate-700 mb-1">
                      <span>Gradient Angle</span>
                      <span className="font-mono text-purple-600">{db.themeDesign?.bgAngle ?? 135}°</span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={360}
                      step={5}
                      value={db.themeDesign?.bgAngle ?? 135}
                      onChange={(e) => {
                        const bgAngle = Number(e.target.value);
                        onUpdateDb((prev) => ({
                          ...prev,
                          themeDesign: { ...prev.themeDesign, bgAngle, bgPreset: 'custom' },
                        }));
                      }}
                      className="w-full accent-purple-600"
                    />
                  </div>

                  {/* Gradient From, Via, To Pickers */}
                  <div className="grid grid-cols-3 gap-2">
                    <div>
                      <label className="block font-bold text-slate-700 mb-1">Start Color</label>
                      <div className="flex items-center gap-1.5 p-1.5 rounded-xl bg-slate-50 border border-slate-200">
                        <input
                          type="color"
                          value={db.themeDesign?.bgGradientFrom || '#fef3c7'}
                          onChange={(e) => {
                            const bgGradientFrom = e.target.value;
                            onUpdateDb((prev) => ({
                              ...prev,
                              themeDesign: { ...prev.themeDesign, bgGradientFrom, bgPreset: 'custom' },
                            }));
                          }}
                          className="w-7 h-7 rounded-lg cursor-pointer border-0 p-0"
                        />
                        <span className="font-mono text-[10px] text-slate-700 uppercase">
                          {db.themeDesign?.bgGradientFrom || '#fef3c7'}
                        </span>
                      </div>
                    </div>

                    <div>
                      <label className="block font-bold text-slate-700 mb-1">Mid / Via</label>
                      <div className="flex items-center gap-1.5 p-1.5 rounded-xl bg-slate-50 border border-slate-200">
                        <input
                          type="color"
                          value={db.themeDesign?.bgGradientVia || '#f0fdf4'}
                          onChange={(e) => {
                            const bgGradientVia = e.target.value;
                            onUpdateDb((prev) => ({
                              ...prev,
                              themeDesign: { ...prev.themeDesign, bgGradientVia, bgPreset: 'custom' },
                            }));
                          }}
                          className="w-7 h-7 rounded-lg cursor-pointer border-0 p-0"
                        />
                        <span className="font-mono text-[10px] text-slate-700 uppercase">
                          {db.themeDesign?.bgGradientVia || '#f0fdf4'}
                        </span>
                      </div>
                    </div>

                    <div>
                      <label className="block font-bold text-slate-700 mb-1">End Color</label>
                      <div className="flex items-center gap-1.5 p-1.5 rounded-xl bg-slate-50 border border-slate-200">
                        <input
                          type="color"
                          value={db.themeDesign?.bgGradientTo || '#fff7ed'}
                          onChange={(e) => {
                            const bgGradientTo = e.target.value;
                            onUpdateDb((prev) => ({
                              ...prev,
                              themeDesign: { ...prev.themeDesign, bgGradientTo, bgPreset: 'custom' },
                            }));
                          }}
                          className="w-7 h-7 rounded-lg cursor-pointer border-0 p-0"
                        />
                        <span className="font-mono text-[10px] text-slate-700 uppercase">
                          {db.themeDesign?.bgGradientTo || '#fff7ed'}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Atmospheric Mesh Pattern Toggle */}
                  <div className="pt-2 border-t border-slate-100 flex items-center justify-between">
                    <div>
                      <span className="font-bold text-slate-800 block">Subtle Mesh / Texture Overlay</span>
                      <span className="text-[11px] text-slate-500">Adds micro-dot depth to the page background</span>
                    </div>
                    <input
                      type="checkbox"
                      checked={db.themeDesign?.bgMeshPattern ?? true}
                      onChange={(e) => {
                        const bgMeshPattern = e.target.checked;
                        onUpdateDb((prev) => ({
                          ...prev,
                          themeDesign: { ...prev.themeDesign, bgMeshPattern },
                        }));
                      }}
                      className="w-4 h-4 rounded text-purple-600"
                    />
                  </div>
                </div>
              </div>

              {/* Glassmorphism & UI Card Tuning */}
              <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-sm space-y-4">
                <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                  <div className="flex items-center gap-2">
                    <div className="p-2 rounded-xl bg-indigo-100 text-indigo-700">
                      <Layers className="w-4 h-4" />
                    </div>
                    <div>
                      <h3 className="text-sm font-bold text-slate-900">Glassmorphism & Card FX</h3>
                      <p className="text-[11px] text-slate-500">Adjust glass transparency, backdrop blur, and border intensity</p>
                    </div>
                  </div>
                </div>

                <div className="space-y-3.5 text-xs">
                  {/* Glass Opacity */}
                  <div>
                    <div className="flex justify-between font-bold text-slate-700 mb-1">
                      <span>Card Transparency / Opacity</span>
                      <span className="font-mono text-indigo-600">{db.themeDesign?.glassOpacity ?? 85}%</span>
                    </div>
                    <input
                      type="range"
                      min={20}
                      max={100}
                      step={5}
                      value={db.themeDesign?.glassOpacity ?? 85}
                      onChange={(e) => {
                        const glassOpacity = Number(e.target.value);
                        onUpdateDb((prev) => ({
                          ...prev,
                          themeDesign: { ...prev.themeDesign, glassOpacity },
                        }));
                      }}
                      className="w-full accent-indigo-600"
                    />
                  </div>

                  {/* Backdrop Blur */}
                  <div>
                    <div className="flex justify-between font-bold text-slate-700 mb-1">
                      <span>Backdrop Blur Intensity</span>
                      <span className="font-mono text-indigo-600">{db.themeDesign?.glassBlur ?? 16}px</span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={32}
                      step={2}
                      value={db.themeDesign?.glassBlur ?? 16}
                      onChange={(e) => {
                        const glassBlur = Number(e.target.value);
                        onUpdateDb((prev) => ({
                          ...prev,
                          themeDesign: { ...prev.themeDesign, glassBlur },
                        }));
                      }}
                      className="w-full accent-indigo-600"
                    />
                  </div>

                  {/* Border Opacity */}
                  <div>
                    <div className="flex justify-between font-bold text-slate-700 mb-1">
                      <span>Glass Border Highlight Opacity</span>
                      <span className="font-mono text-indigo-600">{db.themeDesign?.glassBorderOpacity ?? 35}%</span>
                    </div>
                    <input
                      type="range"
                      min={5}
                      max={100}
                      step={5}
                      value={db.themeDesign?.glassBorderOpacity ?? 35}
                      onChange={(e) => {
                        const glassBorderOpacity = Number(e.target.value);
                        onUpdateDb((prev) => ({
                          ...prev,
                          themeDesign: { ...prev.themeDesign, glassBorderOpacity },
                        }));
                      }}
                      className="w-full accent-indigo-600"
                    />
                  </div>

                  {/* Main Theme Accent Colors */}
                  <div className="pt-2 border-t border-slate-100 grid grid-cols-2 gap-3">
                    <div>
                      <label className="block font-bold text-slate-700 mb-1">Primary Brand Color</label>
                      <div className="flex items-center gap-2 p-1.5 rounded-xl bg-slate-50 border border-slate-200">
                        <input
                          type="color"
                          value={db.themeDesign?.primaryColor || db.theme?.primary || '#f97316'}
                          onChange={(e) => {
                            const primaryColor = e.target.value;
                            onUpdateDb((prev) => ({
                              ...prev,
                              themeDesign: { ...prev.themeDesign, primaryColor },
                              theme: { ...prev.theme, primary: primaryColor },
                            }));
                          }}
                          className="w-7 h-7 rounded-lg cursor-pointer border-0 p-0"
                        />
                        <span className="font-mono text-xs font-bold text-slate-800 uppercase">
                          {db.themeDesign?.primaryColor || db.theme?.primary || '#f97316'}
                        </span>
                      </div>
                    </div>

                    <div>
                      <label className="block font-bold text-slate-700 mb-1">Secondary Accent Color</label>
                      <div className="flex items-center gap-2 p-1.5 rounded-xl bg-slate-50 border border-slate-200">
                        <input
                          type="color"
                          value={db.themeDesign?.secondaryColor || db.theme?.secondary || '#059669'}
                          onChange={(e) => {
                            const secondaryColor = e.target.value;
                            onUpdateDb((prev) => ({
                              ...prev,
                              themeDesign: { ...prev.themeDesign, secondaryColor },
                              theme: { ...prev.theme, secondary: secondaryColor },
                            }));
                          }}
                          className="w-7 h-7 rounded-lg cursor-pointer border-0 p-0"
                        />
                        <span className="font-mono text-xs font-bold text-slate-800 uppercase">
                          {db.themeDesign?.secondaryColor || db.theme?.secondary || '#059669'}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'dash' && (
          <div className="space-y-6 max-w-6xl">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h2 className="text-xl font-bold text-slate-900 font-['Outfit']">System Overview & Live Metrics</h2>
                <p className="text-xs text-slate-500">Live platform totals, video render statistics, revenue charts, and real-time activity stream.</p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setIsEditingDashboard(!isEditingDashboard);
                    if (!isEditingDashboard) {
                      setEditBaseUsers(db.stats.baseUsers);
                      setEditBaseVideos(db.stats.baseVideos);
                      setEditRevenue(db.stats.revenue);
                      setEditTrend(db.stats.trend || [35, 42, 38, 50, 58, 54, 66, 72, 68, 78, 85, 92]);
                      setEditByType(db.stats.byType || { video: 48, ads: 27, dubbing: 15, thematic: 10 });
                    }
                  }}
                  className={`py-2 px-3.5 rounded-xl font-bold text-xs flex items-center gap-1.5 transition ${
                    isEditingDashboard
                      ? 'bg-amber-100 text-amber-900 border border-amber-300'
                      : 'bg-white hover:bg-slate-100 text-slate-700 border border-slate-300 shadow-sm'
                  }`}
                >
                  <Edit3 className="w-3.5 h-3.5 text-orange-600" />
                  <span>{isEditingDashboard ? 'Close Metric Editor' : '✏️ Edit Dashboard Quantities'}</span>
                </button>

                {isEditingDashboard && (
                  <button
                    type="button"
                    onClick={() => {
                      onUpdateDb((prev) => ({
                        ...prev,
                        stats: {
                          ...prev.stats,
                          baseUsers: Number(editBaseUsers) || 0,
                          baseVideos: Number(editBaseVideos) || 0,
                          revenue: Number(editRevenue) || 0,
                          trend: editTrend,
                          byType: editByType,
                        },
                      }));
                      setIsEditingDashboard(false);
                      showToast('Dashboard metrics & quantities saved successfully!', 's');
                    }}
                    className="py-2 px-4 rounded-xl bg-orange-500 hover:bg-orange-600 text-white font-bold text-xs flex items-center gap-1.5 shadow-md transition"
                  >
                    <Check className="w-3.5 h-3.5" />
                    <span>Save Changes</span>
                  </button>
                )}
              </div>
            </div>

            {/* LIVE METRICS EDITING PANEL (When edit mode is active) */}
            {isEditingDashboard && (
              <div className="p-5 rounded-3xl bg-amber-500/10 border-2 border-amber-400/60 backdrop-blur-md space-y-4 animate-fadeIn">
                <div className="flex items-center justify-between pb-2 border-b border-amber-300/40">
                  <div className="flex items-center gap-2">
                    <Sliders className="w-4 h-4 text-amber-700" />
                    <h3 className="text-sm font-black text-amber-950 font-['Outfit']">
                      Adjust Dashboard Quantities, Counters & Share Percentages
                    </h3>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setEditBaseUsers(50000);
                      setEditBaseVideos(2000000);
                      setEditRevenue(45000);
                      setEditByType({ video: 45, ads: 25, dubbing: 20, thematic: 10 });
                      showToast('Reset to standard benchmark values', 'i');
                    }}
                    className="text-[11px] font-bold text-amber-800 hover:underline"
                  >
                    Reset Defaults
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
                  {/* Base Creators Stepper */}
                  <div className="p-3.5 rounded-2xl bg-white border border-amber-200 shadow-xs space-y-2">
                    <label className="font-bold text-slate-800 block">Base Registered Creators</label>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setEditBaseUsers((v) => Math.max(0, v - 1000))}
                        className="w-8 h-8 rounded-xl bg-slate-100 hover:bg-slate-200 font-black text-slate-700 flex items-center justify-center text-sm"
                      >
                        -
                      </button>
                      <input
                        type="number"
                        value={editBaseUsers}
                        onChange={(e) => setEditBaseUsers(Number(e.target.value) || 0)}
                        className="flex-1 px-2.5 py-1.5 rounded-xl bg-slate-50 border border-slate-300 font-mono font-bold text-xs text-center"
                      />
                      <button
                        type="button"
                        onClick={() => setEditBaseUsers((v) => v + 1000)}
                        className="w-8 h-8 rounded-xl bg-slate-100 hover:bg-slate-200 font-black text-slate-700 flex items-center justify-center text-sm"
                      >
                        +
                      </button>
                    </div>
                  </div>

                  {/* AI Videos Rendered Stepper */}
                  <div className="p-3.5 rounded-2xl bg-white border border-amber-200 shadow-xs space-y-2">
                    <label className="font-bold text-slate-800 block">Total AI Videos Rendered</label>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setEditBaseVideos((v) => Math.max(0, v - 10000))}
                        className="w-8 h-8 rounded-xl bg-slate-100 hover:bg-slate-200 font-black text-slate-700 flex items-center justify-center text-sm"
                      >
                        -
                      </button>
                      <input
                        type="number"
                        value={editBaseVideos}
                        onChange={(e) => setEditBaseVideos(Number(e.target.value) || 0)}
                        className="flex-1 px-2.5 py-1.5 rounded-xl bg-slate-50 border border-slate-300 font-mono font-bold text-xs text-center"
                      />
                      <button
                        type="button"
                        onClick={() => setEditBaseVideos((v) => v + 10000)}
                        className="w-8 h-8 rounded-xl bg-slate-100 hover:bg-slate-200 font-black text-slate-700 flex items-center justify-center text-sm"
                      >
                        +
                      </button>
                    </div>
                  </div>

                  {/* Subscription Revenue Stepper */}
                  <div className="p-3.5 rounded-2xl bg-white border border-amber-200 shadow-xs space-y-2">
                    <label className="font-bold text-slate-800 block">Monthly Revenue ($)</label>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setEditRevenue((v) => Math.max(0, v - 500))}
                        className="w-8 h-8 rounded-xl bg-slate-100 hover:bg-slate-200 font-black text-slate-700 flex items-center justify-center text-sm"
                      >
                        -
                      </button>
                      <input
                        type="number"
                        value={editRevenue}
                        onChange={(e) => setEditRevenue(Number(e.target.value) || 0)}
                        className="flex-1 px-2.5 py-1.5 rounded-xl bg-slate-50 border border-slate-300 font-mono font-bold text-xs text-center text-emerald-700"
                      />
                      <button
                        type="button"
                        onClick={() => setEditRevenue((v) => v + 500)}
                        className="w-8 h-8 rounded-xl bg-slate-100 hover:bg-slate-200 font-black text-slate-700 flex items-center justify-center text-sm"
                      >
                        +
                      </button>
                    </div>
                  </div>
                </div>

                {/* Distribution Percentages */}
                <div className="p-4 rounded-2xl bg-white border border-amber-200 shadow-xs space-y-3">
                  <h4 className="text-xs font-black text-slate-800 uppercase tracking-wide">
                    Tool Output Distribution Percentages (%):
                  </h4>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                    <div>
                      <label className="font-bold text-slate-600 block mb-1">AI Video Generator %</label>
                      <input
                        type="number"
                        min={0}
                        max={100}
                        value={editByType.video}
                        onChange={(e) => setEditByType({ ...editByType, video: Number(e.target.value) || 0 })}
                        className="w-full px-2.5 py-1.5 rounded-xl bg-slate-50 border border-slate-300 font-bold"
                      />
                    </div>
                    <div>
                      <label className="font-bold text-slate-600 block mb-1">Ads Creator Studio %</label>
                      <input
                        type="number"
                        min={0}
                        max={100}
                        value={editByType.ads}
                        onChange={(e) => setEditByType({ ...editByType, ads: Number(e.target.value) || 0 })}
                        className="w-full px-2.5 py-1.5 rounded-xl bg-slate-50 border border-slate-300 font-bold"
                      />
                    </div>
                    <div>
                      <label className="font-bold text-slate-600 block mb-1">Dubbing Studio %</label>
                      <input
                        type="number"
                        min={0}
                        max={100}
                        value={editByType.dubbing}
                        onChange={(e) => setEditByType({ ...editByType, dubbing: Number(e.target.value) || 0 })}
                        className="w-full px-2.5 py-1.5 rounded-xl bg-slate-50 border border-slate-300 font-bold"
                      />
                    </div>
                    <div>
                      <label className="font-bold text-slate-600 block mb-1">Thematic Grade %</label>
                      <input
                        type="number"
                        min={0}
                        max={100}
                        value={editByType.thematic}
                        onChange={(e) => setEditByType({ ...editByType, thematic: Number(e.target.value) || 0 })}
                        className="w-full px-2.5 py-1.5 rounded-xl bg-slate-50 border border-slate-300 font-bold"
                      />
                    </div>
                  </div>
                </div>
              </div>
            )}
            
            {/* 4 Stat Cards */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-sm">
                <div className="flex items-center justify-between mb-2">
                  <div className="p-2 rounded-xl bg-orange-100 text-orange-600">
                    <Users className="w-5 h-5" />
                  </div>
                  <span className="text-[11px] font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full">
                    +14%
                  </span>
                </div>
                <p className="text-2xl font-black text-slate-900 font-['Outfit']">
                  {formatNumber(db.stats.baseUsers + db.users.length)}
                </p>
                <p className="text-xs text-slate-500 font-medium">Registered Creators</p>
              </div>

              <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-sm">
                <div className="flex items-center justify-between mb-2">
                  <div className="p-2 rounded-xl bg-emerald-100 text-emerald-600">
                    <Film className="w-5 h-5" />
                  </div>
                  <span className="text-[11px] font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full">
                    +22%
                  </span>
                </div>
                <p className="text-2xl font-black text-slate-900 font-['Outfit']">
                  {formatNumber(db.stats.baseVideos + db.content.length)}
                </p>
                <p className="text-xs text-slate-500 font-medium">AI Videos Rendered</p>
              </div>

              <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-sm">
                <div className="flex items-center justify-between mb-2">
                  <div className="p-2 rounded-xl bg-purple-100 text-purple-600">
                    <Tag className="w-5 h-5" />
                  </div>
                  <span className="text-[11px] font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full">
                    +30%
                  </span>
                </div>
                <p className="text-2xl font-black text-slate-900 font-['Outfit']">
                  ${formatNumber(db.stats.revenue)}
                </p>
                <p className="text-xs text-slate-500 font-medium">Subscription Revenue</p>
              </div>

              <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-sm">
                <div className="flex items-center justify-between mb-2">
                  <div className="p-2 rounded-xl bg-rose-100 text-rose-600">
                    <Star className="w-5 h-5" />
                  </div>
                  <span className="text-[11px] font-bold text-orange-600 bg-orange-50 px-2 py-0.5 rounded-full">
                    Active
                  </span>
                </div>
                <p className="text-2xl font-black text-slate-900 font-['Outfit']">
                  {db.users.filter((u) => u.plan !== 'Free').length + 892}
                </p>
                <p className="text-xs text-slate-500 font-medium">Pro & Studio Members</p>
              </div>
            </div>

            {/* Trends Chart and Breakdown */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2 p-5 rounded-2xl bg-white border border-slate-200 shadow-sm space-y-4">
                <h3 className="text-sm font-bold text-slate-900">Creation Trends (Thousands of Videos)</h3>
                <div className="flex items-end gap-2 h-40 pt-4">
                  {(db.stats.trend || [35, 42, 38, 50, 58, 54, 66, 72, 68, 78, 85, 92]).map((val, idx) => (
                    <div key={idx} className="flex-1 flex flex-col items-center gap-1.5 h-full justify-end group">
                      <div
                        style={{ height: `${val}%` }}
                        className="w-full rounded-t-lg bg-gradient-to-t from-orange-500 to-emerald-500 group-hover:from-orange-600 group-hover:to-emerald-600 transition-all shadow-sm"
                      ></div>
                      <span className="text-[10px] text-slate-400 font-mono">
                        {['J', 'F', 'M', 'A', 'M', 'J', 'J', 'A', 'S', 'O', 'N', 'D'][idx]}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-sm space-y-4">
                <h3 className="text-sm font-bold text-slate-900">Output Distribution</h3>
                <div className="space-y-3">
                  {[
                    { label: 'Video Generator', color: 'bg-orange-500', pct: db.stats.byType.video },
                    { label: 'Ads Creator', color: 'bg-purple-500', pct: db.stats.byType.ads },
                    { label: 'Dubbing Studio', color: 'bg-emerald-500', pct: db.stats.byType.dubbing },
                    { label: 'Thematic Color Grade', color: 'bg-rose-500', pct: db.stats.byType.thematic },
                  ].map((item, i) => (
                    <div key={i} className="space-y-1">
                      <div className="flex justify-between text-xs font-semibold">
                        <span>{item.label}</span>
                        <span className="text-slate-500">{item.pct}%</span>
                      </div>
                      <div className="w-full h-2 rounded-full bg-slate-100 overflow-hidden">
                        <div className={`h-full ${item.color}`} style={{ width: `${item.pct}%` }}></div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Activity Stream */}
            <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-sm space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-slate-900">Real-Time System Activity</h3>
                <button
                  type="button"
                  onClick={() => {
                    onUpdateDb((prev) => ({
                      ...prev,
                      activity: [{ t: 'System log cleared by Administrator', time: 'Just now' }],
                    }));
                    showToast('Activity logs refreshed', 'i');
                  }}
                  className="text-xs font-bold text-slate-400 hover:text-slate-700"
                >
                  Clear Logs
                </button>
              </div>
              <div className="space-y-2">
                {db.activity.map((act, i) => (
                  <div key={i} className="p-2.5 rounded-xl bg-slate-50 border border-slate-100 flex items-center justify-between text-xs">
                    <span className="font-medium text-slate-800">{act.t}</span>
                    <span className="text-slate-400 font-mono text-[11px]">{act.time}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: USERS & QUOTAS */}
        {activeTab === 'users' && (
          <div className="space-y-5 max-w-6xl">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
              <div>
                <h2 className="text-xl font-bold text-slate-900 font-['Outfit']">User Management & Permissions</h2>
                <p className="text-xs text-slate-500">Manage user accounts, assign 👑 Admin roles, assign subscription plans, reset usage, and cleanup dummy users.</p>
              </div>
              <div className="flex items-center gap-2 w-full sm:w-auto flex-wrap">
                <input
                  type="text"
                  placeholder="Search users by name/email..."
                  value={userSearch}
                  onChange={(e) => setUserSearch(e.target.value)}
                  className="px-3 py-2 text-xs rounded-xl bg-white border border-slate-300 w-full sm:w-48 outline-none shadow-xs"
                />
                <button
                  type="button"
                  onClick={() => {
                    if (window.confirm('Clean up dummy sample users? Legitimate users and Admins will be preserved.')) {
                      onUpdateDb((prev) => ({
                        ...prev,
                        users: (prev.users || []).filter((u) => u.role === 'admin' || u.role === 'superadmin' || u.email === 'admin@aimaster.pro' || u.email === 'demo@user.com' || (u.videos && u.videos > 0)),
                      }));
                      showToast('Sample dummy users removed successfully', 's');
                    }
                  }}
                  className="py-2 px-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs flex items-center gap-1.5 transition flex-shrink-0"
                  title="Remove test accounts"
                >
                  <Trash2 className="w-3.5 h-3.5 text-slate-500" />
                  <span>Clean Test Users</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setIsAddingUser(true);
                    setEditingUser(null);
                    setUName('');
                    setUEmail('');
                    setUPw('pass123');
                    setUPlan('Free');
                    setUStatus('active');
                    setURole('user');
                    setUCustomQuota(0);
                  }}
                  className="py-2 px-3 rounded-xl bg-orange-500 hover:bg-orange-600 text-white font-bold text-xs flex items-center gap-1.5 transition flex-shrink-0 shadow-sm"
                >
                  <Plus className="w-4 h-4" /> Add User
                </button>
              </div>
            </div>

            {/* Admin Role Notice Banner */}
            <div className="p-3.5 rounded-2xl bg-amber-50 border border-amber-200 flex items-start gap-2.5 text-xs text-amber-900">
              <Shield className="w-4 h-4 text-amber-600 flex-shrink-0 mt-0.5" />
              <div>
                <span className="font-bold">Role-Based Access Control (RBAC):</span> Users assigned the <span className="font-bold text-amber-950">👑 Admin</span> role have full permission to enter and manage this Admin Panel upon logging in. Regular users will not see admin controls.
              </div>
            </div>

            {/* Users Table */}
            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-slate-600 font-bold uppercase tracking-wider text-[10px]">
                    <th className="py-3 px-4">User</th>
                    <th className="py-3 px-4">Role</th>
                    <th className="py-3 px-4">Assigned Plan</th>
                    <th className="py-3 px-4">Usage Today</th>
                    <th className="py-3 px-4">Total Renders</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-4">Joined</th>
                    <th className="py-3 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {(db.users || [])
                    .filter((u) => {
                      if (!u) return false;
                      const search = (userSearch || '').trim().toLowerCase();
                      if (!search) return true;
                      const name = (u.name || '').toLowerCase();
                      const email = (u.email || '').toLowerCase();
                      return name.includes(search) || email.includes(search);
                    })
                    .map((user) => {
                      const isAdmin = user.role === 'admin' || user.role === 'superadmin' || user.email === 'admin@aimaster.pro';

                      return (
                        <tr key={user.id} className={`hover:bg-slate-50/70 transition ${isAdmin ? 'bg-amber-50/30' : ''}`}>
                          <td className="py-3 px-4">
                            <div className="flex items-center gap-2.5">
                              <div className={`w-8 h-8 rounded-full font-bold text-xs flex items-center justify-center ${
                                isAdmin
                                  ? 'bg-gradient-to-r from-amber-500 to-orange-500 text-white shadow-xs'
                                  : 'bg-gradient-to-r from-slate-300 to-slate-400 text-slate-800'
                              }`}>
                                {user.name ? user.name.charAt(0).toUpperCase() : 'U'}
                              </div>
                              <div>
                                <div className="flex items-center gap-1.5">
                                  <p className="font-bold text-slate-900">{user.name}</p>
                                  {isAdmin && (
                                    <span className="px-1.5 py-0.2 rounded-md bg-amber-200 text-amber-900 font-extrabold text-[9px] uppercase">
                                      Admin
                                    </span>
                                  )}
                                </div>
                                <p className="text-[11px] text-slate-500">{user.email}</p>
                              </div>
                            </div>
                          </td>
                          <td className="py-3 px-4">
                            <button
                              type="button"
                              onClick={() => {
                                const newRole = user.role === 'admin' ? 'user' : 'admin';
                                onUpdateDb((prev) => ({
                                  ...prev,
                                  users: prev.users.map((u) =>
                                    u.id === user.id ? { ...u, role: newRole } : u
                                  ),
                                }));
                                showToast(`User role updated to ${newRole.toUpperCase()}`, 's');
                              }}
                              className={`px-2.5 py-1 rounded-xl font-bold text-[10px] flex items-center gap-1 transition ${
                                isAdmin
                                  ? 'bg-amber-100 hover:bg-amber-200 text-amber-900 border border-amber-300'
                                  : 'bg-slate-100 hover:bg-slate-200 text-slate-600 border border-slate-200'
                              }`}
                              title="Click to toggle Admin / User role"
                            >
                              <span>{isAdmin ? '👑 Admin' : '👤 User'}</span>
                            </button>
                          </td>
                          <td className="py-3 px-4">
                            <select
                              value={user.plan}
                              onChange={(e) => {
                                const newPlan = e.target.value;
                                onUpdateDb((prev) => ({
                                  ...prev,
                                  users: prev.users.map((u) =>
                                    u.id === user.id ? { ...u, plan: newPlan } : u
                                  ),
                                }));
                                showToast(`Assigned ${newPlan} plan to ${user.name}`, 's');
                              }}
                              className="px-2 py-1 rounded-lg bg-slate-50 border border-slate-300 text-xs font-bold text-slate-800 outline-none cursor-pointer"
                            >
                              {(db.plans || []).map((p) => (
                                <option key={p.id} value={p.name}>
                                  {p.name} Plan
                                </option>
                              ))}
                            </select>
                          </td>
                          <td className="py-3 px-4 font-mono font-bold">
                            <div className="flex items-center gap-2">
                              <span>
                                {user.used || 0} / {user.customQuota ? user.customQuota : user.plan === 'Studio' ? '∞' : user.plan === 'Pro' ? db.settings.proLimit : db.settings.freeLimit}
                              </span>
                              <button
                                type="button"
                                onClick={() => {
                                  onUpdateDb((prev) => ({
                                    ...prev,
                                    users: prev.users.map((u) =>
                                      u.id === user.id ? { ...u, used: 0 } : u
                                    ),
                                  }));
                                  showToast(`Reset usage to 0 for ${user.name}`, 's');
                                }}
                                className="text-[10px] text-orange-600 hover:underline font-normal"
                                title="Reset usage today"
                              >
                                Reset
                              </button>
                            </div>
                          </td>
                          <td className="py-3 px-4 font-mono">{user.videos || 0}</td>
                          <td className="py-3 px-4">
                            <span className={`px-2 py-0.5 rounded-full font-bold text-[10px] ${
                              user.status === 'active' ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'
                            }`}>
                              {user.status || 'active'}
                            </span>
                          </td>
                          <td className="py-3 px-4 text-slate-500">{user.joined || 'Recent'}</td>
                          <td className="py-3 px-4 text-right">
                            <div className="flex items-center justify-end gap-1.5">
                              <button
                                type="button"
                                onClick={() => {
                                  setEditingUser(user);
                                  setUName(user.name);
                                  setUEmail(user.email);
                                  setUPw(user.pw);
                                  setUPlan(user.plan);
                                  setUStatus(user.status || 'active');
                                  setURole((user.role === 'admin' || user.role === 'superadmin') ? 'admin' : 'user');
                                  setUCustomQuota(user.customQuota || 0);
                                }}
                                className="p-1.5 rounded-lg text-slate-600 hover:bg-slate-200"
                                title="Edit user"
                              >
                                <Edit3 className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => setUserToDelete(user)}
                                className="p-1.5 rounded-lg text-rose-600 hover:bg-rose-100 transition"
                                title="Delete user profile permanently"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                </tbody>
              </table>
            </div>

            {/* FULL USER PROFILE PERMANENT DELETION MODAL */}
            {userToDelete && (
              <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fadeIn">
                <div className="w-full max-w-md p-6 rounded-3xl bg-white shadow-2xl border border-rose-100 space-y-4">
                  <div className="flex items-center gap-3">
                    <div className="p-3 rounded-2xl bg-rose-100 text-rose-600">
                      <Trash2 className="w-6 h-6" />
                    </div>
                    <div>
                      <h3 className="text-base font-bold text-slate-900 font-['Outfit']">
                        Delete User Profile Permanently? (پروفائل مکمل ڈیلیٹ کریں)
                      </h3>
                      <p className="text-xs text-slate-500">
                        This action cannot be undone. All user data will be wiped.
                      </p>
                    </div>
                  </div>

                  <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 text-xs space-y-1.5">
                    <p className="font-bold text-slate-800">
                      User Name: <span className="text-rose-600">{userToDelete.name}</span>
                    </p>
                    <p className="text-slate-600 font-mono text-[11px]">
                      Email: {userToDelete.email}
                    </p>
                    <p className="text-slate-600">
                      Plan: <span className="font-bold">{userToDelete.plan}</span> • Videos Created: <span className="font-bold">{userToDelete.videos || 0}</span>
                    </p>
                  </div>

                  <p className="text-xs text-rose-600 font-medium leading-relaxed">
                    ⚠️ Deleting this user profile will remove their login access, reset their storage quotas, and clean their saved creations from the database.
                  </p>

                  <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
                    <button
                      type="button"
                      onClick={() => setUserToDelete(null)}
                      className="px-4 py-2 rounded-xl text-slate-600 hover:bg-slate-100 font-bold text-xs"
                    >
                      Cancel (منسوخ کریں)
                    </button>
                    <button
                      type="button"
                      onClick={handleConfirmDeleteUser}
                      className="px-5 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs shadow-md flex items-center gap-1.5 transition cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                      <span>Confirm Permanent Delete (مکمل ڈیلیٹ کریں)</span>
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* Add / Edit User Modal Dialog */}
            {(isAddingUser || editingUser) && (
              <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-fadeIn">
                <div className="w-full max-w-md p-6 rounded-2xl bg-white shadow-2xl space-y-4">
                  <h3 className="text-base font-bold text-slate-900 font-['Outfit']">
                    {editingUser ? `Edit User (${editingUser.name})` : 'Add New Creator Account'}
                  </h3>
                  <div className="space-y-3 text-xs">
                    <div>
                      <label className="font-semibold block mb-1">Full Name</label>
                      <input
                        type="text"
                        value={uName}
                        onChange={(e) => setUName(e.target.value)}
                        className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-300 outline-none font-semibold"
                        placeholder="John Doe"
                      />
                    </div>
                    <div>
                      <label className="font-semibold block mb-1">Email Address</label>
                      <input
                        type="email"
                        value={uEmail}
                        onChange={(e) => setUEmail(e.target.value)}
                        className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-300 outline-none"
                        placeholder="creator@aimaster.pro"
                      />
                    </div>
                    <div>
                      <label className="font-semibold block mb-1">Password</label>
                      <input
                        type="text"
                        value={uPw}
                        onChange={(e) => setUPw(e.target.value)}
                        className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-300 outline-none font-mono"
                        placeholder="Secret password"
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="font-semibold block mb-1">Role / Permissions</label>
                        <select
                          value={uRole}
                          onChange={(e) => setURole(e.target.value as any)}
                          className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-300 outline-none font-bold"
                        >
                          <option value="user">👤 Regular User</option>
                          <option value="admin">👑 Administrator</option>
                        </select>
                      </div>
                      <div>
                        <label className="font-semibold block mb-1">Subscription Plan</label>
                        <select
                          value={uPlan}
                          onChange={(e) => setUPlan(e.target.value)}
                          className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-300 outline-none font-bold"
                        >
                          {(db.plans || []).map((p) => (
                            <option key={p.id} value={p.name}>
                              {p.name} Plan
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="font-semibold block mb-1">Account Status</label>
                        <select
                          value={uStatus}
                          onChange={(e) => setUStatus(e.target.value as any)}
                          className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-300 outline-none"
                        >
                          <option value="active">Active</option>
                          <option value="suspended">Suspended</option>
                        </select>
                      </div>
                      <div>
                        <label className="font-semibold block mb-1">Custom Quota (0 = plan default)</label>
                        <input
                          type="number"
                          value={uCustomQuota}
                          onChange={(e) => setUCustomQuota(Number(e.target.value) || 0)}
                          className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-300 outline-none font-mono"
                          placeholder="0"
                        />
                      </div>
                    </div>
                  </div>

                  <div className="flex gap-2 pt-2">
                    <button
                      type="button"
                      onClick={() => {
                        setIsAddingUser(false);
                        setEditingUser(null);
                      }}
                      className="flex-1 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs"
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        if (!uName || !uEmail) {
                          showToast('Name and email are required', 'e');
                          return;
                        }
                        if (editingUser) {
                          onUpdateDb((prev) => ({
                            ...prev,
                            users: prev.users.map((u) =>
                              u.id === editingUser.id
                                ? { ...u, name: uName, email: uEmail, pw: uPw, plan: uPlan, status: uStatus, role: uRole, customQuota: uCustomQuota > 0 ? uCustomQuota : undefined }
                                : u
                            ),
                          }));
                          showToast('User profile updated successfully', 's');
                        } else {
                          const newUser: User = {
                            id: Date.now(),
                            name: uName,
                            email: uEmail,
                            pw: uPw || 'demo123',
                            plan: uPlan,
                            status: uStatus,
                            role: uRole,
                            customQuota: uCustomQuota > 0 ? uCustomQuota : undefined,
                            joined: getTodayStr(),
                            videos: 0,
                            used: 0,
                            usageDate: getTodayStr(),
                          };
                          onUpdateDb((prev) => ({
                            ...prev,
                            users: [newUser, ...prev.users],
                          }));
                          showToast(`User ${uName} created with ${uRole.toUpperCase()} role`, 's');
                        }
                        setIsAddingUser(false);
                        setEditingUser(null);
                      }}
                      className="flex-1 py-2 rounded-xl bg-orange-500 hover:bg-orange-600 text-white font-bold text-xs shadow"
                    >
                      Save User
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* TAB 4: CONTENT GALLERY & APPROVAL */}
        {activeTab === 'content' && (
          <div className="space-y-5 max-w-6xl">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h2 className="text-xl font-bold text-slate-900 font-['Outfit']">Generated Content Library</h2>
                <p className="text-xs text-slate-500">Inspect, approve, feature, or delete renders generated across all tools.</p>
              </div>
              <div className="flex items-center gap-2">
                <select
                  value={contentFilterType}
                  onChange={(e) => setContentFilterType(e.target.value)}
                  className="px-3 py-2 text-xs rounded-xl bg-white border border-slate-300 outline-none"
                >
                  <option value="all">All Tools</option>
                  <option value="video">Videos</option>
                  <option value="ads">Ads</option>
                  <option value="dubbing">Dubbing</option>
                  <option value="thematic">Thematic</option>
                </select>
                <select
                  value={contentFilterStatus}
                  onChange={(e) => setContentFilterStatus(e.target.value)}
                  className="px-3 py-2 text-xs rounded-xl bg-white border border-slate-300 outline-none"
                >
                  <option value="all">All Status</option>
                  <option value="published">Published</option>
                  <option value="pending">Pending</option>
                  <option value="flagged">Flagged</option>
                </select>
              </div>
            </div>

            {/* Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {db.content
                .filter((c) => contentFilterType === 'all' || c.type === contentFilterType)
                .filter((c) => contentFilterStatus === 'all' || c.status === contentFilterStatus)
                .map((item) => (
                  <div key={item.id} className="p-4 rounded-2xl bg-white border border-slate-200 shadow-sm space-y-3">
                    <div className="relative aspect-video rounded-xl bg-slate-900 overflow-hidden group">
                      <img
                        src={`https://picsum.photos/seed/${item.id}/600/350`}
                        alt={item.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
                      />
                      <span className="absolute top-2 left-2 px-2 py-0.5 rounded-md bg-black/60 backdrop-blur-md text-[10px] font-bold text-white uppercase">
                        {item.type}
                      </span>
                      <span className={`absolute top-2 right-2 px-2 py-0.5 rounded-md text-[10px] font-bold ${
                        item.status === 'published' ? 'bg-emerald-500 text-white' : item.status === 'pending' ? 'bg-amber-500 text-white' : 'bg-rose-500 text-white'
                      }`}>
                        {item.status}
                      </span>
                    </div>

                    <div>
                      <h4 className="font-bold text-xs text-slate-900 truncate">{item.title}</h4>
                      <p className="text-[11px] text-slate-500 mt-0.5">By {item.user} • {item.date}</p>
                    </div>

                    <div className="flex items-center gap-2 pt-1 border-t border-slate-100">
                      <button
                        type="button"
                        onClick={() => {
                          const nextStatus = item.status === 'published' ? 'pending' : item.status === 'pending' ? 'flagged' : 'published';
                          onUpdateDb((prev) => ({
                            ...prev,
                            content: prev.content.map((c) => (c.id === item.id ? { ...c, status: nextStatus } : c)),
                          }));
                          showToast(`Status updated to ${nextStatus}`, 's');
                        }}
                        className="flex-1 py-1.5 px-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold"
                      >
                        Cycle Status
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          onUpdateDb((prev) => ({
                            ...prev,
                            content: prev.content.filter((c) => c.id !== item.id),
                          }));
                          showToast('Content item removed', 's');
                        }}
                        className="p-1.5 text-rose-500 hover:bg-rose-50 rounded-lg"
                        title="Delete"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
            </div>
          </div>
        )}

        {/* TAB 5: API KEYS */}
        {activeTab === 'apikeys' && (
          <div className="space-y-6 max-w-4xl">
            <div className="flex items-center justify-between flex-wrap gap-3">
              <div>
                <h2 className="text-xl font-bold text-slate-900 font-['Outfit']">AI Engine Connections & API Keys</h2>
                <p className="text-xs text-slate-500">Configure real API keys for Gemini, OpenAI, Claude, ElevenLabs, Stability AI, Runway ML, or create unlimited custom keys.</p>
              </div>

              <button
                type="button"
                onClick={() => {
                  setCustomKeyProvider('gemini');
                  setCustomKeyName('');
                  setCustomKeyValue('');
                  setCustomKeyEndpoint('');
                  setCustomKeyModel('');
                  setIsAddingCustomKey(true);
                }}
                className="py-2 px-4 rounded-xl bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-white font-bold text-xs shadow-md flex items-center gap-1.5 transition cursor-pointer hover:scale-102"
              >
                <Plus className="w-4 h-4" />
                <span>+ Create New / Add New API Key (نیا کی شامل کریں)</span>
              </button>
            </div>

            {/* Free Engine Notice */}
            <div className="p-4 rounded-2xl bg-gradient-to-r from-emerald-50 to-teal-50 border border-emerald-200 flex items-start gap-3">
              <div className="p-2 rounded-xl bg-emerald-600 text-white flex-shrink-0">
                <CheckCircle2 className="w-5 h-5" />
              </div>
              <div>
                <h4 className="text-sm font-bold text-emerald-950 flex items-center gap-2">
                  Pollinations AI Engine <span className="px-2 py-0.5 rounded bg-emerald-600 text-white text-[10px] font-extrabold uppercase">FREE • ALWAYS ON</span>
                </h4>
                <p className="text-xs text-emerald-800 mt-1 leading-relaxed">
                  The default AI generation pipeline runs automatically without requiring any paid API keys! All video keyframes, ad visuals, and scene texts generate smoothly right out of the box. Adding your personal keys below unlocks extra premium tiers.
                </p>
              </div>
            </div>

            {/* Custom Added API Keys Section */}
            {(db.customApiKeys && db.customApiKeys.length > 0) && (
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-bold text-slate-800 flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-orange-500" />
                    <span>Your Custom Created API Keys ({db.customApiKeys.length})</span>
                  </h3>
                </div>

                <div className="space-y-3">
                  {db.customApiKeys.map((cKey) => (
                    <div
                      key={cKey.id}
                      className="p-4 rounded-2xl bg-white border border-orange-200/80 shadow-xs hover:shadow-md transition space-y-3"
                    >
                      <div className="flex items-center justify-between flex-wrap gap-2">
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-orange-500/15 to-amber-500/20 text-orange-600 flex items-center justify-center font-black text-xs uppercase border border-orange-200">
                            {cKey.provider.slice(0, 3)}
                          </div>
                          <div>
                            <div className="flex items-center gap-2">
                              <h4 className="text-sm font-bold text-slate-900">{cKey.name}</h4>
                              <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-600 text-[10px] font-extrabold uppercase">
                                {cKey.provider}
                              </span>
                            </div>
                            <p className="text-[11px] text-slate-500">
                              Added {cKey.addedAt} {cKey.model ? `• Model: ${cKey.model}` : ''} {cKey.endpoint ? `• Endpoint: ${cKey.endpoint}` : ''}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center gap-3">
                          <span
                            className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                              cKey.enabled ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-500'
                            }`}
                          >
                            {cKey.enabled ? 'ACTIVE' : 'PAUSED'}
                          </span>

                          <label className="relative inline-flex items-center cursor-pointer">
                            <input
                              type="checkbox"
                              checked={cKey.enabled}
                              onChange={() => handleToggleCustomKey(cKey.id)}
                              className="sr-only peer"
                            />
                            <div className="w-9 h-5 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-orange-500"></div>
                          </label>

                          <button
                            type="button"
                            onClick={() => handleDeleteCustomKey(cKey.id, cKey.name)}
                            className="p-1.5 text-rose-500 hover:bg-rose-50 rounded-lg transition"
                            title="Delete API Key"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <div className="flex-1 px-3 py-2 text-xs font-mono rounded-xl bg-slate-50 border border-slate-200 text-slate-600 truncate">
                          {cKey.key ? `${cKey.key.slice(0, 8)}••••••••••••••••${cKey.key.slice(-4)}` : 'No key set'}
                        </div>
                        <button
                          type="button"
                          onClick={() => handleTestCustomKey(cKey)}
                          disabled={testingCustomKeyId === cKey.id}
                          className="py-2 px-4 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs flex items-center gap-1.5 transition disabled:opacity-50"
                        >
                          {testingCustomKeyId === cKey.id ? (
                            <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                          ) : (
                            <Check className="w-3.5 h-3.5" />
                          )}
                          <span>Verify</span>
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Standard Built-in Engine Keys Cards */}
            <div className="space-y-4">
              <h3 className="text-sm font-bold text-slate-800">Standard AI Provider Integrations</h3>
              {(['openai', 'elevenlabs', 'stability', 'runway'] as const).map((prov) => {
                const setting = db.apikeys[prov];
                return (
                  <div key={prov} className="p-5 rounded-2xl bg-white border border-slate-200 shadow-sm space-y-3">
                    <div className="flex items-center justify-between flex-wrap gap-2">
                      <div className="flex items-center gap-3">
                        <div
                          style={{ backgroundColor: `${setting.color}15`, color: setting.color }}
                          className="w-10 h-10 rounded-xl flex items-center justify-center font-bold"
                        >
                          <DynamicIcon name={setting.icon} className="w-5 h-5" />
                        </div>
                        <div>
                          <h4 className="text-sm font-bold text-slate-900">{setting.label}</h4>
                          <p className="text-xs text-slate-500">{setting.desc}</p>
                        </div>
                      </div>

                      <div className="flex items-center gap-3">
                        <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                          setting.key && setting.enabled ? 'bg-emerald-100 text-emerald-700' : setting.key ? 'bg-amber-100 text-amber-700' : 'bg-slate-100 text-slate-500'
                        }`}>
                          {setting.key && setting.enabled ? 'ACTIVE' : setting.key ? 'PAUSED' : 'NOT CONFIGURED'}
                        </span>
                        <label className="relative inline-flex items-center cursor-pointer">
                          <input
                            type="checkbox"
                            checked={setting.enabled}
                            onChange={(e) => {
                              const enabled = e.target.checked;
                              onUpdateDb((prev) => ({
                                ...prev,
                                apikeys: {
                                  ...prev.apikeys,
                                  [prov]: { ...prev.apikeys[prov], enabled },
                                },
                              }));
                            }}
                            className="sr-only peer"
                          />
                          <div className="w-10 h-5 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-orange-500"></div>
                        </label>
                      </div>
                    </div>

                    <div className="flex gap-2">
                      <input
                        type="password"
                        placeholder={`Paste ${setting.label} secret key...`}
                        value={setting.key}
                        onChange={(e) => {
                          const key = e.target.value;
                          onUpdateDb((prev) => ({
                            ...prev,
                            apikeys: {
                              ...prev.apikeys,
                              [prov]: { ...prev.apikeys[prov], key },
                            },
                          }));
                        }}
                        className="flex-1 px-3 py-2 text-xs font-mono rounded-xl bg-slate-50 border border-slate-300 focus:border-orange-500 focus:ring-2 focus:ring-orange-500/20 outline-none"
                      />
                      <button
                        type="button"
                        onClick={() => handleTestKey(prov)}
                        disabled={testTestingKey === prov}
                        className="py-2 px-4 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs flex items-center gap-1.5 transition disabled:opacity-50"
                      >
                        {testTestingKey === prov ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Check className="w-3.5 h-3.5" />}
                        <span>Verify</span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* CREATE / ADD NEW API KEY MODAL */}
            {isAddingCustomKey && (
              <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fadeIn">
                <div className="w-full max-w-lg p-6 rounded-3xl bg-white shadow-2xl border border-slate-100 space-y-4">
                  <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                    <div className="flex items-center gap-2">
                      <div className="p-2 rounded-xl bg-orange-100 text-orange-600">
                        <Key className="w-5 h-5" />
                      </div>
                      <div>
                        <h3 className="text-base font-bold text-slate-900 font-['Outfit']">
                          Create & Add New API Key (نیا کی شامل کریں)
                        </h3>
                        <p className="text-xs text-slate-500">Connect Google Gemini, Anthropic, DeepSeek, or any custom AI endpoint</p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setIsAddingCustomKey(false)}
                      className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100"
                    >
                      <X className="w-5 h-5" />
                    </button>
                  </div>

                  <div className="space-y-3 text-xs">
                    <div>
                      <label className="font-bold text-slate-700 block mb-1">Select AI Provider</label>
                      <select
                        value={customKeyProvider}
                        onChange={(e) => setCustomKeyProvider(e.target.value)}
                        className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-300 font-bold text-slate-800 outline-none cursor-pointer"
                      >
                        <option value="gemini">✨ Google Gemini 2.5 Pro / Flash</option>
                        <option value="openai">🤖 OpenAI GPT-4o / Vision / DALL-E</option>
                        <option value="claude">🧠 Anthropic Claude 3.5 Sonnet</option>
                        <option value="deepseek">⚡ DeepSeek V3 / R1 Reasoner</option>
                        <option value="elevenlabs">🎙️ ElevenLabs Voice Synthesis</option>
                        <option value="stability">🎨 Stability AI Ultra Diffusion</option>
                        <option value="runway">🎬 Runway Gen-3 Alpha Video</option>
                        <option value="replicate">⚙️ Replicate Cloud GPUs</option>
                        <option value="custom">🌐 Custom REST AI API Endpoint</option>
                      </select>
                    </div>

                    <div>
                      <label className="font-bold text-slate-700 block mb-1">Key Label / Custom Name</label>
                      <input
                        type="text"
                        value={customKeyName}
                        onChange={(e) => setCustomKeyName(e.target.value)}
                        placeholder="e.g. Primary Studio Gemini Pro Key"
                        className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-300 outline-none font-semibold"
                      />
                    </div>

                    <div>
                      <label className="font-bold text-slate-700 block mb-1">API Key Secret String (پیسٹ کی)</label>
                      <input
                        type="password"
                        value={customKeyValue}
                        onChange={(e) => setCustomKeyValue(e.target.value)}
                        placeholder="AIzaSy... / sk-... / xi-..."
                        className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-300 outline-none font-mono text-xs"
                      />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="font-bold text-slate-700 block mb-1">Model Alias (Optional)</label>
                        <input
                          type="text"
                          value={customKeyModel}
                          onChange={(e) => setCustomKeyModel(e.target.value)}
                          placeholder="gemini-2.5-flash"
                          className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-300 outline-none"
                        />
                      </div>
                      <div>
                        <label className="font-bold text-slate-700 block mb-1">Custom Endpoint URL (Optional)</label>
                        <input
                          type="text"
                          value={customKeyEndpoint}
                          onChange={(e) => setCustomKeyEndpoint(e.target.value)}
                          placeholder="https://api.custom.com/v1"
                          className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-300 outline-none font-mono text-[11px]"
                        />
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
                    <button
                      type="button"
                      onClick={() => setIsAddingCustomKey(false)}
                      className="px-4 py-2 rounded-xl text-slate-600 hover:bg-slate-100 font-bold text-xs"
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      onClick={handleAddCustomKey}
                      className="px-5 py-2 rounded-xl bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-white font-bold text-xs shadow-md"
                    >
                      Save & Add API Key (شامل کریں)
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}


        {/* TAB 6: SITE BUILDER & LOGO */}
        {activeTab === 'builder' && (
          <div className="space-y-6 max-w-4xl">
            <div>
              <h2 className="text-xl font-bold text-slate-900 font-['Outfit']">Site Builder & Brand Visuals</h2>
              <p className="text-xs text-slate-500">Customize main hero banner copy, navigation tabs, and upload custom brand logos.</p>
            </div>

            {/* Logo Manager */}
            <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-sm space-y-4">
              <h3 className="text-sm font-bold text-slate-900">Official Brand Logo</h3>
              <div className="flex items-center gap-5 flex-wrap">
                <img
                  src={db.logo || LOGO_URL}
                  onError={(e) => {
                    (e.target as HTMLImageElement).src = LOGO_FALLBACK_SVG;
                  }}
                  alt="Logo preview"
                  className="w-20 h-20 rounded-2xl object-cover border-2 border-orange-400 shadow-md"
                />
                <div className="space-y-2 flex-1 min-w-[200px]">
                  <input
                    type="text"
                    placeholder="Paste direct image URL..."
                    value={db.logo}
                    onChange={(e) => {
                      const logo = e.target.value;
                      onUpdateDb((prev) => ({ ...prev, logo }));
                    }}
                    className="w-full px-3 py-2 text-xs rounded-xl bg-slate-50 border border-slate-300 outline-none"
                  />
                  <div className="flex items-center gap-2">
                    <label className="py-2 px-4 rounded-xl bg-orange-500 hover:bg-orange-600 text-white font-bold text-xs cursor-pointer shadow-sm flex items-center gap-1.5">
                      <Upload className="w-3.5 h-3.5" /> Upload File
                      <input type="file" accept="image/*" onChange={handleLogoUpload} className="hidden" />
                    </label>
                    <button
                      type="button"
                      onClick={() => {
                        onUpdateDb((prev) => ({ ...prev, logo: '' }));
                        showToast('Logo reset to default', 's');
                      }}
                      className="py-2 px-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs"
                    >
                      Reset Default
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Hero Copy */}
            <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-sm space-y-4">
              <h3 className="text-sm font-bold text-slate-900">Homepage Hero Section</h3>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold mb-1">Headline Line 1</label>
                  <input
                    type="text"
                    value={db.site.hero.t1}
                    onChange={(e) => {
                      const t1 = e.target.value;
                      onUpdateDb((prev) => ({
                        ...prev,
                        site: { ...prev.site, hero: { ...prev.site.hero, t1 } },
                      }));
                    }}
                    className="w-full px-3 py-2 text-xs rounded-xl bg-slate-50 border border-slate-300"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Headline Line 2 (Gradient)</label>
                  <input
                    type="text"
                    value={db.site.hero.t2}
                    onChange={(e) => {
                      const t2 = e.target.value;
                      onUpdateDb((prev) => ({
                        ...prev,
                        site: { ...prev.site, hero: { ...prev.site.hero, t2 } },
                      }));
                    }}
                    className="w-full px-3 py-2 text-xs font-bold text-orange-600 rounded-xl bg-slate-50 border border-slate-300"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Headline Line 3</label>
                  <input
                    type="text"
                    value={db.site.hero.t3}
                    onChange={(e) => {
                      const t3 = e.target.value;
                      onUpdateDb((prev) => ({
                        ...prev,
                        site: { ...prev.site, hero: { ...prev.site.hero, t3 } },
                      }));
                    }}
                    className="w-full px-3 py-2 text-xs rounded-xl bg-slate-50 border border-slate-300"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1">Hero Subtitle</label>
                <textarea
                  rows={2}
                  value={db.site.hero.sub}
                  onChange={(e) => {
                    const sub = e.target.value;
                    onUpdateDb((prev) => ({
                      ...prev,
                      site: { ...prev.site, hero: { ...prev.site.hero, sub } },
                    }));
                  }}
                  className="w-full px-3 py-2 text-xs rounded-xl bg-slate-50 border border-slate-300"
                />
              </div>
            </div>
          </div>
        )}

        {/* TAB 7: PRICING PLANS */}
        {activeTab === 'pricing' && (
          <div className="space-y-6 max-w-5xl">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
              <div>
                <h2 className="text-xl font-bold text-slate-900 font-['Outfit']">Subscription Plans & Special Deals</h2>
                <p className="text-xs text-slate-500">Configure prices, daily quotas, features, popularity tags, and limited-time offer discount badges.</p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setIsAddingPlan(true);
                  setEditingPlan(null);
                  setPName('');
                  setPMonthly(29);
                  setPYearly(290);
                  setPPopular(false);
                  setPDiscountBadge('🔥 30% OFF SPECIAL');
                  setPOfferText('Limited Ramadan/Eid Creator Deal');
                  setPOfferExpires('End of Month');
                  setPDescription('Custom tailored AI generation suite with priority queue');
                  setPQuota(100);
                  setPFeaturesText('100 Videos / Day\n4K UHD Generation\nCustom Voice Cloning\nCommercial License\nPriority VIP Queue');
                }}
                className="py-2 px-3.5 rounded-xl bg-orange-500 hover:bg-orange-600 text-white font-bold text-xs flex items-center gap-1.5 transition shadow-sm"
              >
                <Plus className="w-4 h-4" /> Add New Plan
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {(db.plans || []).map((plan) => {
                const isPlanFree = plan.isFree || plan.planType === 'free' || plan.priceM === 0;

                return (
                  <div
                    key={plan.id}
                    className={`p-5 rounded-2xl bg-white border-2 shadow-sm space-y-3 relative flex flex-col justify-between ${
                      plan.popular ? 'border-orange-500 ring-2 ring-orange-500/20' : 'border-slate-200'
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2 mb-1">
                        {plan.popular ? (
                          <span className="px-2.5 py-0.5 rounded-full bg-orange-500 text-white font-extrabold text-[9px] uppercase tracking-wider">
                            MOST POPULAR
                          </span>
                        ) : (
                          <span className="text-[10px] text-slate-400 font-bold uppercase">Plan ID: {plan.id}</span>
                        )}

                        {plan.discountBadge && (
                          <span className="px-2 py-0.5 rounded-full bg-rose-100 text-rose-700 font-extrabold text-[9px] uppercase tracking-wide">
                            {plan.discountBadge}
                          </span>
                        )}
                      </div>

                      {/* Plan Type Indicator: Free vs Paid */}
                      <div className="flex items-center justify-between gap-2 my-1">
                        <span
                          className={`text-[10px] font-black uppercase px-2 py-0.5 rounded-full ${
                            isPlanFree
                              ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                              : 'bg-indigo-100 text-indigo-800 border border-indigo-300'
                          }`}
                        >
                          {isPlanFree ? '🟢 Free (Auto-Active)' : '💳 Paid (Bank Deposit Proof)'}
                        </span>

                        {/* Quick Toggle Free / Paid */}
                        <button
                          type="button"
                          onClick={() => {
                            const newType = isPlanFree ? 'paid' : 'free';
                            const newPriceM = isPlanFree ? (plan.priceM || 19) : 0;
                            const newPriceY = isPlanFree ? (plan.priceY || 190) : 0;
                            onUpdateDb((prev) => ({
                              ...prev,
                              plans: prev.plans.map((p) =>
                                p.id === plan.id
                                  ? {
                                      ...p,
                                      isFree: !isPlanFree,
                                      planType: newType,
                                      autoApprove: isPlanFree ? false : true,
                                      priceM: newPriceM,
                                      priceY: newPriceY,
                                    }
                                  : p
                              ),
                            }));
                            showToast(
                              `Plan "${plan.name}" switched to ${isPlanFree ? 'Paid (Bank Deposit)' : 'Free (Auto-Active)'}!`,
                              's'
                            );
                          }}
                          className="text-[10px] font-bold text-orange-600 hover:text-orange-700 underline"
                          title="Switch Free/Paid Mode"
                        >
                          {isPlanFree ? 'Make Paid' : 'Make Free'}
                        </button>
                      </div>

                      <h3 className="text-lg font-black text-slate-900 font-['Outfit']">{plan.name} Plan</h3>
                      
                      {plan.description && (
                        <p className="text-xs text-slate-500 mt-0.5 line-clamp-2">{plan.description}</p>
                      )}

                      <div className="flex items-baseline gap-1 my-2">
                        <span className="text-3xl font-black text-slate-900">${plan.priceM}</span>
                        <span className="text-xs text-slate-500">/mo (${plan.priceY}/yr)</span>
                      </div>

                      {plan.offerText && (
                        <div className="p-2 rounded-xl bg-orange-50 text-[11px] font-semibold text-orange-900 border border-orange-200 my-2">
                          {plan.offerText} {plan.offerExpires ? `• (Ends: ${plan.offerExpires})` : ''}
                        </div>
                      )}

                      <div className="space-y-1.5 pt-2 border-t border-slate-100">
                        {(plan.features || []).map((f, idx) => (
                          <div key={idx} className="flex items-center gap-2 text-xs text-slate-700">
                            <Check className="w-3.5 h-3.5 text-emerald-600 flex-shrink-0" />
                            <span>{f}</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="pt-3 flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setEditingPlan(plan);
                          setPName(plan.name);
                          setPMonthly(plan.priceM);
                          setPYearly(plan.priceY);
                          setPPopular(Boolean(plan.popular));
                          setPDiscountBadge(plan.discountBadge || '');
                          setPOfferText(plan.offerText || '');
                          setPOfferExpires(plan.offerExpires || '');
                          setPDescription(plan.description || '');
                          setPQuota(plan.quota || 50);
                          setPIsFree(Boolean(plan.isFree || plan.planType === 'free' || plan.priceM === 0));
                          setPPlanType(plan.planType || (plan.priceM === 0 ? 'free' : 'paid'));
                          setPAutoApprove(Boolean(plan.autoApprove));
                          setPFeaturesText((plan.features || []).join('\n'));
                        }}
                        className="flex-1 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-xs flex items-center justify-center gap-1"
                      >
                        <Edit3 className="w-3.5 h-3.5" /> Edit Plan
                      </button>
                      {plan.name !== 'Free' && plan.name !== 'Pro' && plan.name !== 'Studio' && (
                        <button
                          type="button"
                          onClick={() => {
                            if (window.confirm(`Delete custom plan ${plan.name}?`)) {
                              onUpdateDb((prev) => ({
                                ...prev,
                                plans: prev.plans.filter((p) => p.id !== plan.id),
                              }));
                              showToast(`Plan ${plan.name} removed`, 's');
                            }
                          }}
                          className="p-2 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-600"
                          title="Delete custom plan"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Add / Edit Plan Dialog */}
            {(isAddingPlan || editingPlan) && (
              <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-fadeIn">
                <div className="w-full max-w-lg p-6 rounded-2xl bg-white shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto">
                  <h3 className="text-base font-bold text-slate-900 font-['Outfit']">
                    {editingPlan ? `Edit ${editingPlan.name} Plan` : 'Create New Subscription Plan'}
                  </h3>
                  
                  <div className="space-y-3 text-xs">
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="font-semibold block mb-1">Plan Name</label>
                        <input
                          type="text"
                          value={pName}
                          onChange={(e) => setPName(e.target.value)}
                          className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-300 font-bold"
                          placeholder="e.g. Ultra, Enterprise"
                        />
                      </div>
                      <div>
                        <label className="font-semibold block mb-1">Daily Generation Limit</label>
                        <input
                          type="number"
                          value={pQuota}
                          onChange={(e) => setPQuota(Number(e.target.value) || 0)}
                          className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-300 font-mono"
                          placeholder="50"
                        />
                      </div>
                    </div>

                    {/* Free vs Paid Plan Mode Control */}
                    <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
                      <label className="font-bold text-slate-900 block text-xs">
                        Activation & Billing Type (کنٹرول: فری یا پیڈ)
                      </label>
                      <div className="grid grid-cols-2 gap-2">
                        <label
                          className={`p-2.5 rounded-xl border-2 cursor-pointer flex flex-col items-start gap-1 transition ${
                            pPlanType === 'free' || pIsFree
                              ? 'border-emerald-500 bg-emerald-50 text-emerald-900'
                              : 'border-slate-200 bg-white text-slate-700'
                          }`}
                        >
                          <div className="flex items-center gap-1.5 font-black text-xs">
                            <input
                              type="radio"
                              name="plan_type_rad"
                              checked={pPlanType === 'free' || pIsFree}
                              onChange={() => {
                                setPPlanType('free');
                                setPIsFree(true);
                                setPMonthly(0);
                                setPYearly(0);
                                setPAutoApprove(true);
                              }}
                              className="text-emerald-600"
                            />
                            <span>🟢 Free (Auto-OK)</span>
                          </div>
                          <span className="text-[10px] text-slate-500">
                            Instantly activated with 1-click for all users.
                          </span>
                        </label>

                        <label
                          className={`p-2.5 rounded-xl border-2 cursor-pointer flex flex-col items-start gap-1 transition ${
                            pPlanType === 'paid' && !pIsFree
                              ? 'border-orange-500 bg-orange-50 text-orange-900'
                              : 'border-slate-200 bg-white text-slate-700'
                          }`}
                        >
                          <div className="flex items-center gap-1.5 font-black text-xs">
                            <input
                              type="radio"
                              name="plan_type_rad"
                              checked={pPlanType === 'paid' && !pIsFree}
                              onChange={() => {
                                setPPlanType('paid');
                                setPIsFree(false);
                                if (pMonthly === 0) setPMonthly(19);
                                if (pYearly === 0) setPYearly(190);
                              }}
                              className="text-orange-600"
                            />
                            <span>💳 Paid (Deposit)</span>
                          </div>
                          <span className="text-[10px] text-slate-500">
                            Users submit Bank receipt & TID for admin approval.
                          </span>
                        </label>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="font-semibold block mb-1">Monthly Price ($)</label>
                        <input
                          type="number"
                          value={pMonthly}
                          onChange={(e) => setPMonthly(Number(e.target.value) || 0)}
                          className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-300"
                        />
                      </div>
                      <div>
                        <label className="font-semibold block mb-1">Yearly Price ($)</label>
                        <input
                          type="number"
                          value={pYearly}
                          onChange={(e) => setPYearly(Number(e.target.value) || 0)}
                          className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-300"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="font-semibold block mb-1">Short Description</label>
                      <input
                        type="text"
                        value={pDescription}
                        onChange={(e) => setPDescription(e.target.value)}
                        className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-300"
                        placeholder="Brief summary of plan target audience..."
                      />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="font-semibold block mb-1">Special Discount Badge</label>
                        <input
                          type="text"
                          value={pDiscountBadge}
                          onChange={(e) => setPDiscountBadge(e.target.value)}
                          className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-300 font-semibold"
                          placeholder="e.g. 🔥 50% OFF LIMITED"
                        />
                      </div>
                      <div>
                        <label className="font-semibold block mb-1">Offer Expiration Date / Note</label>
                        <input
                          type="text"
                          value={pOfferExpires}
                          onChange={(e) => setPOfferExpires(e.target.value)}
                          className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-300"
                          placeholder="e.g. End of Month, March 31"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="font-semibold block mb-1">Offer Sub-Text</label>
                      <input
                        type="text"
                        value={pOfferText}
                        onChange={(e) => setPOfferText(e.target.value)}
                        className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-300"
                        placeholder="e.g. Limited festive discount applied"
                      />
                    </div>

                    <div className="flex items-center gap-2 pt-1">
                      <input
                        type="checkbox"
                        id="plan_popular_chk"
                        checked={pPopular}
                        onChange={(e) => setPPopular(e.target.checked)}
                        className="w-4 h-4 rounded text-orange-500"
                      />
                      <label htmlFor="plan_popular_chk" className="font-bold text-slate-800 text-xs cursor-pointer">
                        Mark as "Most Popular" Plan
                      </label>
                    </div>

                    <div>
                      <label className="font-semibold block mb-1">Features (One line per feature)</label>
                      <textarea
                        rows={5}
                        value={pFeaturesText}
                        onChange={(e) => setPFeaturesText(e.target.value)}
                        className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-300 font-mono text-xs"
                        placeholder="Feature 1&#10;Feature 2&#10;Feature 3"
                      />
                    </div>
                  </div>

                  <div className="flex gap-2 pt-2">
                    <button
                      type="button"
                      onClick={() => {
                        setEditingPlan(null);
                        setIsAddingPlan(false);
                      }}
                      className="flex-1 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs"
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        if (!pName) {
                          showToast('Plan name is required', 'e');
                          return;
                        }
                        const features = pFeaturesText.split('\n').map((s) => s.trim()).filter(Boolean);

                        if (editingPlan) {
                          onUpdateDb((prev) => ({
                            ...prev,
                            plans: prev.plans.map((p) =>
                              p.id === editingPlan.id
                                ? {
                                    ...p,
                                    name: pName,
                                    priceM: pMonthly,
                                    priceY: pYearly,
                                    popular: pPopular,
                                    features,
                                    description: pDescription,
                                    discountBadge: pDiscountBadge || undefined,
                                    offerText: pOfferText || undefined,
                                    offerExpires: pOfferExpires || undefined,
                                    quota: pQuota,
                                    isFree: pIsFree || pPlanType === 'free',
                                    planType: pPlanType,
                                    autoApprove: pAutoApprove || pIsFree,
                                  }
                                : p
                            ),
                          }));
                          showToast(`Plan ${pName} updated successfully`, 's');
                        } else {
                          const newPlan: Plan = {
                            id: Date.now(),
                            name: pName,
                            priceM: pMonthly,
                            priceY: pYearly,
                            popular: pPopular,
                            features,
                            description: pDescription,
                            discountBadge: pDiscountBadge || undefined,
                            offerText: pOfferText || undefined,
                            offerExpires: pOfferExpires || undefined,
                            quota: pQuota,
                            active: true,
                            isFree: pIsFree || pPlanType === 'free',
                            planType: pPlanType,
                            autoApprove: pAutoApprove || pIsFree,
                          };
                          onUpdateDb((prev) => ({
                            ...prev,
                            plans: [...prev.plans, newPlan],
                          }));
                          showToast(`New plan ${pName} added successfully`, 's');
                        }
                        setEditingPlan(null);
                        setIsAddingPlan(false);
                      }}
                      className="flex-1 py-2 rounded-xl bg-orange-500 hover:bg-orange-600 text-white font-bold text-xs shadow"
                    >
                      Save Plan
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* TAB 8: SETTINGS & PIN */}
        {activeTab === 'settings' && (
          <div className="space-y-6 max-w-3xl">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-xl font-bold text-slate-900 font-['Outfit']">System & Security Settings</h2>
                <p className="text-xs text-slate-500">Configure global website identity, daily user limits, and administrator master PIN.</p>
              </div>
              <button
                type="button"
                onClick={() => {
                  showToast('All system & security settings saved successfully!', 's');
                }}
                className="py-2 px-4 rounded-xl bg-orange-500 hover:bg-orange-600 text-white font-bold text-xs flex items-center gap-1.5 shadow-md transition"
              >
                <Check className="w-3.5 h-3.5" />
                <span>Save All Settings</span>
              </button>
            </div>

            <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-sm space-y-4">
              <h3 className="text-sm font-bold text-slate-900">Administrator Credentials & Master Security PIN</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Admin Username
                  </label>
                  <input
                    type="text"
                    value={db.settings.adminUsername || 'aimasterhum'}
                    onChange={(e) => {
                      const adminUsername = e.target.value;
                      onUpdateDb((prev) => ({
                        ...prev,
                        settings: { ...prev.settings, adminUsername },
                      }));
                    }}
                    className="w-full py-2.5 px-3 rounded-xl bg-slate-50 border border-slate-300 font-semibold text-xs text-slate-900 outline-none focus:border-orange-500"
                    placeholder="aimasterhum"
                  />
                  <p className="text-[11px] text-slate-500 mt-1">Default User: <span className="font-mono font-bold text-orange-600">aimasterhum</span></p>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Admin Password / Security PIN
                  </label>
                  <input
                    type="text"
                    value={db.settings.adminPassword || db.settings.pin || '804804'}
                    onChange={(e) => {
                      const adminPassword = e.target.value;
                      onUpdateDb((prev) => ({
                        ...prev,
                        settings: { ...prev.settings, adminPassword, pin: adminPassword },
                      }));
                    }}
                    className="w-full py-2.5 px-3 rounded-xl bg-slate-50 border border-slate-300 font-mono font-bold text-xs text-slate-900 outline-none focus:border-orange-500"
                    placeholder="804804"
                  />
                  <p className="text-[11px] text-slate-500 mt-1">Default Password: <span className="font-mono font-bold text-orange-600">804804</span></p>
                </div>
              </div>
            </div>

            <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-sm space-y-4">
              <h3 className="text-sm font-bold text-slate-900">Daily Generation Limits</h3>
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold mb-1">Free Tier Limit</label>
                  <input
                    type="number"
                    value={db.settings.freeLimit}
                    onChange={(e) => {
                      const freeLimit = Number(e.target.value) || 3;
                      onUpdateDb((prev) => ({
                        ...prev,
                        settings: { ...prev.settings, freeLimit },
                      }));
                    }}
                    className="w-full px-3 py-2 text-xs rounded-xl bg-slate-50 border border-slate-300"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Pro Tier Limit</label>
                  <input
                    type="number"
                    value={db.settings.proLimit}
                    onChange={(e) => {
                      const proLimit = Number(e.target.value) || 50;
                      onUpdateDb((prev) => ({
                        ...prev,
                        settings: { ...prev.settings, proLimit },
                      }));
                    }}
                    className="w-full px-3 py-2 text-xs rounded-xl bg-slate-50 border border-slate-300"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Guest Limit</label>
                  <input
                    type="number"
                    value={db.settings.guestLimit}
                    onChange={(e) => {
                      const guestLimit = Number(e.target.value) || 1;
                      onUpdateDb((prev) => ({
                        ...prev,
                        settings: { ...prev.settings, guestLimit },
                      }));
                    }}
                    className="w-full px-3 py-2 text-xs rounded-xl bg-slate-50 border border-slate-300"
                  />
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 9: BACKUP & RESTORE */}
        {activeTab === 'backup' && (
          <div className="space-y-6 max-w-2xl">
            <div>
              <h2 className="text-xl font-bold text-slate-900 font-['Outfit']">Backup, Export & Disaster Recovery</h2>
              <p className="text-xs text-slate-500">Download complete configuration or restore your custom settings seamlessly.</p>
            </div>

            <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-sm space-y-4">
              <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <Download className="w-4 h-4 text-orange-600" /> Export System JSON Backup
              </h3>
              <p className="text-xs text-slate-600">
                Exports all users, content items, custom hero copy, API keys, and Auth Ad configurations in a single JSON file.
              </p>
              <button
                type="button"
                onClick={handleExportBackup}
                className="py-2.5 px-5 rounded-xl bg-orange-500 hover:bg-orange-600 text-white font-bold text-xs flex items-center gap-2 shadow-md transition"
              >
                <Download className="w-4 h-4" /> Download Complete JSON
              </button>
            </div>

            <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-sm space-y-4">
              <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <Upload className="w-4 h-4 text-emerald-600" /> Restore from JSON Backup
              </h3>
              <p className="text-xs text-slate-600">
                Upload a previously exported JSON backup file to instantly restore your workspace state.
              </p>
              <label className="inline-flex py-2.5 px-5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs cursor-pointer shadow-md transition items-center gap-2">
                <Upload className="w-4 h-4" /> Select Backup File
                <input type="file" accept=".json" onChange={handleImportBackup} className="hidden" />
              </label>
            </div>
          </div>
        )}

        {/* TAB: PAYMENT REQUESTS & APPROVALS */}
        {activeTab === 'payment-requests' && (
          <PaymentRequestsManager
            db={db}
            onUpdateDb={onUpdateDb}
            showToast={showToast}
          />
        )}

        {/* TAB: BANK ACCOUNTS & RATES */}
        {activeTab === 'bank-accounts' && (
          <BankAccountsManager
            db={db}
            onUpdateDb={onUpdateDb}
            showToast={showToast}
          />
        )}
      </main>
    </div>
  );
};
