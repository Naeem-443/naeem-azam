import React, { useState } from 'react';
import { AppDatabase, AdItem, AdPosition, PageId } from '../../types';
import { 
  Megaphone, Plus, Trash2, Edit3, Eye, EyeOff, 
  ExternalLink, BarChart3, Smartphone, Monitor, Sparkles, CheckCircle2,
  Layout, Globe, MousePointerClick, Save, RefreshCw, X, ArrowUpRight,
  Layers, Sliders, Image as ImageIcon, Code, ShieldCheck, Laptop
} from 'lucide-react';

interface AdManagerProps {
  db: AppDatabase;
  onUpdateDb: (updater: (prev: AppDatabase) => AppDatabase) => void;
  showToast: (msg: string, type?: 's' | 'e' | 'i') => void;
  onPreviewPage?: (page: string) => void;
}

export const AdManager: React.FC<AdManagerProps> = ({
  db,
  onUpdateDb,
  showToast,
  onPreviewPage,
}) => {
  const [activeSubTab, setActiveSubTab] = useState<'visual' | 'list'>('visual');
  const [selectedPage, setSelectedPage] = useState<string>('home');
  const [previewDevice, setPreviewDevice] = useState<'desktop' | 'mobile'>('desktop');
  
  // Selection and editor state
  const [editingAdId, setEditingAdId] = useState<string | null>(null);
  const [showNewAdModal, setShowNewAdModal] = useState(false);
  const [quickSlotPosition, setQuickSlotPosition] = useState<AdPosition | null>(null);

  // Form states
  const [title, setTitle] = useState('');
  const [position, setPosition] = useState<AdPosition>('homepage-mid');
  const [targetPage, setTargetPage] = useState<string>('all');
  const [image, setImage] = useState('');
  const [link, setLink] = useState('');
  const [code, setCode] = useState('');
  const [deviceVisibility, setDeviceVisibility] = useState<'all' | 'desktop' | 'mobile'>('all');
  const [target, setTarget] = useState<'_blank' | '_self'>('_blank');

  const adList = Array.isArray(db.ads) ? db.ads : [];

  // Toggle Ad enabled state
  const handleToggleAd = (adId: string) => {
    onUpdateDb((prev) => ({
      ...prev,
      ads: (prev.ads || []).map((ad) => (ad.id === adId ? { ...ad, enabled: !ad.enabled } : ad)),
    }));
    showToast('Ad status updated', 's');
  };

  // Create or Quick-Place Ad
  const handleSaveAd = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!title.trim()) {
      showToast('Please enter an ad title / campaign name', 'e');
      return;
    }

    if (editingAdId) {
      onUpdateDb((prev) => ({
        ...prev,
        ads: (prev.ads || []).map((ad) =>
          ad.id === editingAdId
            ? {
                ...ad,
                title: title.trim(),
                position,
                targetPage,
                image: image.trim() || undefined,
                link: link.trim() || undefined,
                code: code.trim() || undefined,
                deviceVisibility,
                target,
              }
            : ad
        ),
      }));
      showToast('Ad campaign saved successfully', 's');
      setEditingAdId(null);
    } else {
      const newAd: AdItem = {
        id: 'ad-' + Date.now(),
        title: title.trim(),
        position: quickSlotPosition || position,
        targetPage: selectedPage === 'home' ? 'all' : selectedPage,
        image: image.trim() || undefined,
        link: link.trim() || undefined,
        code: code.trim() || undefined,
        enabled: true,
        deviceVisibility,
        target,
        impressions: 0,
        clicks: 0,
      };

      onUpdateDb((prev) => ({
        ...prev,
        ads: [...(prev.ads || []), newAd],
      }));
      showToast(`Ad placed in ${newAd.position} slot on ${newAd.targetPage === 'all' ? 'All Pages' : newAd.targetPage}`, 's');
      setShowNewAdModal(false);
      setQuickSlotPosition(null);
    }

    setTitle('');
    setImage('');
    setLink('');
    setCode('');
  };

  // Delete Ad
  const handleDeleteAd = (adId: string, adTitle: string) => {
    if (confirm(`Remove ad campaign "${adTitle}"?`)) {
      onUpdateDb((prev) => ({
        ...prev,
        ads: (prev.ads || []).filter((a) => a.id !== adId),
      }));
      if (editingAdId === adId) setEditingAdId(null);
      showToast('Ad campaign removed', 'i');
    }
  };

  // Update specific Ad field directly
  const handleUpdateAd = (adId: string, field: keyof AdItem, value: any) => {
    onUpdateDb((prev) => ({
      ...prev,
      ads: (prev.ads || []).map((ad) => (ad.id === adId ? { ...ad, [field]: value } : ad)),
    }));
  };

  // Helper to find ad in a given slot for the currently selected page
  const getAdForSlot = (pos: AdPosition) => {
    return adList.find(
      (a) => a && a.position === pos && (!a.targetPage || a.targetPage === 'all' || a.targetPage === selectedPage)
    );
  };

  // Quick slot click handler
  const handleSlotClick = (pos: AdPosition) => {
    const existing = getAdForSlot(pos);
    if (existing) {
      setEditingAdId(existing.id);
      setTitle(existing.title || '');
      setPosition(existing.position);
      setTargetPage(existing.targetPage || selectedPage);
      setImage(existing.image || existing.imageUrl || '');
      setLink(existing.link || existing.targetUrl || '');
      setCode(existing.code || '');
      setDeviceVisibility(existing.deviceVisibility || 'all');
      setTarget(existing.target || '_blank');
      setQuickSlotPosition(null);
    } else {
      setEditingAdId(null);
      setQuickSlotPosition(pos);
      setPosition(pos);
      setTargetPage(selectedPage);
      setTitle(`Promotion on ${selectedPage.toUpperCase()} - ${pos}`);
      setImage('https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=1200&auto=format&fit=crop&q=80');
      setLink('https://aimasterhub.com');
      setCode('');
      setShowNewAdModal(true);
    }
  };

  const editingAd = adList.find((a) => a && a.id === editingAdId);

  const availablePages = [
    { id: 'home', name: '🏠 Homepage' },
    { id: 'generator', name: '🎬 AI Video Generator' },
    { id: 'ads', name: '📣 Ads Creator Studio' },
    { id: 'dubbing', name: '🎙️ Multi-Voice Dubbing' },
    { id: 'thematic', name: '🎨 Thematic Color Grading' },
    { id: 'pricing', name: '💎 Pricing & Plans' },
    { id: 'profile', name: '👤 User Profile & Settings' },
  ];

  return (
    <div className="space-y-6">
      {/* Header & Sub-Tabs Navigation */}
      <div className="p-5 rounded-3xl bg-white border border-slate-200 shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="p-3 rounded-2xl bg-orange-100 text-orange-600 font-bold">
            <Megaphone className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-[10px] uppercase font-black tracking-widest text-orange-600 bg-orange-50 px-2 py-0.5 rounded-md">
                Live Monetization Studio
              </span>
              <span className="text-xs font-bold text-slate-500">
                {adList.length} Active Campaigns
              </span>
            </div>
            <h3 className="font-black text-lg text-slate-900 font-['Outfit'] mt-0.5">
              Visual Ad Campaigns & Website Page Placements
            </h3>
          </div>
        </div>

        <div className="flex items-center gap-2 w-full md:w-auto">
          {/* Sub-tab switch */}
          <div className="p-1 rounded-2xl bg-slate-100 border border-slate-200 flex items-center gap-1 text-xs font-bold w-full sm:w-auto">
            <button
              type="button"
              onClick={() => setActiveSubTab('visual')}
              className={`py-1.5 px-3.5 rounded-xl flex items-center justify-center gap-1.5 transition ${
                activeSubTab === 'visual'
                  ? 'bg-orange-500 text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Layout className="w-3.5 h-3.5" />
              <span>🌐 Visual Page Placer</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveSubTab('list')}
              className={`py-1.5 px-3.5 rounded-xl flex items-center justify-center gap-1.5 transition ${
                activeSubTab === 'list'
                  ? 'bg-orange-500 text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <BarChart3 className="w-3.5 h-3.5" />
              <span>All Ads ({adList.length})</span>
            </button>
          </div>

          <button
            type="button"
            onClick={() => {
              setEditingAdId(null);
              setQuickSlotPosition(null);
              setTitle('');
              setImage('');
              setLink('');
              setCode('');
              setShowNewAdModal(true);
            }}
            className="py-2 px-3.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs shadow flex items-center gap-1.5 transition flex-shrink-0"
          >
            <Plus className="w-4 h-4 text-orange-400" />
            <span>New Ad</span>
          </button>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* MODE 1: INTERACTIVE VISUAL PAGE AD PLACEMENT STUDIO                        */}
      {/* ========================================================================= */}
      {activeSubTab === 'visual' && (
        <div className="space-y-5">
          {/* Page Selector & Control Bar */}
          <div className="p-4 rounded-2xl bg-slate-900 text-white flex flex-wrap items-center justify-between gap-4 shadow-md">
            <div className="flex items-center gap-3">
              <span className="text-xs font-bold text-amber-400 flex items-center gap-1.5">
                <Globe className="w-4 h-4" /> Select Website Page:
              </span>
              <select
                value={selectedPage}
                onChange={(e) => setSelectedPage(e.target.value)}
                className="px-3 py-1.5 text-xs font-bold rounded-xl bg-slate-800 border border-slate-700 text-white outline-none focus:border-orange-500"
              >
                {availablePages.map((pg) => (
                  <option key={pg.id} value={pg.id}>
                    {pg.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex items-center gap-2">
              <span className="text-xs text-slate-400">Viewport:</span>
              <div className="p-1 rounded-xl bg-slate-800 flex items-center gap-1 text-xs">
                <button
                  type="button"
                  onClick={() => setPreviewDevice('desktop')}
                  className={`p-1.5 rounded-lg flex items-center gap-1 font-bold ${
                    previewDevice === 'desktop' ? 'bg-orange-500 text-white' : 'text-slate-400 hover:text-white'
                  }`}
                  title="Desktop View"
                >
                  <Laptop className="w-3.5 h-3.5" /> Desktop
                </button>
                <button
                  type="button"
                  onClick={() => setPreviewDevice('mobile')}
                  className={`p-1.5 rounded-lg flex items-center gap-1 font-bold ${
                    previewDevice === 'mobile' ? 'bg-orange-500 text-white' : 'text-slate-400 hover:text-white'
                  }`}
                  title="Mobile View"
                >
                  <Smartphone className="w-3.5 h-3.5" /> Mobile
                </button>
              </div>

              {onPreviewPage && (
                <button
                  type="button"
                  onClick={() => onPreviewPage(selectedPage)}
                  className="py-1.5 px-3 rounded-xl bg-orange-500 hover:bg-orange-600 text-white font-bold text-xs flex items-center gap-1 shadow transition"
                >
                  <ArrowUpRight className="w-3.5 h-3.5" /> Live Preview
                </button>
              )}
            </div>
          </div>

          {/* Interactive Visual Page Canvas Frame */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Visual Canvas (8 cols) */}
            <div className={`lg:col-span-8 transition-all ${previewDevice === 'mobile' ? 'max-w-md mx-auto' : 'w-full'}`}>
              <div className="p-4 sm:p-6 rounded-3xl bg-slate-100 border-2 border-dashed border-slate-300 space-y-4 relative">
                
                <div className="flex items-center justify-between text-xs font-bold text-slate-500 pb-2 border-b border-slate-200">
                  <span className="flex items-center gap-1.5">
                    <MousePointerClick className="w-4 h-4 text-orange-600" />
                    Click any highlighted banner slot below to setup or paste ad link:
                  </span>
                  <span className="bg-white px-2.5 py-0.5 rounded-full border border-slate-200 font-mono text-[11px]">
                    Page: /{selectedPage}
                  </span>
                </div>

                {/* SLOT 1: Top Header Ribbon (`header_top`) */}
                <div
                  onClick={() => handleSlotClick('header_top')}
                  className={`p-3 rounded-2xl border-2 transition-all cursor-pointer relative group ${
                    getAdForSlot('header_top')
                      ? 'bg-emerald-50 border-emerald-400 shadow-sm'
                      : 'bg-white hover:bg-orange-50/50 border-orange-300 border-dashed hover:border-orange-500'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded bg-orange-500 text-white">
                        Slot 1: Header Top Ribbon
                      </span>
                      {getAdForSlot('header_top') && (
                        <span className="text-xs font-bold text-slate-800">
                          {getAdForSlot('header_top')?.title}
                        </span>
                      )}
                    </div>
                    <span className="text-xs font-bold text-orange-600 group-hover:underline flex items-center gap-1">
                      {getAdForSlot('header_top') ? '✏️ Edit Ad' : '+ Place Ad Here'}
                    </span>
                  </div>
                  {getAdForSlot('header_top')?.image && (
                    <img
                      src={getAdForSlot('header_top')?.image}
                      alt="Top Ad"
                      className="w-full h-12 object-cover rounded-xl mt-2 border border-slate-200"
                    />
                  )}
                </div>

                {/* Website Header Bar Representation */}
                <div className="p-3 rounded-2xl bg-white border border-slate-200 shadow-xs flex items-center justify-between opacity-90">
                  <div className="flex items-center gap-2">
                    <div className="w-6 h-6 rounded-lg bg-orange-500"></div>
                    <span className="font-extrabold text-xs text-slate-800 font-['Outfit']">AI Master Hub</span>
                  </div>
                  <div className="flex items-center gap-2 text-[10px] text-slate-400">
                    <span className="hidden sm:inline">Generator</span>
                    <span className="hidden sm:inline">Ads Creator</span>
                    <span className="hidden sm:inline">Pricing</span>
                    <div className="w-5 h-5 rounded-full bg-slate-200"></div>
                  </div>
                </div>

                {/* SLOT 2: Below Header (`below-header`) */}
                <div
                  onClick={() => handleSlotClick('below-header')}
                  className={`p-3 rounded-2xl border-2 transition-all cursor-pointer relative group ${
                    getAdForSlot('below-header')
                      ? 'bg-emerald-50 border-emerald-400 shadow-sm'
                      : 'bg-white hover:bg-orange-50/50 border-orange-300 border-dashed hover:border-orange-500'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded bg-purple-600 text-white">
                        Slot 2: Below Header Banner
                      </span>
                      {getAdForSlot('below-header') && (
                        <span className="text-xs font-bold text-slate-800">
                          {getAdForSlot('below-header')?.title}
                        </span>
                      )}
                    </div>
                    <span className="text-xs font-bold text-orange-600 group-hover:underline">
                      {getAdForSlot('below-header') ? '✏️ Edit Ad' : '+ Place Ad Here'}
                    </span>
                  </div>
                  {getAdForSlot('below-header')?.image && (
                    <img
                      src={getAdForSlot('below-header')?.image}
                      alt="Banner Ad"
                      className="w-full h-16 object-cover rounded-xl mt-2 border border-slate-200"
                    />
                  )}
                </div>

                {/* Main Page Content Mockup Container (With Left & Right Sidebars) */}
                <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
                  {/* Left Sidebar Slot */}
                  <div
                    onClick={() => handleSlotClick('sidebar_left' as any)}
                    className={`md:col-span-3 p-3 rounded-2xl border-2 transition-all cursor-pointer flex flex-col justify-between min-h-[140px] ${
                      getAdForSlot('sidebar_left' as any) || getAdForSlot('sidebar')
                        ? 'bg-emerald-50 border-emerald-400 shadow-sm'
                        : 'bg-white hover:bg-orange-50/50 border-orange-300 border-dashed'
                    }`}
                  >
                    <div>
                      <span className="text-[9px] font-black uppercase px-1.5 py-0.5 rounded bg-blue-600 text-white">
                        Left Sidebar
                      </span>
                      <p className="text-[11px] font-bold text-slate-800 mt-1">
                        {(getAdForSlot('sidebar_left' as any) || getAdForSlot('sidebar'))?.title || 'Sidebar Slot'}
                      </p>
                    </div>
                    <span className="text-[11px] font-bold text-orange-600">
                      {(getAdForSlot('sidebar_left' as any) || getAdForSlot('sidebar')) ? '✏️ Edit' : '+ Place'}
                    </span>
                  </div>

                  {/* Center Content Section */}
                  <div className="md:col-span-6 p-4 rounded-2xl bg-white border border-slate-200 shadow-xs space-y-3">
                    <div className="h-4 bg-slate-200 rounded-md w-3/4"></div>
                    <div className="h-3 bg-slate-100 rounded-md w-full"></div>
                    <div className="h-3 bg-slate-100 rounded-md w-5/6"></div>

                    {/* In-Content Mid Banner Slot (`homepage-mid` / `in_content`) */}
                    <div
                      onClick={() => handleSlotClick('homepage-mid')}
                      className={`p-3 rounded-xl border-2 transition-all cursor-pointer ${
                        getAdForSlot('homepage-mid') || getAdForSlot('in_content')
                          ? 'bg-emerald-50 border-emerald-400 shadow-sm'
                          : 'bg-orange-50/30 hover:bg-orange-50 border-orange-300 border-dashed'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-[9px] font-black uppercase px-1.5 py-0.5 rounded bg-amber-600 text-white">
                          Mid Content Slot
                        </span>
                        <span className="text-[11px] font-bold text-orange-600">
                          {getAdForSlot('homepage-mid') ? '✏️ Edit' : '+ Place'}
                        </span>
                      </div>
                      <p className="text-xs font-bold text-slate-800 mt-1">
                        {getAdForSlot('homepage-mid')?.title || 'High-Converting In-Feed Ad Slot'}
                      </p>
                    </div>

                    <div className="h-3 bg-slate-100 rounded-md w-4/5"></div>
                  </div>

                  {/* Right Sidebar Slot */}
                  <div
                    onClick={() => handleSlotClick('sidebar_right' as any)}
                    className={`md:col-span-3 p-3 rounded-2xl border-2 transition-all cursor-pointer flex flex-col justify-between min-h-[140px] ${
                      getAdForSlot('sidebar_right' as any)
                        ? 'bg-emerald-50 border-emerald-400 shadow-sm'
                        : 'bg-white hover:bg-orange-50/50 border-orange-300 border-dashed'
                    }`}
                  >
                    <div>
                      <span className="text-[9px] font-black uppercase px-1.5 py-0.5 rounded bg-indigo-600 text-white">
                        Right Sidebar
                      </span>
                      <p className="text-[11px] font-bold text-slate-800 mt-1">
                        {getAdForSlot('sidebar_right' as any)?.title || 'Tower Ad Slot'}
                      </p>
                    </div>
                    <span className="text-[11px] font-bold text-orange-600">
                      {getAdForSlot('sidebar_right' as any) ? '✏️ Edit' : '+ Place'}
                    </span>
                  </div>
                </div>

                {/* SLOT 3: Above Footer (`before-footer`) */}
                <div
                  onClick={() => handleSlotClick('before-footer')}
                  className={`p-3 rounded-2xl border-2 transition-all cursor-pointer relative group ${
                    getAdForSlot('before-footer')
                      ? 'bg-emerald-50 border-emerald-400 shadow-sm'
                      : 'bg-white hover:bg-orange-50/50 border-orange-300 border-dashed hover:border-orange-500'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded bg-rose-600 text-white">
                        Slot 4: Before Footer Banner
                      </span>
                      {getAdForSlot('before-footer') && (
                        <span className="text-xs font-bold text-slate-800">
                          {getAdForSlot('before-footer')?.title}
                        </span>
                      )}
                    </div>
                    <span className="text-xs font-bold text-orange-600 group-hover:underline">
                      {getAdForSlot('before-footer') ? '✏️ Edit Ad' : '+ Place Ad Here'}
                    </span>
                  </div>
                  {getAdForSlot('before-footer')?.image && (
                    <img
                      src={getAdForSlot('before-footer')?.image}
                      alt="Footer Ad"
                      className="w-full h-16 object-cover rounded-xl mt-2 border border-slate-200"
                    />
                  )}
                </div>

                {/* SLOT 4: Sticky Bottom Bar (`bottom_bar`) */}
                <div
                  onClick={() => handleSlotClick('bottom_bar')}
                  className={`p-2.5 rounded-2xl border-2 transition-all cursor-pointer relative group ${
                    getAdForSlot('bottom_bar')
                      ? 'bg-emerald-50 border-emerald-400 shadow-sm'
                      : 'bg-white hover:bg-orange-50/50 border-orange-300 border-dashed'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded bg-slate-900 text-amber-400">
                      Slot 5: Sticky Floating Bottom Bar
                    </span>
                    <span className="text-xs font-bold text-orange-600">
                      {getAdForSlot('bottom_bar') ? '✏️ Edit Sticky Ad' : '+ Place Sticky Ad'}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Quick Live Placement & Edit Panel (4 cols) */}
            <div className="lg:col-span-4 space-y-4">
              <div className="p-5 rounded-3xl bg-white border border-slate-200 shadow-sm space-y-4">
                <div className="flex items-center justify-between pb-2 border-b border-slate-100">
                  <h4 className="font-black text-sm text-slate-900 font-['Outfit'] flex items-center gap-2">
                    <Sliders className="w-4 h-4 text-orange-600" />
                    {editingAdId ? 'Edit Selected Ad' : 'Quick Place Ad'}
                  </h4>
                  {editingAdId && (
                    <button
                      type="button"
                      onClick={() => {
                        setEditingAdId(null);
                        setTitle('');
                        setImage('');
                        setLink('');
                        setCode('');
                      }}
                      className="text-xs font-bold text-slate-400 hover:text-slate-700"
                    >
                      Clear
                    </button>
                  )}
                </div>

                <div className="space-y-3 text-xs">
                  <div>
                    <label className="font-bold text-slate-700 block mb-1">Campaign Title</label>
                    <input
                      type="text"
                      placeholder="e.g. Special Hosting 50% Off Banner"
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 font-semibold outline-none focus:border-orange-500"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="font-bold text-slate-700 block mb-1">Target Page</label>
                      <select
                        value={targetPage}
                        onChange={(e) => setTargetPage(e.target.value)}
                        className="w-full px-2.5 py-2 rounded-xl bg-slate-50 border border-slate-200 font-semibold outline-none"
                      >
                        <option value="all">🌍 All Pages</option>
                        {availablePages.map((p) => (
                          <option key={p.id} value={p.id}>
                            {p.name}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="font-bold text-slate-700 block mb-1">Ad Slot Position</label>
                      <select
                        value={position}
                        onChange={(e) => setPosition(e.target.value as any)}
                        className="w-full px-2.5 py-2 rounded-xl bg-slate-50 border border-slate-200 font-semibold outline-none"
                      >
                        <option value="header_top">Header Top Ribbon</option>
                        <option value="below-header">Below Header</option>
                        <option value="homepage-mid">Mid Page / In-Content</option>
                        <option value="sidebar">Sidebar Slot</option>
                        <option value="sidebar_left">Left Sidebar</option>
                        <option value="sidebar_right">Right Sidebar</option>
                        <option value="before-footer">Before Footer</option>
                        <option value="bottom_bar">Sticky Bottom Bar</option>
                        <option value="popup">Popup Modal</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="font-bold text-slate-700 block mb-1">Banner Image URL</label>
                    <input
                      type="url"
                      placeholder="https://images.unsplash.com/... or paste image"
                      value={image}
                      onChange={(e) => setImage(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 font-mono text-[11px] outline-none"
                    />
                  </div>

                  <div>
                    <label className="font-bold text-slate-700 block mb-1">Target Click URL Link</label>
                    <input
                      type="text"
                      placeholder="https://partnerlink.com/deal or /pricing"
                      value={link}
                      onChange={(e) => setLink(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 font-mono text-[11px] outline-none"
                    />
                  </div>

                  <div>
                    <label className="font-bold text-slate-700 block mb-1">
                      Custom HTML / AdSense Script (Optional)
                    </label>
                    <textarea
                      rows={2}
                      placeholder="<script>...</script> or <iframe>"
                      value={code}
                      onChange={(e) => setCode(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 font-mono text-[11px] outline-none"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="font-bold text-slate-700 block mb-1">Device Target</label>
                      <select
                        value={deviceVisibility}
                        onChange={(e) => setDeviceVisibility(e.target.value as any)}
                        className="w-full px-2.5 py-2 rounded-xl bg-slate-50 border border-slate-200 font-semibold outline-none"
                      >
                        <option value="all">All Devices</option>
                        <option value="desktop">Desktop Only</option>
                        <option value="mobile">Mobile Only</option>
                      </select>
                    </div>
                    <div>
                      <label className="font-bold text-slate-700 block mb-1">Click Open Target</label>
                      <select
                        value={target}
                        onChange={(e) => setTarget(e.target.value as any)}
                        className="w-full px-2.5 py-2 rounded-xl bg-slate-50 border border-slate-200 font-semibold outline-none"
                      >
                        <option value="_blank">New Tab (_blank)</option>
                        <option value="_self">Same Tab (_self)</option>
                      </select>
                    </div>
                  </div>

                  <div className="pt-2 flex gap-2">
                    <button
                      type="button"
                      onClick={() => handleSaveAd()}
                      className="w-full py-2.5 px-4 rounded-xl bg-orange-500 hover:bg-orange-600 text-white font-bold text-xs flex items-center justify-center gap-1.5 shadow-md transition"
                    >
                      <Save className="w-4 h-4" />
                      <span>{editingAdId ? 'Save Ad Changes' : 'Place Ad on Page'}</span>
                    </button>
                  </div>
                </div>
              </div>

              {/* Tips */}
              <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 text-xs text-amber-900 space-y-1">
                <p className="font-bold flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-amber-600" /> Pro Tip for Ads Monetization
                </p>
                <p className="text-[11px] leading-relaxed text-amber-800">
                  Targeting ads to specific high-traffic pages like <strong>/generator</strong> or <strong>/ads</strong> increases conversions. All click links and impressions are tracked automatically in real time.
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODE 2: ALL ADS LIST & STATS TABLE                                         */}
      {/* ========================================================================= */}
      {activeSubTab === 'list' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* AD CAMPAIGNS LIST (7 Cols) */}
          <div className="lg:col-span-7 space-y-3">
            {adList.map((ad) => {
              const isSelected = editingAdId === ad.id;
              const impressions = ad.impressions || ad.stats?.impressions || 0;
              const clicks = ad.clicks || ad.stats?.clicks || 0;
              const ctr = impressions > 0 ? ((clicks / impressions) * 100).toFixed(1) : '0.0';

              return (
                <div
                  key={ad.id}
                  onClick={() => {
                    setEditingAdId(ad.id);
                    setTitle(ad.title || '');
                    setPosition(ad.position);
                    setTargetPage(ad.targetPage || 'all');
                    setImage(ad.image || ad.imageUrl || '');
                    setLink(ad.link || ad.targetUrl || '');
                    setCode(ad.code || '');
                    setDeviceVisibility(ad.deviceVisibility || 'all');
                    setTarget(ad.target || '_blank');
                  }}
                  className={`p-4 rounded-2xl border transition-all cursor-pointer space-y-3 ${
                    isSelected
                      ? 'bg-orange-500/10 border-orange-500/80 shadow-md ring-1 ring-orange-500/30'
                      : ad.enabled
                      ? 'bg-white hover:bg-slate-50 border-slate-200 shadow-xs'
                      : 'bg-slate-100 border-slate-200 opacity-60'
                  }`}
                >
                  <div className="flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <h4 className="font-extrabold text-sm text-slate-900 truncate font-['Outfit']">
                          {ad.title}
                        </h4>
                        <span className="text-[10px] uppercase font-bold px-2 py-0.5 rounded-md bg-orange-100 text-orange-700">
                          {ad.position}
                        </span>
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-slate-100 text-slate-700">
                          Page: {ad.targetPage || 'all'}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-500 truncate mt-0.5">
                        {ad.link || 'Custom Script Embed'}
                      </p>
                    </div>

                    <div className="flex items-center gap-1.5 flex-shrink-0" onClick={(e) => e.stopPropagation()}>
                      <button
                        type="button"
                        onClick={() => handleToggleAd(ad.id)}
                        className={`px-2.5 py-1 rounded-xl text-[11px] font-extrabold flex items-center gap-1 transition ${
                          ad.enabled
                            ? 'bg-emerald-100 text-emerald-800 hover:bg-emerald-200'
                            : 'bg-slate-200 text-slate-700 hover:bg-slate-300'
                        }`}
                      >
                        {ad.enabled ? <Eye className="w-3 h-3" /> : <EyeOff className="w-3 h-3" />}
                        <span>{ad.enabled ? 'Active' : 'Paused'}</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => handleDeleteAd(ad.id, ad.title)}
                        className="p-1.5 rounded-lg hover:bg-red-50 text-red-500"
                        title="Delete Ad"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  {/* Ad Analytics */}
                  <div className="flex items-center justify-between pt-2 border-t border-slate-100 text-[11px] text-slate-600">
                    <div className="flex items-center gap-4">
                      <span className="flex items-center gap-1">
                        <BarChart3 className="w-3.5 h-3.5 text-orange-500" />
                        <strong>{impressions}</strong> Views
                      </span>
                      <span>
                        <strong>{clicks}</strong> Clicks
                      </span>
                      <span className="text-orange-600 font-bold">
                        {ctr}% CTR
                      </span>
                    </div>

                    <span className="capitalize font-semibold text-slate-500">
                      Target: {ad.deviceVisibility || 'All Devices'}
                    </span>
                  </div>
                </div>
              );
            })}

            {adList.length === 0 && (
              <div className="p-8 text-center bg-white rounded-3xl border border-slate-200 text-xs text-slate-500">
                No ad placements created yet. Click "New Ad" or switch to "Visual Page Placer" to place ads visually!
              </div>
            )}
          </div>

          {/* EDIT AD PANEL (5 Cols) */}
          <div className="lg:col-span-5">
            {editingAd ? (
              <div className="p-5 rounded-3xl bg-white border border-slate-200 shadow-sm space-y-4">
                <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                  <h4 className="font-extrabold text-sm text-slate-900 font-['Outfit']">
                    Edit Ad Placement
                  </h4>
                  <button
                    type="button"
                    onClick={() => setEditingAdId(null)}
                    className="text-xs font-bold text-slate-400 hover:text-slate-800"
                  >
                    Close
                  </button>
                </div>

                <div>
                  <label className="block text-[11px] font-extrabold text-slate-700 uppercase mb-1">
                    Campaign Title
                  </label>
                  <input
                    type="text"
                    value={editingAd.title}
                    onChange={(e) => handleUpdateAd(editingAd.id, 'title', e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs font-bold"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-extrabold text-slate-700 uppercase mb-1">
                    Target Page
                  </label>
                  <select
                    value={editingAd.targetPage || 'all'}
                    onChange={(e) => handleUpdateAd(editingAd.id, 'targetPage', e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs font-bold"
                  >
                    <option value="all">All Pages</option>
                    {availablePages.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-extrabold text-slate-700 uppercase mb-1">
                    Placement Position
                  </label>
                  <select
                    value={editingAd.position}
                    onChange={(e) => handleUpdateAd(editingAd.id, 'position', e.target.value as any)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs font-bold"
                  >
                    <option value="homepage-mid">Homepage Middle Banner</option>
                    <option value="header_top">Header Top Ribbon</option>
                    <option value="below-header">Below Main Header</option>
                    <option value="sidebar">Sidebar Slot</option>
                    <option value="sidebar_left">Left Sidebar</option>
                    <option value="sidebar_right">Right Sidebar</option>
                    <option value="before-footer">Above Website Footer</option>
                    <option value="bottom_bar">Sticky Bottom Bar</option>
                    <option value="popup">Popup Modal</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-extrabold text-slate-700 uppercase mb-1">
                    Banner Image URL
                  </label>
                  <input
                    type="url"
                    value={editingAd.image || editingAd.imageUrl || ''}
                    onChange={(e) => handleUpdateAd(editingAd.id, 'image', e.target.value)}
                    placeholder="https://..."
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs font-mono"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-extrabold text-slate-700 uppercase mb-1">
                    Destination Click Link
                  </label>
                  <input
                    type="text"
                    value={editingAd.link || editingAd.targetUrl || ''}
                    onChange={(e) => handleUpdateAd(editingAd.id, 'link', e.target.value)}
                    placeholder="https://... or route slug"
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs font-mono"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-extrabold text-slate-700 uppercase mb-1">
                    Custom HTML / AdSense Script Tag
                  </label>
                  <textarea
                    rows={3}
                    value={editingAd.code || ''}
                    onChange={(e) => handleUpdateAd(editingAd.id, 'code', e.target.value)}
                    placeholder="<script>...</script>"
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs font-mono"
                  />
                </div>

                <div className="pt-2">
                  <button
                    type="button"
                    onClick={() => {
                      setEditingAdId(null);
                      showToast('Ad campaign saved', 's');
                    }}
                    className="w-full py-2.5 rounded-xl bg-orange-500 hover:bg-orange-600 text-white font-bold text-xs shadow"
                  >
                    Done Editing
                  </button>
                </div>
              </div>
            ) : (
              <div className="p-8 text-center bg-white rounded-3xl border border-slate-200 text-xs text-slate-500">
                Select an ad campaign from the list to edit its details and click links.
              </div>
            )}
          </div>
        </div>
      )}

      {/* NEW AD MODAL */}
      {showNewAdModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="w-full max-w-lg p-6 rounded-3xl bg-white shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-base font-extrabold text-slate-900 font-['Outfit'] flex items-center gap-2">
                <Megaphone className="w-5 h-5 text-orange-600" /> Create Ad Placement
              </h3>
              <button
                type="button"
                onClick={() => setShowNewAdModal(false)}
                className="text-slate-400 hover:text-slate-700"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveAd} className="space-y-3 text-xs">
              <div>
                <label className="font-bold block mb-1">Campaign / Ad Title</label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Black Friday Special Deal"
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-300 font-semibold outline-none focus:border-orange-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold block mb-1">Target Page</label>
                  <select
                    value={targetPage}
                    onChange={(e) => setTargetPage(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-300 font-semibold outline-none"
                  >
                    <option value="all">All Pages</option>
                    {availablePages.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="font-bold block mb-1">Placement Position</label>
                  <select
                    value={position}
                    onChange={(e) => setPosition(e.target.value as any)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-300 font-semibold outline-none"
                  >
                    <option value="header_top">Header Top Ribbon</option>
                    <option value="below-header">Below Header</option>
                    <option value="homepage-mid">Mid Page / In-Feed</option>
                    <option value="sidebar">Sidebar</option>
                    <option value="sidebar_left">Left Sidebar</option>
                    <option value="sidebar_right">Right Sidebar</option>
                    <option value="before-footer">Before Footer</option>
                    <option value="bottom_bar">Sticky Bottom Bar</option>
                    <option value="popup">Popup Modal</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="font-bold block mb-1">Banner Image URL</label>
                <input
                  type="url"
                  value={image}
                  onChange={(e) => setImage(e.target.value)}
                  placeholder="https://..."
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-300 font-mono text-[11px] outline-none"
                />
              </div>

              <div>
                <label className="font-bold block mb-1">Click Link / Destination URL</label>
                <input
                  type="text"
                  value={link}
                  onChange={(e) => setLink(e.target.value)}
                  placeholder="https://... or /pricing"
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-300 font-mono text-[11px] outline-none"
                />
              </div>

              <div>
                <label className="font-bold block mb-1">Custom Ad Code / AdSense Script (Optional)</label>
                <textarea
                  rows={2}
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                  placeholder="Paste ad script..."
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-300 font-mono text-[11px] outline-none"
                />
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowNewAdModal(false)}
                  className="flex-1 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2.5 rounded-xl bg-orange-500 hover:bg-orange-600 text-white font-bold text-xs shadow-md"
                >
                  Create Campaign
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
