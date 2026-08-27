import React, { useState, useEffect } from 'react';
import {
  Monitor,
  Tablet,
  Smartphone,
  Undo,
  Redo,
  Save,
  RotateCcw,
  Sparkles,
  Megaphone,
  Link as LinkIcon,
  ExternalLink,
  Plus,
  Trash2,
  Edit3,
  Eye,
  CheckCircle2,
  AlertCircle,
  Layers,
  ArrowRight,
  Globe,
  Settings,
  Image as ImageIcon,
  Share2,
  Maximize2,
  Minimize2,
  ChevronDown,
  X
} from 'lucide-react';
import { AppDatabase, AdItem, PageId, CmsPage } from '../../../types';
import { HomeSection } from '../../HomeSection';
import { GeneratorSection } from '../../GeneratorSection';
import { AdsSection } from '../../AdsSection';
import { DubbingSection } from '../../DubbingSection';
import { ThematicSection } from '../../ThematicSection';
import { PricingSection } from '../../PricingSection';
import { BlogView } from '../../BlogView';
import { DynamicPageView } from '../../DynamicPageView';
import { Header } from '../../Header';
import { Footer } from '../../Footer';
import { AdBanner } from '../../AdBanner';

interface LiveAdsLinksStudioProps {
  db: AppDatabase;
  onUpdateDb: (updater: (prev: AppDatabase) => AppDatabase) => void;
  showToast?: (msg: string, type?: 's' | 'e' | 'i') => void;
  onReturnToLiveSite?: () => void;
}

type DeviceMode = 'desktop' | 'tablet' | 'mobile';

export const LiveAdsLinksStudio: React.FC<LiveAdsLinksStudioProps> = ({
  db,
  onUpdateDb,
  showToast = (_msg?: string, _type?: 's' | 'e' | 'i') => {},
  onReturnToLiveSite,
}) => {
  // Working draft state
  const [draftDb, setDraftDb] = useState<AppDatabase>(() => JSON.parse(JSON.stringify(db)));
  const [activePage, setActivePage] = useState<string>('home');
  const [deviceMode, setDeviceMode] = useState<DeviceMode>('desktop');
  const [zoomLevel, setZoomLevel] = useState<number>(100);
  const [isFullScreen, setIsFullScreen] = useState(false);
  const [selectedAdId, setSelectedAdId] = useState<string | number | null>('auth-main-ad');
  const [selectedLinkCategory, setSelectedLinkCategory] = useState<'header' | 'footer' | 'social' | 'custom'>('header');
  const [activeSidebarTab, setActiveSidebarTab] = useState<'ads' | 'links' | 'pages'>('ads');
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);

  // New Page creation modal state
  const [showAddPageModal, setShowAddPageModal] = useState(false);
  const [newPageTitle, setNewPageTitle] = useState('');
  const [newPageSlug, setNewPageSlug] = useState('');

  // New Link modal state
  const [showAddLinkModal, setShowAddLinkModal] = useState(false);
  const [newLinkLabel, setNewLinkLabel] = useState('');
  const [newLinkUrl, setNewLinkUrl] = useState('');

  // Sync draft when external db changes
  useEffect(() => {
    setDraftDb(JSON.parse(JSON.stringify(db)));
    setHasUnsavedChanges(false);
  }, [db]);

  const updateDraft = (updater: (prev: AppDatabase) => AppDatabase) => {
    setDraftDb((prev) => {
      const next = updater(prev);
      return next;
    });
    setHasUnsavedChanges(true);
  };

  // Save changes permanently to live database
  const handleSaveChanges = () => {
    onUpdateDb(() => JSON.parse(JSON.stringify(draftDb)));
    setHasUnsavedChanges(false);
    showToast('All Ads & Links changes have been saved and applied to live website!', 's');
  };

  // Revert / Return to original database state
  const handleRevertChanges = () => {
    setDraftDb(JSON.parse(JSON.stringify(db)));
    setHasUnsavedChanges(false);
    showToast('Changes discarded! Reverted back to original website state.', 'i');
  };

  // Add Dynamic Page
  const handleAddNewPage = () => {
    const title = newPageTitle.trim();
    const slug = (newPageSlug.trim() || title.toLowerCase().replace(/[^a-z0-9]+/g, '-')).replace(/^\//, '');
    if (!title || !slug) {
      showToast('Please enter both title and URL slug', 'e');
      return;
    }

    const curCms = Array.isArray(draftDb.cmsPages) ? draftDb.cmsPages : [];
    if (curCms.some((p) => p.slug === slug)) {
      showToast(`Page with slug "/${slug}" already exists`, 'e');
      return;
    }

    const newPage: CmsPage = {
      id: `page-${Date.now()}`,
      slug,
      title,
      description: `Official ${title} page`,
      sections: [
        {
          id: `sec-${Date.now()}-1`,
          type: 'hero',
          title: `Welcome to ${title}`,
          visible: true,
          data: {
            badge: '⚡ Official Hub',
            title: title,
            highlight: 'Creative Experience',
            subtitle: `Explore everything about ${title} with our state-of-the-art AI creative platform.`,
            primaryBtnText: 'Get Started Free',
            primaryBtnLink: '/generator',
            secondaryBtnText: 'View Pricing',
            secondaryBtnLink: '/pricing',
            stats: [
              { value: '100K+', label: 'Active Users' },
              { value: '99.9%', label: 'Uptime SLA' },
              { value: '4.9/5', label: 'Rating' },
            ],
          },
        },
      ],
      updatedAt: new Date().toISOString().slice(0, 10),
      publishedAt: new Date().toISOString().slice(0, 10),
      status: 'published',
    };

    updateDraft((prev) => ({
      ...prev,
      cmsPages: [...(prev.cmsPages || []), newPage],
      pages: [...(prev.pages || []), newPage],
      menus: {
        ...(prev.menus || { headerMenu: [], bottomMenu: [], footerQuickLinks: [] }),
        headerMenu: [
          ...(prev.menus?.headerMenu || []),
          { id: `item-${Date.now()}`, label: title, url: `/${slug}`, visible: true },
        ],
      },
    }));

    setNewPageTitle('');
    setNewPageSlug('');
    setShowAddPageModal(false);
    setActivePage(slug);
    showToast(`Page "/${slug}" created and added to navigation!`, 's');
  };

  // Delete Dynamic Page
  const handleDeletePage = (slug: string) => {
    if (confirm(`Are you sure you want to delete the page "/${slug}"?`)) {
      updateDraft((prev) => ({
        ...prev,
        cmsPages: (prev.cmsPages || []).filter((p) => p.slug !== slug),
        pages: (prev.pages || []).filter((p) => p.slug !== slug),
        menus: {
          ...(prev.menus || { headerMenu: [], bottomMenu: [], footerQuickLinks: [] }),
          headerMenu: (prev.menus?.headerMenu || []).filter((item) => item.url !== `/${slug}` && item.url !== slug),
          bottomMenu: (prev.menus?.bottomMenu || []).filter((item) => item.url !== `/${slug}` && item.url !== slug),
          footerQuickLinks: (prev.menus?.footerQuickLinks || []).filter((item) => item.url !== `/${slug}` && item.url !== slug),
        },
      }));
      if (activePage === slug) {
        setActivePage('home');
      }
      showToast(`Page "/${slug}" deleted successfully`, 'i');
    }
  };

  const dynamicPages = Array.isArray(draftDb.cmsPages) ? draftDb.cmsPages : [];

  return (
    <div className={`space-y-4 ${isFullScreen ? 'fixed inset-0 z-50 bg-slate-900 p-4 overflow-y-auto' : ''}`}>
      {/* ========================================================================= */}
      {/* TOP HEADER CONTROLS & ACTION BAR */}
      {/* ========================================================================= */}
      <div className="bg-slate-900 text-white p-4 rounded-2xl shadow-xl flex flex-wrap items-center justify-between gap-3 border border-slate-800">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-amber-500 to-orange-600 flex items-center justify-center text-white shadow-md shadow-orange-500/20">
            <Megaphone className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-base sm:text-lg font-black font-['Outfit'] tracking-tight">
                Live Website Editor with Ads & Links
              </h2>
              <span className="text-[10px] bg-amber-400/20 text-amber-300 font-extrabold px-2 py-0.5 rounded-full uppercase border border-amber-400/30">
                Option 1
              </span>
            </div>
            <p className="text-xs text-slate-400">
              Live visual website preview with real-time Ad banner management, link routers, and page orchestration.
            </p>
          </div>
        </div>

        {/* Action Buttons: Save & Return */}
        <div className="flex items-center gap-2 flex-wrap">
          {hasUnsavedChanges && (
            <span className="flex items-center gap-1 text-xs font-bold text-amber-400 bg-amber-400/10 px-2.5 py-1 rounded-xl border border-amber-400/20 animate-pulse">
              <span className="w-2 h-2 rounded-full bg-amber-400"></span>
              Unsaved Edits
            </span>
          )}

          {/* Revert / Return button */}
          <button
            type="button"
            onClick={handleRevertChanges}
            className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-xs flex items-center gap-1.5 transition border border-slate-700 cursor-pointer"
            title="Discard changes and restore original website"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Discard / Return</span>
          </button>

          {/* Save / Publish button */}
          <button
            type="button"
            onClick={handleSaveChanges}
            className="px-4 py-2 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 text-white font-extrabold text-xs flex items-center gap-1.5 transition shadow-lg shadow-emerald-500/25 cursor-pointer active:scale-95"
          >
            <Save className="w-4 h-4" />
            <span>Save & Apply to Website</span>
          </button>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* WORKSPACE: LEFT CONTROL INSPECTOR + RIGHT LIVE PREVIEW */}
      {/* ========================================================================= */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* LEFT SIDEBAR INSPECTOR (4 Cols) */}
        <div className="lg:col-span-4 space-y-4">
          {/* Sub-tabs Selector */}
          <div className="bg-white p-1.5 rounded-2xl border border-slate-200 shadow-xs flex items-center gap-1">
            <button
              type="button"
              onClick={() => setActiveSidebarTab('ads')}
              className={`flex-1 py-2 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition ${
                activeSidebarTab === 'ads'
                  ? 'bg-orange-500 text-white shadow-xs'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              <Megaphone className="w-3.5 h-3.5" />
              <span>Ads & Banners ({draftDb.ads?.length || 0})</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveSidebarTab('links')}
              className={`flex-1 py-2 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition ${
                activeSidebarTab === 'links'
                  ? 'bg-orange-500 text-white shadow-xs'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              <LinkIcon className="w-3.5 h-3.5" />
              <span>Links & Nav</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveSidebarTab('pages')}
              className={`flex-1 py-2 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition ${
                activeSidebarTab === 'pages'
                  ? 'bg-orange-500 text-white shadow-xs'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              <Layers className="w-3.5 h-3.5" />
              <span>Pages ({dynamicPages.length + 7})</span>
            </button>
          </div>

          {/* TAB 1: ADS & BANNERS INSPECTOR */}
          {activeSidebarTab === 'ads' && (
            <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm space-y-4 max-h-[720px] overflow-y-auto">
              <div className="flex items-center justify-between border-b border-slate-100 pb-2.5">
                <div className="flex items-center gap-2">
                  <Megaphone className="w-4 h-4 text-orange-500" />
                  <h3 className="text-xs font-black text-slate-800 uppercase tracking-wider">
                    Official Ad Banners Suite
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    const newAd: AdItem = {
                      id: `ad-${Date.now()}`,
                      title: 'Special VIP Offer',
                      position: 'header-top',
                      targetPage: 'all',
                      imageUrl: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=800&auto=format&fit=crop&q=80',
                      image: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=800&auto=format&fit=crop&q=80',
                      link: '/pricing',
                      targetUrl: '/pricing',
                      enabled: true,
                      clicks: 0,
                      impressions: 0,
                      deviceVisibility: 'all',
                    };
                    updateDraft((prev) => ({
                      ...prev,
                      ads: [newAd, ...(prev.ads || [])],
                    }));
                    setSelectedAdId(newAd.id);
                    showToast('New Ad campaign added!', 's');
                  }}
                  className="px-2.5 py-1 rounded-xl bg-orange-50 hover:bg-orange-100 text-orange-600 text-xs font-bold flex items-center gap-1 transition"
                >
                  <Plus className="w-3.5 h-3.5" /> Add Ad
                </button>
              </div>

              {/* Special Auth Screen Ad Banner Customizer */}
              <div className="p-3.5 rounded-2xl bg-gradient-to-br from-amber-500/10 to-orange-500/10 border border-orange-200 space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-black text-amber-950 flex items-center gap-1.5">
                    <Sparkles className="w-4 h-4 text-orange-500" /> Auth Screen AI Master Ad
                  </span>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input
                      type="checkbox"
                      checked={draftDb.authAd?.enabled !== false}
                      onChange={(e) => {
                        const enabled = e.target.checked;
                        updateDraft((prev) => ({
                          ...prev,
                          authAd: { ...prev.authAd, enabled },
                        }));
                      }}
                      className="sr-only peer"
                    />
                    <div className="w-9 h-5 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-orange-500"></div>
                  </label>
                </div>
                <div className="space-y-1.5 text-xs">
                  <label className="font-bold text-slate-700">Auth Ad Headline</label>
                  <input
                    type="text"
                    value={draftDb.authAd?.headline || 'Unlock Next-Gen AI Video Creation'}
                    onChange={(e) => {
                      const val = e.target.value;
                      updateDraft((prev) => ({
                        ...prev,
                        authAd: { ...prev.authAd, headline: val },
                      }));
                    }}
                    className="w-full px-2.5 py-1.5 rounded-xl bg-white border border-slate-200 font-medium text-xs text-slate-800"
                  />
                </div>
                <div className="space-y-1.5 text-xs">
                  <label className="font-bold text-slate-700">Auth Ad Subtitle</label>
                  <input
                    type="text"
                    value={draftDb.authAd?.subHeadline || 'Sign in now to access multi-model AI generators.'}
                    onChange={(e) => {
                      const val = e.target.value;
                      updateDraft((prev) => ({
                        ...prev,
                        authAd: { ...prev.authAd, subHeadline: val },
                      }));
                    }}
                    className="w-full px-2.5 py-1.5 rounded-xl bg-white border border-slate-200 font-medium text-xs text-slate-800"
                  />
                </div>
              </div>

              {/* All Ad Items List */}
              <div className="space-y-2.5">
                {(draftDb.ads || []).map((ad, idx) => {
                  const isSelected = selectedAdId === ad.id;
                  return (
                    <div
                      key={ad.id || idx}
                      className={`p-3 rounded-2xl border transition ${
                        isSelected
                          ? 'border-orange-500 bg-orange-50/40 shadow-xs'
                          : 'border-slate-200 bg-white hover:border-slate-300'
                      }`}
                    >
                      <div className="flex items-center justify-between mb-2">
                        <span className="font-bold text-xs text-slate-900 truncate max-w-[180px]">
                          {ad.title}
                        </span>
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => setSelectedAdId(isSelected ? null : ad.id)}
                            className="p-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-600 text-xs"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              updateDraft((prev) => ({
                                ...prev,
                                ads: (prev.ads || []).filter((a) => a.id !== ad.id),
                              }));
                              showToast('Ad deleted', 'i');
                            }}
                            className="p-1 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-600 text-xs"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>

                      {/* Editing Panel if Selected */}
                      {isSelected ? (
                        <div className="space-y-2 pt-2 border-t border-slate-100 text-xs">
                          <div>
                            <label className="font-bold text-slate-600 block mb-1">Title</label>
                            <input
                              type="text"
                              value={ad.title}
                              onChange={(e) => {
                                const v = e.target.value;
                                updateDraft((prev) => ({
                                  ...prev,
                                  ads: (prev.ads || []).map((a) => (a.id === ad.id ? { ...a, title: v } : a)),
                                }));
                              }}
                              className="w-full px-2.5 py-1.5 rounded-xl bg-slate-50 border border-slate-200 text-xs font-bold"
                            />
                          </div>

                          <div className="grid grid-cols-2 gap-2">
                            <div>
                              <label className="font-bold text-slate-600 block mb-1">Position</label>
                              <select
                                value={ad.position}
                                onChange={(e) => {
                                  const v = e.target.value as any;
                                  updateDraft((prev) => ({
                                    ...prev,
                                    ads: (prev.ads || []).map((a) => (a.id === ad.id ? { ...a, position: v } : a)),
                                  }));
                                }}
                                className="w-full px-2.5 py-1.5 rounded-xl bg-slate-50 border border-slate-200 text-xs"
                              >
                                <option value="header-top">Header Top</option>
                                <option value="below-header">Below Header</option>
                                <option value="homepage-mid">Homepage Mid</option>
                                <option value="between-sections">Between Sections</option>
                                <option value="sidebar">Sidebar</option>
                                <option value="before-footer">Before Footer</option>
                                <option value="footer-bottom">Footer Bottom</option>
                              </select>
                            </div>
                            <div>
                              <label className="font-bold text-slate-600 block mb-1">Target Page</label>
                              <input
                                type="text"
                                value={ad.targetPage || 'all'}
                                onChange={(e) => {
                                  const v = e.target.value;
                                  updateDraft((prev) => ({
                                    ...prev,
                                    ads: (prev.ads || []).map((a) => (a.id === ad.id ? { ...a, targetPage: v } : a)),
                                  }));
                                }}
                                placeholder="all, home, pricing..."
                                className="w-full px-2.5 py-1.5 rounded-xl bg-slate-50 border border-slate-200 text-xs"
                              />
                            </div>
                          </div>

                          <div>
                            <label className="font-bold text-slate-600 block mb-1">Target Link URL</label>
                            <input
                              type="text"
                              value={ad.targetUrl || ad.link || ''}
                              onChange={(e) => {
                                const v = e.target.value;
                                updateDraft((prev) => ({
                                  ...prev,
                                  ads: (prev.ads || []).map((a) => (a.id === ad.id ? { ...a, link: v, targetUrl: v } : a)),
                                }));
                              }}
                              placeholder="e.g. /pricing or https://example.com"
                              className="w-full px-2.5 py-1.5 rounded-xl bg-slate-50 border border-slate-200 text-xs font-mono"
                            />
                          </div>

                          <div>
                            <label className="font-bold text-slate-600 block mb-1">Image / Banner URL</label>
                            <input
                              type="text"
                              value={ad.imageUrl || ad.image || ''}
                              onChange={(e) => {
                                const v = e.target.value;
                                updateDraft((prev) => ({
                                  ...prev,
                                  ads: (prev.ads || []).map((a) => (a.id === ad.id ? { ...a, imageUrl: v, image: v } : a)),
                                }));
                              }}
                              className="w-full px-2.5 py-1.5 rounded-xl bg-slate-50 border border-slate-200 text-xs font-mono"
                            />
                          </div>

                          <div className="flex items-center justify-between pt-1">
                            <span className="font-bold text-slate-700">Display Active:</span>
                            <label className="relative inline-flex items-center cursor-pointer">
                              <input
                                type="checkbox"
                                checked={ad.enabled !== false}
                                onChange={(e) => {
                                  const v = e.target.checked;
                                  updateDraft((prev) => ({
                                    ...prev,
                                    ads: (prev.ads || []).map((a) => (a.id === ad.id ? { ...a, enabled: v } : a)),
                                  }));
                                }}
                                className="sr-only peer"
                              />
                              <div className="w-8 h-4 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-3 after:w-3 after:transition-all peer-checked:bg-emerald-500"></div>
                            </label>
                          </div>
                        </div>
                      ) : (
                        <div className="flex items-center justify-between text-[11px] text-slate-500">
                          <span className="font-mono truncate">{ad.targetUrl || ad.link || 'No URL'}</span>
                          <span className={`font-bold px-1.5 py-0.2 rounded-md ${ad.enabled !== false ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-500'}`}>
                            {ad.enabled !== false ? 'Live' : 'Paused'}
                          </span>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* TAB 2: LINKS & NAVIGATION INSPECTOR */}
          {activeSidebarTab === 'links' && (
            <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm space-y-4 max-h-[720px] overflow-y-auto">
              <div className="flex items-center justify-between border-b border-slate-100 pb-2.5">
                <div className="flex items-center gap-2">
                  <LinkIcon className="w-4 h-4 text-orange-500" />
                  <h3 className="text-xs font-black text-slate-800 uppercase tracking-wider">
                    Website Links & Menus
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setShowAddLinkModal(true)}
                  className="px-2.5 py-1 rounded-xl bg-orange-50 hover:bg-orange-100 text-orange-600 text-xs font-bold flex items-center gap-1 transition"
                >
                  <Plus className="w-3.5 h-3.5" /> Add Link
                </button>
              </div>

              {/* Link Categories Tabs */}
              <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl text-xs">
                {(['header', 'footer', 'social'] as const).map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setSelectedLinkCategory(cat)}
                    className={`flex-1 py-1 rounded-lg font-bold capitalize transition ${
                      selectedLinkCategory === cat
                        ? 'bg-white text-slate-900 shadow-xs'
                        : 'text-slate-500 hover:text-slate-800'
                    }`}
                  >
                    {cat} Links
                  </button>
                ))}
              </div>

              {/* Header Menus Link List */}
              {selectedLinkCategory === 'header' && (
                <div className="space-y-2">
                  {(draftDb.menus?.headerMenu || []).map((item, idx) => (
                    <div key={item.id || idx} className="p-2.5 rounded-xl border border-slate-200 bg-slate-50/60 flex items-center justify-between gap-2">
                      <div className="min-w-0 flex-1">
                        <input
                          type="text"
                          value={item.label}
                          onChange={(e) => {
                            const newLbl = e.target.value;
                            updateDraft((prev) => ({
                              ...prev,
                              menus: {
                                ...(prev.menus || { headerMenu: [], bottomMenu: [], footerQuickLinks: [] }),
                                headerMenu: (prev.menus?.headerMenu || []).map((it) =>
                                  it.id === item.id ? { ...it, label: newLbl } : it
                                ),
                              },
                            }));
                          }}
                          className="font-bold text-xs text-slate-900 bg-transparent border-none outline-none focus:bg-white focus:ring-1 focus:ring-orange-500 rounded px-1"
                        />
                        <input
                          type="text"
                          value={item.url}
                          onChange={(e) => {
                            const newUrl = e.target.value;
                            updateDraft((prev) => ({
                              ...prev,
                              menus: {
                                ...(prev.menus || { headerMenu: [], bottomMenu: [], footerQuickLinks: [] }),
                                headerMenu: (prev.menus?.headerMenu || []).map((it) =>
                                  it.id === item.id ? { ...it, url: newUrl } : it
                                ),
                              },
                            }));
                          }}
                          className="font-mono text-[11px] text-slate-500 bg-transparent border-none outline-none focus:bg-white focus:ring-1 focus:ring-orange-500 rounded px-1 w-full block"
                        />
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          updateDraft((prev) => ({
                            ...prev,
                            menus: {
                              ...(prev.menus || { headerMenu: [], bottomMenu: [], footerQuickLinks: [] }),
                              headerMenu: (prev.menus?.headerMenu || []).filter((it) => it.id !== item.id),
                            },
                          }));
                          showToast('Header link removed', 'i');
                        }}
                        className="p-1.5 rounded-lg text-rose-500 hover:bg-rose-50 transition"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              )}

              {/* Footer Links & Contact Info */}
              {selectedLinkCategory === 'footer' && (
                <div className="space-y-3 text-xs">
                  <div>
                    <label className="font-bold text-slate-700 block mb-1">Official Email Address</label>
                    <input
                      type="email"
                      value={draftDb.footer?.email || ''}
                      onChange={(e) => {
                        const v = e.target.value;
                        updateDraft((prev) => ({
                          ...prev,
                          footer: { ...prev.footer, email: v },
                        }));
                      }}
                      className="w-full px-2.5 py-1.5 rounded-xl bg-slate-50 border border-slate-200 text-xs"
                    />
                  </div>

                  <div>
                    <label className="font-bold text-slate-700 block mb-1">Support Phone / WhatsApp</label>
                    <input
                      type="text"
                      value={draftDb.footer?.phone || ''}
                      onChange={(e) => {
                        const v = e.target.value;
                        updateDraft((prev) => ({
                          ...prev,
                          footer: { ...prev.footer, phone: v },
                        }));
                      }}
                      className="w-full px-2.5 py-1.5 rounded-xl bg-slate-50 border border-slate-200 text-xs"
                    />
                  </div>

                  <div>
                    <label className="font-bold text-slate-700 block mb-1">Website URL</label>
                    <input
                      type="text"
                      value={draftDb.footer?.website || ''}
                      onChange={(e) => {
                        const v = e.target.value;
                        updateDraft((prev) => ({
                          ...prev,
                          footer: { ...prev.footer, website: v },
                        }));
                      }}
                      className="w-full px-2.5 py-1.5 rounded-xl bg-slate-50 border border-slate-200 text-xs font-mono"
                    />
                  </div>

                  <div>
                    <label className="font-bold text-slate-700 block mb-1">Copyright Text</label>
                    <input
                      type="text"
                      value={draftDb.footer?.copyright || ''}
                      onChange={(e) => {
                        const v = e.target.value;
                        updateDraft((prev) => ({
                          ...prev,
                          footer: { ...prev.footer, copyright: v },
                        }));
                      }}
                      className="w-full px-2.5 py-1.5 rounded-xl bg-slate-50 border border-slate-200 text-xs"
                    />
                  </div>
                </div>
              )}

              {/* Social Media Links */}
              {selectedLinkCategory === 'social' && (
                <div className="space-y-2.5 text-xs">
                  {(['youtube', 'tiktok', 'instagram', 'facebook', 'twitter', 'whatsapp', 'telegram', 'discord'] as const).map((net) => (
                    <div key={net}>
                      <label className="font-bold text-slate-700 capitalize block mb-1">{net} Profile URL</label>
                      <input
                        type="text"
                        value={draftDb.footer?.socials?.[net] || draftDb.footer?.social?.[net] || ''}
                        onChange={(e) => {
                          const v = e.target.value;
                          updateDraft((prev) => {
                            const curSocials = { ...(prev.footer?.socials || prev.footer?.social || {}) };
                            curSocials[net] = v;
                            return {
                              ...prev,
                              footer: {
                                ...prev.footer,
                                socials: curSocials,
                                social: curSocials,
                              },
                            };
                          });
                        }}
                        placeholder={`https://${net}.com/yourchannel`}
                        className="w-full px-2.5 py-1.5 rounded-xl bg-slate-50 border border-slate-200 text-xs font-mono"
                      />
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* TAB 3: PAGES MANAGER */}
          {activeSidebarTab === 'pages' && (
            <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm space-y-4 max-h-[720px] overflow-y-auto">
              <div className="flex items-center justify-between border-b border-slate-100 pb-2.5">
                <div className="flex items-center gap-2">
                  <Layers className="w-4 h-4 text-orange-500" />
                  <h3 className="text-xs font-black text-slate-800 uppercase tracking-wider">
                    Website Pages Management
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setShowAddPageModal(true)}
                  className="px-2.5 py-1 rounded-xl bg-orange-50 hover:bg-orange-100 text-orange-600 text-xs font-bold flex items-center gap-1 transition"
                >
                  <Plus className="w-3.5 h-3.5" /> + New Page
                </button>
              </div>

              {/* Built-in System Pages */}
              <div className="space-y-1.5">
                <p className="text-[11px] font-bold text-slate-400 uppercase">Core Tool Pages</p>
                {[
                  { slug: 'home', label: 'Home Page', icon: '🏠' },
                  { slug: 'generator', label: 'AI Video Generator', icon: '🎬' },
                  { slug: 'ads', label: 'Ads Creator Studio', icon: '📢' },
                  { slug: 'dubbing', label: 'AI Dubbing Studio', icon: '🎙️' },
                  { slug: 'thematic', label: 'Thematic Film Grade', icon: '🎨' },
                  { slug: 'pricing', label: 'Pricing & Plans', icon: '💎' },
                  { slug: 'blog', label: 'Official Blog & Guides', icon: '📰' },
                ].map((pg) => {
                  const isActive = activePage === pg.slug;
                  return (
                    <button
                      key={pg.slug}
                      type="button"
                      onClick={() => setActivePage(pg.slug)}
                      className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-bold transition ${
                        isActive
                          ? 'bg-slate-900 text-white shadow-xs'
                          : 'bg-slate-50 hover:bg-slate-100 text-slate-700'
                      }`}
                    >
                      <span className="flex items-center gap-2">
                        <span>{pg.icon}</span>
                        <span>{pg.label}</span>
                      </span>
                      <span className="font-mono text-[10px] text-slate-400">/{pg.slug}</span>
                    </button>
                  );
                })}
              </div>

              {/* Dynamic Pages */}
              <div className="space-y-1.5 pt-2 border-t border-slate-100">
                <p className="text-[11px] font-bold text-slate-400 uppercase">Custom Dynamic Pages</p>
                {dynamicPages.map((pg) => {
                  const isActive = activePage === pg.slug;
                  return (
                    <div
                      key={pg.id || pg.slug}
                      className={`flex items-center justify-between p-2 rounded-xl border transition ${
                        isActive
                          ? 'bg-orange-50/80 border-orange-300'
                          : 'bg-white border-slate-200 hover:border-slate-300'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => setActivePage(pg.slug)}
                        className="text-left font-bold text-xs text-slate-900 flex-1 truncate pr-2"
                      >
                        <p>{pg.title}</p>
                        <p className="font-mono text-[10px] text-slate-500">/{pg.slug}</p>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeletePage(pg.slug)}
                        className="p-1.5 rounded-lg text-rose-600 hover:bg-rose-50 transition"
                        title="Delete page"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* RIGHT LIVE PREVIEW CANVAS (8 Cols) */}
        <div className="lg:col-span-8 space-y-3">
          {/* Top Preview Toolbar: Device switcher, Zoom, Page Breadcrumb */}
          <div className="bg-white p-3 rounded-2xl border border-slate-200 shadow-xs flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-slate-500">Active View:</span>
              <select
                value={activePage}
                onChange={(e) => setActivePage(e.target.value)}
                className="px-2.5 py-1 rounded-xl bg-slate-100 border border-slate-200 text-xs font-bold text-slate-800 outline-none cursor-pointer"
              >
                <optgroup label="System Pages">
                  <option value="home">Home Page (/home)</option>
                  <option value="generator">AI Video Generator (/generator)</option>
                  <option value="ads">Ads Creator (/ads)</option>
                  <option value="dubbing">AI Dubbing (/dubbing)</option>
                  <option value="thematic">Thematic Grading (/thematic)</option>
                  <option value="pricing">Pricing Plans (/pricing)</option>
                  <option value="blog">Official Blog (/blog)</option>
                </optgroup>
                {dynamicPages.length > 0 && (
                  <optgroup label="Dynamic Custom Pages">
                    {dynamicPages.map((p) => (
                      <option key={p.id} value={p.slug}>
                        {p.title} (/{p.slug})
                      </option>
                    ))}
                  </optgroup>
                )}
              </select>
            </div>

            {/* Device Frame Viewports */}
            <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl">
              <button
                type="button"
                onClick={() => setDeviceMode('desktop')}
                className={`p-1.5 rounded-lg transition ${deviceMode === 'desktop' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-500'}`}
                title="Desktop View (100% width)"
              >
                <Monitor className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setDeviceMode('tablet')}
                className={`p-1.5 rounded-lg transition ${deviceMode === 'tablet' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-500'}`}
                title="Tablet View (768px width)"
              >
                <Tablet className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setDeviceMode('mobile')}
                className={`p-1.5 rounded-lg transition ${deviceMode === 'mobile' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-500'}`}
                title="Mobile View (390px width)"
              >
                <Smartphone className="w-4 h-4" />
              </button>
            </div>

            {/* Zoom & Fullscreen */}
            <div className="flex items-center gap-1.5">
              <select
                value={zoomLevel}
                onChange={(e) => setZoomLevel(Number(e.target.value))}
                className="px-2 py-1 rounded-lg bg-slate-100 border border-slate-200 text-xs font-bold text-slate-700"
              >
                <option value={75}>75%</option>
                <option value={100}>100%</option>
                <option value={125}>125%</option>
              </select>

              <button
                type="button"
                onClick={() => setIsFullScreen(!isFullScreen)}
                className="p-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700"
                title={isFullScreen ? 'Exit Full Screen' : 'Full Screen Studio'}
              >
                {isFullScreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {/* Live Device Frame Container */}
          <div className="bg-slate-950 p-3 sm:p-6 rounded-3xl border border-slate-800 shadow-2xl flex items-center justify-center min-h-[640px] overflow-x-auto">
            <div
              style={{
                transform: `scale(${zoomLevel / 100})`,
                transformOrigin: 'top center',
                width:
                  deviceMode === 'mobile'
                    ? '390px'
                    : deviceMode === 'tablet'
                    ? '768px'
                    : '100%',
                transition: 'width 0.3s ease',
              }}
              className="bg-white rounded-2xl shadow-2xl overflow-hidden border border-slate-700 text-slate-900 min-h-[600px] flex flex-col"
            >
              {/* Header Component */}
              <Header
                db={draftDb}
                session={{ id: 1, name: 'Naeem Azam (Admin)', role: 'admin' }}
                activePage={activePage}
                onNavigate={(p) => setActivePage(p)}
                onOpenAuth={() => showToast('Opening auth preview...', 'i')}
                onOpenAdmin={() => {}}
                onOpenPricing={() => setActivePage('pricing')}
              />

              {/* Top Banner Ad Placements */}
              <div className="px-4 pt-2">
                <AdBanner ads={draftDb.ads} />
              </div>

              {/* Main Page Body Render */}
              <div className="flex-1 p-2 sm:p-4">
                {activePage === 'home' && (
                  <HomeSection
                    db={draftDb}
                    session={{ id: 1, name: 'Admin Demo', role: 'admin' }}
                    onNavigate={(p) => setActivePage(p)}
                    onOpenAuth={() => {}}
                  />
                )}

                {activePage === 'generator' && (
                  <GeneratorSection
                    db={draftDb}
                    session={{ id: 1, name: 'Admin Demo', role: 'admin' }}
                    onUseQuota={() => true}
                    onOpenPricing={() => setActivePage('pricing')}
                    onAddContent={() => {}}
                    showToast={showToast}
                    onOpenAuth={() => {}}
                  />
                )}

                {activePage === 'ads' && (
                  <AdsSection
                    db={draftDb}
                    session={{ id: 1, name: 'Admin Demo', role: 'admin' }}
                    onUseQuota={() => true}
                    onOpenPricing={() => setActivePage('pricing')}
                    onAddContent={() => {}}
                    showToast={showToast}
                    onOpenAuth={() => {}}
                  />
                )}

                {activePage === 'dubbing' && (
                  <DubbingSection
                    db={draftDb}
                    session={{ id: 1, name: 'Admin Demo', role: 'admin' }}
                    onUseQuota={() => true}
                    onOpenPricing={() => setActivePage('pricing')}
                    onAddContent={() => {}}
                    showToast={showToast}
                    onOpenAuth={() => {}}
                  />
                )}

                {activePage === 'thematic' && (
                  <ThematicSection
                    db={draftDb}
                    session={{ id: 1, name: 'Admin Demo', role: 'admin' }}
                    onUseQuota={() => true}
                    onOpenPricing={() => setActivePage('pricing')}
                    onAddContent={() => {}}
                    showToast={showToast}
                    onOpenAuth={() => {}}
                  />
                )}

                {activePage === 'pricing' && (
                  <PricingSection
                    db={draftDb}
                    session={{ id: 1, name: 'Admin Demo', role: 'admin' }}
                    onUpgradePlan={() => {}}
                    onOpenPaymentModal={() => {}}
                    onOpenAuth={() => {}}
                  />
                )}

                {activePage === 'blog' && (
                  <BlogView
                    db={draftDb}
                    onNavigate={(p) => setActivePage(p)}
                    onOpenPricing={() => setActivePage('pricing')}
                  />
                )}

                {/* Dynamic Page Rendering */}
                {!['home', 'generator', 'ads', 'dubbing', 'thematic', 'pricing', 'blog'].includes(activePage) && (
                  (() => {
                    const currentDyn = dynamicPages.find((p) => p.slug === activePage);
                    if (currentDyn) {
                      return (
                        <DynamicPageView
                          page={currentDyn}
                          db={draftDb}
                          session={{ id: 1, name: 'Admin Demo', role: 'admin' }}
                          isEditMode={true}
                          onNavigate={(p) => setActivePage(p)}
                          onOpenAuth={() => {}}
                          onUpdateDb={updateDraft}
                          showToast={showToast}
                        />
                      );
                    }
                    return (
                      <div className="text-center py-16 space-y-3">
                        <p className="text-lg font-bold text-slate-800">Page not found</p>
                        <button
                          type="button"
                          onClick={() => setActivePage('home')}
                          className="px-4 py-2 rounded-xl bg-orange-500 text-white font-bold text-xs"
                        >
                          Return to Home
                        </button>
                      </div>
                    );
                  })()
                )}
              </div>

              {/* Footer Component */}
              <Footer
                db={draftDb}
                onNavigate={(p) => setActivePage(p)}
                onOpenAuth={() => {}}
                onOpenPricing={() => setActivePage('pricing')}
              />
            </div>
          </div>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* MODAL: ADD DYNAMIC PAGE */}
      {/* ========================================================================= */}
      {showAddPageModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl p-6 max-w-md w-full shadow-2xl border border-slate-200 space-y-4 animate-scaleUp">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-black text-slate-900 font-['Outfit']">
                Create New Website Page
              </h3>
              <button
                type="button"
                onClick={() => setShowAddPageModal(false)}
                className="p-1.5 rounded-full hover:bg-slate-100 text-slate-500"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <label className="font-bold text-slate-700 block mb-1">Page Title</label>
                <input
                  type="text"
                  placeholder="e.g. VIP Portfolio, Studio Services"
                  value={newPageTitle}
                  onChange={(e) => {
                    setNewPageTitle(e.target.value);
                    if (!newPageSlug) {
                      setNewPageSlug(e.target.value.toLowerCase().replace(/[^a-z0-9]+/g, '-'));
                    }
                  }}
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 font-bold"
                />
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">URL Path / Slug</label>
                <div className="flex items-center">
                  <span className="px-3 py-2 bg-slate-200 text-slate-600 rounded-l-xl font-mono text-xs border border-r-0 border-slate-300">
                    /
                  </span>
                  <input
                    type="text"
                    placeholder="vip-portfolio"
                    value={newPageSlug}
                    onChange={(e) => setNewPageSlug(e.target.value)}
                    className="w-full px-3 py-2 rounded-r-xl bg-slate-50 border border-slate-200 font-mono"
                  />
                </div>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowAddPageModal(false)}
                className="px-4 py-2 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-100"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleAddNewPage}
                className="px-4 py-2 rounded-xl bg-orange-500 hover:bg-orange-600 text-white font-bold text-xs shadow-md shadow-orange-500/20"
              >
                Create Page
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODAL: ADD HEADER NAVIGATION LINK */}
      {/* ========================================================================= */}
      {showAddLinkModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl p-6 max-w-md w-full shadow-2xl border border-slate-200 space-y-4 animate-scaleUp">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-black text-slate-900 font-['Outfit']">
                Add New Navigation Link
              </h3>
              <button
                type="button"
                onClick={() => setShowAddLinkModal(false)}
                className="p-1.5 rounded-full hover:bg-slate-100 text-slate-500"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <label className="font-bold text-slate-700 block mb-1">Link Title / Label</label>
                <input
                  type="text"
                  placeholder="e.g. VIP Club, Showcase"
                  value={newLinkLabel}
                  onChange={(e) => setNewLinkLabel(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 font-bold"
                />
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Target URL</label>
                <input
                  type="text"
                  placeholder="e.g. /pricing or https://discord.gg/aimaster"
                  value={newLinkUrl}
                  onChange={(e) => setNewLinkUrl(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 font-mono"
                />
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowAddLinkModal(false)}
                className="px-4 py-2 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-100"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  if (!newLinkLabel.trim() || !newLinkUrl.trim()) {
                    showToast('Please enter both label and target URL', 'e');
                    return;
                  }
                  updateDraft((prev) => ({
                    ...prev,
                    menus: {
                      ...(prev.menus || { headerMenu: [], bottomMenu: [], footerQuickLinks: [] }),
                      headerMenu: [
                        ...(prev.menus?.headerMenu || []),
                        {
                          id: `item-${Date.now()}`,
                          label: newLinkLabel.trim(),
                          url: newLinkUrl.trim(),
                          visible: true,
                        },
                      ],
                    },
                  }));
                  setNewLinkLabel('');
                  setNewLinkUrl('');
                  setShowAddLinkModal(false);
                  showToast('Header navigation link added', 's');
                }}
                className="px-4 py-2 rounded-xl bg-orange-500 hover:bg-orange-600 text-white font-bold text-xs shadow-md shadow-orange-500/20"
              >
                Add Link
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
