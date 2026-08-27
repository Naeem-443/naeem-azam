import React, { useState } from 'react';
import { 
  X, Check, Copy, Building2, Smartphone, QrCode, ShieldCheck, 
  Upload, Image as ImageIcon, ArrowRight, AlertCircle, FileText, 
  HelpCircle, Clock, Sparkles 
} from 'lucide-react';
import { AppDatabase, BankAccount, PaymentRequest, Plan, SessionUser } from '../types';
import { getTodayStr } from '../utils/db';

interface PaymentCheckoutModalProps {
  isOpen: boolean;
  onClose: () => void;
  plan: Plan | null;
  billingCycle: 'monthly' | 'yearly';
  db: AppDatabase;
  session: SessionUser | null;
  onSubmitPayment: (paymentReq: PaymentRequest) => void;
  showToast: (msg: string, type?: 's' | 'e' | 'i') => void;
}

export const PaymentCheckoutModal: React.FC<PaymentCheckoutModalProps> = ({
  isOpen,
  onClose,
  plan,
  billingCycle,
  db,
  session,
  onSubmitPayment,
  showToast,
}) => {
  if (!isOpen || !plan) return null;

  const activeAccounts = (db.bankAccounts || []).filter((a) => a.isActive !== false);
  const [selectedAccountId, setSelectedAccountId] = useState<string | number>(
    activeAccounts[0]?.id || ''
  );
  const selectedAccount = activeAccounts.find((a) => a.id === selectedAccountId) || activeAccounts[0];

  const priceUsd = billingCycle === 'monthly' ? plan.priceM : plan.priceY;
  const exchangeRate = db.paymentSettings?.exchangeRateUsdToPkr || 280;
  const pricePkr = Math.round(priceUsd * exchangeRate);

  // Form states
  const [transactionId, setTransactionId] = useState('');
  const [senderName, setSenderName] = useState(session?.name || '');
  const [senderAccount, setSenderAccount] = useState('');
  const [amountPaid, setAmountPaid] = useState<number>(
    selectedAccount?.currency === 'PKR' ? pricePkr : priceUsd
  );
  const [currency, setCurrency] = useState(selectedAccount?.currency || 'USD');
  const [screenshotUrl, setScreenshotUrl] = useState('');
  const [notes, setNotes] = useState('');
  const [copiedField, setCopiedField] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleCopy = (text: string, fieldName: string) => {
    if (!text) return;
    navigator.clipboard.writeText(text);
    setCopiedField(fieldName);
    showToast(`Copied ${fieldName} to clipboard!`, 's');
    setTimeout(() => setCopiedField(null), 2000);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      showToast('Image size should be less than 5MB', 'e');
      return;
    }

    const reader = new FileReader();
    reader.onload = (uploadEvent) => {
      const result = uploadEvent.target?.result as string;
      setScreenshotUrl(result);
      showToast('Payment screenshot attached successfully!', 's');
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!transactionId.trim()) {
      showToast('Please provide the Transaction ID (TID / Reference number)', 'e');
      return;
    }
    if (!session) {
      showToast('You must be signed in to submit payment proof', 'e');
      return;
    }

    setIsSubmitting(true);
    const newRequest: PaymentRequest = {
      id: `REQ-${Date.now().toString().slice(-6)}`,
      userId: session.id,
      userName: session.name,
      userEmail: (db.users || []).find((u) => u.id === session.id)?.email || '',
      planName: plan.name,
      billingCycle,
      amount: amountPaid || priceUsd,
      currency: currency || (selectedAccount?.currency || 'USD'),
      bankId: selectedAccount?.id,
      bankName: selectedAccount?.bankName || 'Direct Transfer',
      transactionId: transactionId.trim(),
      senderName: senderName.trim(),
      senderAccount: senderAccount.trim(),
      screenshotUrl: screenshotUrl.trim(),
      notes: notes.trim(),
      status: 'pending',
      createdAt: `${getTodayStr()} ${new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`,
    };

    onSubmitPayment(newRequest);
    setIsSubmitting(false);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/70 backdrop-blur-md animate-fadeIn overflow-y-auto">
      <div className="bg-white rounded-3xl max-w-2xl w-full border border-slate-200 shadow-2xl overflow-hidden my-6">
        {/* Header */}
        <div className="p-5 sm:p-6 bg-gradient-to-r from-slate-900 via-slate-800 to-slate-900 text-white relative">
          <button
            type="button"
            onClick={onClose}
            className="absolute top-5 right-5 p-2 rounded-full bg-white/10 hover:bg-white/20 text-slate-300 hover:text-white transition"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="flex items-center gap-3 flex-wrap">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-orange-500 to-amber-400 flex items-center justify-center shadow-lg shadow-orange-500/30">
              <Building2 className="w-6 h-6 text-white" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-orange-400 uppercase tracking-wider">
                  Bank Deposit & Manual Checkout
                </span>
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-orange-500/20 text-orange-300 font-bold">
                  {billingCycle === 'monthly' ? 'Monthly Plan' : 'Yearly Plan (-20%)'}
                </span>
              </div>
              <h2 className="text-xl sm:text-2xl font-black font-['Outfit'] mt-0.5">
                Upgrade to {plan.name} Tier
              </h2>
            </div>
          </div>

          {/* Pricing summary ribbon */}
          <div className="mt-4 p-3.5 rounded-2xl bg-white/10 backdrop-blur-md border border-white/10 flex items-center justify-between flex-wrap gap-2">
            <div>
              <span className="text-[11px] text-slate-300 block">Subscription Total:</span>
              <span className="text-2xl font-black text-white font-['Outfit']">
                ${priceUsd} <span className="text-xs font-normal text-slate-300">USD</span>
              </span>
            </div>
            <div className="text-right">
              <span className="text-[11px] text-orange-300 block">Equivalent in PKR (Local):</span>
              <span className="text-xl font-extrabold text-amber-300 font-mono">
                ₨ {pricePkr.toLocaleString()} PKR
              </span>
              <span className="text-[10px] text-slate-400 block">Rate: $1 = Rs {exchangeRate}</span>
            </div>
          </div>
        </div>

        <div className="p-5 sm:p-6 space-y-6 max-h-[calc(85vh-160px)] overflow-y-auto">
          {/* STEP 1: Select Bank / Payment Method */}
          <div>
            <label className="block text-xs font-black uppercase tracking-wider text-slate-700 mb-2.5 flex items-center gap-1.5">
              <span className="w-5 h-5 rounded-full bg-orange-500 text-white flex items-center justify-center text-[10px] font-black">1</span>
              <span>Select Deposit Account / Payment Method:</span>
            </label>

            {activeAccounts.length === 0 ? (
              <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 text-amber-800 text-xs">
                No bank accounts currently configured. Contact Admin at naeemazam732@gmail.com for direct activation.
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {activeAccounts.map((acc) => (
                  <button
                    key={acc.id}
                    type="button"
                    onClick={() => {
                      setSelectedAccountId(acc.id);
                      setCurrency(acc.currency || 'PKR');
                      setAmountPaid(acc.currency === 'USD' ? priceUsd : pricePkr);
                    }}
                    className={`p-3 rounded-2xl text-left border-2 transition ${
                      selectedAccount?.id === acc.id
                        ? 'border-orange-500 bg-orange-50/50 shadow-sm'
                        : 'border-slate-200 hover:border-slate-300 bg-slate-50/50'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-[10px] font-extrabold uppercase px-1.5 py-0.2 rounded bg-slate-200 text-slate-700">
                        {acc.category || 'Bank'}
                      </span>
                      {selectedAccount?.id === acc.id && (
                        <Check className="w-3.5 h-3.5 text-orange-600" />
                      )}
                    </div>
                    <p className="text-xs font-black text-slate-900 truncate font-['Outfit']">
                      {acc.bankName}
                    </p>
                    <p className="text-[10px] text-slate-500 truncate">{acc.accountTitle}</p>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Selected Account Details Box */}
          {selectedAccount && (
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
              <div className="flex items-center justify-between border-b border-slate-200/80 pb-2">
                <div className="flex items-center gap-2">
                  <Building2 className="w-4 h-4 text-orange-600" />
                  <h4 className="text-xs font-black text-slate-900 uppercase">
                    {selectedAccount.bankName} Details
                  </h4>
                </div>
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-bold">
                  Verified Account
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                {/* Account Title */}
                <div className="p-2.5 rounded-xl bg-white border border-slate-200 flex items-center justify-between">
                  <div>
                    <span className="text-[10px] text-slate-500 block">Account Title / Name</span>
                    <span className="font-bold text-slate-900">{selectedAccount.accountTitle}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleCopy(selectedAccount.accountTitle, 'Account Title')}
                    className="p-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-600 transition"
                    title="Copy Title"
                  >
                    {copiedField === 'Account Title' ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                  </button>
                </div>

                {/* Account Number */}
                <div className="p-2.5 rounded-xl bg-white border border-slate-200 flex items-center justify-between">
                  <div>
                    <span className="text-[10px] text-slate-500 block">Account / Mobile Number</span>
                    <span className="font-bold text-orange-600 font-mono">{selectedAccount.accountNumber}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleCopy(selectedAccount.accountNumber, 'Account Number')}
                    className="p-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-600 transition"
                    title="Copy Number"
                  >
                    {copiedField === 'Account Number' ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                  </button>
                </div>

                {/* IBAN (if exists) */}
                {selectedAccount.iban && (
                  <div className="p-2.5 rounded-xl bg-white border border-slate-200 flex items-center justify-between sm:col-span-2">
                    <div>
                      <span className="text-[10px] text-slate-500 block">IBAN / Address</span>
                      <span className="font-mono font-bold text-slate-800 text-[11px] break-all">{selectedAccount.iban}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleCopy(selectedAccount.iban!, 'IBAN')}
                      className="p-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-600 transition ml-2 flex-shrink-0"
                      title="Copy IBAN"
                    >
                      {copiedField === 'IBAN' ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                    </button>
                  </div>
                )}

                {/* Raast ID (if exists) */}
                {selectedAccount.raastId && (
                  <div className="p-2.5 rounded-xl bg-white border border-slate-200 flex items-center justify-between sm:col-span-2">
                    <div>
                      <span className="text-[10px] text-slate-500 block">Raast ID (Instant Transfer)</span>
                      <span className="font-mono font-bold text-emerald-700">{selectedAccount.raastId}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleCopy(selectedAccount.raastId!, 'Raast ID')}
                      className="p-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-600 transition ml-2 flex-shrink-0"
                      title="Copy Raast ID"
                    >
                      {copiedField === 'Raast ID' ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                    </button>
                  </div>
                )}
              </div>

              {selectedAccount.instructions && (
                <p className="text-[11px] text-slate-600 bg-amber-50/60 p-2.5 rounded-xl border border-amber-200/50">
                  <span className="font-bold text-amber-900">Note: </span>
                  {selectedAccount.instructions}
                </p>
              )}
            </div>
          )}

          {/* STEP 2: Submission Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            <label className="block text-xs font-black uppercase tracking-wider text-slate-700 flex items-center gap-1.5">
              <span className="w-5 h-5 rounded-full bg-orange-500 text-white flex items-center justify-center text-[10px] font-black">2</span>
              <span>Submit Payment Verification Proof:</span>
            </label>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {/* Transaction ID */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Transaction ID / TID / Ref # <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={transactionId}
                  onChange={(e) => setTransactionId(e.target.value)}
                  placeholder="e.g. EP-982341908 or Bank Ref #..."
                  className="w-full px-3.5 py-2.5 text-xs sm:text-sm rounded-xl bg-white border border-slate-300 focus:border-orange-500 focus:ring-2 focus:ring-orange-500/20 font-mono outline-none"
                />
              </div>

              {/* Sender Name */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Sender Account / Person Name
                </label>
                <input
                  type="text"
                  value={senderName}
                  onChange={(e) => setSenderName(e.target.value)}
                  placeholder="Name registered on bank account"
                  className="w-full px-3.5 py-2.5 text-xs sm:text-sm rounded-xl bg-white border border-slate-300 focus:border-orange-500 focus:ring-2 focus:ring-orange-500/20 outline-none"
                />
              </div>

              {/* Sender Account/Phone */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Sender Account / Mobile Number
                </label>
                <input
                  type="text"
                  value={senderAccount}
                  onChange={(e) => setSenderAccount(e.target.value)}
                  placeholder="e.g. 0300... or Bank Account #"
                  className="w-full px-3.5 py-2.5 text-xs sm:text-sm rounded-xl bg-white border border-slate-300 focus:border-orange-500 focus:ring-2 focus:ring-orange-500/20 outline-none"
                />
              </div>

              {/* Amount Paid */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Amount Transferred ({currency})
                </label>
                <div className="flex gap-2">
                  <input
                    type="number"
                    value={amountPaid}
                    onChange={(e) => setAmountPaid(Number(e.target.value))}
                    className="w-full px-3.5 py-2.5 text-xs sm:text-sm rounded-xl bg-white border border-slate-300 focus:border-orange-500 focus:ring-2 focus:ring-orange-500/20 outline-none font-bold"
                  />
                  <select
                    value={currency}
                    onChange={(e) => setCurrency(e.target.value)}
                    className="px-3 py-2.5 text-xs rounded-xl bg-slate-100 border border-slate-300 font-bold outline-none"
                  >
                    <option value="PKR">PKR (₨)</option>
                    <option value="USD">USD ($)</option>
                    <option value="EUR">EUR (€)</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Payment Proof / Screenshot Upload */}
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1 flex items-center justify-between">
                <span>Upload Payment Slip / Screenshot Proof</span>
                <span className="text-[10px] text-slate-400 font-normal">Optional but speeds up approval</span>
              </label>

              {screenshotUrl ? (
                <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <img
                      src={screenshotUrl}
                      alt="Deposit Proof"
                      className="w-16 h-16 rounded-xl object-cover border border-slate-300 shadow-sm"
                    />
                    <div>
                      <span className="text-xs font-bold text-slate-900 block">Screenshot Attached</span>
                      <span className="text-[10px] text-emerald-600 font-semibold flex items-center gap-1">
                        <Check className="w-3 h-3" /> Ready for verification
                      </span>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setScreenshotUrl('')}
                    className="text-xs text-rose-600 hover:text-rose-700 font-bold px-2 py-1"
                  >
                    Remove
                  </button>
                </div>
              ) : (
                <div className="border-2 border-dashed border-slate-300 hover:border-orange-500 rounded-2xl p-4 text-center bg-slate-50/50 transition">
                  <input
                    type="file"
                    id="proof-upload"
                    accept="image/*"
                    onChange={handleFileChange}
                    className="hidden"
                  />
                  <label
                    htmlFor="proof-upload"
                    className="cursor-pointer flex flex-col items-center justify-center gap-1.5"
                  >
                    <div className="w-10 h-10 rounded-xl bg-orange-100 text-orange-600 flex items-center justify-center">
                      <Upload className="w-5 h-5" />
                    </div>
                    <span className="text-xs font-bold text-slate-800">
                      Click to Browse or Drag Screenshot Here
                    </span>
                    <span className="text-[10px] text-slate-400">PNG, JPG, JPEG up to 5MB</span>
                  </label>
                </div>
              )}
            </div>

            {/* Additional Remarks */}
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Additional Comments / Remarks
              </label>
              <textarea
                rows={2}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Any additional details or special requests..."
                className="w-full p-3 text-xs rounded-xl bg-white border border-slate-300 focus:border-orange-500 outline-none"
              />
            </div>

            {/* Guarantee Note */}
            <div className="p-3 rounded-2xl bg-emerald-50 border border-emerald-200/80 flex items-start gap-2.5">
              <ShieldCheck className="w-4 h-4 text-emerald-700 flex-shrink-0 mt-0.5" />
              <div className="text-[11px] text-emerald-900 leading-relaxed">
                <span className="font-bold">Instant Admin Review: </span>
                Once submitted, our Admin verifies the bank deposit and upgrades your account quotas immediately.
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex items-center gap-3 pt-2">
              <button
                type="button"
                onClick={onClose}
                className="w-1/3 py-3 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs transition"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isSubmitting}
                className="w-2/3 py-3 px-6 rounded-2xl bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-white font-extrabold text-xs sm:text-sm shadow-lg shadow-orange-500/25 flex items-center justify-center gap-2 cursor-pointer transition transform hover:scale-[1.01]"
              >
                <Check className="w-4 h-4" />
                <span>Submit Deposit Proof (اوکے جمع کروائیں)</span>
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};
