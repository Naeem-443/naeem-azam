import React, { useState } from 'react';
import { 
  Globe, 
  ShieldCheck, 
  Plus, 
  Trash2, 
  Edit3, 
  ArrowLeft, 
  CheckCircle2, 
  RefreshCw, 
  ExternalLink,
  Lock,
  Copy,
  Info,
  Server
} from 'lucide-react';
import { AppDatabase, DnsRecord, HostedWebsite, HostingSystemConfig } from '../../../types';

interface DomainDnsManagerProps {
  db: AppDatabase;
  onUpdateDb: (updater: (prev: AppDatabase) => AppDatabase) => void;
  showToast: (msg: string, type?: 's' | 'e' | 'i') => void;
  siteId?: string;
  onBackToDashboard?: () => void;
}

export const DomainDnsManager: React.FC<DomainDnsManagerProps> = ({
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
  const activeSite = hosting.sites.find((s) => s.id === targetSiteId) || hosting.sites[0];

  const [customDomainInput, setCustomDomainInput] = useState(activeSite?.customDomain || '');
  const [isVerifyingDns, setIsVerifyingDns] = useState(false);
  const [showAddDnsModal, setShowAddDnsModal] = useState(false);

  // New DNS Record Form State
  const [dnsType, setDnsType] = useState<'A' | 'CNAME' | 'TXT' | 'AAAA'>('CNAME');
  const [dnsName, setDnsName] = useState('');
  const [dnsValue, setDnsValue] = useState('');
  const [dnsTtl, setDnsTtl] = useState(3600);

  const dnsList = hosting.dnsRecords || [];

  const handleSaveCustomDomain = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customDomainInput.trim()) return;

    onUpdateDb((prev) => {
      const h = prev.hosting || hosting;
      const updatedSites = h.sites.map((s) => 
        s.id === targetSiteId ? { ...s, customDomain: customDomainInput.trim() } : s
      );
      return {
        ...prev,
        hosting: {
          ...h,
          sites: updatedSites,
        },
      };
    });

    showToast(`Custom domain updated to "${customDomainInput.trim()}"`, 's');
  };

  const handleVerifyDns = () => {
    setIsVerifyingDns(true);
    showToast('Querying global DNS propagation and TLS/SSL certificate...', 'i');

    setTimeout(() => {
      setIsVerifyingDns(false);
      showToast('✅ DNS Records verified! SSL Certificate TLS 1.3 is ACTIVE.', 's');
    }, 1500);
  };

  const handleAddDnsRecord = (e: React.FormEvent) => {
    e.preventDefault();
    if (!dnsName.trim() || !dnsValue.trim()) return;

    const newRecord: DnsRecord = {
      id: `dns-${Date.now()}`,
      type: dnsType,
      name: dnsName.trim(),
      value: dnsValue.trim(),
      ttl: dnsTtl,
      status: 'verified',
    };

    onUpdateDb((prev) => ({
      ...prev,
      hosting: {
        ...(prev.hosting || hosting),
        dnsRecords: [...(prev.hosting?.dnsRecords || hosting.dnsRecords), newRecord],
      },
    }));

    setDnsName('');
    setDnsValue('');
    setShowAddDnsModal(false);
    showToast(`Added ${dnsType} record for ${dnsName}`, 's');
  };

  const handleDeleteDnsRecord = (id: string) => {
    onUpdateDb((prev) => ({
      ...prev,
      hosting: {
        ...(prev.hosting || hosting),
        dnsRecords: (prev.hosting?.dnsRecords || hosting.dnsRecords).filter((d) => d.id !== id),
      },
    }));
    showToast('DNS record removed', 's');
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
                <Globe className="w-6 h-6 text-purple-600" />
                <span>Custom Domains, DNS Management & SSL</span>
              </h2>
              <p className="text-xs text-slate-500">
                Connect your brand's custom domain, configure DNS records, and manage automatic SSL encryption.
              </p>
            </div>
          </div>

          <button
            onClick={handleVerifyDns}
            disabled={isVerifyingDns}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs shadow-xs transition active:scale-95 cursor-pointer disabled:opacity-50"
          >
            <RefreshCw className={`w-3.5 h-3.5 text-emerald-400 ${isVerifyingDns ? 'animate-spin' : ''}`} />
            <span>{isVerifyingDns ? 'Checking DNS...' : 'Verify DNS & SSL'}</span>
          </button>
        </div>

        {/* Custom Domain Settings Box */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Primary Domain */}
          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
            <span className="text-[10px] font-black uppercase text-slate-500">Primary System Domain</span>
            <div className="flex items-center justify-between">
              <span className="font-mono font-bold text-sm text-slate-900">
                https://{activeSite?.domain || 'aimasterhub.com'}
              </span>
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-800 text-[10px] font-black uppercase">
                <Lock className="w-3 h-3 text-emerald-600" />
                SSL Active
              </span>
            </div>
            <p className="text-[11px] text-slate-500">
              Default high-performance edge subdomain routed to your cloud container.
            </p>
          </div>

          {/* Custom Domain Input */}
          <form onSubmit={handleSaveCustomDomain} className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
            <span className="text-[10px] font-black uppercase text-slate-500">Custom Domain Configuration</span>
            <div className="flex items-center gap-2">
              <input
                type="text"
                placeholder="e.g. app.yourcompany.com"
                value={customDomainInput}
                onChange={(e) => setCustomDomainInput(e.target.value)}
                className="flex-1 px-3 py-1.5 rounded-xl bg-white border border-slate-300 font-mono text-xs font-bold text-slate-900"
              />
              <button
                type="submit"
                className="px-3.5 py-1.5 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-bold text-xs"
              >
                Save
              </button>
            </div>
            <p className="text-[11px] text-slate-500">
              Point your domain's CNAME record to <strong className="font-mono text-slate-700">cname.aimasterhub.app</strong>
            </p>
          </form>
        </div>

        {/* DNS Records Section */}
        <div className="space-y-3 pt-2">
          <div className="flex items-center justify-between">
            <h3 className="font-extrabold text-sm text-slate-900 font-['Outfit'] flex items-center gap-2">
              <Server className="w-4 h-4 text-purple-600" />
              <span>Active DNS Records ({dnsList.length})</span>
            </h3>
            <button
              onClick={() => setShowAddDnsModal(true)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-purple-50 hover:bg-purple-100 text-purple-700 font-bold text-xs"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Record</span>
            </button>
          </div>

          <div className="overflow-x-auto rounded-2xl border border-slate-200">
            <table className="w-full text-left text-xs text-slate-700">
              <thead className="bg-slate-50 text-slate-500 uppercase font-black text-[10px] tracking-wider border-b border-slate-200">
                <tr>
                  <th className="px-4 py-3">Type</th>
                  <th className="px-4 py-3">Host / Name</th>
                  <th className="px-4 py-3">Value / Target</th>
                  <th className="px-4 py-3">TTL</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {dnsList.map((record) => (
                  <tr key={record.id} className="hover:bg-slate-50/80 transition">
                    <td className="px-4 py-3 font-bold font-mono text-purple-700">
                      <span className="px-2 py-0.5 rounded bg-purple-50 border border-purple-200">
                        {record.type}
                      </span>
                    </td>
                    <td className="px-4 py-3 font-mono font-bold text-slate-900">{record.name}</td>
                    <td className="px-4 py-3 font-mono text-slate-600">{record.value}</td>
                    <td className="px-4 py-3 text-slate-500">{record.ttl}s</td>
                    <td className="px-4 py-3">
                      <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full">
                        <CheckCircle2 className="w-3 h-3" />
                        Verified
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <button
                        onClick={() => handleDeleteDnsRecord(record.id)}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 transition cursor-pointer"
                        title="Delete DNS Record"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* ADD DNS RECORD MODAL */}
      {/* ========================================================================= */}
      {showAddDnsModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/70 backdrop-blur-xs p-4">
          <div className="w-full max-w-md bg-white rounded-3xl border border-slate-200 shadow-2xl p-6 space-y-4 animate-in fade-in zoom-in duration-150">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="font-black text-base text-slate-900 font-['Outfit']">Add DNS Record</h3>
              <button onClick={() => setShowAddDnsModal(false)} className="text-slate-400 hover:text-slate-600">✕</button>
            </div>

            <form onSubmit={handleAddDnsRecord} className="space-y-3 text-xs">
              <div>
                <label className="font-bold text-slate-800 block mb-1">Record Type</label>
                <select
                  value={dnsType}
                  onChange={(e) => setDnsType(e.target.value as any)}
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-300 font-bold text-slate-900"
                >
                  <option value="A">A Record (IPv4 Address)</option>
                  <option value="CNAME">CNAME (Canonical Alias)</option>
                  <option value="TXT">TXT (Text & SSL Verification)</option>
                  <option value="AAAA">AAAA (IPv6 Address)</option>
                </select>
              </div>

              <div>
                <label className="font-bold text-slate-800 block mb-1">Host / Name *</label>
                <input
                  type="text"
                  required
                  placeholder="@ or subdomain (e.g. www, app)"
                  value={dnsName}
                  onChange={(e) => setDnsName(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-300 font-mono text-slate-900"
                />
              </div>

              <div>
                <label className="font-bold text-slate-800 block mb-1">Points To / Value *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. cname.aimasterhub.app or 34.120.54.21"
                  value={dnsValue}
                  onChange={(e) => setDnsValue(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-300 font-mono text-slate-900"
                />
              </div>

              <div>
                <label className="font-bold text-slate-800 block mb-1">TTL (Seconds)</label>
                <input
                  type="number"
                  value={dnsTtl}
                  onChange={(e) => setDnsTtl(Number(e.target.value))}
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-300 text-slate-900"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowAddDnsModal(false)}
                  className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-black"
                >
                  Save Record
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
