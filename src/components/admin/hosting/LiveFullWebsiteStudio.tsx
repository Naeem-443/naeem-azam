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
  Palette,
  Type,
  Layout,
  Layers,
  Sliders,
  Plus,
  Trash2,
  Edit3,
  Eye,
  CheckCircle2,
  AlertCircle,
  ArrowRight,
  Globe,
  Settings,
  Image as ImageIcon,
  Share2,
  Maximize2,
  Minimize2,
  ChevronDown,
  X,
  FileText,
  Shield,
  Phone,
  Mail,
  MapPin,
  Clock,
  Award,
  Video,
  Sun,
  Moon,
  MoveUp,
  MoveDown,
  Copy,
  Link2,
  MousePointer,
  Grid,
  Columns,
  Square,
  Check,
  Zap,
  HelpCircle,
  MessageSquare,
  Gift
} from 'lucide-react';
import { AppDatabase, CmsPage, PageSection, PageSectionType, PageId, SiteCardConfig } from '../../../types';
import { LOGO_URL, LOGO_FALLBACK_SVG } from '../../../utils/db';
import { DynamicIcon } from '../../DynamicIcon';
import { GeneratorSection } from '../../GeneratorSection';
import { AdsSection } from '../../AdsSection';
import { DubbingSection } from '../../DubbingSection';
import { ThematicSection } from '../../ThematicSection';
import { PricingSection } from '../../PricingSection';
import { BlogView } from '../../BlogView';
import { DynamicPageView } from '../../DynamicPageView';
import { Header } from '../../Header';
import { Footer } from '../../Footer';
import { InlineTextEditor } from '../../live-editor/InlineTextEditor';
import { ImagePickerModal } from '../../live-editor/ImagePickerModal';
import { LinkEditorModal } from '../../live-editor/LinkEditorModal';
import { SectionBuilderDrawer } from '../../live-editor/SectionBuilderDrawer';

interface LiveFullWebsiteStudioProps {
  db: AppDatabase;
  onUpdateDb: (updater: (prev: AppDatabase) => AppDatabase) => void;
  showToast?: (msg: string, type?: 's' | 'e' | 'i') => void;
  onReturnToLiveSite?: () => void;
}

type DeviceMode = 'desktop' | 'tablet' | 'mobile';
type StudioToolTab = 'visual-click' | 'boxes' | 'text' | 'bg' | 'buttons' | 'footer' | 'pages';

export const LiveFullWebsiteStudio: React.FC<LiveFullWebsiteStudioProps> = ({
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
  const [activeToolTab, setActiveToolTab] = useState<StudioToolTab>('visual-click');
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);
  const [clickToEditEnabled, setClickToEditEnabled] = useState(true);

  // New Page creation modal state
  const [showAddPageModal, setShowAddPageModal] = useState(false);
  const [newPageTitle, setNewPageTitle] = useState('');
  const [newPageSlug, setNewPageSlug] = useState('');
  const [newPageTemplate, setNewPageTemplate] = useState<'landing' | 'services' | 'about' | 'blank'>('landing');

  // Interactive Quick Modals State
  const [textModal, setTextModal] = useState<{
    isOpen: boolean;
    title: string;
    initialText: string;
    multiline?: boolean;
    onSave: (val: string) => void;
  }>({
    isOpen: false,
    title: '',
    initialText: '',
    onSave: () => {},
  });

  const [imageModal, setImageModal] = useState<{
    isOpen: boolean;
    title: string;
    currentUrl: string;
    onSave: (url: string) => void;
  }>({
    isOpen: false,
    title: '',
    currentUrl: '',
    onSave: () => {},
  });

  const [linkModal, setLinkModal] = useState<{
    isOpen: boolean;
    title: string;
    initialText: string;
    initialUrl: string;
    onSave: (data: { text: string; url: string; style: string }) => void;
  }>({
    isOpen: false,
    title: '',
    initialText: '',
    initialUrl: '',
    onSave: () => {},
  });

  // Section Builder Drawer state
  const [isSectionDrawerOpen, setIsSectionDrawerOpen] = useState(false);
  const [sectionInsertIndex, setSectionInsertIndex] = useState<number | undefined>(undefined);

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

  // Save changes permanently to live website database
  const handleSaveChanges = () => {
    onUpdateDb(() => JSON.parse(JSON.stringify(draftDb)));
    setHasUnsavedChanges(false);
    showToast('All Website Text, Backgrounds, Page Boxes, Buttons & Footer changes saved successfully!', 's');
  };

  // Revert / Return to original database state
  const handleRevertChanges = () => {
    setDraftDb(JSON.parse(JSON.stringify(db)));
    setHasUnsavedChanges(false);
    showToast('Changes discarded! Reverted to original website design.', 'i');
  };

  // Add Dynamic Page with Starter Template
  const handleAddNewPage = () => {
    const title = newPageTitle.trim();
    const slug = (newPageSlug.trim() || title.toLowerCase().replace(/[^a-z0-9]+/g, '-')).replace(/^\//, '');
    if (!title || !slug) {
      showToast('Please enter both page title and URL slug', 'e');
      return;
    }

    const curCms = Array.isArray(draftDb.cmsPages) ? draftDb.cmsPages : [];
    if (curCms.some((p) => p.slug === slug)) {
      showToast(`Page with slug "/${slug}" already exists`, 'e');
      return;
    }

    const defaultSections: PageSection[] = [];

    if (newPageTemplate === 'landing' || newPageTemplate === 'services') {
      defaultSections.push({
        id: `sec-${Date.now()}-1`,
        type: 'hero',
        title: title,
        visible: true,
        data: {
          badge: '⚡ Official Experience',
          title: title,
          highlight: 'Enterprise AI Suite',
          subtitle: `Welcome to the official ${title} portal. Create and collaborate in real-time.`,
          primaryBtnText: 'Get Started Free',
          primaryBtnLink: '/generator',
          secondaryBtnText: 'Explore Features',
          secondaryBtnLink: '/pricing',
          stats: [
            { value: '100K+', label: 'Active Users' },
            { value: '99.9%', label: 'Uptime SLA' },
            { value: '4.9/5', label: 'Satisfaction' },
          ],
        },
      });

      defaultSections.push({
        id: `sec-${Date.now()}-2`,
        type: 'features',
        title: 'Core Capabilities',
        visible: true,
        data: {
          badge: 'POWERFUL FEATURES',
          heading: 'Engineered for Performance & Scale',
          items: [
            { icon: 'Zap', title: 'Lightning Fast', desc: 'Instant parallel renders optimized for high throughput.' },
            { icon: 'Shield', title: 'Enterprise Security', desc: 'Bank-grade encryption for all media assets and projects.' },
            { icon: 'Sparkles', title: 'AI Automation', desc: 'State of the art generative neural engines at your fingertips.' },
            { icon: 'Globe', title: 'Global CDN', desc: 'Ultra low-latency streaming worldwide across 50+ regions.' },
          ],
        },
      });
    } else if (newPageTemplate === 'about') {
      defaultSections.push({
        id: `sec-${Date.now()}-1`,
        type: 'article',
        title: 'About Us',
        visible: true,
        data: {
          badge: 'OUR MISSION',
          heading: `About ${title}`,
          content: `${title} is dedicated to empowering creators, filmmakers, and digital enterprises with cutting-edge AI multimedia production tools.`,
          author: 'Official Team',
        },
      });
    }

    const newPage: CmsPage = {
      id: `page-${Date.now()}`,
      title: title,
      slug: slug,
      status: 'published',
      visibility: 'public',
      sections: defaultSections,
      updatedAt: new Date().toISOString(),
      publishedAt: new Date().toISOString(),
    };

    updateDraft((prev) => ({
      ...prev,
      cmsPages: [...(prev.cmsPages || []), newPage],
    }));

    setShowAddPageModal(false);
    setNewPageTitle('');
    setNewPageSlug('');
    setActivePage(slug);
    showToast(`Created new page: "${title}" (/${slug})`, 's');
  };

  const handleDeletePage = (slug: string) => {
    if (['home', 'generator', 'ads', 'dubbing', 'thematic', 'pricing', 'blog'].includes(slug)) {
      showToast('Core system pages cannot be deleted', 'e');
      return;
    }
    updateDraft((prev) => ({
      ...prev,
      cmsPages: (prev.cmsPages || []).filter((p) => p.slug !== slug),
    }));
    setActivePage('home');
    showToast(`Deleted page: /${slug}`, 'i');
  };

  // Card Grid Box Helpers (ڈبے / پیج باکسز)
  const handleAddCardBox = () => {
    const newBox: SiteCardConfig = {
      icon: 'Sparkles',
      t: 'New Feature Box',
      d: 'High-speed AI capability with one-click output.',
      desc: 'High-speed AI capability with one-click output.',
      page: 'generator' as PageId,
      color: 'o' as const,
      badge: 'NEW',
    };
    updateDraft((prev) => ({
      ...prev,
      site: {
        ...prev.site,
        cards: [...prev.site.cards, newBox],
      },
    }));
    showToast('Added new Page Box / Card to grid!', 's');
  };

  const handleDuplicateCardBox = (index: number) => {
    const item = draftDb.site.cards[index];
    if (!item) return;
    const cloned = { ...item, t: `${item.t} (Copy)` };
    const updatedCards = [...draftDb.site.cards];
    updatedCards.splice(index + 1, 0, cloned);
    updateDraft((prev) => ({
      ...prev,
      site: { ...prev.site, cards: updatedCards },
    }));
    showToast('Page Box duplicated!', 's');
  };

  const handleDeleteCardBox = (index: number) => {
    if (draftDb.site.cards.length <= 1) {
      showToast('At least one Page Box is required', 'e');
      return;
    }
    const updatedCards = draftDb.site.cards.filter((_, i) => i !== index);
    updateDraft((prev) => ({
      ...prev,
      site: { ...prev.site, cards: updatedCards },
    }));
    showToast('Page Box removed', 'i');
  };

  const handleMoveCardBox = (index: number, direction: 'up' | 'down') => {
    const updatedCards = [...draftDb.site.cards];
    const targetIdx = direction === 'up' ? index - 1 : index + 1;
    if (targetIdx < 0 || targetIdx >= updatedCards.length) return;
    const temp = updatedCards[index];
    updatedCards[index] = updatedCards[targetIdx];
    updatedCards[targetIdx] = temp;
    updateDraft((prev) => ({
      ...prev,
      site: { ...prev.site, cards: updatedCards },
    }));
  };

  // Insert section helper
  const handleInsertSection = (section: PageSection) => {
    if (activePage === 'home') {
      // Find or create home dynamic page or add to dynamic sections
      const homeDyn = (draftDb.cmsPages || []).find((p) => p.slug === 'home');
      if (homeDyn) {
        const updatedSecs = [...(homeDyn.sections || [])];
        if (typeof sectionInsertIndex === 'number') {
          updatedSecs.splice(sectionInsertIndex, 0, section);
        } else {
          updatedSecs.push(section);
        }
        updateDraft((prev) => ({
          ...prev,
          cmsPages: (prev.cmsPages || []).map((p) => (p.slug === 'home' ? { ...p, sections: updatedSecs } : p)),
        }));
      } else {
        const newHomeDyn: CmsPage = {
          id: 'home-custom-cms',
          title: 'Home Page Sections',
          slug: 'home',
          status: 'published',
          sections: [section],
          updatedAt: new Date().toISOString(),
        };
        updateDraft((prev) => ({
          ...prev,
          cmsPages: [...(prev.cmsPages || []), newHomeDyn],
        }));
      }
      showToast(`Added ${section.title || section.type} section to Home Page!`, 's');
    } else {
      updateDraft((prev) => ({
        ...prev,
        cmsPages: (prev.cmsPages || []).map((p) => {
          if (p.slug !== activePage) return p;
          const updatedSecs = [...(p.sections || [])];
          if (typeof sectionInsertIndex === 'number') {
            updatedSecs.splice(sectionInsertIndex, 0, section);
          } else {
            updatedSecs.push(section);
          }
          return { ...p, sections: updatedSecs };
        }),
      }));
      showToast(`Added ${section.title || section.type} section!`, 's');
    }
    setIsSectionDrawerOpen(false);
  };

  const dynamicPages = Array.isArray(draftDb.cmsPages) ? draftDb.cmsPages : [];
  const logoSrc = draftDb.logo || LOGO_URL;
  const hero = draftDb.site.hero;
  const cards = draftDb.site.cards || [];

  const colorStyles: Record<string, { bg: string; text: string; ring: string; border: string }> = {
    o: { bg: 'bg-orange-500/10', text: 'text-orange-600', ring: 'border-orange-200', border: 'border-orange-300' },
    g: { bg: 'bg-emerald-500/10', text: 'text-emerald-600', ring: 'border-emerald-200', border: 'border-emerald-300' },
    r: { bg: 'bg-rose-500/10', text: 'text-rose-600', ring: 'border-rose-200', border: 'border-rose-300' },
    p: { bg: 'bg-purple-500/10', text: 'text-purple-600', ring: 'border-purple-200', border: 'border-purple-300' },
    b: { bg: 'bg-blue-500/10', text: 'text-blue-600', ring: 'border-blue-200', border: 'border-blue-300' },
    y: { bg: 'bg-amber-500/10', text: 'text-amber-600', ring: 'border-amber-200', border: 'border-amber-300' },
  };

  // Get background style for the preview container
  const getCanvasBackground = () => {
    const theme = draftDb.theme || {};
    if (theme.bgImageUrl) {
      return {
        backgroundImage: `url(${theme.bgImageUrl})`,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
      };
    }
    if (theme.bgPreset === 'custom') {
      return {
        background: `linear-gradient(135deg, ${theme.bgGradientFrom || '#fff7ed'} 0%, ${theme.bgGradientVia || '#fef3c7'} 50%, ${theme.bgGradientTo || '#f0fdf4'} 100%)`,
      };
    }
    return {};
  };

  return (
    <div className={`space-y-4 ${isFullScreen ? 'fixed inset-0 z-50 bg-slate-900 p-4 overflow-y-auto' : ''}`}>
      {/* ========================================================================= */}
      {/* TOP HEADER ACTION BAR */}
      {/* ========================================================================= */}
      <div className="bg-slate-900 text-white p-4 rounded-2xl shadow-xl flex flex-wrap items-center justify-between gap-3 border border-slate-800">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-purple-500 to-indigo-600 flex items-center justify-center text-white shadow-md shadow-purple-500/20">
            <Palette className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-base sm:text-lg font-black font-['Outfit'] tracking-tight">
                لائیو ایڈیٹر ویب سائٹ (WordPress & Elementor Style Live CMS)
              </h2>
              <span className="text-[10px] bg-purple-400/20 text-purple-300 font-extrabold px-2 py-0.5 rounded-full uppercase border border-purple-400/30">
                Option 2
              </span>
            </div>
            <p className="text-xs text-slate-400">
              Click directly on any text, image, background, link, or page box on the preview canvas to edit live.
            </p>
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-2 flex-wrap">
          {/* Interactive Click-to-Edit Mode Toggle */}
          <button
            type="button"
            onClick={() => {
              setClickToEditEnabled(!clickToEditEnabled);
              showToast(clickToEditEnabled ? 'Click-to-Edit outlines hidden' : 'Click-to-Edit Mode Active! Click any element to edit.', 'i');
            }}
            className={`px-3 py-2 rounded-xl text-xs font-black flex items-center gap-1.5 transition border cursor-pointer ${
              clickToEditEnabled
                ? 'bg-amber-400/20 text-amber-300 border-amber-400/40 shadow-sm shadow-amber-400/10 animate-pulse'
                : 'bg-slate-800 text-slate-400 border-slate-700 hover:text-slate-200'
            }`}
            title="Toggle Visual Click-to-Edit Mode"
          >
            <MousePointer className="w-3.5 h-3.5" />
            <span>{clickToEditEnabled ? '👆 Visual Click-to-Edit (Active)' : 'Click-to-Edit (Off)'}</span>
          </button>

          {hasUnsavedChanges && (
            <span className="flex items-center gap-1 text-xs font-bold text-amber-400 bg-amber-400/10 px-2.5 py-1 rounded-xl border border-amber-400/20">
              <span className="w-2 h-2 rounded-full bg-amber-400 animate-ping"></span>
              Unsaved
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
            <span>Discard / Revert</span>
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
      {/* 2-COLUMN WORKSPACE: DESIGN CONTROLS + LIVE SITE PREVIEW */}
      {/* ========================================================================= */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* LEFT CUSTOMIZATION SUITE (4 Cols) */}
        <div className="lg:col-span-4 space-y-4">
          {/* Main Customization Tabs */}
          <div className="bg-white p-1.5 rounded-2xl border border-slate-200 shadow-xs flex flex-wrap items-center gap-1">
            {[
              { id: 'visual-click', label: 'Click Guide', icon: MousePointer },
              { id: 'boxes', label: 'Page Boxes (ڈبے)', icon: Grid },
              { id: 'text', label: 'Text & Fonts', icon: Type },
              { id: 'bg', label: 'Background', icon: Palette },
              { id: 'buttons', label: 'Buttons', icon: Sliders },
              { id: 'footer', label: 'Footer', icon: Shield },
              { id: 'pages', label: 'Pages', icon: Layers },
            ].map((t) => {
              const Icon = t.icon;
              const isActive = activeToolTab === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setActiveToolTab(t.id as StudioToolTab)}
                  className={`flex-1 min-w-[70px] py-2 rounded-xl text-xs font-bold flex items-center justify-center gap-1 transition ${
                    isActive
                      ? 'bg-purple-600 text-white shadow-xs'
                      : 'text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">{t.label}</span>
                </button>
              );
            })}
          </div>

          {/* TAB 0: VISUAL CLICK GUIDE */}
          {activeToolTab === 'visual-click' && (
            <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm space-y-3 max-h-[720px] overflow-y-auto">
              <div className="flex items-center gap-2 border-b border-slate-100 pb-2.5">
                <MousePointer className="w-4 h-4 text-purple-600" />
                <h3 className="text-xs font-black text-slate-800 uppercase tracking-wider">
                  WordPress / Elementor Live Click Mode
                </h3>
              </div>

              <div className="p-3 bg-purple-50 rounded-2xl border border-purple-200 space-y-2 text-xs text-purple-900">
                <p className="font-bold flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4 text-purple-600" />
                  لائیو پریویو پر براہ راست کلک کریں:
                </p>
                <ul className="space-y-1.5 pl-4 list-disc text-[11px] leading-relaxed text-purple-800">
                  <li><strong>ٹیکسٹ پر کلک کریں:</strong> ہیرو ٹائٹل، سب ٹائٹل، بیج، بٹن اور پیراگراف کا متن فوری تبدیل کریں۔</li>
                  <li><strong>پکچر پر کلک کریں:</strong> لوگو، ہیرو آرٹ ورک یا کارڈ امیج کو اپلوڈ یا یو آر ایل سے تبدیل کریں۔</li>
                  <li><strong>بیک گراؤنڈ پر کلک کریں:</strong> گریڈینٹ، تھیم کلرز، یا کسٹم وال پیپر فوٹو منتخب کریں۔</li>
                  <li><strong>پیج باکسز (ڈبے) پر کلک کریں:</strong> کارڈز کا سائز (چھوٹا/بڑا)، آئیکون، ٹائٹل اور لنک تبدیل کریں۔</li>
                  <li><strong>(+) بٹن پر کلک کریں:</strong> دو سیکشنز کے درمیان نیا پیج باکس گرڈ، ویڈیو، ٹیسٹیمونیل یا آرٹیکل شامل کریں۔</li>
                </ul>
              </div>

              <div className="pt-2 border-t border-slate-100 space-y-2">
                <button
                  type="button"
                  onClick={() => setActiveToolTab('boxes')}
                  className="w-full py-2.5 px-3 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs flex items-center justify-between transition cursor-pointer"
                >
                  <span className="flex items-center gap-2">
                    <Grid className="w-4 h-4 text-orange-400" />
                    <span>پیج کے ڈبے (Page Boxes) کنفیگر کریں</span>
                  </span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>

                <button
                  type="button"
                  onClick={() => setIsSectionDrawerOpen(true)}
                  className="w-full py-2.5 px-3 rounded-xl bg-purple-50 hover:bg-purple-100 text-purple-700 border border-purple-200 font-bold text-xs flex items-center justify-between transition cursor-pointer"
                >
                  <span className="flex items-center gap-2">
                    <Plus className="w-4 h-4 text-purple-600" />
                    <span>نیا سیکشن یا وجٹ شامل کریں (+ Add Section)</span>
                  </span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          )}

          {/* TAB 1: PAGE BOXES (ڈبے / پیج باکسز گرڈ) */}
          {activeToolTab === 'boxes' && (
            <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm space-y-4 max-h-[720px] overflow-y-auto">
              <div className="flex items-center justify-between border-b border-slate-100 pb-2.5">
                <div className="flex items-center gap-2">
                  <Grid className="w-4 h-4 text-purple-600" />
                  <h3 className="text-xs font-black text-slate-800 uppercase tracking-wider">
                    Page Boxes / Card Grid (ڈبے)
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={handleAddCardBox}
                  className="px-2.5 py-1 rounded-xl bg-purple-600 hover:bg-purple-700 text-white text-xs font-bold flex items-center gap-1 transition shadow-xs cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" /> + Add Box
                </button>
              </div>

              {/* Grid Column Layout Selector */}
              <div className="space-y-1.5 text-xs">
                <label className="font-bold text-slate-700 block">Box Layout Columns (گرڈ کالمز)</label>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { id: '1', label: '1 Column', desc: 'Full Width List' },
                    { id: '2', label: '2 Columns', desc: 'Standard 2x2' },
                    { id: '3', label: '3 Columns', desc: 'Compact 3-Grid' },
                  ].map((c) => (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => {
                        updateDraft((prev) => ({
                          ...prev,
                          site: {
                            ...prev.site,
                            cardsLayout: { ...(prev.site as any).cardsLayout, columns: Number(c.id) },
                          },
                        }));
                      }}
                      className={`p-2 rounded-xl border text-center transition ${
                        ((draftDb.site as any).cardsLayout?.columns || 2) === Number(c.id)
                          ? 'border-purple-600 bg-purple-50 text-purple-700 font-black ring-1 ring-purple-600/30'
                          : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                      }`}
                    >
                      <p className="font-bold text-[11px]">{c.label}</p>
                    </button>
                  ))}
                </div>
              </div>

              {/* List of Individual Page Boxes */}
              <div className="space-y-3 pt-2 border-t border-slate-100">
                <p className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                  Configured Page Boxes ({cards.length})
                </p>
                {cards.map((card, idx) => (
                  <div
                    key={idx}
                    className="p-3 rounded-2xl bg-slate-50 border border-slate-200 space-y-2.5 relative group hover:border-purple-300 transition"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="w-5 h-5 rounded-lg bg-purple-600 text-white text-[10px] font-black flex items-center justify-center">
                          {idx + 1}
                        </span>
                        <input
                          type="text"
                          value={card.t}
                          onChange={(e) => {
                            const val = e.target.value;
                            const newCards = [...cards];
                            newCards[idx] = { ...newCards[idx], t: val };
                            updateDraft((prev) => ({
                              ...prev,
                              site: { ...prev.site, cards: newCards },
                            }));
                          }}
                          className="font-bold text-xs bg-white px-2 py-1 rounded-lg border border-slate-200 text-slate-800 max-w-[160px]"
                          placeholder="Box Title"
                        />
                      </div>

                      {/* Box Action Controls */}
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          disabled={idx === 0}
                          onClick={() => handleMoveCardBox(idx, 'up')}
                          className="p-1 rounded-lg bg-white border border-slate-200 text-slate-500 hover:text-slate-800 disabled:opacity-30"
                          title="Move Up"
                        >
                          <MoveUp className="w-3 h-3" />
                        </button>
                        <button
                          type="button"
                          disabled={idx === cards.length - 1}
                          onClick={() => handleMoveCardBox(idx, 'down')}
                          className="p-1 rounded-lg bg-white border border-slate-200 text-slate-500 hover:text-slate-800 disabled:opacity-30"
                          title="Move Down"
                        >
                          <MoveDown className="w-3 h-3" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDuplicateCardBox(idx)}
                          className="p-1 rounded-lg bg-white border border-slate-200 text-purple-600 hover:bg-purple-50"
                          title="Duplicate Box"
                        >
                          <Copy className="w-3 h-3" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteCardBox(idx)}
                          className="p-1 rounded-lg bg-white border border-slate-200 text-rose-600 hover:bg-rose-50"
                          title="Delete Box"
                        >
                          <Trash2 className="w-3 h-3" />
                        </button>
                      </div>
                    </div>

                    {/* Subtitle / Description */}
                    <div>
                      <input
                        type="text"
                        value={card.desc}
                        onChange={(e) => {
                          const val = e.target.value;
                          const newCards = [...cards];
                          newCards[idx] = { ...newCards[idx], desc: val };
                          updateDraft((prev) => ({
                            ...prev,
                            site: { ...prev.site, cards: newCards },
                          }));
                        }}
                        className="w-full text-[11px] bg-white px-2 py-1 rounded-lg border border-slate-200 text-slate-600"
                        placeholder="Box Subtitle / Description"
                      />
                    </div>

                    {/* Link Target Page & Color Accent */}
                    <div className="grid grid-cols-2 gap-2 text-xs">
                      <div>
                        <span className="text-[10px] text-slate-500 block mb-0.5 font-bold">Target Page</span>
                        <select
                          value={card.page}
                          onChange={(e) => {
                            const val = e.target.value as PageId;
                            const newCards = [...cards];
                            newCards[idx] = { ...newCards[idx], page: val };
                            updateDraft((prev) => ({
                              ...prev,
                              site: { ...prev.site, cards: newCards },
                            }));
                          }}
                          className="w-full text-[11px] font-bold bg-white px-2 py-1 rounded-lg border border-slate-200"
                        >
                          <option value="generator">AI Generator (/generator)</option>
                          <option value="ads">Ads Studio (/ads)</option>
                          <option value="dubbing">Voice Dubbing (/dubbing)</option>
                          <option value="thematic">Thematic (/thematic)</option>
                          <option value="pricing">Pricing Plans (/pricing)</option>
                          <option value="blog">Blog (/blog)</option>
                          {dynamicPages.map((dp) => (
                            <option key={dp.id} value={dp.slug as any}>
                              {dp.title} (/{dp.slug})
                            </option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <span className="text-[10px] text-slate-500 block mb-0.5 font-bold">Color Theme</span>
                        <select
                          value={card.color}
                          onChange={(e) => {
                            const val = e.target.value;
                            const newCards = [...cards];
                            newCards[idx] = { ...newCards[idx], color: val };
                            updateDraft((prev) => ({
                              ...prev,
                              site: { ...prev.site, cards: newCards },
                            }));
                          }}
                          className="w-full text-[11px] font-bold bg-white px-2 py-1 rounded-lg border border-slate-200"
                        >
                          <option value="o">Orange Sunset</option>
                          <option value="g">Emerald Green</option>
                          <option value="r">Rose Crimson</option>
                          <option value="p">Royal Purple</option>
                          <option value="b">Ocean Blue</option>
                          <option value="y">Amber Gold</option>
                        </select>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 2: TEXT & TYPOGRAPHY */}
          {activeToolTab === 'text' && (
            <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm space-y-4 max-h-[720px] overflow-y-auto">
              <div className="flex items-center gap-2 border-b border-slate-100 pb-2.5">
                <Type className="w-4 h-4 text-purple-600" />
                <h3 className="text-xs font-black text-slate-800 uppercase tracking-wider">
                  Text & Typography Controls
                </h3>
              </div>

              {/* Hero Main Headline (T1, T2, T3) */}
              <div className="space-y-2 text-xs">
                <label className="font-bold text-slate-700 block">Hero Title Line 1</label>
                <input
                  type="text"
                  value={draftDb.site.hero.t1 || ''}
                  onChange={(e) => {
                    const v = e.target.value;
                    updateDraft((prev) => ({
                      ...prev,
                      site: {
                        ...prev.site,
                        hero: { ...prev.site.hero, t1: v },
                      },
                    }));
                  }}
                  className="w-full px-2.5 py-1.5 rounded-xl bg-slate-50 border border-slate-200 font-bold"
                />
              </div>

              <div className="space-y-2 text-xs">
                <label className="font-bold text-slate-700 block">Hero Gradient Highlight Line 2</label>
                <input
                  type="text"
                  value={draftDb.site.hero.t2 || ''}
                  onChange={(e) => {
                    const v = e.target.value;
                    updateDraft((prev) => ({
                      ...prev,
                      site: {
                        ...prev.site,
                        hero: { ...prev.site.hero, t2: v },
                      },
                    }));
                  }}
                  className="w-full px-2.5 py-1.5 rounded-xl bg-slate-50 border border-slate-200 font-bold text-orange-600"
                />
              </div>

              <div className="space-y-2 text-xs">
                <label className="font-bold text-slate-700 block">Hero Title Line 3</label>
                <input
                  type="text"
                  value={draftDb.site.hero.t3 || ''}
                  onChange={(e) => {
                    const v = e.target.value;
                    updateDraft((prev) => ({
                      ...prev,
                      site: {
                        ...prev.site,
                        hero: { ...prev.site.hero, t3: v },
                      },
                    }));
                  }}
                  className="w-full px-2.5 py-1.5 rounded-xl bg-slate-50 border border-slate-200 font-bold"
                />
              </div>

              <div className="space-y-2 text-xs">
                <label className="font-bold text-slate-700 block">Hero Subtitle Paragraph</label>
                <textarea
                  rows={3}
                  value={draftDb.site.hero.sub || ''}
                  onChange={(e) => {
                    const v = e.target.value;
                    updateDraft((prev) => ({
                      ...prev,
                      site: {
                        ...prev.site,
                        hero: { ...prev.site.hero, sub: v },
                      },
                    }));
                  }}
                  className="w-full px-2.5 py-1.5 rounded-xl bg-slate-50 border border-slate-200 text-xs"
                />
              </div>

              <div className="space-y-2 text-xs">
                <label className="font-bold text-slate-700 block">Hero Badge Text</label>
                <input
                  type="text"
                  value={draftDb.site.hero.badge || ''}
                  onChange={(e) => {
                    const v = e.target.value;
                    updateDraft((prev) => ({
                      ...prev,
                      site: {
                        ...prev.site,
                        hero: { ...prev.site.hero, badge: v },
                      },
                    }));
                  }}
                  className="w-full px-2.5 py-1.5 rounded-xl bg-slate-50 border border-slate-200 font-bold text-orange-600"
                />
              </div>

              {/* Font Family Selection */}
              <div className="space-y-2 text-xs pt-2 border-t border-slate-100">
                <label className="font-bold text-slate-700 block">Global Typography Font</label>
                <select
                  value={draftDb.theme?.fontFamily || 'Outfit'}
                  onChange={(e) => {
                    const val = e.target.value;
                    updateDraft((prev) => ({
                      ...prev,
                      theme: { ...prev.theme, fontFamily: val },
                    }));
                  }}
                  className="w-full px-2.5 py-2 rounded-xl bg-slate-50 border border-slate-200 font-bold text-xs"
                >
                  <option value="Outfit">Outfit (Modern Display & Sans)</option>
                  <option value="Inter">Inter (Clean UI Tech)</option>
                  <option value="Plus Jakarta Sans">Plus Jakarta Sans (Ultra Crisp)</option>
                  <option value="Poppins">Poppins (Geometric Warm)</option>
                  <option value="Playfair Display">Playfair Display (Editorial Luxury)</option>
                  <option value="Space Grotesk">Space Grotesk (Futuristic Cyber)</option>
                </select>
              </div>
            </div>
          )}

          {/* TAB 3: BACKGROUND & CANVAS */}
          {activeToolTab === 'bg' && (
            <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm space-y-4 max-h-[720px] overflow-y-auto">
              <div className="flex items-center gap-2 border-b border-slate-100 pb-2.5">
                <Palette className="w-4 h-4 text-purple-600" />
                <h3 className="text-xs font-black text-slate-800 uppercase tracking-wider">
                  Background Theme & Canvas
                </h3>
              </div>

              {/* Theme Presets */}
              <div className="space-y-2">
                <label className="font-bold text-slate-700 text-xs block">Select Background Preset</label>
                <div className="grid grid-cols-2 gap-2 text-xs">
                  {[
                    { id: 'warm-sunset', label: 'Warm Sunset', grad: 'from-orange-50 via-amber-50 to-rose-50' },
                    { id: 'emerald-aurora', label: 'Emerald Aurora', grad: 'from-emerald-50 via-teal-50 to-cyan-50' },
                    { id: 'cyberpunk-neon', label: 'Cyber Neon', grad: 'from-slate-900 via-purple-950 to-slate-950 text-white' },
                    { id: 'midnight-nebula', label: 'Midnight Nebula', grad: 'from-slate-950 via-indigo-950 to-slate-900 text-white' },
                    { id: 'clean-minimal', label: 'Clean Minimal', grad: 'from-slate-50 via-white to-slate-100' },
                    { id: 'royal-amethyst', label: 'Royal Amethyst', grad: 'from-purple-50 via-fuchsia-50 to-pink-50' },
                  ].map((preset) => (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => {
                        updateDraft((prev) => ({
                          ...prev,
                          theme: { ...prev.theme, bgPreset: preset.id as any, bgImageUrl: '' },
                        }));
                      }}
                      className={`p-2.5 rounded-xl border text-left font-bold transition flex items-center justify-between ${preset.grad} ${
                        draftDb.theme?.bgPreset === preset.id && !draftDb.theme?.bgImageUrl
                          ? 'border-purple-600 ring-2 ring-purple-600/30'
                          : 'border-slate-200'
                      }`}
                    >
                      <span className="text-[11px] truncate">{preset.label}</span>
                      {draftDb.theme?.bgPreset === preset.id && !draftDb.theme?.bgImageUrl && (
                        <CheckCircle2 className="w-3.5 h-3.5 text-purple-600 flex-shrink-0" />
                      )}
                    </button>
                  ))}
                </div>
              </div>

              {/* Custom Gradient Colors */}
              <div className="space-y-2 text-xs pt-2 border-t border-slate-100">
                <label className="font-bold text-slate-700 block">Custom 3-Point Gradient Colors</label>
                <div className="grid grid-cols-3 gap-2">
                  <div>
                    <span className="text-[10px] text-slate-500 block mb-1 font-bold">Start Color</span>
                    <input
                      type="color"
                      value={draftDb.theme?.bgGradientFrom || '#fff7ed'}
                      onChange={(e) => {
                        const v = e.target.value;
                        updateDraft((prev) => ({
                          ...prev,
                          theme: { ...prev.theme, bgGradientFrom: v, bgPreset: 'custom', bgImageUrl: '' },
                        }));
                      }}
                      className="w-full h-8 rounded-lg border border-slate-200 cursor-pointer"
                    />
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-500 block mb-1 font-bold">Middle Color</span>
                    <input
                      type="color"
                      value={draftDb.theme?.bgGradientVia || '#fef3c7'}
                      onChange={(e) => {
                        const v = e.target.value;
                        updateDraft((prev) => ({
                          ...prev,
                          theme: { ...prev.theme, bgGradientVia: v, bgPreset: 'custom', bgImageUrl: '' },
                        }));
                      }}
                      className="w-full h-8 rounded-lg border border-slate-200 cursor-pointer"
                    />
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-500 block mb-1 font-bold">End Color</span>
                    <input
                      type="color"
                      value={draftDb.theme?.bgGradientTo || '#f0fdf4'}
                      onChange={(e) => {
                        const v = e.target.value;
                        updateDraft((prev) => ({
                          ...prev,
                          theme: { ...prev.theme, bgGradientTo: v, bgPreset: 'custom', bgImageUrl: '' },
                        }));
                      }}
                      className="w-full h-8 rounded-lg border border-slate-200 cursor-pointer"
                    />
                  </div>
                </div>
              </div>

              {/* Custom Background Wallpaper URL / Picker */}
              <div className="space-y-2 text-xs pt-2 border-t border-slate-100">
                <div className="flex items-center justify-between">
                  <label className="font-bold text-slate-700 block">Custom Wallpaper Photo URL</label>
                  {draftDb.theme?.bgImageUrl && (
                    <button
                      type="button"
                      onClick={() => {
                        updateDraft((prev) => ({
                          ...prev,
                          theme: { ...prev.theme, bgImageUrl: '' },
                        }));
                        showToast('Removed wallpaper background photo', 'i');
                      }}
                      className="text-[10px] text-rose-600 hover:underline font-bold"
                    >
                      Remove Photo
                    </button>
                  )}
                </div>
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    placeholder="https://images.unsplash.com/photo-..."
                    value={draftDb.theme?.bgImageUrl || ''}
                    onChange={(e) => {
                      const v = e.target.value;
                      updateDraft((prev) => ({
                        ...prev,
                        theme: { ...prev.theme, bgImageUrl: v },
                      }));
                    }}
                    className="flex-1 px-2.5 py-1.5 rounded-xl bg-slate-50 border border-slate-200 font-mono text-xs"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      setImageModal({
                        isOpen: true,
                        title: 'Select Background Wallpaper',
                        currentUrl: draftDb.theme?.bgImageUrl || '',
                        onSave: (newUrl) => {
                          updateDraft((prev) => ({
                            ...prev,
                            theme: { ...prev.theme, bgImageUrl: newUrl },
                          }));
                          showToast('Background wallpaper updated!', 's');
                        },
                      });
                    }}
                    className="px-3 py-1.5 rounded-xl bg-purple-50 text-purple-700 hover:bg-purple-100 font-bold text-xs flex items-center gap-1 border border-purple-200 cursor-pointer"
                  >
                    <ImageIcon className="w-3.5 h-3.5" /> Pick
                  </button>
                </div>
              </div>

              {/* Dark Mode Toggle */}
              <div className="flex items-center justify-between pt-2 border-t border-slate-100">
                <div className="flex items-center gap-2">
                  <Moon className="w-4 h-4 text-slate-600" />
                  <span className="font-bold text-xs text-slate-800">Luxury Dark Theme</span>
                </div>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    checked={draftDb.theme?.darkMode === true}
                    onChange={(e) => {
                      const v = e.target.checked;
                      updateDraft((prev) => ({
                        ...prev,
                        theme: { ...prev.theme, darkMode: v },
                      }));
                    }}
                    className="sr-only peer"
                  />
                  <div className="w-9 h-5 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-purple-600"></div>
                </label>
              </div>
            </div>
          )}

          {/* TAB 4: BUTTONS & CTA CONTROLS */}
          {activeToolTab === 'buttons' && (
            <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm space-y-4 max-h-[720px] overflow-y-auto">
              <div className="flex items-center gap-2 border-b border-slate-100 pb-2.5">
                <Sliders className="w-4 h-4 text-purple-600" />
                <h3 className="text-xs font-black text-slate-800 uppercase tracking-wider">
                  Buttons & Action Callouts
                </h3>
              </div>

              <div className="space-y-2 text-xs">
                <label className="font-bold text-slate-700 block">Hero Primary CTA Button Text</label>
                <input
                  type="text"
                  value={draftDb.site.hero.cta || ''}
                  onChange={(e) => {
                    const v = e.target.value;
                    updateDraft((prev) => ({
                      ...prev,
                      site: {
                        ...prev.site,
                        hero: { ...prev.site.hero, cta: v },
                      },
                    }));
                  }}
                  className="w-full px-2.5 py-1.5 rounded-xl bg-slate-50 border border-slate-200 font-bold"
                />
              </div>

              {/* Primary Theme Accent Color */}
              <div className="space-y-2 text-xs">
                <label className="font-bold text-slate-700 block">Primary Button Color</label>
                <div className="flex items-center gap-3">
                  <input
                    type="color"
                    value={draftDb.theme?.primaryColor || '#f97316'}
                    onChange={(e) => {
                      const v = e.target.value;
                      updateDraft((prev) => ({
                        ...prev,
                        theme: { ...prev.theme, primaryColor: v },
                      }));
                    }}
                    className="w-10 h-10 rounded-xl border border-slate-200 cursor-pointer"
                  />
                  <input
                    type="text"
                    value={draftDb.theme?.primaryColor || '#f97316'}
                    onChange={(e) => {
                      const v = e.target.value;
                      updateDraft((prev) => ({
                        ...prev,
                        theme: { ...prev.theme, primaryColor: v },
                      }));
                    }}
                    className="flex-1 px-2.5 py-1.5 rounded-xl bg-slate-50 border border-slate-200 font-mono text-xs font-bold"
                  />
                </div>
              </div>

              {/* Card Corner Radius */}
              <div className="space-y-2 text-xs pt-2 border-t border-slate-100">
                <label className="font-bold text-slate-700 block">Corner Radius Style</label>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { id: 'rounded-xl', label: 'Rounded XL' },
                    { id: 'rounded-2xl', label: 'Rounded 2XL' },
                    { id: 'rounded-3xl', label: 'Rounded 3XL' },
                  ].map((r) => (
                    <button
                      key={r.id}
                      type="button"
                      onClick={() => {
                        updateDraft((prev) => ({
                          ...prev,
                          theme: { ...prev.theme, cardRadius: r.id as any },
                        }));
                      }}
                      className={`py-2 px-2 rounded-xl border text-xs font-bold transition text-center ${
                        draftDb.theme?.cardRadius === r.id
                          ? 'border-purple-600 bg-purple-50 text-purple-700 font-black'
                          : 'border-slate-200 text-slate-600'
                      }`}
                    >
                      {r.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* TAB 5: FOOTER COMPLETE CUSTOMIZER */}
          {activeToolTab === 'footer' && (
            <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm space-y-4 max-h-[720px] overflow-y-auto">
              <div className="flex items-center gap-2 border-b border-slate-100 pb-2.5">
                <Shield className="w-4 h-4 text-purple-600" />
                <h3 className="text-xs font-black text-slate-800 uppercase tracking-wider">
                  Footer Full Suite Customizer
                </h3>
              </div>

              <div className="space-y-2 text-xs">
                <label className="font-bold text-slate-700 block">About Company Paragraph</label>
                <textarea
                  rows={3}
                  value={draftDb.footer?.about || ''}
                  onChange={(e) => {
                    const v = e.target.value;
                    updateDraft((prev) => ({
                      ...prev,
                      footer: { ...prev.footer, about: v },
                    }));
                  }}
                  className="w-full px-2.5 py-1.5 rounded-xl bg-slate-50 border border-slate-200 text-xs"
                />
              </div>

              <div className="grid grid-cols-2 gap-2 text-xs">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Support Email</label>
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
                  <label className="font-bold text-slate-700 block mb-1">Phone Number</label>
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
              </div>

              <div className="space-y-2 text-xs">
                <label className="font-bold text-slate-700 block">Physical Headquarters Address</label>
                <input
                  type="text"
                  value={draftDb.footer?.address || ''}
                  onChange={(e) => {
                    const v = e.target.value;
                    updateDraft((prev) => ({
                      ...prev,
                      footer: { ...prev.footer, address: v },
                    }));
                  }}
                  className="w-full px-2.5 py-1.5 rounded-xl bg-slate-50 border border-slate-200 text-xs"
                />
              </div>

              <div className="space-y-2 text-xs">
                <label className="font-bold text-slate-700 block">Working Business Hours</label>
                <input
                  type="text"
                  value={draftDb.footer?.hours || ''}
                  onChange={(e) => {
                    const v = e.target.value;
                    updateDraft((prev) => ({
                      ...prev,
                      footer: { ...prev.footer, hours: v },
                    }));
                  }}
                  className="w-full px-2.5 py-1.5 rounded-xl bg-slate-50 border border-slate-200 text-xs"
                />
              </div>

              <div className="space-y-2 text-xs">
                <label className="font-bold text-slate-700 block">Copyright Statement</label>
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

              {/* Certificate Verification Badge */}
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-2 text-xs">
                <label className="font-bold text-slate-800 block">Official Verified Trust Badge</label>
                <input
                  type="text"
                  value={draftDb.footer?.certificateTitle || 'Govt Certified AI Platform'}
                  onChange={(e) => {
                    const v = e.target.value;
                    updateDraft((prev) => ({
                      ...prev,
                      footer: { ...prev.footer, certificateTitle: v },
                    }));
                  }}
                  className="w-full px-2.5 py-1.5 rounded-lg bg-white border border-slate-200 text-xs font-bold"
                />
              </div>
            </div>
          )}

          {/* TAB 6: PAGES & ORCHESTRATION */}
          {activeToolTab === 'pages' && (
            <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm space-y-4 max-h-[720px] overflow-y-auto">
              <div className="flex items-center justify-between border-b border-slate-100 pb-2.5">
                <div className="flex items-center gap-2">
                  <Layers className="w-4 h-4 text-purple-600" />
                  <h3 className="text-xs font-black text-slate-800 uppercase tracking-wider">
                    Website Pages Management
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setShowAddPageModal(true)}
                  className="px-2.5 py-1 rounded-xl bg-purple-50 hover:bg-purple-100 text-purple-700 text-xs font-bold flex items-center gap-1 transition cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" /> + New Page
                </button>
              </div>

              {/* System Pages List */}
              <div className="space-y-1.5">
                <p className="text-[11px] font-bold text-slate-400 uppercase">Core Built-in Pages</p>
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

              {/* Dynamic CMS Pages */}
              <div className="space-y-1.5 pt-2 border-t border-slate-100">
                <p className="text-[11px] font-bold text-slate-400 uppercase">Custom Dynamic Pages</p>
                {dynamicPages.map((pg) => {
                  const isActive = activePage === pg.slug;
                  return (
                    <div
                      key={pg.id || pg.slug}
                      className={`flex items-center justify-between p-2 rounded-xl border transition ${
                        isActive
                          ? 'bg-purple-50/80 border-purple-300'
                          : 'bg-white border-slate-200 hover:border-slate-300'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => setActivePage(pg.slug)}
                        className="text-left font-bold text-xs text-slate-900 flex-1 truncate pr-2 cursor-pointer"
                      >
                        <p>{pg.title}</p>
                        <p className="font-mono text-[10px] text-slate-500">/{pg.slug}</p>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeletePage(pg.slug)}
                        className="p-1.5 rounded-lg text-rose-600 hover:bg-rose-50 transition cursor-pointer"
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
              <span className="text-xs font-bold text-slate-500">Editing Page:</span>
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

              <button
                type="button"
                onClick={() => setShowAddPageModal(true)}
                className="px-2 py-1 rounded-lg bg-purple-50 hover:bg-purple-100 text-purple-700 text-xs font-bold flex items-center gap-1 transition"
                title="Create a new page in website"
              >
                <Plus className="w-3 h-3" /> New
              </button>
            </div>

            {/* Device Viewport Modes */}
            <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl">
              <button
                type="button"
                onClick={() => setDeviceMode('desktop')}
                className={`p-1.5 rounded-lg transition ${deviceMode === 'desktop' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-500'}`}
                title="Desktop View"
              >
                <Monitor className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setDeviceMode('tablet')}
                className={`p-1.5 rounded-lg transition ${deviceMode === 'tablet' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-500'}`}
                title="Tablet View"
              >
                <Tablet className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setDeviceMode('mobile')}
                className={`p-1.5 rounded-lg transition ${deviceMode === 'mobile' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-500'}`}
                title="Mobile View"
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
                ...getCanvasBackground(),
              }}
              className="bg-white rounded-2xl shadow-2xl overflow-hidden border border-slate-700 text-slate-900 min-h-[600px] flex flex-col relative"
            >
              {/* Floating Canvas Top Bar: Quick Background Changer */}
              {clickToEditEnabled && (
                <div className="sticky top-0 z-30 bg-slate-900/90 backdrop-blur-md text-white px-3 py-1.5 flex items-center justify-between text-xs border-b border-slate-800">
                  <span className="flex items-center gap-1.5 text-amber-400 font-bold text-[11px]">
                    <Sparkles className="w-3.5 h-3.5" /> Click any element to edit live
                  </span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setActiveToolTab('bg')}
                      className="px-2 py-0.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-[11px] font-bold flex items-center gap-1 transition"
                    >
                      <Palette className="w-3 h-3 text-purple-400" /> Background Theme
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setSectionInsertIndex(0);
                        setIsSectionDrawerOpen(true);
                      }}
                      className="px-2 py-0.5 rounded-lg bg-purple-600 hover:bg-purple-700 text-white text-[11px] font-bold flex items-center gap-1 transition"
                    >
                      <Plus className="w-3 h-3" /> + Add Section
                    </button>
                  </div>
                </div>
              )}

              {/* Header Component */}
              <div className="relative group">
                <Header
                  db={draftDb}
                  session={{ id: 1, name: 'Admin Demo', role: 'admin' }}
                  activePage={activePage}
                  onNavigate={(p) => setActivePage(p)}
                  onOpenAuth={() => showToast('Opening auth preview...', 'i')}
                  onOpenAdmin={() => {}}
                  onOpenPricing={() => setActivePage('pricing')}
                />
                {clickToEditEnabled && (
                  <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition z-40 flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        setImageModal({
                          isOpen: true,
                          title: 'Change Website Logo',
                          currentUrl: draftDb.logo || LOGO_URL,
                          onSave: (newLogoUrl) => {
                            updateDraft((prev) => ({ ...prev, logo: newLogoUrl }));
                            showToast('Website Logo updated live!', 's');
                          },
                        });
                      }}
                      className="px-2.5 py-1 rounded-xl bg-slate-900/90 text-white font-bold text-[10px] shadow-lg border border-slate-700 hover:bg-purple-600 transition flex items-center gap-1"
                    >
                      <ImageIcon className="w-3 h-3" /> Edit Logo
                    </button>
                  </div>
                )}
              </div>

              {/* Main Page Body Render */}
              <div className="flex-1 p-2 sm:p-4">
                {activePage === 'home' && (
                  <div className="max-w-xl mx-auto px-2 sm:px-4 py-4 space-y-6 animate-fadeIn">
                    {/* Hero Central Header */}
                    <div className="text-center space-y-4 relative">
                      {/* Prominent Centerpiece Logo */}
                      <div
                        className={`relative inline-block mx-auto group ${
                          clickToEditEnabled ? 'cursor-pointer' : ''
                        }`}
                        onClick={() => {
                          if (clickToEditEnabled) {
                            setImageModal({
                              isOpen: true,
                              title: 'Change Centerpiece Logo',
                              currentUrl: logoSrc,
                              onSave: (newUrl) => {
                                updateDraft((prev) => ({ ...prev, logo: newUrl }));
                                showToast('Logo changed!', 's');
                              },
                            });
                          }
                        }}
                      >
                        <div className="absolute -inset-2 rounded-full bg-gradient-to-r from-orange-400 to-emerald-400 opacity-40 blur-lg group-hover:opacity-75 transition duration-500"></div>
                        <img
                          src={logoSrc}
                          onError={(e) => {
                            (e.target as HTMLImageElement).src = LOGO_FALLBACK_SVG;
                          }}
                          alt="AI Master Hub"
                          className={`relative w-24 h-24 sm:w-28 sm:h-28 rounded-3xl object-cover border-4 border-white/80 shadow-2xl shadow-orange-500/20 ${
                            clickToEditEnabled ? 'hover:scale-105 transition ring-2 ring-transparent hover:ring-purple-500' : ''
                          }`}
                        />
                        {clickToEditEnabled && (
                          <div className="absolute inset-0 bg-slate-900/60 rounded-3xl opacity-0 group-hover:opacity-100 transition flex flex-col items-center justify-center text-white text-[10px] font-bold gap-1">
                            <ImageIcon className="w-4 h-4" />
                            <span>Change Image</span>
                          </div>
                        )}
                      </div>

                      {/* Badge */}
                      <div
                        className={`inline-block ${clickToEditEnabled ? 'cursor-pointer group' : ''}`}
                        onClick={() => {
                          if (clickToEditEnabled) {
                            setTextModal({
                              isOpen: true,
                              title: 'Edit Badge Text',
                              initialText: hero.badge || '',
                              onSave: (newBadge) => {
                                updateDraft((prev) => ({
                                  ...prev,
                                  site: { ...prev.site, hero: { ...prev.site.hero, badge: newBadge } },
                                }));
                              },
                            });
                          }
                        }}
                      >
                        <span className={`inline-flex items-center gap-1.5 py-1 px-3.5 rounded-full bg-white/80 backdrop-blur-md border border-orange-200/80 text-xs font-bold text-orange-600 shadow-sm ${
                          clickToEditEnabled ? 'group-hover:ring-2 group-hover:ring-orange-400' : ''
                        }`}>
                          <span className="w-2 h-2 rounded-full bg-orange-500 animate-ping"></span>
                          {hero.badge}
                          {clickToEditEnabled && <Edit3 className="w-3 h-3 opacity-0 group-hover:opacity-100 ml-1" />}
                        </span>
                      </div>

                      {/* Main Display Typography */}
                      <div
                        className={`space-y-1 ${clickToEditEnabled ? 'cursor-pointer group relative p-2 rounded-2xl hover:bg-orange-50/50 hover:ring-2 hover:ring-orange-400 transition' : ''}`}
                        onClick={() => {
                          if (clickToEditEnabled) {
                            setActiveToolTab('text');
                            setTextModal({
                              isOpen: true,
                              title: 'Edit Hero Headline (Line 1, 2, 3)',
                              initialText: `${hero.t1} | ${hero.t2} | ${hero.t3}`,
                              onSave: (val) => {
                                const parts = val.split('|').map((s) => s.trim());
                                updateDraft((prev) => ({
                                  ...prev,
                                  site: {
                                    ...prev.site,
                                    hero: {
                                      ...prev.site.hero,
                                      t1: parts[0] || hero.t1,
                                      t2: parts[1] || hero.t2,
                                      t3: parts[2] || hero.t3,
                                    },
                                  },
                                }));
                              },
                            });
                          }
                        }}
                      >
                        <h1 className="text-3xl sm:text-4xl md:text-5xl font-black text-slate-900 tracking-tight leading-[1.08] font-['Outfit']">
                          {hero.t1} <br />
                          <span className="bg-gradient-to-r from-orange-500 via-amber-500 to-emerald-600 bg-clip-text text-transparent">
                            {hero.t2}
                          </span>{' '}
                          <br />
                          {hero.t3}
                        </h1>
                        {clickToEditEnabled && (
                          <span className="absolute -top-3 right-2 bg-orange-600 text-white text-[9px] font-bold px-2 py-0.5 rounded-full opacity-0 group-hover:opacity-100 transition shadow-sm">
                            ✏️ Edit Headline
                          </span>
                        )}
                      </div>

                      {/* Subtitle */}
                      <div
                        className={`${clickToEditEnabled ? 'cursor-pointer group relative p-1.5 rounded-xl hover:bg-slate-100/70 hover:ring-2 hover:ring-purple-400 transition' : ''}`}
                        onClick={() => {
                          if (clickToEditEnabled) {
                            setTextModal({
                              isOpen: true,
                              title: 'Edit Subtitle Text',
                              initialText: hero.sub || '',
                              multiline: true,
                              onSave: (newSub) => {
                                updateDraft((prev) => ({
                                  ...prev,
                                  site: { ...prev.site, hero: { ...prev.site.hero, sub: newSub } },
                                }));
                              },
                            });
                          }
                        }}
                      >
                        <p className="text-xs sm:text-sm text-slate-600 max-w-md mx-auto leading-relaxed">
                          {hero.sub}
                        </p>
                        {clickToEditEnabled && (
                          <span className="absolute -top-2 right-2 bg-purple-600 text-white text-[9px] font-bold px-2 py-0.5 rounded-full opacity-0 group-hover:opacity-100 transition shadow-sm">
                            ✏️ Edit Subtitle
                          </span>
                        )}
                      </div>

                      {/* Live Counters */}
                      <div className="flex items-center justify-center gap-6 pt-2">
                        {hero.stats.map((st, i) => (
                          <div
                            key={i}
                            className={`text-center ${clickToEditEnabled ? 'cursor-pointer group p-1.5 rounded-xl hover:bg-white/80 hover:ring-1 hover:ring-orange-400 transition' : ''}`}
                            onClick={() => {
                              if (clickToEditEnabled) {
                                setTextModal({
                                  isOpen: true,
                                  title: `Edit Metric #${i + 1}`,
                                  initialText: `${st.v} | ${st.l}`,
                                  onSave: (val) => {
                                    const [valStr, labelStr] = val.split('|').map((s) => s.trim());
                                    const updatedStats = [...hero.stats];
                                    updatedStats[i] = {
                                      v: valStr || st.v,
                                      l: labelStr || st.l,
                                    };
                                    updateDraft((prev) => ({
                                      ...prev,
                                      site: { ...prev.site, hero: { ...prev.site.hero, stats: updatedStats } },
                                    }));
                                  },
                                });
                              }
                            }}
                          >
                            <span className="font-extrabold text-base sm:text-lg text-slate-900 font-['Outfit'] block">
                              {st.v}
                            </span>
                            <span className="text-[11px] text-slate-500 uppercase tracking-wider font-semibold">
                              {st.l}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* ========================================================= */}
                    {/* BETWEEN-SECTION INSERTER (+) BUTTON */}
                    {/* ========================================================= */}
                    {clickToEditEnabled && (
                      <div className="flex items-center justify-center my-3">
                        <button
                          type="button"
                          onClick={() => {
                            setSectionInsertIndex(0);
                            setIsSectionDrawerOpen(true);
                          }}
                          className="px-3.5 py-1.5 rounded-full bg-purple-50 hover:bg-purple-600 text-purple-700 hover:text-white border-2 border-dashed border-purple-300 hover:border-purple-600 text-xs font-black transition flex items-center gap-1.5 shadow-sm group cursor-pointer"
                        >
                          <Plus className="w-3.5 h-3.5 group-hover:rotate-90 transition duration-300" />
                          <span>+ Insert Section or Page Boxes Here</span>
                        </button>
                      </div>
                    )}

                    {/* ========================================================= */}
                    {/* PAGE BOXES / CARDS GRID (ڈبے / پیج باکسز گرڈ) */}
                    {/* ========================================================= */}
                    <div className="space-y-3">
                      {clickToEditEnabled && (
                        <div className="flex items-center justify-between px-1">
                          <span className="text-[11px] font-black text-slate-700 uppercase tracking-wider flex items-center gap-1.5">
                            <Grid className="w-3.5 h-3.5 text-purple-600" /> Page Boxes & Sub-Pages ({cards.length} ڈبے)
                          </span>
                          <button
                            type="button"
                            onClick={handleAddCardBox}
                            className="px-2.5 py-1 rounded-xl bg-purple-50 hover:bg-purple-100 text-purple-700 font-bold text-xs flex items-center gap-1 transition"
                          >
                            <Plus className="w-3.5 h-3.5" /> + Add Box (نیا ڈبہ)
                          </button>
                        </div>
                      )}

                      <div
                        className={`grid gap-3 sm:gap-4 ${
                          ((draftDb.site as any).cardsLayout?.columns || 2) === 1
                            ? 'grid-cols-1'
                            : ((draftDb.site as any).cardsLayout?.columns || 2) === 3
                            ? 'grid-cols-1 sm:grid-cols-3'
                            : 'grid-cols-2'
                        }`}
                      >
                        {cards.map((card, idx) => {
                          const style = colorStyles[card.color] || colorStyles.o;
                          return (
                            <div
                              key={idx}
                              onClick={() => {
                                if (clickToEditEnabled) {
                                  setActiveToolTab('boxes');
                                  setTextModal({
                                    isOpen: true,
                                    title: `Edit Page Box #${idx + 1}`,
                                    initialText: `${card.t} | ${card.desc}`,
                                    onSave: (val) => {
                                      const [titleStr, descStr] = val.split('|').map((s) => s.trim());
                                      const updatedCards = [...cards];
                                      updatedCards[idx] = {
                                        ...updatedCards[idx],
                                        t: titleStr || card.t,
                                        desc: descStr || card.desc,
                                      };
                                      updateDraft((prev) => ({
                                        ...prev,
                                        site: { ...prev.site, cards: updatedCards },
                                      }));
                                    },
                                  });
                                } else {
                                  setActivePage(card.page);
                                }
                              }}
                              className={`p-4 rounded-2xl bg-white/70 hover:bg-white/95 backdrop-blur-xl border border-white/80 ${style.border} shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 cursor-pointer group relative`}
                            >
                              {/* Hover Floating Controls on Box */}
                              {clickToEditEnabled && (
                                <div className="absolute top-2 right-2 flex items-center gap-1 opacity-0 group-hover:opacity-100 transition z-20">
                                  <button
                                    type="button"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      handleDuplicateCardBox(idx);
                                    }}
                                    className="p-1 rounded-md bg-white shadow-xs text-purple-600 hover:bg-purple-50"
                                    title="Duplicate Box"
                                  >
                                    <Copy className="w-3 h-3" />
                                  </button>
                                  <button
                                    type="button"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      handleDeleteCardBox(idx);
                                    }}
                                    className="p-1 rounded-md bg-white shadow-xs text-rose-600 hover:bg-rose-50"
                                    title="Delete Box"
                                  >
                                    <Trash2 className="w-3 h-3" />
                                  </button>
                                </div>
                              )}

                              <div
                                className={`w-10 h-10 rounded-xl ${style.bg} ${style.text} flex items-center justify-center mb-3 shadow-inner group-hover:scale-110 transition duration-300`}
                              >
                                <DynamicIcon name={card.icon} className="w-5 h-5" />
                              </div>
                              <h4 className="font-extrabold text-xs sm:text-sm text-slate-900 group-hover:text-orange-600 transition font-['Outfit']">
                                {card.t}
                              </h4>
                              <p className="text-[11px] sm:text-xs text-slate-500 mt-1 line-clamp-2 leading-relaxed">
                                {card.desc}
                              </p>
                              <div className="mt-3 flex items-center justify-between text-[11px] font-bold text-slate-400 group-hover:text-orange-600 transition">
                                <span>Explore Page</span>
                                <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition" />
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    {/* Primary CTA Banner Button */}
                    <div className="pt-2 text-center relative group">
                      <button
                        type="button"
                        onClick={() => {
                          if (clickToEditEnabled) {
                            setLinkModal({
                              isOpen: true,
                              title: 'Configure Primary CTA Button',
                              initialText: hero.cta || 'Launch AI Generator Suite',
                              initialUrl: '/generator',
                              onSave: ({ text }) => {
                                updateDraft((prev) => ({
                                  ...prev,
                                  site: { ...prev.site, hero: { ...prev.site.hero, cta: text } },
                                }));
                              },
                            });
                          } else {
                            setActivePage('generator');
                          }
                        }}
                        style={{
                          backgroundColor: draftDb.theme?.primaryColor || '#f97316',
                        }}
                        className={`w-full py-4 px-6 rounded-2xl text-white font-extrabold text-sm sm:text-base flex items-center justify-center gap-2 shadow-xl shadow-orange-500/20 hover:opacity-90 transition active:scale-95 cursor-pointer ${
                          clickToEditEnabled ? 'ring-2 ring-transparent group-hover:ring-purple-500' : ''
                        }`}
                      >
                        <Sparkles className="w-5 h-5" />
                        <span>{hero.cta || 'Launch AI Generator Suite'}</span>
                        <ArrowRight className="w-5 h-5" />
                      </button>
                      {clickToEditEnabled && (
                        <span className="absolute -top-3 right-4 bg-purple-600 text-white text-[9px] font-bold px-2 py-0.5 rounded-full opacity-0 group-hover:opacity-100 transition shadow-sm">
                          🔗 Edit CTA Link & Text
                        </span>
                      )}
                    </div>

                    {/* Bottom Inserter (+) */}
                    {clickToEditEnabled && (
                      <div className="flex items-center justify-center pt-2">
                        <button
                          type="button"
                          onClick={() => {
                            setSectionInsertIndex(undefined);
                            setIsSectionDrawerOpen(true);
                          }}
                          className="px-4 py-2 rounded-2xl bg-purple-600 hover:bg-purple-700 text-white text-xs font-extrabold transition flex items-center gap-2 shadow-md shadow-purple-600/20 cursor-pointer"
                        >
                          <Plus className="w-4 h-4" />
                          <span>+ Add Custom Section to Home Page</span>
                        </button>
                      </div>
                    )}
                  </div>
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
                          className="px-4 py-2 rounded-xl bg-purple-600 text-white font-bold text-xs"
                        >
                          Return to Home
                        </button>
                      </div>
                    );
                  })()
                )}
              </div>

              {/* Footer Component with Click-to-Edit */}
              <div className="relative group">
                <Footer
                  db={draftDb}
                  onNavigate={(p) => setActivePage(p)}
                  onOpenAuth={() => {}}
                  onOpenPricing={() => setActivePage('pricing')}
                />
                {clickToEditEnabled && (
                  <div className="absolute top-4 right-4 opacity-0 group-hover:opacity-100 transition z-40">
                    <button
                      type="button"
                      onClick={() => setActiveToolTab('footer')}
                      className="px-3 py-1.5 rounded-xl bg-slate-900 text-white font-bold text-xs shadow-xl border border-slate-700 hover:bg-purple-600 transition flex items-center gap-1.5"
                    >
                      <Shield className="w-3.5 h-3.5" /> Edit Footer Settings
                    </button>
                  </div>
                )}
              </div>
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
                Create New Dynamic Page (نیا پیج بنائیں)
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
                  placeholder="e.g. VIP Masterclass, Affiliate Program"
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
                    placeholder="vip-masterclass"
                    value={newPageSlug}
                    onChange={(e) => setNewPageSlug(e.target.value)}
                    className="w-full px-3 py-2 rounded-r-xl bg-slate-50 border border-slate-200 font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Starter Layout Template</label>
                <div className="grid grid-cols-2 gap-2">
                  {[
                    { id: 'landing', label: 'Landing Page' },
                    { id: 'services', label: 'Services Showcase' },
                    { id: 'about', label: 'Article / About Us' },
                    { id: 'blank', label: 'Blank Canvas' },
                  ].map((tpl) => (
                    <button
                      key={tpl.id}
                      type="button"
                      onClick={() => setNewPageTemplate(tpl.id as any)}
                      className={`p-2.5 rounded-xl border text-xs font-bold transition text-left ${
                        newPageTemplate === tpl.id
                          ? 'border-purple-600 bg-purple-50 text-purple-700 font-extrabold'
                          : 'border-slate-200 text-slate-600'
                      }`}
                    >
                      {tpl.label}
                    </button>
                  ))}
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
                className="px-4 py-2 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-bold text-xs shadow-md shadow-purple-600/20"
              >
                Create Page
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* QUICK INLINE TEXT EDITOR MODAL */}
      {/* ========================================================================= */}
      <InlineTextEditor
        isOpen={textModal.isOpen}
        initialText={textModal.initialText}
        title={textModal.title}
        multiline={textModal.multiline}
        onSave={(newText) => {
          textModal.onSave(newText);
          showToast('Text updated!', 's');
        }}
        onClose={() => setTextModal((prev) => ({ ...prev, isOpen: false }))}
      />

      {/* ========================================================================= */}
      {/* QUICK IMAGE PICKER MODAL */}
      {/* ========================================================================= */}
      <ImagePickerModal
        isOpen={imageModal.isOpen}
        currentUrl={imageModal.currentUrl}
        title={imageModal.title}
        mediaLibrary={draftDb.mediaLibrary || []}
        onSelectImage={(newUrl) => {
          imageModal.onSave(newUrl);
        }}
        onClose={() => setImageModal((prev) => ({ ...prev, isOpen: false }))}
      />

      {/* ========================================================================= */}
      {/* QUICK LINK EDITOR MODAL */}
      {/* ========================================================================= */}
      <LinkEditorModal
        isOpen={linkModal.isOpen}
        title={linkModal.title}
        initialText={linkModal.initialText}
        initialUrl={linkModal.initialUrl}
        cmsPages={dynamicPages}
        onSave={(data) => {
          linkModal.onSave(data);
          showToast('Button & link configured!', 's');
        }}
        onClose={() => setLinkModal((prev) => ({ ...prev, isOpen: false }))}
      />

      {/* ========================================================================= */}
      {/* SECTION BUILDER DRAWER */}
      {/* ========================================================================= */}
      <SectionBuilderDrawer
        isOpen={isSectionDrawerOpen}
        insertPositionText={typeof sectionInsertIndex === 'number' ? 'Between sections' : 'Bottom of page'}
        insertIndex={sectionInsertIndex}
        onClose={() => setIsSectionDrawerOpen(false)}
        onAddSection={handleInsertSection}
      />
    </div>
  );
};
