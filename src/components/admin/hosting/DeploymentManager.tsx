import React, { useState } from 'react';
import { 
  Play, 
  CheckCircle2, 
  Clock, 
  RotateCcw, 
  Terminal, 
  AlertCircle, 
  Server, 
  ArrowLeft, 
  Layers, 
  ShieldCheck, 
  Wifi, 
  ChevronRight,
  RefreshCw
} from 'lucide-react';
import { AppDatabase, DeploymentLog, HostingSystemConfig } from '../../../types';

interface DeploymentManagerProps {
  db: AppDatabase;
  onUpdateDb: (updater: (prev: AppDatabase) => AppDatabase) => void;
  showToast: (msg: string, type?: 's' | 'e' | 'i') => void;
  siteId?: string;
  onBackToDashboard?: () => void;
}

export const DeploymentManager: React.FC<DeploymentManagerProps> = ({
  db,
  onUpdateDb,
  showToast,
  siteId,
  onBackToDashboard,
}) => {
  const hosting: HostingSystemConfig = db.hosting || {
    activeSiteId: 'site-primary',
    sites: [],
    files: [],
    deployments: [],
    backups: [],
    dnsRecords: [],
  };

  const targetSiteId = siteId || hosting.activeSiteId || 'site-primary';
  const siteDeployments = (hosting.deployments || []).filter((d) => d.siteId === targetSiteId);

  const [isDeploying, setIsDeploying] = useState(false);
  const [deployStep, setDeployStep] = useState(0);
  const [deployMessage, setDeployMessage] = useState('');
  const [selectedLog, setSelectedLog] = useState<DeploymentLog | null>(null);

  const steps = [
    'Validating project configuration & HTML structure...',
    'Bundling assets, compiling styles & minifying code...',
    'Running security audits & zero-vulnerability checks...',
    'Syncing edge CDN distribution nodes across global regions...',
    'Zero-Downtime Live Switch Completed Successfully!',
  ];

  const handleStartDeployment = () => {
    if (isDeploying) return;
    setIsDeploying(true);
    setDeployStep(1);

    const stepInterval = setInterval(() => {
      setDeployStep((prev) => {
        if (prev >= 4) {
          clearInterval(stepInterval);
          finalizeDeployment();
          return 5;
        }
        return prev + 1;
      });
    }, 700);
  };

  const finalizeDeployment = () => {
    const timestamp = new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true });
    const dateStr = new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
    const newVersion = `v6.0.${siteDeployments.length + 5}`;

    const newLog: DeploymentLog = {
      id: `dep-${Date.now().toString().slice(-5)}`,
      siteId: targetSiteId,
      version: newVersion,
      status: 'success',
      triggeredBy: 'Master Administrator',
      message: deployMessage.trim() || 'Production Release & Live State Edge Sync',
      timestamp: `${dateStr} at ${timestamp}`,
      durationSec: 3.2,
      bundleSizeBytes: 48500000,
      logs: [
        `[00:00.12] 📦 Initializing build environment for site "${targetSiteId}"...`,
        `[00:00.65] 🛡️ Validated HTML tags, SSL routes and site structure.`,
        `[00:01.40] ⚡ Compiled CSS styles and bundled assets into production bundle.`,
        `[00:02.10] 🌐 Propagating changes to edge CDN cache nodes worldwide.`,
        `[00:03.20] 🚀 Zero-downtime deployment complete! Website is live at target domain.`,
      ],
    };

    onUpdateDb((prev) => {
      const h = prev.hosting || hosting;
      const updatedSites = h.sites.map((s) => 
        s.id === targetSiteId 
          ? { ...s, status: 'published' as const, lastDeployedAt: `${dateStr} at ${timestamp}` }
          : s
      );

      return {
        ...prev,
        hosting: {
          ...h,
          sites: updatedSites,
          deployments: [newLog, ...(h.deployments || [])],
        },
      };
    });

    setIsDeploying(false);
    setDeployStep(0);
    setDeployMessage('');
    showToast(`🚀 Website version ${newVersion} successfully deployed to live production!`, 's');
  };

  const handleRollback = (log: DeploymentLog) => {
    if (!window.confirm(`Roll back live website to version "${log.version}" (${log.timestamp})?`)) {
      return;
    }

    const timestamp = new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true });
    const rollbackLog: DeploymentLog = {
      id: `dep-rb-${Date.now().toString().slice(-4)}`,
      siteId: targetSiteId,
      version: `${log.version}-rollback`,
      status: 'success',
      triggeredBy: 'Master Admin (Rollback)',
      message: `Restored to historical version ${log.version}`,
      timestamp: `Today at ${timestamp}`,
      durationSec: 1.8,
      bundleSizeBytes: log.bundleSizeBytes,
      logs: [
        `[00:00.20] 🔄 Reverting edge CDN routing to build ${log.version}...`,
        `[00:01.80] 🚀 Rollback complete. Website restored.`
      ],
    };

    onUpdateDb((prev) => {
      const h = prev.hosting || hosting;
      return {
        ...prev,
        hosting: {
          ...h,
          deployments: [rollbackLog, ...(h.deployments || [])],
        },
      };
    });

    showToast(`Successfully rolled back to version ${log.version}`, 's');
  };

  return (
    <div className="space-y-6">
      {/* ========================================================================= */}
      {/* HEADER */}
      {/* ========================================================================= */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 space-y-4">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-slate-100 pb-4">
          <div className="flex items-center gap-3">
            {onBackToDashboard && (
              <button
                onClick={onBackToDashboard}
                className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-600 transition cursor-pointer"
                title="Back to Hosting Dashboard"
              >
                <ArrowLeft className="w-4 h-4" />
              </button>
            )}
            <div>
              <h2 className="text-xl font-black text-slate-900 font-['Outfit'] flex items-center gap-2">
                <Play className="w-6 h-6 text-emerald-600" />
                <span>Zero-Downtime Deployments & Release Pipeline</span>
              </h2>
              <p className="text-xs text-slate-500">
                Trigger production builds, view live release logs, and instantly rollback to previous stable versions.
              </p>
            </div>
          </div>
        </div>

        {/* Deploy Trigger Box */}
        <div className="p-5 rounded-2xl bg-gradient-to-r from-slate-950 to-slate-900 border border-slate-800 text-white flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="space-y-1 max-w-md">
            <h3 className="font-extrabold text-sm text-white flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
              Production Deployment Trigger
            </h3>
            <p className="text-xs text-slate-400">
              Publish latest website modifications, pages, CMS content, and custom stylesheets to the edge CDN.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-center gap-2.5 w-full md:w-auto">
            <input
              type="text"
              placeholder="Deployment notes (optional)..."
              value={deployMessage}
              onChange={(e) => setDeployMessage(e.target.value)}
              disabled={isDeploying}
              className="w-full sm:w-64 px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs text-white placeholder:text-slate-500 focus:outline-none"
            />
            <button
              onClick={handleStartDeployment}
              disabled={isDeploying}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-xs shadow-lg shadow-emerald-500/20 transition active:scale-95 cursor-pointer disabled:opacity-50"
            >
              <Play className={`w-3.5 h-3.5 ${isDeploying ? 'animate-spin' : ''}`} />
              <span>{isDeploying ? 'Deploying Pipeline...' : 'Deploy to Production'}</span>
            </button>
          </div>
        </div>

        {/* Live Step Progress Indicator */}
        {isDeploying && (
          <div className="p-4 rounded-2xl bg-emerald-950/20 border border-emerald-500/30 text-xs space-y-2 animate-in fade-in">
            <div className="flex items-center justify-between font-bold text-emerald-800">
              <span>Deploying Stage {deployStep} / 5</span>
              <span>{deployStep === 5 ? '100% Complete' : `${deployStep * 20}%`}</span>
            </div>
            <div className="w-full bg-slate-200 rounded-full h-2 overflow-hidden">
              <div
                className="bg-emerald-500 h-2 rounded-full transition-all duration-300"
                style={{ width: `${deployStep * 20}%` }}
              />
            </div>
            <p className="text-emerald-700 font-mono text-[11px] animate-pulse">
              {steps[deployStep - 1] || 'Initializing...'}
            </p>
          </div>
        )}

        {/* Deployments History Table */}
        <div className="space-y-2">
          <h3 className="font-extrabold text-sm text-slate-900 font-['Outfit']">Release & Deployment History</h3>
          <div className="overflow-x-auto rounded-2xl border border-slate-200">
            <table className="w-full text-left text-xs text-slate-700">
              <thead className="bg-slate-50 text-slate-500 uppercase font-black text-[10px] tracking-wider border-b border-slate-200">
                <tr>
                  <th className="px-4 py-3">Version</th>
                  <th className="px-4 py-3">Deployment Message</th>
                  <th className="px-4 py-3">Triggered By</th>
                  <th className="px-4 py-3">Timestamp</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {siteDeployments.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-4 py-8 text-center text-slate-400 font-medium">
                      No deployments recorded yet. Click "Deploy to Production" above.
                    </td>
                  </tr>
                ) : (
                  siteDeployments.map((log, idx) => (
                    <tr key={log.id} className="hover:bg-slate-50/80 transition">
                      <td className="px-4 py-3 font-bold font-mono text-slate-900">
                        {log.version}
                        {idx === 0 && (
                          <span className="ml-2 text-[9px] font-black uppercase px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-800">
                            Active Live
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3 font-medium text-slate-800">{log.message}</td>
                      <td className="px-4 py-3 text-slate-600">{log.triggeredBy}</td>
                      <td className="px-4 py-3 text-slate-500">{log.timestamp}</td>
                      <td className="px-4 py-3">
                        <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                          <CheckCircle2 className="w-3 h-3" />
                          Success
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right space-x-1.5">
                        <button
                          onClick={() => setSelectedLog(log)}
                          className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold transition cursor-pointer"
                        >
                          Logs
                        </button>
                        {idx !== 0 && (
                          <button
                            onClick={() => handleRollback(log)}
                            className="px-2.5 py-1 rounded-lg bg-orange-50 hover:bg-orange-100 text-orange-700 font-bold transition cursor-pointer"
                            title="Rollback to this version"
                          >
                            Rollback
                          </button>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* BUILD LOGS MODAL */}
      {/* ========================================================================= */}
      {selectedLog && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-xs p-4">
          <div className="w-full max-w-2xl bg-slate-900 rounded-3xl border border-slate-800 shadow-2xl p-6 text-white space-y-4 animate-in fade-in zoom-in duration-150">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div>
                <h3 className="font-bold text-sm font-mono text-white flex items-center gap-2">
                  <Terminal className="w-4 h-4 text-emerald-400" />
                  <span>Deployment Logs: {selectedLog.version}</span>
                </h3>
                <p className="text-[11px] text-slate-400">{selectedLog.timestamp}</p>
              </div>
              <button onClick={() => setSelectedLog(null)} className="text-slate-400 hover:text-white">✕</button>
            </div>

            <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800 font-mono text-xs text-emerald-400 space-y-1.5 max-h-80 overflow-y-auto">
              {(selectedLog.logs || []).map((l, i) => (
                <div key={i}>{l}</div>
              ))}
            </div>

            <div className="flex items-center justify-end">
              <button
                onClick={() => setSelectedLog(null)}
                className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-xs"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
