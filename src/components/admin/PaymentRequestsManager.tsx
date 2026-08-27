import React, { useState } from 'react';
import { 
  CheckCircle2, XCircle, Clock, Search, Filter, Copy, 
  ExternalLink, Check, X, AlertCircle, Building2, User, 
  Tag, Image as ImageIcon, Trash2, Eye, RefreshCw, FileText
} from 'lucide-react';
import { AppDatabase, PaymentRequest, User as DbUser } from '../../types';
import { formatNumber } from '../../utils/db';

interface PaymentRequestsManagerProps {
  db: AppDatabase;
  onUpdateDb: (updater: (prev: AppDatabase) => AppDatabase) => void;
  showToast: (msg: string, type?: 's' | 'e' | 'i') => void;
}

export const PaymentRequestsManager: React.FC<PaymentRequestsManagerProps> = ({
  db,
  onUpdateDb,
  showToast,
}) => {
  const requests = db.paymentRequests || [];
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'pending' | 'approved' | 'rejected'>('all');
  const [copiedTid, setCopiedTid] = useState<string | null>(null);

  // Zoomed Receipt Modal
  const [zoomedImage, setZoomedImage] = useState<string | null>(null);

  // Reject Modal
  const [rejectingRequest, setRejectingRequest] = useState<PaymentRequest | null>(null);
  const [rejectionReason, setRejectionReason] = useState('Payment not received in bank account or invalid Transaction ID.');

  const handleCopyTid = (tid: string) => {
    navigator.clipboard.writeText(tid);
    setCopiedTid(tid);
    showToast(`Transaction ID "${tid}" copied!`, 's');
    setTimeout(() => setCopiedTid(null), 2000);
  };

  // APPROVE PAYMENT: Upgrades user plan immediately in db.users
  const handleApprove = (req: PaymentRequest) => {
    onUpdateDb((prev) => {
      // 1. Upgrade User
      const updatedUsers = (prev.users || []).map((u) => {
        if (u.id === req.userId || u.email === req.userEmail || u.name === req.userName) {
          return {
            ...u,
            plan: req.planName,
            status: 'active',
          };
        }
        return u;
      });

      // 2. Mark Request Approved
      const updatedRequests = (prev.paymentRequests || []).map((r) =>
        r.id === req.id
          ? {
              ...r,
              status: 'approved' as const,
              adminNotes: 'Approved by Administrator. Plan activated.',
            }
          : r
      );

      // 3. Log Activity
      const newActivity = [
        {
          t: `✅ Payment Approved (${req.id}): ${req.userName} upgraded to ${req.planName} tier ($${req.amount} ${req.currency})`,
          time: 'Just now',
        },
        ...(prev.activity || []),
      ];

      return {
        ...prev,
        users: updatedUsers,
        paymentRequests: updatedRequests,
        activity: newActivity,
      };
    });

    showToast(`Payment ${req.id} APPROVED! ${req.userName} has been upgraded to ${req.planName} plan.`, 's');
  };

  // REJECT PAYMENT: Sets status rejected with admin note
  const handleConfirmReject = () => {
    if (!rejectingRequest) return;

    onUpdateDb((prev) => ({
      ...prev,
      paymentRequests: (prev.paymentRequests || []).map((r) =>
        r.id === rejectingRequest.id
          ? {
              ...r,
              status: 'rejected' as const,
              adminNotes: rejectionReason.trim() || 'Payment verification failed.',
            }
          : r
      ),
      activity: [
        {
          t: `❌ Payment Rejected (${rejectingRequest.id}) for ${rejectingRequest.userName}: ${rejectionReason}`,
          time: 'Just now',
        },
        ...(prev.activity || []),
      ],
    }));

    showToast(`Payment request ${rejectingRequest.id} rejected.`, 'i');
    setRejectingRequest(null);
  };

  const handleDeleteRequest = (id: string) => {
    if (window.confirm(`Delete payment record ${id}?`)) {
      onUpdateDb((prev) => ({
        ...prev,
        paymentRequests: (prev.paymentRequests || []).filter((r) => r.id !== id),
      }));
      showToast(`Record ${id} removed`, 's');
    }
  };

  // Filtered requests
  const filtered = requests
    .filter((r) => {
      if (statusFilter === 'all') return true;
      return r.status === statusFilter;
    })
    .filter((r) => {
      if (!search.trim()) return true;
      const q = search.toLowerCase();
      return (
        (r.userName || '').toLowerCase().includes(q) ||
        (r.userEmail || '').toLowerCase().includes(q) ||
        (r.transactionId || '').toLowerCase().includes(q) ||
        (r.bankName || '').toLowerCase().includes(q) ||
        (r.id || '').toLowerCase().includes(q)
      );
    });

  const pendingCount = requests.filter((r) => r.status === 'pending').length;
  const approvedCount = requests.filter((r) => r.status === 'approved').length;
  const rejectedCount = requests.filter((r) => r.status === 'rejected').length;

  return (
    <div className="space-y-6 max-w-6xl animate-fadeIn">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-orange-500 text-white flex items-center justify-center shadow-md shadow-orange-500/20">
              <CheckCircle2 className="w-4 h-4" />
            </div>
            <h2 className="text-xl font-bold text-slate-900 font-['Outfit']">
              Bank Payment Requests & Approvals (ادائیگیاں اور منظوری)
            </h2>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Review user bank deposit slips, verify Transaction IDs (TID), and approve (اوکے) or reject (کینسل) subscription upgrades.
          </p>
        </div>

        {pendingCount > 0 && (
          <div className="px-3.5 py-1.5 rounded-xl bg-amber-500/10 border border-amber-400 text-amber-900 text-xs font-bold flex items-center gap-2 animate-pulse">
            <Clock className="w-4 h-4 text-amber-600" />
            <span>{pendingCount} Deposit(s) Waiting For Review</span>
          </div>
        )}
      </div>

      {/* Stats Ribbon */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-sm flex items-center justify-between">
          <div>
            <span className="text-[10px] uppercase font-bold text-amber-600 block">Pending Verification</span>
            <span className="text-2xl font-black text-slate-900 font-['Outfit']">{pendingCount}</span>
          </div>
          <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
            <Clock className="w-5 h-5" />
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-sm flex items-center justify-between">
          <div>
            <span className="text-[10px] uppercase font-bold text-emerald-600 block">Approved & Activated</span>
            <span className="text-2xl font-black text-slate-900 font-['Outfit']">{approvedCount}</span>
          </div>
          <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
            <CheckCircle2 className="w-5 h-5" />
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-sm flex items-center justify-between">
          <div>
            <span className="text-[10px] uppercase font-bold text-rose-600 block">Rejected / Cancelled</span>
            <span className="text-2xl font-black text-slate-900 font-['Outfit']">{rejectedCount}</span>
          </div>
          <div className="w-10 h-10 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center">
            <XCircle className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-sm flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search by User Name, Email, Transaction ID, Bank..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2 text-xs rounded-xl bg-slate-50 border border-slate-200 focus:border-orange-500 outline-none"
          />
        </div>

        <div className="flex items-center gap-2">
          <Filter className="w-4 h-4 text-slate-400" />
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as any)}
            className="px-3 py-2 text-xs font-bold rounded-xl bg-slate-50 border border-slate-200 outline-none"
          >
            <option value="all">All Statuses ({requests.length})</option>
            <option value="pending">⏳ Pending Only ({pendingCount})</option>
            <option value="approved">✅ Approved ({approvedCount})</option>
            <option value="rejected">❌ Rejected ({rejectedCount})</option>
          </select>
        </div>
      </div>

      {/* Requests List */}
      {filtered.length === 0 ? (
        <div className="text-center py-12 rounded-3xl bg-white border border-slate-200 shadow-sm space-y-3">
          <FileText className="w-12 h-12 text-slate-300 mx-auto" />
          <h4 className="text-sm font-bold text-slate-800">No payment requests found</h4>
          <p className="text-xs text-slate-400 max-w-sm mx-auto">
            {search || statusFilter !== 'all'
              ? 'No records match your active search and filter criteria.'
              : 'When users select a paid plan and submit bank receipts, they will appear here for admin review.'}
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map((req) => {
            const userInDb = (db.users || []).find(
              (u) => u.id === req.userId || u.email === req.userEmail
            );

            return (
              <div
                key={req.id}
                className={`p-5 rounded-3xl bg-white border-2 transition shadow-sm space-y-4 ${
                  req.status === 'pending'
                    ? 'border-amber-400 ring-2 ring-amber-400/10'
                    : req.status === 'approved'
                    ? 'border-slate-200'
                    : 'border-slate-200 opacity-70'
                }`}
              >
                {/* Header Row */}
                <div className="flex items-start justify-between flex-wrap gap-2 pb-3 border-b border-slate-100">
                  <div className="flex items-center gap-2.5">
                    <span className="font-mono text-xs font-black px-2.5 py-1 rounded-xl bg-slate-100 text-slate-900 border border-slate-200">
                      {req.id}
                    </span>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-black text-slate-900 font-['Outfit']">
                          {req.userName}
                        </span>
                        <span className="text-xs text-slate-400">({req.userEmail})</span>
                      </div>
                      <span className="text-[11px] text-slate-500 block">
                        Submitted: {req.createdAt}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <span
                      className={`px-3 py-1 rounded-full text-xs font-black uppercase tracking-wider ${
                        req.status === 'approved'
                          ? 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                          : req.status === 'rejected'
                          ? 'bg-rose-100 text-rose-800 border border-rose-200'
                          : 'bg-amber-100 text-amber-900 border border-amber-300 animate-pulse'
                      }`}
                    >
                      {req.status === 'approved'
                        ? '✅ Approved'
                        : req.status === 'rejected'
                        ? '❌ Rejected'
                        : '⏳ Pending Review'}
                    </span>

                    <button
                      type="button"
                      onClick={() => handleDeleteRequest(req.id)}
                      className="p-1.5 text-slate-400 hover:text-rose-600 rounded-lg hover:bg-slate-100"
                      title="Delete Record"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* Details Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
                  {/* Plan & Amount */}
                  <div className="p-3 rounded-2xl bg-slate-50 border border-slate-100 space-y-1">
                    <span className="text-[10px] font-bold text-slate-400 uppercase block">Plan Requested</span>
                    <span className="text-sm font-black text-slate-900 font-['Outfit'] block">
                      {req.planName} Tier ({req.billingCycle})
                    </span>
                    <span className="text-xs font-bold text-orange-600 font-mono">
                      Amount: ${req.amount} {req.currency}
                    </span>
                  </div>

                  {/* Bank & Method */}
                  <div className="p-3 rounded-2xl bg-slate-50 border border-slate-100 space-y-1">
                    <span className="text-[10px] font-bold text-slate-400 uppercase block">Deposit Bank</span>
                    <span className="text-xs font-extrabold text-slate-900 block truncate">
                      {req.bankName}
                    </span>
                    <span className="text-[11px] text-slate-500 block truncate">
                      Sender: {req.senderName || 'Not specified'} {req.senderAccount ? `(${req.senderAccount})` : ''}
                    </span>
                  </div>

                  {/* Transaction ID */}
                  <div className="p-3 rounded-2xl bg-slate-50 border border-slate-100 space-y-1">
                    <span className="text-[10px] font-bold text-slate-400 uppercase block">Transaction ID (TID)</span>
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-mono font-bold text-slate-900 break-all select-all">
                        {req.transactionId}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleCopyTid(req.transactionId)}
                        className="p-1 rounded-lg bg-white text-slate-600 hover:text-slate-900 border border-slate-200 ml-1 flex-shrink-0"
                        title="Copy Transaction ID"
                      >
                        {copiedTid === req.transactionId ? (
                          <Check className="w-3.5 h-3.5 text-emerald-600" />
                        ) : (
                          <Copy className="w-3.5 h-3.5" />
                        )}
                      </button>
                    </div>
                  </div>

                  {/* Screenshot Preview */}
                  <div className="p-3 rounded-2xl bg-slate-50 border border-slate-100 space-y-1 flex items-center justify-between">
                    <div>
                      <span className="text-[10px] font-bold text-slate-400 uppercase block">Receipt Proof</span>
                      {req.screenshotUrl ? (
                        <button
                          type="button"
                          onClick={() => setZoomedImage(req.screenshotUrl)}
                          className="text-xs font-bold text-orange-600 hover:text-orange-700 flex items-center gap-1 mt-1"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          <span>View Image</span>
                        </button>
                      ) : (
                        <span className="text-[11px] text-slate-400 italic">No image attached</span>
                      )}
                    </div>

                    {req.screenshotUrl && (
                      <img
                        src={req.screenshotUrl}
                        alt="Receipt"
                        onClick={() => setZoomedImage(req.screenshotUrl)}
                        className="w-12 h-12 rounded-xl object-cover border border-slate-300 shadow-xs cursor-pointer hover:opacity-90"
                      />
                    )}
                  </div>
                </div>

                {/* Notes if any */}
                {(req.notes || req.adminNotes) && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                    {req.notes && (
                      <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-100 text-slate-700">
                        <span className="font-bold text-slate-900">User Remark: </span>
                        {req.notes}
                      </div>
                    )}
                    {req.adminNotes && (
                      <div className="p-2.5 rounded-xl bg-blue-50 border border-blue-100 text-blue-900">
                        <span className="font-bold">Admin Response: </span>
                        {req.adminNotes}
                      </div>
                    )}
                  </div>
                )}

                {/* Current User Status & Actions */}
                <div className="flex items-center justify-between flex-wrap gap-2 pt-2 border-t border-slate-100">
                  <div className="text-xs text-slate-500 flex items-center gap-1.5">
                    <User className="w-3.5 h-3.5 text-slate-400" />
                    <span>Current User Plan: </span>
                    <span className="font-bold text-slate-900">{userInDb?.plan || 'Free'}</span>
                  </div>

                  {/* Actions for Pending */}
                  <div className="flex items-center gap-2">
                    {req.status !== 'approved' && (
                      <button
                        type="button"
                        onClick={() => handleApprove(req)}
                        className="py-2 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-xs flex items-center gap-1.5 shadow-md shadow-emerald-600/20 cursor-pointer transition"
                      >
                        <Check className="w-4 h-4" />
                        <span>Approve & Activate Plan (اوکے کریں)</span>
                      </button>
                    )}

                    {req.status !== 'rejected' && (
                      <button
                        type="button"
                        onClick={() => {
                          setRejectingRequest(req);
                          setRejectionReason('Payment verification failed or TID not found in bank statement.');
                        }}
                        className="py-2 px-3.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 font-bold text-xs flex items-center gap-1.5 transition"
                      >
                        <X className="w-3.5 h-3.5" />
                        <span>Reject Deposit (کینسل کریں)</span>
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* High-res Image Zoom Modal */}
      {zoomedImage && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fadeIn">
          <div className="max-w-2xl w-full bg-white rounded-3xl p-4 shadow-2xl space-y-3 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100">
              <h3 className="text-sm font-bold text-slate-900">Payment Slip / Proof Screenshot</h3>
              <button
                type="button"
                onClick={() => setZoomedImage(null)}
                className="p-1.5 rounded-full hover:bg-slate-100 text-slate-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <img
              src={zoomedImage}
              alt="Payment Slip Proof"
              className="w-full rounded-2xl max-h-[70vh] object-contain bg-slate-950"
            />
            <div className="text-right">
              <button
                type="button"
                onClick={() => setZoomedImage(null)}
                className="py-2 px-4 rounded-xl bg-slate-900 text-white text-xs font-bold"
              >
                Close Preview
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Reject Reason Modal Dialog */}
      {rejectingRequest && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-fadeIn">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 border border-slate-200 shadow-2xl space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <XCircle className="w-5 h-5 text-rose-600" />
                <h3 className="text-base font-bold text-slate-900 font-['Outfit']">
                  Reject Payment Request
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setRejectingRequest(null)}
                className="p-1.5 rounded-full hover:bg-slate-100 text-slate-400"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-xs text-slate-600">
              Are you sure you want to reject request <strong className="text-slate-900">{rejectingRequest.id}</strong> submitted by <strong className="text-slate-900">{rejectingRequest.userName}</strong>?
            </p>

            <div>
              <label className="font-bold text-slate-700 block mb-1 text-xs">
                Reason for Rejection (Visible to User):
              </label>
              <textarea
                rows={3}
                value={rejectionReason}
                onChange={(e) => setRejectionReason(e.target.value)}
                placeholder="e.g. Transaction ID was not found in Meezan Bank statement..."
                className="w-full p-3 text-xs rounded-xl bg-slate-50 border border-slate-300 focus:border-rose-500 outline-none"
              />
            </div>

            <div className="flex gap-2 pt-2">
              <button
                type="button"
                onClick={() => setRejectingRequest(null)}
                className="flex-1 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmReject}
                className="flex-1 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs shadow-md shadow-rose-600/20"
              >
                Confirm Rejection (کینسل کریں)
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
