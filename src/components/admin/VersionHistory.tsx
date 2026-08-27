import React, { useState } from 'react';
import { AppDatabase, VersionSnapshot } from '../../types';
import { 
  History, RotateCcw, Download, Upload, Plus, 
  CheckCircle2, AlertCircle, Sparkles, Clock, ShieldCheck
} from 'lucide-react';

interface VersionHistoryProps {
  db: AppDatabase;
  onUpdateDb: (updater: (prev: AppDatabase) => AppDatabase) => void;
  showToast: (msg: string, type?: 's' | 'e' | 'i') => void;
}

export const VersionHistory: React.FC<VersionHistoryProps> = ({
  db,
  onUpdateDb,
  showToast,
}) => {
  const [snapshotLabel, setSnapshotLabel] = useState('');

  // Create manual backup snapshot
  const handleCreateSnapshot = (e: React.FormEvent) => {
    e.preventDefault();
    if (!snapshotLabel.trim()) {
      showToast('Please name your backup snapshot', 'e');
      return;
    }

    const newSnapshot: VersionSnapshot = {
      id: 'v-' + Date.now(),
      timestamp: new Date().toLocaleString(),
      label: snapshotLabel.trim(),
      author: 'Admin',
      status: 'published',
      snapshot: JSON.parse(JSON.stringify(db)),
    };

    onUpdateDb((prev) => ({
      ...prev,
      versions: [newSnapshot, ...(prev.versions || []).slice(0, 15)],
    }));

    setSnapshotLabel('');
    showToast(`Snapshot "${newSnapshot.label}" created successfully!`, 's');
  };

  // Restore snapshot
  const handleRestore = (v: VersionSnapshot) => {
    if (confirm(`Are you sure you want to rollback to version "${v.label}" from ${v.timestamp}?`)) {
      onUpdateDb(() => {
        const restored = JSON.parse(JSON.stringify(v.snapshot));
        // Keep current versions array intact
        restored.versions = db.versions;
        return restored;
      });
      showToast(`Database restored to: "${v.label}"!`, 's');
    }
  };

  // Export full JSON backup
  const handleExportJson = () => {
    const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(db, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute('href', dataStr);
    downloadAnchor.setAttribute('download', `aimasterhub-backup-${Date.now()}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
    showToast('Full JSON backup downloaded to your computer!', 's');
  };

  // Import JSON backup
  const handleImportJson = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const parsed = JSON.parse(event.target?.result as string);
        if (parsed && typeof parsed === 'object') {
          onUpdateDb(() => parsed);
          showToast('JSON database restored successfully!', 's');
        } else {
          showToast('Invalid backup file format', 'e');
        }
      } catch (err) {
        showToast('Failed to parse JSON backup file', 'e');
      }
    };
    reader.readAsText(file);
  };

  return (
    <div className="space-y-6 max-w-4xl">
      {/* Header */}
      <div className="p-5 rounded-3xl bg-white/80 backdrop-blur-xl border border-white/80 shadow-md flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-2xl bg-orange-100 text-orange-600 font-bold">
            <History className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[10px] uppercase font-extrabold tracking-wider text-orange-600">
              Disaster Recovery & History
            </span>
            <h3 className="font-extrabold text-base text-slate-900 font-['Outfit']">
              Version History & Backup Restore
            </h3>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleExportJson}
            className="py-2 px-3.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs flex items-center gap-1.5 transition"
          >
            <Download className="w-4 h-4" />
            <span>Export JSON</span>
          </button>

          <label className="py-2 px-3.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs flex items-center gap-1.5 cursor-pointer transition">
            <Upload className="w-4 h-4" />
            <span>Import JSON</span>
            <input type="file" accept=".json" onChange={handleImportJson} className="hidden" />
          </label>
        </div>
      </div>

      {/* CREATE BACKUP CARD */}
      <form
        onSubmit={handleCreateSnapshot}
        className="p-6 rounded-3xl bg-white/80 backdrop-blur-xl border border-white/80 shadow-md flex flex-col sm:flex-row items-center gap-3"
      >
        <input
          type="text"
          required
          value={snapshotLabel}
          onChange={(e) => setSnapshotLabel(e.target.value)}
          placeholder="e.g. Pre-Launch Final Checkpoint or Summer Campaign Redesign"
          className="flex-1 w-full px-4 py-2.5 rounded-xl bg-white border border-slate-200 text-xs font-semibold"
        />
        <button
          type="submit"
          className="w-full sm:w-auto py-2.5 px-5 rounded-xl bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 text-white font-extrabold text-xs shadow-md shadow-orange-500/25 flex items-center justify-center gap-1.5 flex-shrink-0 transition"
        >
          <Plus className="w-4 h-4" />
          <span>Create Snapshot</span>
        </button>
      </form>

      {/* SNAPSHOTS LIST */}
      <div className="p-6 rounded-3xl bg-white/80 backdrop-blur-xl border border-white/80 shadow-md space-y-3">
        <h4 className="font-extrabold text-sm text-slate-900 font-['Outfit'] flex items-center gap-2 pb-2 border-b border-slate-100">
          <Clock className="w-4 h-4 text-orange-600" />
          <span>Recorded Snapshots & Restore Points ({db.versions?.length || 0})</span>
        </h4>

        <div className="space-y-2 max-h-[500px] overflow-y-auto">
          {db.versions?.map((v) => (
            <div
              key={v.id}
              className="p-4 rounded-2xl bg-slate-50 hover:bg-white border border-slate-200/80 transition flex items-center justify-between gap-3"
            >
              <div className="space-y-0.5 min-w-0">
                <div className="flex items-center gap-2">
                  <h5 className="font-extrabold text-xs text-slate-900 truncate">
                    {v.label}
                  </h5>
                  <span className="text-[10px] uppercase font-black px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
                    {v.status || 'saved'}
                  </span>
                </div>
                <p className="text-[11px] text-slate-500 font-mono">
                  {v.timestamp} • By {v.author || 'Admin'}
                </p>
              </div>

              <button
                type="button"
                onClick={() => handleRestore(v)}
                className="py-1.5 px-3 rounded-xl bg-orange-100 hover:bg-orange-200 text-orange-700 text-xs font-extrabold flex items-center gap-1.5 transition flex-shrink-0"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Rollback</span>
              </button>
            </div>
          ))}

          {(!db.versions || db.versions.length === 0) && (
            <div className="p-8 text-center text-xs text-slate-500">
              No previous versions recorded yet. Create a snapshot above!
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
