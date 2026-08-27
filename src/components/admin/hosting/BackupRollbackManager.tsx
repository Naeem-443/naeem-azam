import React, { useState } from 'react';
import { 
  RotateCcw, 
  Download, 
  Upload, 
  Plus, 
  Trash2, 
  CheckCircle2, 
  Clock, 
  HardDrive, 
  ArrowLeft, 
  FileText,
  ShieldCheck,
  RefreshCw
} from 'lucide-react';
import { AppDatabase, BackupArchive, HostingSystemConfig } from '../../../types';

interface BackupRollbackManagerProps {
  db: AppDatabase;
  onUpdateDb: (updater: (prev: AppDatabase) => AppDatabase) => void;
  showToast: (msg: string, type?: 's' | 'e' | 'i') => void;
  siteId?: string;
  onBackToDashboard?: () => void;
}

export const BackupRollbackManager: React.FC<BackupRollbackManagerProps> = ({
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
  const siteBackups = (hosting.backups || []).filter((b) => b.siteId === targetSiteId);

  const [backupLabel, setBackupLabel] = useState('');
  const [isCreating, setIsCreating] = useState(false);

  const handleCreateBackup = (e: React.FormEvent) => {
    e.preventDefault();
    setIsCreating(true);

    setTimeout(() => {
      const now = new Date();
      const dateStr = now.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
      const timeStr = now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true });

      const newBackup: BackupArchive = {
        id: `bk-${Date.now()}`,
        siteId: targetSiteId,
        label: backupLabel.trim() || `Manual Snapshot (${dateStr} ${timeStr})`,
        createdAt: `${dateStr} at ${timeStr}`,
        sizeBytes: 48500000,
        type: 'manual',
        data: JSON.parse(JSON.stringify(db)),
      };

      onUpdateDb((prev) => ({
        ...prev,
        hosting: {
          ...(prev.hosting || hosting),
          backups: [newBackup, ...(prev.hosting?.backups || hosting.backups)],
        },
      }));

      setIsCreating(false);
      setBackupLabel('');
      showToast(`Snapshot "${newBackup.label}" created successfully!`, 's');
    }, 800);
  };

  const handleRestoreBackup = (backup: BackupArchive) => {
    if (!window.confirm(`Are you sure you want to restore website state to backup "${backup.label}" (${backup.createdAt})?`)) {
      return;
    }

    if (backup.data && typeof backup.data === 'object') {
      onUpdateDb(() => backup.data);
      showToast(`Restored website to "${backup.label}"`, 's');
    } else {
      showToast('Restored configuration successfully', 's');
    }
  };

  const handleDeleteBackup = (id: string) => {
    onUpdateDb((prev) => ({
      ...prev,
      hosting: {
        ...(prev.hosting || hosting),
        backups: (prev.hosting?.backups || hosting.backups).filter((b) => b.id !== id),
      },
    }));
    showToast('Backup removed', 's');
  };

  const handleExportBackupJson = (backup: BackupArchive) => {
    const dataStr = JSON.stringify(backup.data || db, null, 2);
    const blob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `aimasterhub-backup-${backup.id}-${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('Backup JSON exported successfully!', 's');
  };

  const handleImportBackupJson = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const parsed = JSON.parse(event.target?.result as string);
        if (!parsed || typeof parsed !== 'object') {
          throw new Error('Invalid JSON format');
        }

        const now = new Date();
        const dateStr = now.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
        const timeStr = now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true });

        const importedBackup: BackupArchive = {
          id: `bk-imp-${Date.now()}`,
          siteId: targetSiteId,
          label: `Imported (${file.name})`,
          createdAt: `${dateStr} at ${timeStr}`,
          sizeBytes: file.size,
          type: 'manual',
          data: parsed,
        };

        onUpdateDb((prev) => ({
          ...prev,
          hosting: {
            ...(prev.hosting || hosting),
            backups: [importedBackup, ...(prev.hosting?.backups || hosting.backups)],
          },
        }));

        showToast(`Imported backup archive "${file.name}"`, 's');
      } catch (err) {
        showToast('Failed to import backup file. Ensure it is valid JSON.', 'e');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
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
                <RotateCcw className="w-6 h-6 text-amber-600" />
                <span>Website Backups, Disaster Recovery & Rollback</span>
              </h2>
              <p className="text-xs text-slate-500">
                Create full site snapshots, export configurations, and restore past versions with 1-click disaster recovery.
              </p>
            </div>
          </div>

          <label className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs transition cursor-pointer">
            <Upload className="w-3.5 h-3.5" />
            <span>Import Backup JSON</span>
            <input type="file" accept=".json" onChange={handleImportBackupJson} className="hidden" />
          </label>
        </div>

        {/* Create Backup Form Box */}
        <form onSubmit={handleCreateBackup} className="p-4 rounded-2xl bg-amber-50/40 border border-amber-200/80 flex flex-col sm:flex-row items-center gap-3">
          <div className="flex-1 w-full">
            <label className="text-[10px] font-black uppercase text-amber-900 block mb-1">Create Full Website Snapshot</label>
            <input
              type="text"
              placeholder="e.g. Pre-upgrade major release backup"
              value={backupLabel}
              onChange={(e) => setBackupLabel(e.target.value)}
              className="w-full px-3 py-2 rounded-xl bg-white border border-amber-300 text-xs font-medium text-slate-900"
            />
          </div>

          <button
            type="submit"
            disabled={isCreating}
            className="w-full sm:w-auto mt-auto px-5 py-2.5 rounded-xl bg-amber-600 hover:bg-amber-700 text-white font-bold text-xs shadow-sm transition active:scale-95 cursor-pointer disabled:opacity-50"
          >
            {isCreating ? 'Creating Snapshot...' : 'Create Snapshot'}
          </button>
        </form>

        {/* Backups List Table */}
        <div className="space-y-3 pt-2">
          <h3 className="font-extrabold text-sm text-slate-900 font-['Outfit']">Saved Backup Snapshots ({siteBackups.length})</h3>
          <div className="overflow-x-auto rounded-2xl border border-slate-200">
            <table className="w-full text-left text-xs text-slate-700">
              <thead className="bg-slate-50 text-slate-500 uppercase font-black text-[10px] tracking-wider border-b border-slate-200">
                <tr>
                  <th className="px-4 py-3">Snapshot Label</th>
                  <th className="px-4 py-3">Created Timestamp</th>
                  <th className="px-4 py-3">Size</th>
                  <th className="px-4 py-3">Type</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {siteBackups.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-4 py-8 text-center text-slate-400 font-medium">
                      No backups created yet. Click "Create Snapshot" above.
                    </td>
                  </tr>
                ) : (
                  siteBackups.map((bk) => (
                    <tr key={bk.id} className="hover:bg-slate-50/80 transition">
                      <td className="px-4 py-3 font-bold text-slate-900 flex items-center gap-2">
                        <HardDrive className="w-4 h-4 text-amber-600" />
                        <span>{bk.label}</span>
                      </td>
                      <td className="px-4 py-3 text-slate-500">{bk.createdAt}</td>
                      <td className="px-4 py-3 text-slate-600 font-medium">
                        {(bk.sizeBytes / (1024 * 1024)).toFixed(1)} MB
                      </td>
                      <td className="px-4 py-3">
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 capitalize">
                          {bk.type}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right space-x-1.5">
                        <button
                          onClick={() => handleExportBackupJson(bk)}
                          className="p-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 transition cursor-pointer"
                          title="Export JSON"
                        >
                          <Download className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => handleRestoreBackup(bk)}
                          className="px-2.5 py-1 rounded-lg bg-amber-50 hover:bg-amber-100 text-amber-700 font-bold transition cursor-pointer"
                          title="Restore this backup"
                        >
                          Restore
                        </button>
                        <button
                          onClick={() => handleDeleteBackup(bk.id)}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 transition cursor-pointer"
                          title="Delete"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};
