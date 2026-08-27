import React, { useState } from 'react';
import { 
  Server, 
  Globe, 
  HardDrive, 
  ShieldCheck, 
  Activity, 
  RotateCcw, 
  Upload, 
  Download, 
  ExternalLink, 
  CheckCircle2, 
  Clock, 
  AlertCircle, 
  Layers, 
  Plus, 
  Edit3, 
  Trash2, 
  Copy, 
  Play, 
  Terminal, 
  FileCode, 
  ArrowRight,
  Database,
  Cpu,
  Wifi,
  Sparkles
} from 'lucide-react';
import { AppDatabase, HostedWebsite, HostingSystemConfig } from '../../../types';

interface WebHostingDashboardProps {
  db: AppDatabase;
  onUpdateDb: (updater: (prev: AppDatabase) => AppDatabase) => void;
  showToast: (msg: string, type?: 's' | 'e' | 'i') => void;
  onOpenLiveEditor: (siteId?: string) => void;
  onOpenFileManager: (siteId?: string) => void;
  onOpenDeployments: (siteId?: string) => void;
  onOpenDomains: (siteId?: string) => void;
  onOpenBackups: (siteId?: string) => void;
}

export const WebHostingDashboard: React.FC<WebHostingDashboardProps> = ({
  db,
  onUpdateDb,
  showToast,
  onOpenLiveEditor,
  onOpenFileManager,
  onOpenDeployments,
  onOpenDomains,
  onOpenBackups,
}) => {
  const hosting: HostingSystemConfig = db.hosting || {
    activeSiteId: 'site-primary',
    sites: [],
    files: [],
    deployments: [],
    backups: [],
    dnsRecords: [],
    serverMetrics: {
      uptimePercentage: 99.98,
      responseTimeMs: 42,
      totalBandwidthMonthlyGB: 500,
      bandwidthUsedGB: 18.4,
      maxStorageGB: 10,
    },
  };

  const activeSite = hosting.sites.find((s) => s.id === hosting.activeSiteId) || hosting.sites[0] || {
    id: 'site-primary',
    name: 'AI Master Hub (Main Production Site)',
    slug: 'main',
    domain: 'aimasterhub.com',
    customDomain: 'app.aimasterhub.com',
    sslStatus: 'active' as const,
    status: 'published' as const,
    storageUsedBytes: 48500000,
    lastDeployedAt: '2026-08-24 10:45 AM',
    createdAt: '2026-08-15 08:00 AM',
    isPrimary: true,
  };

  const [showNewSiteModal, setShowNewSiteModal] = useState(false);
  const [newSiteName, setNewSiteName] = useState('');
  const [newSiteSlug, setNewSiteSlug] = useState('');
  const [newSiteDomain, setNewSiteDomain] = useState('');
  const [newSiteDesc, setNewSiteDesc] = useState('');
  const [isDeployingFast, setIsDeployingFast] = useState(false);

  // Quick metrics calculations
  const totalSites = hosting.sites.length || 1;
  const publishedSites = hosting.sites.filter((s) => s.status === 'published').length;
  const totalFiles = (hosting.files || []).length;
  const totalStorageBytes = hosting.sites.reduce((acc, s) => acc + (s.storageUsedBytes || 0), 0);
  const storageMB = (totalStorageBytes / (1024 * 1024)).toFixed(1);
  const maxStorageGB = hosting.serverMetrics?.maxStorageGB || 10;
  const storagePercent = Math.min(100, Math.round((Number(storageMB) / (maxStorageGB * 1024)) * 100));

  const handleCreateSite = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSiteName.trim()) {
      showToast('Please enter a website project name', 'e');
      return;
    }
    const slug = (newSiteSlug.trim() || newSiteName.toLowerCase().replace(/[^a-z0-9]/g, '-')).replace(/-+/g, '-');
    const domain = newSiteDomain.trim() || `${slug}.aimasterhub.app`;

    const newSite: HostedWebsite = {
      id: `site-${Date.now()}`,
      name: newSiteName.trim(),
      slug,
      domain,
      customDomain: domain,
      sslStatus: 'active',
      status: 'draft',
      storageUsedBytes: 8500000, // 8.5 MB initial
      createdAt: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
      lastDeployedAt: 'Never deployed',
      isPrimary: false,
      description: newSiteDesc.trim() || 'New Web Hosting Project',
    };

    onUpdateDb((prev) => ({
      ...prev,
      hosting: {
        ...(prev.hosting || hosting),
        sites: [...(prev.hosting?.sites || hosting.sites), newSite],
        activeSiteId: newSite.id,
      },
    }));

    setNewSiteName('');
    setNewSiteSlug('');
    setNewSiteDomain('');
    setNewSiteDesc('');
    setShowNewSiteModal(false);
    showToast(`Website project "${newSite.name}" created successfully!`, 's');
  };

  const handleSetActiveSite = (siteId: string) => {
    onUpdateDb((prev) => ({
      ...prev,
      hosting: {
        ...(prev.hosting || hosting),
        activeSiteId: siteId,
      },
    }));
    showToast('Active hosted website switched', 'i');
  };

  const handleDeleteSite = (siteId: string, siteName: string) => {
    if (hosting.sites.length <= 1) {
      showToast('Cannot delete the primary root website project.', 'e');
      return;
    }
    if (!window.confirm(`Are you sure you want to delete website "${siteName}"? All hosted files and deployments will be permanently deleted.`)) {
      return;
    }

    onUpdateDb((prev) => {
      const filtered = (prev.hosting?.sites || hosting.sites).filter((s) => s.id !== siteId);
      return {
        ...prev,
        hosting: {
          ...(prev.hosting || hosting),
          sites: filtered,
          activeSiteId: prev.hosting?.activeSiteId === siteId ? filtered[0]?.id || 'site-primary' : prev.hosting?.activeSiteId || 'site-primary',
          files: (prev.hosting?.files || hosting.files).filter((f) => f.siteId !== siteId),
        },
      };
    });
    showToast(`Website "${siteName}" deleted.`, 's');
  };

  const handleFastRedeploy = () => {
    setIsDeployingFast(true);
    showToast('Triggering fast cloud build and deployment...', 'i');

    setTimeout(() => {
      const newDepId = `dep-${Date.now().toString().slice(-4)}`;
      const timestamp = new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true });

      onUpdateDb((prev) => {
        const h = prev.hosting || hosting;
        const updatedSites = h.sites.map((s) => 
          s.id === h.activeSiteId 
            ? { ...s, status: 'published' as const, lastDeployedAt: `Today at ${timestamp}` }
            : s
        );

        const newDepLog = {
          id: newDepId,
          siteId: h.activeSiteId,
          version: `v6.0.${h.deployments.length + 5}`,
          status: 'success' as const,
          triggeredBy: 'Master Admin',
          message: 'Zero-Downtime Cloud Edge Sync & Live State Publishing',
          timestamp: `Today at ${timestamp}`,
          durationSec: 2.9,
          bundleSizeBytes: activeSite.storageUsedBytes || 48500000,
          logs: [
            '[00:01] 📦 Bundle packaging complete.',
            '[00:02] 🛡️ Security & sanitization checks passed 100%.',
            '[00:03] 🌐 Edge CDN sync active. Website is LIVE.'
          ]
        };

        return {
          ...prev,
          hosting: {
            ...h,
            sites: updatedSites,
            deployments: [newDepLog, ...(h.deployments || []).slice(0, 15)],
          }
        };
      });

      setIsDeployingFast(false);
      showToast('🚀 Website successfully deployed and live on edge CDN!', 's');
    }, 1800);
  };

  return (
    <div className="space-y-6">
      {/* ========================================================================= */}
      {/* TOP HERO BANNER & QUICK ACTIONS */}
      {/* ========================================================================= */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 border border-slate-800/80 p-6 md:p-8 shadow-2xl text-white">
        <div className="absolute top-0 right-0 w-96 h-96 bg-orange-600/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-1/3 w-80 h-80 bg-blue-600/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-orange-500/10 border border-orange-500/20 text-orange-400 text-xs font-bold uppercase tracking-wider">
              <Server className="w-3.5 h-3.5 animate-pulse" />
              <span>Full Web Hosting & Live Website Management Engine</span>
            </div>
            <h1 className="text-2xl md:text-3xl font-black font-['Outfit'] tracking-tight text-white flex items-center gap-3">
              <span>{activeSite.name}</span>
              <span className="text-xs px-2.5 py-1 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 font-semibold inline-flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping" />
                Live Online
              </span>
            </h1>
            <p className="text-slate-400 text-sm leading-relaxed">
              Complete multi-website cloud hosting, live visual WYSIWYG editor, in-browser file manager, custom domains with automatic SSL, and zero-downtime deployment pipelines.
            </p>
            <div className="flex flex-wrap items-center gap-4 pt-1 text-xs text-slate-300">
              <span className="flex items-center gap-1.5">
                <Globe className="w-3.5 h-3.5 text-blue-400" />
                Domain: <strong className="text-white font-mono">{activeSite.domain}</strong>
              </span>
              <span className="text-slate-600">•</span>
              <span className="flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                SSL: <strong className="text-emerald-400">TLS 1.3 Active</strong>
              </span>
              <span className="text-slate-600">•</span>
              <span className="flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-amber-400" />
                Last Deployed: <strong className="text-slate-200">{activeSite.lastDeployedAt || 'Just now'}</strong>
              </span>
            </div>
          </div>

          {/* Quick Action Primary Buttons */}
          <div className="flex flex-wrap sm:flex-nowrap items-center gap-3 w-full lg:w-auto">
            <button
              onClick={() => onOpenLiveEditor(activeSite.id)}
              className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-2xl bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-white font-black text-sm shadow-lg shadow-orange-500/25 hover:shadow-orange-500/40 transition active:scale-95 cursor-pointer"
            >
              <Edit3 className="w-4 h-4" />
              <span>Open Live Website Editor</span>
            </button>

            <button
              onClick={handleFastRedeploy}
              disabled={isDeployingFast}
              className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-2 px-4 py-3.5 rounded-2xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 hover:text-white font-bold text-sm transition active:scale-95 cursor-pointer disabled:opacity-50"
            >
              <Play className={`w-4 h-4 text-emerald-400 ${isDeployingFast ? 'animate-spin' : ''}`} />
              <span>{isDeployingFast ? 'Deploying...' : 'Deploy Live'}</span>
            </button>
          </div>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* 6 HIGH-LEVEL SYSTEM METRICS CARDS */}
      {/* ========================================================================= */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3.5">
        {/* 1. Websites */}
        <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-xs space-y-1">
          <div className="flex items-center justify-between text-slate-500 text-xs font-semibold">
            <span>Hosted Sites</span>
            <Layers className="w-4 h-4 text-blue-500" />
          </div>
          <div className="text-xl font-black text-slate-900 font-['Outfit']">
            {totalSites} <span className="text-xs font-normal text-emerald-600">({publishedSites} live)</span>
          </div>
          <div className="text-[11px] text-slate-500">Multi-site cluster</div>
        </div>

        {/* 2. Storage */}
        <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-xs space-y-1">
          <div className="flex items-center justify-between text-slate-500 text-xs font-semibold">
            <span>Storage Used</span>
            <HardDrive className="w-4 h-4 text-purple-500" />
          </div>
          <div className="text-xl font-black text-slate-900 font-['Outfit']">
            {storageMB} <span className="text-xs font-normal text-slate-500">MB</span>
          </div>
          <div className="w-full bg-slate-100 rounded-full h-1.5 overflow-hidden">
            <div className="bg-purple-500 h-1.5 rounded-full" style={{ width: `${Math.max(5, storagePercent)}%` }} />
          </div>
        </div>

        {/* 3. Uptime */}
        <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-xs space-y-1">
          <div className="flex items-center justify-between text-slate-500 text-xs font-semibold">
            <span>Server Uptime</span>
            <Activity className="w-4 h-4 text-emerald-500" />
          </div>
          <div className="text-xl font-black text-emerald-600 font-['Outfit']">
            {hosting.serverMetrics?.uptimePercentage || 99.98}%
          </div>
          <div className="text-[11px] text-emerald-700 font-medium flex items-center gap-1">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" /> All systems nominal
          </div>
        </div>

        {/* 4. Response Time */}
        <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-xs space-y-1">
          <div className="flex items-center justify-between text-slate-500 text-xs font-semibold">
            <span>Edge Latency</span>
            <Cpu className="w-4 h-4 text-amber-500" />
          </div>
          <div className="text-xl font-black text-slate-900 font-['Outfit']">
            {hosting.serverMetrics?.responseTimeMs || 42} <span className="text-xs font-normal text-slate-500">ms</span>
          </div>
          <div className="text-[11px] text-slate-500">Global CDN routing</div>
        </div>

        {/* 5. Total Files */}
        <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-xs space-y-1">
          <div className="flex items-center justify-between text-slate-500 text-xs font-semibold">
            <span>Project Files</span>
            <FileCode className="w-4 h-4 text-indigo-500" />
          </div>
          <div className="text-xl font-black text-slate-900 font-['Outfit']">
            {totalFiles}
          </div>
          <div className="text-[11px] text-indigo-600 font-medium">HTML, CSS, JS, Assets</div>
        </div>

        {/* 6. SSL & Security */}
        <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-xs space-y-1">
          <div className="flex items-center justify-between text-slate-500 text-xs font-semibold">
            <span>SSL Security</span>
            <ShieldCheck className="w-4 h-4 text-emerald-500" />
          </div>
          <div className="text-xl font-black text-emerald-600 font-['Outfit']">
            Verified
          </div>
          <div className="text-[11px] text-slate-500">Auto-renewing cert</div>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* HOSTED WEBSITES PROJECTS MANAGEMENT */}
      {/* ========================================================================= */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 space-y-6">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-slate-100 pb-4">
          <div>
            <h2 className="text-lg font-black text-slate-900 font-['Outfit'] flex items-center gap-2">
              <Globe className="w-5 h-5 text-orange-500" />
              <span>Hosted Website Projects ({hosting.sites.length})</span>
            </h2>
            <p className="text-xs text-slate-500">
              Manage your live websites, landing pages, marketing microsites, and custom web applications.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setShowNewSiteModal(true)}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-orange-600 hover:bg-orange-700 text-white font-bold text-xs shadow-sm transition active:scale-95 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Add New Website</span>
            </button>
          </div>
        </div>

        {/* Sites Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {hosting.sites.map((site) => {
            const isCurrent = site.id === hosting.activeSiteId;
            return (
              <div
                key={site.id}
                className={`relative rounded-2xl p-5 transition border-2 flex flex-col justify-between ${
                  isCurrent 
                    ? 'border-orange-500 bg-orange-50/20 shadow-md' 
                    : 'border-slate-200 hover:border-slate-300 bg-white shadow-xs'
                }`}
              >
                {/* Top Badge Row */}
                <div className="flex items-start justify-between gap-2 mb-3">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <h3 className="font-extrabold text-base text-slate-900 font-['Outfit']">
                        {site.name}
                      </h3>
                      {site.isPrimary && (
                        <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded-full bg-slate-900 text-amber-400">
                          Primary Live Site
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-slate-500">{site.description}</p>
                  </div>

                  <span className={`text-[11px] font-bold px-2.5 py-1 rounded-full border ${
                    site.status === 'published'
                      ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                      : site.status === 'draft'
                      ? 'bg-amber-50 text-amber-700 border-amber-200'
                      : 'bg-red-50 text-red-700 border-red-200'
                  }`}>
                    {site.status === 'published' ? '🟢 Published Live' : '🟡 Draft / Staging'}
                  </span>
                </div>

                {/* Details Bar */}
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/80 mb-4 space-y-1.5 text-xs text-slate-600 font-medium">
                  <div className="flex items-center justify-between">
                    <span className="text-slate-500">Domain URL:</span>
                    <span className="font-bold text-slate-800 font-mono flex items-center gap-1">
                      https://{site.domain}
                      <ExternalLink className="w-3 h-3 text-slate-400" />
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-500">Storage Footprint:</span>
                    <span className="font-bold text-slate-800">
                      {((site.storageUsedBytes || 0) / (1024 * 1024)).toFixed(1)} MB
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-500">Last Deployment:</span>
                    <span className="font-bold text-slate-800">{site.lastDeployedAt || 'Just now'}</span>
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-100">
                  <button
                    onClick={() => {
                      handleSetActiveSite(site.id);
                      onOpenLiveEditor(site.id);
                    }}
                    className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-orange-600 hover:bg-orange-700 text-white font-bold text-xs shadow-xs transition active:scale-95 cursor-pointer"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                    <span>Live Visual Editor</span>
                  </button>

                  <button
                    onClick={() => {
                      handleSetActiveSite(site.id);
                      onOpenFileManager(site.id);
                    }}
                    className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs transition active:scale-95 cursor-pointer"
                    title="Manage HTML, CSS, JS and Asset Files"
                  >
                    <FileCode className="w-3.5 h-3.5 text-blue-600" />
                    <span>Files</span>
                  </button>

                  <button
                    onClick={() => {
                      handleSetActiveSite(site.id);
                      onOpenDeployments(site.id);
                    }}
                    className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs transition active:scale-95 cursor-pointer"
                    title="Deployments & Rollback History"
                  >
                    <RocketIcon className="w-3.5 h-3.5 text-emerald-600" />
                    <span>Deploy</span>
                  </button>

                  {!site.isPrimary && (
                    <button
                      onClick={() => handleDeleteSite(site.id, site.name)}
                      className="p-2 rounded-xl text-slate-400 hover:text-red-600 hover:bg-red-50 transition cursor-pointer"
                      title="Delete website"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* ========================================================================= */}
      {/* QUICK LAUNCH TILES TO HOSTING SUB-MODULES */}
      {/* ========================================================================= */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {/* 1. File Manager */}
        <div 
          onClick={() => onOpenFileManager(activeSite.id)}
          className="group p-5 rounded-3xl bg-gradient-to-br from-blue-900 to-indigo-950 text-white shadow-md hover:shadow-xl transition cursor-pointer relative overflow-hidden"
        >
          <div className="relative z-10 space-y-2">
            <div className="w-10 h-10 rounded-2xl bg-blue-500/20 border border-blue-400/30 flex items-center justify-center text-blue-300">
              <FileCode className="w-5 h-5" />
            </div>
            <h3 className="font-extrabold text-base font-['Outfit']">Website File Manager</h3>
            <p className="text-xs text-blue-200/80 leading-relaxed">
              Upload, edit HTML, CSS, JavaScript, and manage asset directories in-browser.
            </p>
            <div className="inline-flex items-center gap-1 text-xs font-bold text-blue-300 group-hover:translate-x-1 transition pt-1">
              <span>Open File Manager</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </div>
          </div>
        </div>

        {/* 2. Deployments & Build Pipeline */}
        <div 
          onClick={() => onOpenDeployments(activeSite.id)}
          className="group p-5 rounded-3xl bg-gradient-to-br from-emerald-900 to-teal-950 text-white shadow-md hover:shadow-xl transition cursor-pointer relative overflow-hidden"
        >
          <div className="relative z-10 space-y-2">
            <div className="w-10 h-10 rounded-2xl bg-emerald-500/20 border border-emerald-400/30 flex items-center justify-center text-emerald-300">
              <Play className="w-5 h-5" />
            </div>
            <h3 className="font-extrabold text-base font-['Outfit']">Deployments & Releases</h3>
            <p className="text-xs text-emerald-200/80 leading-relaxed">
              Zero-downtime production builds, live deployment logs, and instant rollback.
            </p>
            <div className="inline-flex items-center gap-1 text-xs font-bold text-emerald-300 group-hover:translate-x-1 transition pt-1">
              <span>View Releases</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </div>
          </div>
        </div>

        {/* 3. Custom Domains & DNS */}
        <div 
          onClick={() => onOpenDomains(activeSite.id)}
          className="group p-5 rounded-3xl bg-gradient-to-br from-purple-900 to-slate-950 text-white shadow-md hover:shadow-xl transition cursor-pointer relative overflow-hidden"
        >
          <div className="relative z-10 space-y-2">
            <div className="w-10 h-10 rounded-2xl bg-purple-500/20 border border-purple-400/30 flex items-center justify-center text-purple-300">
              <Globe className="w-5 h-5" />
            </div>
            <h3 className="font-extrabold text-base font-['Outfit']">Custom Domains & DNS</h3>
            <p className="text-xs text-purple-200/80 leading-relaxed">
              Connect your own domain, manage A/CNAME/TXT records, and configure SSL certificates.
            </p>
            <div className="inline-flex items-center gap-1 text-xs font-bold text-purple-300 group-hover:translate-x-1 transition pt-1">
              <span>Configure Domains</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </div>
          </div>
        </div>

        {/* 4. Automated Backups & Rollback */}
        <div 
          onClick={() => onOpenBackups(activeSite.id)}
          className="group p-5 rounded-3xl bg-gradient-to-br from-amber-900 to-orange-950 text-white shadow-md hover:shadow-xl transition cursor-pointer relative overflow-hidden"
        >
          <div className="relative z-10 space-y-2">
            <div className="w-10 h-10 rounded-2xl bg-amber-500/20 border border-amber-400/30 flex items-center justify-center text-amber-300">
              <RotateCcw className="w-5 h-5" />
            </div>
            <h3 className="font-extrabold text-base font-['Outfit']">Backups & Disaster Recovery</h3>
            <p className="text-xs text-amber-200/80 leading-relaxed">
              One-click full site backups, automated daily snapshots, and JSON restoration.
            </p>
            <div className="inline-flex items-center gap-1 text-xs font-bold text-amber-300 group-hover:translate-x-1 transition pt-1">
              <span>Manage Backups</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </div>
          </div>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* CREATE NEW WEBSITE MODAL */}
      {/* ========================================================================= */}
      {showNewSiteModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/70 backdrop-blur-xs p-4">
          <div className="w-full max-w-lg bg-white rounded-3xl border border-slate-200 shadow-2xl p-6 space-y-5 animate-in fade-in zoom-in duration-150">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <div className="w-9 h-9 rounded-xl bg-orange-100 text-orange-600 flex items-center justify-center">
                  <Plus className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-black text-base text-slate-900 font-['Outfit']">Create New Website Project</h3>
                  <p className="text-xs text-slate-500">Add a new hosted web application or marketing portal</p>
                </div>
              </div>
              <button
                onClick={() => setShowNewSiteModal(false)}
                className="text-slate-400 hover:text-slate-600 p-1.5 rounded-lg hover:bg-slate-100"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCreateSite} className="space-y-4 text-xs">
              <div>
                <label className="font-bold text-slate-800 block mb-1">Website Project Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. AI Marketing Landing Page"
                  value={newSiteName}
                  onChange={(e) => {
                    setNewSiteName(e.target.value);
                    if (!newSiteSlug) {
                      setNewSiteSlug(e.target.value.toLowerCase().replace(/[^a-z0-9]/g, '-'));
                    }
                  }}
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-300 font-medium text-slate-900"
                />
              </div>

              <div>
                <label className="font-bold text-slate-800 block mb-1">Project Slug *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. marketing-landing"
                  value={newSiteSlug}
                  onChange={(e) => setNewSiteSlug(e.target.value.toLowerCase().replace(/[^a-z0-9]/g, '-'))}
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-300 font-mono text-slate-900"
                />
              </div>

              <div>
                <label className="font-bold text-slate-800 block mb-1">Primary Domain / Subdomain</label>
                <input
                  type="text"
                  placeholder="e.g. promo.aimasterhub.com"
                  value={newSiteDomain}
                  onChange={(e) => setNewSiteDomain(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-300 font-mono text-slate-900"
                />
              </div>

              <div>
                <label className="font-bold text-slate-800 block mb-1">Description</label>
                <textarea
                  rows={2}
                  placeholder="Brief description of this hosted website project..."
                  value={newSiteDesc}
                  onChange={(e) => setNewSiteDesc(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-300 font-medium text-slate-900"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowNewSiteModal(false)}
                  className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-orange-600 hover:bg-orange-700 text-white font-black shadow-md shadow-orange-500/20"
                >
                  Create & Initialize Project
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

function RocketIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg 
      xmlns="http://www.w3.org/2000/svg" 
      viewBox="0 0 24 24" 
      fill="none" 
      stroke="currentColor" 
      strokeWidth="2" 
      strokeLinecap="round" 
      strokeLinejoin="round" 
      {...props}
    >
      <path d="M4.5 16.5c-1.5 1.26-2 5-2 5s3.74-.5 5-2c.71-.84.7-2.13-.09-2.91a2.18 2.18 0 0 0-2.91-.09z"/>
      <path d="m12 15-3-3a22 22 0 0 1 2-3.95A12.88 12.88 0 0 1 22 2c0 2.72-.78 7.5-6 11a22.35 22.35 0 0 1-4 2z"/>
      <path d="M9 12H4s.55-3.03 2-4c1.62-1.08 5 0 5 0"/>
      <path d="M12 9v5s3.03-.55 4-2c1.08-1.62 0-5 0-5"/>
    </svg>
  );
}
