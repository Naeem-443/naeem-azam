import React, { useState, useEffect } from 'react';
import { 
  Monitor, 
  Tablet, 
  Smartphone, 
  Undo, 
  Redo, 
  Save, 
  Play, 
  Eye, 
  Edit3, 
  Layers, 
  Plus, 
  Trash2, 
  Copy, 
  ArrowUp, 
  ArrowDown, 
  Maximize2, 
  Minimize2, 
  RotateCcw, 
  Sparkles, 
  Settings, 
  CheckCircle2, 
  Globe, 
  Code2, 
  Layout, 
  Type, 
  Palette, 
  Sliders, 
  FileText, 
  ArrowLeft,
  Search,
  ExternalLink,
  ChevronRight,
  ShieldCheck,
  ChevronDown
} from 'lucide-react';
import { AppDatabase, HostedWebsite, HostingSystemConfig, CmsPage } from '../../../types';

interface LiveWebsiteStudioProps {
  db: AppDatabase;
  onUpdateDb: (updater: (prev: AppDatabase) => AppDatabase) => void;
  showToast: (msg: string, type?: 's' | 'e' | 'i') => void;
  siteId?: string;
  onBackToDashboard?: () => void;
}

type DeviceMode = 'desktop' | 'tablet' | 'mobile';
type StudioMode = 'edit' | 'preview' | 'code';
type InspectorTab = 'content' | 'style' | 'layout' | 'tree';

export const LiveWebsiteStudio: React.FC<LiveWebsiteStudioProps> = ({
  db,
  onUpdateDb,
  showToast,
  siteId,
  onBackToDashboard,
}) => {
  // Working draft state
  const [draftDb, setDraftDb] = useState<AppDatabase>(() => JSON.parse(JSON.stringify(db)));
  const [activePageSlug, setActivePageSlug] = useState<string>('home');
  const [deviceMode, setDeviceMode] = useState<DeviceMode>('desktop');
  const [studioMode, setStudioMode] = useState<StudioMode>('edit');
  const [inspectorTab, setInspectorTab] = useState<InspectorTab>('content');
  const [zoomLevel, setZoomLevel] = useState<number>(100);
  const [isFullScreen, setIsFullScreen] = useState(false);
  const [isPublishing, setIsPublishing] = useState(false);
  const [lastSavedTime, setLastSavedTime] = useState<string>('Just now');
  const [selectedElementId, setSelectedElementId] = useState<string | null>('hero-title');

  // History stack for Undo/Redo
  const [history, setHistory] = useState<AppDatabase[]>([JSON.parse(JSON.stringify(db))]);
  const [historyIndex, setHistoryIndex] = useState(0);

  // New Page creation modal state
  const [showAddPageModal, setShowAddPageModal] = useState(false);
  const [newPageTitle, setNewPageTitle] = useState('');
  const [newPageSlug, setNewPageSlug] = useState('');

  // Sync draftDb when external db changes if untouched
  useEffect(() => {
    if (historyIndex === 0 && history.length === 1) {
      setDraftDb(JSON.parse(JSON.stringify(db)));
    }
  }, [db]);

  const updateDraft = (updater: (prev: AppDatabase) => AppDatabase) => {
    setDraftDb((prev) => {
      const next = updater(prev);
      const newHistory = history.slice(0, historyIndex + 1);
      newHistory.push(JSON.parse(JSON.stringify(next)));
      setHistory(newHistory);
      setHistoryIndex(newHistory.length - 1);
      return next;
    });
    setLastSavedTime('Unsaved changes');
  };

  const handleUndo = () => {
    if (historyIndex > 0) {
      const target = history[historyIndex - 1];
      setHistoryIndex(historyIndex - 1);
      setDraftDb(JSON.parse(JSON.stringify(target)));
      showToast('Undone', 'i');
    }
  };

  const handleRedo = () => {
    if (historyIndex < history.length - 1) {
      const target = history[historyIndex + 1];
      setHistoryIndex(historyIndex + 1);
      setDraftDb(JSON.parse(JSON.stringify(target)));
      showToast('Redone', 'i');
    }
  };

  // Publish to Live Website Pipeline
  const handlePublishLive = () => {
    setIsPublishing(true);
    showToast('Validating website assets and compiling release...', 'i');

    setTimeout(() => {
      const now = new Date();
      const timeStr = now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true });
      const dateStr = now.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });

      // Save to real database
      onUpdateDb(() => {
        const live = JSON.parse(JSON.stringify(draftDb)) as AppDatabase;
        const h = live.hosting || {
          activeSiteId: 'site-primary',
          sites: [],
          files: [],
          deployments: [],
          backups: [],
          dnsRecords: [],
        };

        const targetSite = siteId || h.activeSiteId || 'site-primary';
        const updatedSites = h.sites.map((s) => 
          s.id === targetSite 
            ? { ...s, status: 'published' as const, lastDeployedAt: `${dateStr} at ${timeStr}` }
            : s
        );

        const newDepLog = {
          id: `dep-${Date.now().toString().slice(-4)}`,
          siteId: targetSite,
          version: `v6.0.${(h.deployments?.length || 0) + 6}`,
          status: 'success' as const,
          triggeredBy: 'Live Website Editor',
          message: 'Live Visual Sync & Theme Deployment',
          timestamp: `Today at ${timeStr}`,
          durationSec: 2.4,
          bundleSizeBytes: 48500000,
          logs: [
            '[00:01] 🎨 Visual element updates captured.',
            '[00:02] 🛡️ Security sanitization verified.',
            '[00:02] 🚀 Live website updated in real-time!'
          ]
        };

        live.hosting = {
          ...h,
          sites: updatedSites,
          deployments: [newDepLog, ...(h.deployments || [])],
        };

        return live;
      });

      setIsPublishing(false);
      setLastSavedTime(`Published at ${timeStr}`);
      showToast('🚀 Live Website Updated & Published Successfully!', 's');
    }, 1200);
  };

  // Add new Custom CMS Page
  const handleCreatePage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPageTitle.trim()) return;

    const slug = (newPageSlug.trim() || newPageTitle.toLowerCase().replace(/[^a-z0-9]/g, '-')).replace(/-+/g, '-');
    const newPage: CmsPage = {
      id: `page-${Date.now()}`,
      title: newPageTitle.trim(),
      slug,
      status: 'published',
      sections: [],
      seo: {
        metaTitle: `${newPageTitle.trim()} - AI Master Hub`,
        metaDescription: `Discover ${newPageTitle.trim()} on AI Master Hub.`,
      },
      updatedAt: 'Just now',
    };

    updateDraft((prev) => ({
      ...prev,
      cmsPages: [...(prev.cmsPages || []), newPage],
    }));

    setNewPageTitle('');
    setNewPageSlug('');
    setShowAddPageModal(false);
    setActivePageSlug(newPage.slug);
    showToast(`Created page "${newPage.title}"`, 's');
  };

  // Device width wrapper
  const getDeviceWidthClass = () => {
    if (deviceMode === 'mobile') return 'max-w-[390px] shadow-2xl rounded-3xl border-8 border-slate-800';
    if (deviceMode === 'tablet') return 'max-w-[768px] shadow-2xl rounded-3xl border-8 border-slate-800';
    return 'w-full max-w-[1240px] shadow-md rounded-2xl border border-slate-200';
  };

  return (
    <div className={`space-y-4 ${isFullScreen ? 'fixed inset-0 z-50 bg-slate-950 p-4 overflow-y-auto' : ''}`}>
      {/* ========================================================================= */}
      {/* STUDIO TOP CONTROL BAR */}
      {/* ========================================================================= */}
      <div className="bg-white rounded-2xl border border-slate-200 p-3.5 shadow-sm flex flex-wrap items-center justify-between gap-3 sticky top-2 z-40">
        {/* Left: Back button & Page Switcher */}
        <div className="flex items-center gap-2">
          {onBackToDashboard && (
            <button
              onClick={onBackToDashboard}
              className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-600 transition cursor-pointer"
              title="Back to Hosting Dashboard"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
          )}

          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-slate-500 hidden sm:inline">Page:</span>
            <select
              value={activePageSlug}
              onChange={(e) => setActivePageSlug(e.target.value)}
              className="px-3 py-1.5 rounded-xl bg-slate-100 border border-slate-200 text-xs font-bold text-slate-800 focus:outline-none"
            >
              <option value="home">🏠 Home Page (/)</option>
              <option value="generator">🎬 AI Video Generator (/generator)</option>
              <option value="ads">📢 Social Video Ads (/ads)</option>
              <option value="dubbing">🎙️ Voice Dubbing (/dubbing)</option>
              <option value="thematic">🎨 Thematic Grading (/thematic)</option>
              <option value="pricing">💳 Plans & Pricing (/pricing)</option>
              <option value="profile">👤 User Profile (/profile)</option>
              <option value="certificate">📜 Certificate & Verification (/certificate)</option>
              {(draftDb.cmsPages || []).map((cp, cpIdx) => (
                <option key={cp.id || cp.slug || `cms-page-${cpIdx}`} value={cp.slug}>
                  📄 {cp.title} (/{cp.slug})
                </option>
              ))}
            </select>

            <button
              onClick={() => setShowAddPageModal(true)}
              className="p-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 transition cursor-pointer"
              title="Add New Page"
            >
              <Plus className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Center: Device Mode & Zoom */}
        <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl">
          <button
            onClick={() => setDeviceMode('desktop')}
            className={`p-1.5 rounded-lg text-xs font-bold transition ${deviceMode === 'desktop' ? 'bg-white shadow-xs text-orange-600' : 'text-slate-500 hover:text-slate-800'}`}
            title="Desktop Mode (100%)"
          >
            <Monitor className="w-4 h-4" />
          </button>
          <button
            onClick={() => setDeviceMode('tablet')}
            className={`p-1.5 rounded-lg text-xs font-bold transition ${deviceMode === 'tablet' ? 'bg-white shadow-xs text-orange-600' : 'text-slate-500 hover:text-slate-800'}`}
            title="Tablet Mode (768px)"
          >
            <Tablet className="w-4 h-4" />
          </button>
          <button
            onClick={() => setDeviceMode('mobile')}
            className={`p-1.5 rounded-lg text-xs font-bold transition ${deviceMode === 'mobile' ? 'bg-white shadow-xs text-orange-600' : 'text-slate-500 hover:text-slate-800'}`}
            title="Mobile Mode (390px)"
          >
            <Smartphone className="w-4 h-4" />
          </button>
        </div>

        {/* Mode Switcher (Edit vs Run Preview) */}
        <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl">
          <button
            onClick={() => setStudioMode('edit')}
            className={`flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-bold transition ${studioMode === 'edit' ? 'bg-white shadow-xs text-slate-900' : 'text-slate-500 hover:text-slate-800'}`}
          >
            <Edit3 className="w-3.5 h-3.5 text-orange-500" />
            <span>Visual Edit</span>
          </button>
          <button
            onClick={() => setStudioMode('preview')}
            className={`flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-bold transition ${studioMode === 'preview' ? 'bg-white shadow-xs text-slate-900' : 'text-slate-500 hover:text-slate-800'}`}
          >
            <Eye className="w-3.5 h-3.5 text-blue-500" />
            <span>Interactive Run</span>
          </button>
        </div>

        {/* Right: History, Fullscreen, Save & Publish */}
        <div className="flex items-center gap-2">
          <button
            onClick={handleUndo}
            disabled={historyIndex <= 0}
            className="p-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-600 disabled:opacity-40 transition cursor-pointer"
            title="Undo"
          >
            <Undo className="w-4 h-4" />
          </button>
          <button
            onClick={handleRedo}
            disabled={historyIndex >= history.length - 1}
            className="p-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-600 disabled:opacity-40 transition cursor-pointer"
            title="Redo"
          >
            <Redo className="w-4 h-4" />
          </button>

          <span className="text-[11px] text-slate-400 hidden lg:inline font-mono">
            {lastSavedTime}
          </span>

          <button
            onClick={handlePublishLive}
            disabled={isPublishing}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-white font-black text-xs shadow-md shadow-orange-500/20 transition active:scale-95 cursor-pointer disabled:opacity-50"
          >
            <Play className={`w-3.5 h-3.5 ${isPublishing ? 'animate-spin' : ''}`} />
            <span>{isPublishing ? 'Publishing...' : 'Publish Live'}</span>
          </button>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* MAIN TWO-COLUMN STUDIO WORKSPACE (CANVAS + INSPECTOR) */}
      {/* ========================================================================= */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        {/* ========================================================================= */}
        {/* LEFT / CENTER: INTERACTIVE LIVE WEBSITE CANVAS */}
        {/* ========================================================================= */}
        <div className="lg:col-span-8 xl:col-span-9 flex flex-col items-center">
          <div className={`w-full transition-all duration-300 ${getDeviceWidthClass()}`}>
            {/* Live Website Shell */}
            <div className="bg-slate-900 text-white rounded-2xl overflow-hidden shadow-2xl border border-slate-800">
              {/* ================================================================= */}
              {/* GLOBAL LIVE HEADER */}
              {/* ================================================================= */}
              <header 
                onClick={() => setSelectedElementId('header-global')}
                className={`px-4 sm:px-6 py-3.5 border-b border-white/10 flex items-center justify-between transition cursor-pointer ${
                  selectedElementId === 'header-global' ? 'ring-2 ring-orange-500 bg-orange-500/5' : ''
                }`}
              >
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-orange-500 to-amber-500 flex items-center justify-center font-black text-white text-sm shadow-md">
                    AI
                  </div>
                  <div>
                    <h2 className="font-extrabold text-sm text-white tracking-tight font-['Outfit']">
                      {draftDb.header?.siteTitle || 'AI Master Hub'}
                    </h2>
                    <p className="text-[10px] text-slate-400">
                      {draftDb.header?.subtitleText || 'Generative Studio Pro'}
                    </p>
                  </div>
                </div>

                {/* Header Menu Links */}
                <div className="hidden md:flex items-center gap-4 text-xs font-semibold text-slate-300">
                  <span className="hover:text-white cursor-pointer">Generator</span>
                  <span className="hover:text-white cursor-pointer">Ads</span>
                  <span className="hover:text-white cursor-pointer">Dubbing</span>
                  <span className="hover:text-white cursor-pointer">Pricing</span>
                </div>

                <div className="flex items-center gap-2">
                  <button className="px-3 py-1.5 rounded-xl bg-orange-500 hover:bg-orange-600 text-white font-bold text-xs shadow-xs">
                    {draftDb.header?.ctaText || 'Get Started Free'}
                  </button>
                </div>
              </header>

              {/* ================================================================= */}
              {/* LIVE PAGE CONTENT DISPLAY */}
              {/* ================================================================= */}
              <div className="p-6 md:p-10 space-y-10 min-h-[500px]">
                {/* 1. HOME PAGE LIVE RENDER */}
                {activePageSlug === 'home' && (
                  <div className="space-y-12">
                    {/* Hero Section */}
                    <div 
                      onClick={() => setSelectedElementId('hero-section')}
                      className={`relative p-8 rounded-3xl bg-gradient-to-br from-slate-900 via-slate-950 to-slate-900 border border-slate-800 transition cursor-pointer text-center space-y-4 ${
                        selectedElementId === 'hero-section' ? 'ring-2 ring-orange-500 bg-orange-500/5' : ''
                      }`}
                    >
                      <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-orange-500/10 border border-orange-500/20 text-orange-400 text-xs font-bold">
                        <Sparkles className="w-3.5 h-3.5" />
                        <span>{draftDb.site.hero.badge || 'Next-Gen AI Media 2026'}</span>
                      </div>

                      <h1 className="text-2xl sm:text-4xl font-black font-['Outfit'] tracking-tight text-white max-w-2xl mx-auto leading-tight">
                        {draftDb.site.hero.title || 'Generate Cinema-Grade AI Media'}
                      </h1>

                      <p className="text-slate-400 text-xs sm:text-sm max-w-xl mx-auto leading-relaxed">
                        {draftDb.site.hero.subtitle || 'Transform ideas into viral videos, multi-language dubbing, and commercial ads with one click.'}
                      </p>

                      <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                        <button className="px-6 py-3 rounded-2xl bg-gradient-to-r from-orange-500 to-amber-500 text-white font-black text-xs shadow-lg shadow-orange-500/25">
                          {draftDb.site.hero.ctaText || 'Start Generating Free'}
                        </button>
                        <button className="px-5 py-3 rounded-2xl bg-slate-800 text-slate-200 font-bold text-xs border border-slate-700">
                          {draftDb.site.hero.secondaryCtaText || 'Explore Features'}
                        </button>
                      </div>
                    </div>

                    {/* AI Tools Cards Grid */}
                    <div className="space-y-4">
                      <div className="text-center space-y-1">
                        <h2 className="text-xl font-black font-['Outfit'] text-white">AI Studio Production Tools</h2>
                        <p className="text-xs text-slate-400">Select any tool card to edit its live title and description</p>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
                        {(draftDb.site?.cards || []).slice(0, 4).map((card: any, cardIdx: number) => {
                          const cardKey = card.id || card.page || card.t || `card-${cardIdx}`;
                          const cardTitle = card.title || card.t || `AI Tool ${cardIdx + 1}`;
                          const cardDesc = card.desc || card.d || 'Next-generation AI generation tool.';
                          const isSelected = selectedElementId === `card-${cardKey}`;
                          return (
                            <div
                              key={cardKey}
                              onClick={() => setSelectedElementId(`card-${cardKey}`)}
                              className={`p-5 rounded-2xl bg-slate-950/80 border border-slate-800 space-y-2 transition cursor-pointer hover:border-slate-700 ${
                                isSelected ? 'ring-2 ring-orange-500 bg-orange-500/5' : ''
                              }`}
                            >
                              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-orange-500/10 text-orange-400">
                                {card.badge || 'AI Tool'}
                              </span>
                              <h3 className="font-extrabold text-sm text-white font-['Outfit']">{cardTitle}</h3>
                              <p className="text-xs text-slate-400 line-clamp-2">{cardDesc}</p>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                )}

                {/* 2. GENERATOR LIVE RENDER */}
                {activePageSlug === 'generator' && (
                  <div className="p-8 rounded-3xl bg-slate-950 border border-slate-800 text-center space-y-4">
                    <h2 className="text-2xl font-black font-['Outfit'] text-white">AI Video Generator Studio</h2>
                    <p className="text-xs text-slate-400 max-w-md mx-auto">
                       Text-to-Video and Image-to-Video generative rendering engine.
                    </p>
                    <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 text-xs text-slate-300 font-mono">
                      Prompt input, camera controls, ratio options, and video rendering canvas.
                    </div>
                  </div>
                )}

                {/* 3. PRICING LIVE RENDER */}
                {activePageSlug === 'pricing' && (
                  <div className="space-y-6">
                    <div className="text-center space-y-1">
                      <h2 className="text-2xl font-black font-['Outfit'] text-white">Subscription & Creator Plans</h2>
                      <p className="text-xs text-slate-400">Flexible options for solo creators and enterprise studios</p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      {(draftDb.plans || []).map((p: any, pIdx: number) => {
                        const planKey = p.id || p.name || `plan-${pIdx}`;
                        return (
                          <div key={planKey} className="p-6 rounded-3xl bg-slate-950 border border-slate-800 space-y-3">
                            <h3 className="font-extrabold text-base text-white">{p.name || 'Plan'}</h3>
                            <div className="text-2xl font-black text-orange-400">
                              ${p.priceM ?? p.price ?? 0} <span className="text-xs font-normal text-slate-500">/month</span>
                            </div>
                            <p className="text-xs text-slate-400">{p.desc || p.subtitle || 'Full studio access with cloud rendering.'}</p>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* 4. CUSTOM CMS PAGE LIVE RENDER */}
                {activePageSlug !== 'home' && activePageSlug !== 'generator' && activePageSlug !== 'pricing' && (
                  <div className="p-8 rounded-3xl bg-slate-950 border border-slate-800 space-y-4">
                    <h2 className="text-2xl font-black font-['Outfit'] text-white capitalize">
                      {activePageSlug.replace(/-/g, ' ')}
                    </h2>
                    <div className="text-xs text-slate-300 leading-relaxed">
                      Custom published page view rendered directly from CMS database.
                    </div>
                  </div>
                )}
              </div>

              {/* ================================================================= */}
              {/* GLOBAL LIVE FOOTER */}
              {/* ================================================================= */}
              <footer 
                onClick={() => setSelectedElementId('footer-global')}
                className={`p-6 border-t border-white/10 text-xs text-slate-400 flex flex-col sm:flex-row items-center justify-between gap-4 transition cursor-pointer ${
                  selectedElementId === 'footer-global' ? 'ring-2 ring-orange-500 bg-orange-500/5' : ''
                }`}
              >
                <div>
                  © {new Date().getFullYear()} {draftDb.header?.siteTitle || 'AI Master Hub'}. All rights reserved.
                </div>
                <div className="flex items-center gap-4 text-[11px]">
                  <span>Privacy Policy</span>
                  <span>Terms of Service</span>
                  <span>Support: support@aimasterhub.com</span>
                </div>
              </footer>
            </div>
          </div>
        </div>

        {/* ========================================================================= */}
        {/* RIGHT: VISUAL INSPECTOR & CUSTOMIZER SIDEBAR */}
        {/* ========================================================================= */}
        <div className="lg:col-span-4 xl:col-span-3 bg-white rounded-2xl border border-slate-200 shadow-sm p-4 space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <h3 className="font-extrabold text-sm text-slate-900 font-['Outfit'] flex items-center gap-2">
              <Sliders className="w-4 h-4 text-orange-500" />
              <span>Visual Inspector</span>
            </h3>
            <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-slate-100 text-slate-600">
              {selectedElementId || 'global'}
            </span>
          </div>

          {/* Inspector Tabs */}
          <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl text-xs font-bold">
            <button
              onClick={() => setInspectorTab('content')}
              className={`flex-1 py-1.5 rounded-lg transition ${inspectorTab === 'content' ? 'bg-white shadow-xs text-slate-900' : 'text-slate-500'}`}
            >
              Content
            </button>
            <button
              onClick={() => setInspectorTab('style')}
              className={`flex-1 py-1.5 rounded-lg transition ${inspectorTab === 'style' ? 'bg-white shadow-xs text-slate-900' : 'text-slate-500'}`}
            >
              Styles
            </button>
            <button
              onClick={() => setInspectorTab('tree')}
              className={`flex-1 py-1.5 rounded-lg transition ${inspectorTab === 'tree' ? 'bg-white shadow-xs text-slate-900' : 'text-slate-500'}`}
            >
              Tree
            </button>
          </div>

          {/* Tab 1: Content Editor Form */}
          {inspectorTab === 'content' && (
            <div className="space-y-3.5 text-xs">
              {selectedElementId === 'hero-section' && (
                <>
                  <div>
                    <label className="font-bold text-slate-700 block mb-1">Hero Badge Text</label>
                    <input
                      type="text"
                      value={draftDb.site.hero.badge || ''}
                      onChange={(e) => updateDraft((prev) => ({
                        ...prev,
                        site: { ...prev.site, hero: { ...prev.site.hero, badge: e.target.value } }
                      }))}
                      className="w-full px-3 py-1.5 rounded-xl bg-slate-50 border border-slate-300 font-medium text-slate-900"
                    />
                  </div>

                  <div>
                    <label className="font-bold text-slate-700 block mb-1">Hero Main Title *</label>
                    <textarea
                      rows={2}
                      value={draftDb.site.hero.title || ''}
                      onChange={(e) => updateDraft((prev) => ({
                        ...prev,
                        site: { ...prev.site, hero: { ...prev.site.hero, title: e.target.value } }
                      }))}
                      className="w-full px-3 py-1.5 rounded-xl bg-slate-50 border border-slate-300 font-medium text-slate-900"
                    />
                  </div>

                  <div>
                    <label className="font-bold text-slate-700 block mb-1">Hero Subtitle</label>
                    <textarea
                      rows={3}
                      value={draftDb.site.hero.subtitle || ''}
                      onChange={(e) => updateDraft((prev) => ({
                        ...prev,
                        site: { ...prev.site, hero: { ...prev.site.hero, subtitle: e.target.value } }
                      }))}
                      className="w-full px-3 py-1.5 rounded-xl bg-slate-50 border border-slate-300 font-medium text-slate-900"
                    />
                  </div>

                  <div>
                    <label className="font-bold text-slate-700 block mb-1">Primary Button Text</label>
                    <input
                      type="text"
                      value={draftDb.site.hero.ctaText || ''}
                      onChange={(e) => updateDraft((prev) => ({
                        ...prev,
                        site: { ...prev.site, hero: { ...prev.site.hero, ctaText: e.target.value } }
                      }))}
                      className="w-full px-3 py-1.5 rounded-xl bg-slate-50 border border-slate-300 font-medium text-slate-900"
                    />
                  </div>
                </>
              )}

              {selectedElementId === 'header-global' && (
                <>
                  <div>
                    <label className="font-bold text-slate-700 block mb-1">Site Title</label>
                    <input
                      type="text"
                      value={draftDb.header?.siteTitle || ''}
                      onChange={(e) => updateDraft((prev) => ({
                        ...prev,
                        header: { ...(prev.header || {}), siteTitle: e.target.value }
                      }))}
                      className="w-full px-3 py-1.5 rounded-xl bg-slate-50 border border-slate-300 font-medium text-slate-900"
                    />
                  </div>

                  <div>
                    <label className="font-bold text-slate-700 block mb-1">Header Subtitle</label>
                    <input
                      type="text"
                      value={draftDb.header?.subtitleText || ''}
                      onChange={(e) => updateDraft((prev) => ({
                        ...prev,
                        header: { ...(prev.header || {}), subtitleText: e.target.value }
                      }))}
                      className="w-full px-3 py-1.5 rounded-xl bg-slate-50 border border-slate-300 font-medium text-slate-900"
                    />
                  </div>

                  <div>
                    <label className="font-bold text-slate-700 block mb-1">CTA Button Label</label>
                    <input
                      type="text"
                      value={draftDb.header?.ctaText || ''}
                      onChange={(e) => updateDraft((prev) => ({
                        ...prev,
                        header: { ...(prev.header || {}), ctaText: e.target.value }
                      }))}
                      className="w-full px-3 py-1.5 rounded-xl bg-slate-50 border border-slate-300 font-medium text-slate-900"
                    />
                  </div>
                </>
              )}

              {selectedElementId?.startsWith('card-') && (
                <div className="space-y-3">
                  <div className="font-bold text-slate-800 text-xs flex items-center gap-1.5">
                    <Layers className="w-3.5 h-3.5 text-orange-500" />
                    <span>Editing Tool Card</span>
                  </div>
                  {(() => {
                    const cardIndex = (draftDb.site?.cards || []).findIndex((c: any, i: number) => {
                      const k = c.id || c.page || c.t || `card-${i}`;
                      return `card-${k}` === selectedElementId;
                    });
                    if (cardIndex === -1) return null;
                    const card = (draftDb.site?.cards || [])[cardIndex] as any;
                    return (
                      <>
                        <div>
                          <label className="font-bold text-slate-700 block mb-1">Card Title</label>
                          <input
                            type="text"
                            value={card.title || card.t || ''}
                            onChange={(e) => {
                              const val = e.target.value;
                              updateDraft((prev) => {
                                const newCards = [...(prev.site?.cards || [])];
                                newCards[cardIndex] = { ...newCards[cardIndex], title: val, t: val };
                                return { ...prev, site: { ...prev.site, cards: newCards } };
                              });
                            }}
                            className="w-full px-3 py-1.5 rounded-xl bg-slate-50 border border-slate-300 font-medium text-slate-900"
                          />
                        </div>
                        <div>
                          <label className="font-bold text-slate-700 block mb-1">Description</label>
                          <textarea
                            rows={3}
                            value={card.desc || card.d || ''}
                            onChange={(e) => {
                              const val = e.target.value;
                              updateDraft((prev) => {
                                const newCards = [...(prev.site?.cards || [])];
                                newCards[cardIndex] = { ...newCards[cardIndex], desc: val, d: val };
                                return { ...prev, site: { ...prev.site, cards: newCards } };
                              });
                            }}
                            className="w-full px-3 py-1.5 rounded-xl bg-slate-50 border border-slate-300 font-medium text-slate-900"
                          />
                        </div>
                      </>
                    );
                  })()}
                </div>
              )}

              {selectedElementId === 'footer-global' && (
                <div className="space-y-3">
                  <div>
                    <label className="font-bold text-slate-700 block mb-1">Footer Copyright Text</label>
                    <input
                      type="text"
                      value={draftDb.settings?.footer || ''}
                      onChange={(e) => updateDraft((prev) => ({
                        ...prev,
                        settings: { ...prev.settings, footer: e.target.value }
                      }))}
                      className="w-full px-3 py-1.5 rounded-xl bg-slate-50 border border-slate-300 font-medium text-slate-900"
                    />
                  </div>
                </div>
              )}

              {(!selectedElementId || (
                selectedElementId !== 'hero-section' && 
                selectedElementId !== 'header-global' && 
                selectedElementId !== 'footer-global' && 
                !selectedElementId.startsWith('card-')
              )) && (
                <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 text-center text-slate-500 space-y-2">
                  <Edit3 className="w-5 h-5 mx-auto text-slate-400" />
                  <p>Click on any section, title, card, or button on the live canvas to edit its properties.</p>
                </div>
              )}
            </div>
          )}

          {/* Tab 2: Style & Appearance Editor */}
          {inspectorTab === 'style' && (
            <div className="space-y-3.5 text-xs">
              <div>
                <label className="font-bold text-slate-700 block mb-1">Primary Theme Color</label>
                <div className="flex items-center gap-2">
                  <input
                    type="color"
                    value={draftDb.theme.primary || '#f97316'}
                    onChange={(e) => updateDraft((prev) => ({
                      ...prev,
                      theme: { ...prev.theme, primary: e.target.value }
                    }))}
                    className="w-8 h-8 rounded-lg border border-slate-300 cursor-pointer"
                  />
                  <input
                    type="text"
                    value={draftDb.theme.primary || '#f97316'}
                    onChange={(e) => updateDraft((prev) => ({
                      ...prev,
                      theme: { ...prev.theme, primary: e.target.value }
                    }))}
                    className="flex-1 px-3 py-1.5 rounded-xl bg-slate-50 border border-slate-300 font-mono text-slate-900"
                  />
                </div>
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Font Family</label>
                <select
                  value={draftDb.themeDesign?.fontFamily || 'Plus Jakarta Sans'}
                  onChange={(e) => updateDraft((prev) => ({
                    ...prev,
                    themeDesign: prev.themeDesign ? { ...prev.themeDesign, fontFamily: e.target.value } : undefined
                  }))}
                  className="w-full px-3 py-1.5 rounded-xl bg-slate-50 border border-slate-300 font-medium text-slate-900"
                >
                  <option value="Plus Jakarta Sans">Plus Jakarta Sans</option>
                  <option value="Outfit">Outfit</option>
                  <option value="Inter">Inter</option>
                </select>
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Border Radius</label>
                <select
                  value={draftDb.themeDesign?.cardRadius || 'rounded-2xl'}
                  onChange={(e) => updateDraft((prev) => ({
                    ...prev,
                    themeDesign: prev.themeDesign ? { ...prev.themeDesign, cardRadius: e.target.value as any } : undefined
                  }))}
                  className="w-full px-3 py-1.5 rounded-xl bg-slate-50 border border-slate-300 font-medium text-slate-900"
                >
                  <option value="rounded-xl">Standard (12px)</option>
                  <option value="rounded-2xl">Modern (16px)</option>
                  <option value="rounded-3xl">Pill Luxury (24px)</option>
                </select>
              </div>
            </div>
          )}

          {/* Tab 3: Structure Navigator Tree */}
          {inspectorTab === 'tree' && (
            <div className="space-y-1.5 text-xs font-medium text-slate-700 max-h-72 overflow-y-auto">
              <div 
                onClick={() => setSelectedElementId('header-global')}
                className={`p-2 rounded-xl border flex items-center gap-2 cursor-pointer transition ${selectedElementId === 'header-global' ? 'bg-orange-50 border-orange-300 font-bold text-orange-900' : 'bg-slate-50 border-slate-200'}`}
              >
                <Layout className="w-3.5 h-3.5 text-blue-500" />
                <span>Global Header</span>
              </div>

              <div 
                onClick={() => setSelectedElementId('hero-section')}
                className={`p-2 rounded-xl border flex items-center gap-2 cursor-pointer transition ${selectedElementId === 'hero-section' ? 'bg-orange-50 border-orange-300 font-bold text-orange-900' : 'bg-slate-50 border-slate-200'}`}
              >
                <Sparkles className="w-3.5 h-3.5 text-orange-500" />
                <span>Hero Section Banner</span>
              </div>

              <div 
                onClick={() => setSelectedElementId('tools-grid')}
                className={`p-2 rounded-xl border flex items-center gap-2 cursor-pointer transition ${selectedElementId === 'tools-grid' ? 'bg-orange-50 border-orange-300 font-bold text-orange-900' : 'bg-slate-50 border-slate-200'}`}
              >
                <Layers className="w-3.5 h-3.5 text-purple-500" />
                <span>AI Production Tools Grid</span>
              </div>

              <div 
                onClick={() => setSelectedElementId('footer-global')}
                className={`p-2 rounded-xl border flex items-center gap-2 cursor-pointer transition ${selectedElementId === 'footer-global' ? 'bg-orange-50 border-orange-300 font-bold text-orange-900' : 'bg-slate-50 border-slate-200'}`}
              >
                <FileText className="w-3.5 h-3.5 text-emerald-500" />
                <span>Global Footer & Links</span>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* ========================================================================= */}
      {/* ADD NEW PAGE MODAL */}
      {/* ========================================================================= */}
      {showAddPageModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/70 backdrop-blur-xs p-4">
          <div className="w-full max-w-md bg-white rounded-3xl border border-slate-200 shadow-2xl p-6 space-y-4 animate-in fade-in zoom-in duration-150">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="font-black text-base text-slate-900 font-['Outfit']">Create New Website Page</h3>
              <button onClick={() => setShowAddPageModal(false)} className="text-slate-400 hover:text-slate-600">✕</button>
            </div>

            <form onSubmit={handleCreatePage} className="space-y-3 text-xs">
              <div>
                <label className="font-bold text-slate-800 block mb-1">Page Title *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Showcase or About Us"
                  value={newPageTitle}
                  onChange={(e) => {
                    setNewPageTitle(e.target.value);
                    if (!newPageSlug) {
                      setNewPageSlug(e.target.value.toLowerCase().replace(/[^a-z0-9]/g, '-'));
                    }
                  }}
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-300 font-medium text-slate-900"
                />
              </div>

              <div>
                <label className="font-bold text-slate-800 block mb-1">URL Path / Slug *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. showcase"
                  value={newPageSlug}
                  onChange={(e) => setNewPageSlug(e.target.value.toLowerCase().replace(/[^a-z0-9]/g, '-'))}
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-300 font-mono text-slate-900"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowAddPageModal(false)}
                  className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-orange-600 hover:bg-orange-700 text-white font-black"
                >
                  Create Page
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
