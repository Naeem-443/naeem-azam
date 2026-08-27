import React, { useState } from 'react';
import { 
  Building2, Plus, Edit3, Trash2, Check, X, Copy, 
  Smartphone, QrCode, DollarSign, RefreshCw, AlertCircle,
  HelpCircle, ShieldCheck, ExternalLink, Sliders
} from 'lucide-react';
import { AppDatabase, BankAccount, PaymentSettings } from '../../types';

interface BankAccountsManagerProps {
  db: AppDatabase;
  onUpdateDb: (updater: (prev: AppDatabase) => AppDatabase) => void;
  showToast: (msg: string, type?: 's' | 'e' | 'i') => void;
}

export const BankAccountsManager: React.FC<BankAccountsManagerProps> = ({
  db,
  onUpdateDb,
  showToast,
}) => {
  const bankAccounts = db.bankAccounts || [];
  const paymentSettings = db.paymentSettings || {
    exchangeRateUsdToPkr: 280,
    instructions: 'Please transfer the exact amount to any of the bank accounts below, then enter your Transaction ID (TID) and upload the receipt screenshot.',
    supportContact: 'WhatsApp: +92 300 1234567 | Email: naeemazam732@gmail.com',
  };

  const [isEditingSettings, setIsEditingSettings] = useState(false);
  const [exchangeRate, setExchangeRate] = useState(paymentSettings.exchangeRateUsdToPkr);
  const [instructions, setInstructions] = useState(paymentSettings.instructions || '');
  const [supportContact, setSupportContact] = useState(paymentSettings.supportContact || '');

  // Modal for Add/Edit Bank Account
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingAccount, setEditingAccount] = useState<BankAccount | null>(null);

  // Form states
  const [bankName, setBankName] = useState('');
  const [category, setCategory] = useState<'Bank' | 'Mobile Wallet' | 'Crypto' | 'Other'>('Bank');
  const [accountTitle, setAccountTitle] = useState('');
  const [accountNumber, setAccountNumber] = useState('');
  const [iban, setIban] = useState('');
  const [raastId, setRaastId] = useState('');
  const [currency, setCurrency] = useState('PKR');
  const [branchName, setBranchName] = useState('');
  const [accInstructions, setAccInstructions] = useState('');
  const [qrCodeUrl, setQrCodeUrl] = useState('');
  const [isActive, setIsActive] = useState(true);

  const handleOpenAdd = () => {
    setEditingAccount(null);
    setBankName('');
    setCategory('Bank');
    setAccountTitle('');
    setAccountNumber('');
    setIban('');
    setRaastId('');
    setCurrency('PKR');
    setBranchName('');
    setAccInstructions('');
    setQrCodeUrl('');
    setIsActive(true);
    setIsModalOpen(true);
  };

  const handleOpenEdit = (acc: BankAccount) => {
    setEditingAccount(acc);
    setBankName(acc.bankName);
    setCategory(acc.category || 'Bank');
    setAccountTitle(acc.accountTitle);
    setAccountNumber(acc.accountNumber);
    setIban(acc.iban || '');
    setRaastId(acc.raastId || '');
    setCurrency(acc.currency || 'PKR');
    setBranchName(acc.branchName || '');
    setAccInstructions(acc.instructions || '');
    setQrCodeUrl(acc.qrCodeUrl || '');
    setIsActive(acc.isActive !== false);
    setIsModalOpen(true);
  };

  const handleSaveAccount = (e: React.FormEvent) => {
    e.preventDefault();
    if (!bankName.trim() || !accountTitle.trim() || !accountNumber.trim()) {
      showToast('Please provide Bank Name, Account Title, and Account Number', 'e');
      return;
    }

    if (editingAccount) {
      onUpdateDb((prev) => ({
        ...prev,
        bankAccounts: (prev.bankAccounts || []).map((a) =>
          a.id === editingAccount.id
            ? {
                ...a,
                bankName: bankName.trim(),
                category,
                accountTitle: accountTitle.trim(),
                accountNumber: accountNumber.trim(),
                iban: iban.trim() || undefined,
                raastId: raastId.trim() || undefined,
                currency,
                branchName: branchName.trim() || undefined,
                instructions: accInstructions.trim() || undefined,
                qrCodeUrl: qrCodeUrl.trim() || undefined,
                isActive,
              }
            : a
        ),
      }));
      showToast(`Bank account ${bankName} updated successfully`, 's');
    } else {
      const newAcc: BankAccount = {
        id: `ACC-${Date.now()}`,
        bankName: bankName.trim(),
        category,
        accountTitle: accountTitle.trim(),
        accountNumber: accountNumber.trim(),
        iban: iban.trim() || undefined,
        raastId: raastId.trim() || undefined,
        currency,
        branchName: branchName.trim() || undefined,
        instructions: accInstructions.trim() || undefined,
        qrCodeUrl: qrCodeUrl.trim() || undefined,
        isActive,
      };
      onUpdateDb((prev) => ({
        ...prev,
        bankAccounts: [...(prev.bankAccounts || []), newAcc],
      }));
      showToast(`New bank account ${bankName} added`, 's');
    }

    setIsModalOpen(false);
  };

  const handleDeleteAccount = (id: string | number, name: string) => {
    if (window.confirm(`Are you sure you want to delete bank account "${name}"?`)) {
      onUpdateDb((prev) => ({
        ...prev,
        bankAccounts: (prev.bankAccounts || []).filter((a) => a.id !== id),
      }));
      showToast(`Account "${name}" deleted`, 's');
    }
  };

  const handleToggleActive = (id: string | number) => {
    onUpdateDb((prev) => ({
      ...prev,
      bankAccounts: (prev.bankAccounts || []).map((a) =>
        a.id === id ? { ...a, isActive: a.isActive === false ? true : false } : a
      ),
    }));
    showToast('Account status updated', 's');
  };

  const handleSaveSettings = () => {
    onUpdateDb((prev) => ({
      ...prev,
      paymentSettings: {
        exchangeRateUsdToPkr: Number(exchangeRate) || 280,
        instructions: instructions.trim(),
        supportContact: supportContact.trim(),
      },
    }));
    setIsEditingSettings(false);
    showToast('Payment & Currency Settings saved successfully', 's');
  };

  return (
    <div className="space-y-6 max-w-5xl animate-fadeIn">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-orange-500 text-white flex items-center justify-center shadow-md shadow-orange-500/20">
              <Building2 className="w-4 h-4" />
            </div>
            <h2 className="text-xl font-bold text-slate-900 font-['Outfit']">
              Bank Accounts & Deposit Methods (بینک اکاؤنٹس اور والٹس)
            </h2>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Configure local Pakistani & International banks (Meezan, EasyPaisa, JazzCash, Raast, Binance Crypto) where users transfer subscription payments.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleOpenAdd}
            className="py-2.5 px-4 rounded-xl bg-orange-500 hover:bg-orange-600 text-white font-bold text-xs flex items-center gap-1.5 shadow-md shadow-orange-500/20 cursor-pointer transition"
          >
            <Plus className="w-4 h-4" />
            <span>Add Bank Account</span>
          </button>
        </div>
      </div>

      {/* Global Currency & Exchange Rate Card */}
      <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-sm space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <DollarSign className="w-4 h-4 text-emerald-600" />
            <h3 className="text-sm font-bold text-slate-900">
              Currency Exchange Rate & Instructions
            </h3>
          </div>
          <button
            type="button"
            onClick={() => setIsEditingSettings(!isEditingSettings)}
            className="text-xs font-bold text-orange-600 hover:text-orange-700 flex items-center gap-1"
          >
            <Edit3 className="w-3.5 h-3.5" />
            <span>{isEditingSettings ? 'Cancel Editing' : 'Edit Rate & Help Notes'}</span>
          </button>
        </div>

        {isEditingSettings ? (
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-3 animate-fadeIn text-xs">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="font-bold text-slate-700 block mb-1">
                  Exchange Rate: 1 USD to PKR (₨)
                </label>
                <input
                  type="number"
                  value={exchangeRate}
                  onChange={(e) => setExchangeRate(Number(e.target.value))}
                  className="w-full px-3 py-2 rounded-xl bg-white border border-slate-300 font-bold font-mono outline-none"
                  placeholder="280"
                />
              </div>
              <div>
                <label className="font-bold text-slate-700 block mb-1">
                  Admin Support Helpline / WhatsApp
                </label>
                <input
                  type="text"
                  value={supportContact}
                  onChange={(e) => setSupportContact(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-white border border-slate-300 outline-none"
                  placeholder="WhatsApp: +92 300 1234567"
                />
              </div>
            </div>

            <div>
              <label className="font-bold text-slate-700 block mb-1">
                Global Checkout Instructions
              </label>
              <textarea
                rows={2}
                value={instructions}
                onChange={(e) => setInstructions(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-white border border-slate-300 outline-none"
                placeholder="Instructions shown to user when depositing money..."
              />
            </div>

            <div className="flex justify-end pt-1">
              <button
                type="button"
                onClick={handleSaveSettings}
                className="py-2 px-4 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs flex items-center gap-1.5 transition"
              >
                <Check className="w-3.5 h-3.5" />
                <span>Save Rate & Instructions</span>
              </button>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
            <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
              <span className="text-[10px] text-slate-400 font-bold uppercase block">Current Exchange Rate</span>
              <span className="text-sm font-extrabold text-emerald-700 font-mono">
                $1 USD = ₨ {paymentSettings.exchangeRateUsdToPkr || 280} PKR
              </span>
            </div>
            <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
              <span className="text-[10px] text-slate-400 font-bold uppercase block">Active Accounts</span>
              <span className="text-sm font-extrabold text-slate-900">
                {bankAccounts.filter((a) => a.isActive !== false).length} of {bankAccounts.length} Methods
              </span>
            </div>
            <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
              <span className="text-[10px] text-slate-400 font-bold uppercase block">Support Hotline</span>
              <span className="text-xs font-semibold text-slate-700 truncate block">
                {paymentSettings.supportContact || 'naeemazam732@gmail.com'}
              </span>
            </div>
          </div>
        )}
      </div>

      {/* Bank Accounts Grid */}
      <div className="space-y-3">
        <h3 className="text-xs font-black text-slate-900 uppercase tracking-wider">
          Configured Deposit Accounts ({bankAccounts.length})
        </h3>

        {bankAccounts.length === 0 ? (
          <div className="text-center py-10 rounded-2xl bg-white border border-slate-200 space-y-3">
            <Building2 className="w-10 h-10 text-slate-300 mx-auto" />
            <p className="text-sm font-bold text-slate-700">No bank accounts configured yet.</p>
            <p className="text-xs text-slate-400">Add a bank or mobile wallet to accept manual deposit proofs from users.</p>
            <button
              type="button"
              onClick={handleOpenAdd}
              className="py-2 px-4 rounded-xl bg-orange-500 text-white font-bold text-xs"
            >
              Add First Bank Account
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {bankAccounts.map((acc) => (
              <div
                key={acc.id}
                className={`p-5 rounded-2xl bg-white border-2 transition shadow-sm space-y-3 relative ${
                  acc.isActive !== false
                    ? 'border-slate-200 hover:border-orange-400'
                    : 'border-slate-200 opacity-60 bg-slate-50'
                }`}
              >
                {/* Header row */}
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 border border-slate-200">
                        {acc.category || 'Bank'}
                      </span>
                      <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
                        {acc.currency || 'PKR'}
                      </span>
                      {acc.isActive === false && (
                        <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-rose-100 text-rose-700">
                          Inactive (Hidden)
                        </span>
                      )}
                    </div>
                    <h4 className="text-base font-black text-slate-900 font-['Outfit'] mt-1">
                      {acc.bankName}
                    </h4>
                  </div>

                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => handleToggleActive(acc.id)}
                      className={`p-1.5 rounded-lg text-xs font-bold transition ${
                        acc.isActive !== false
                          ? 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                          : 'bg-slate-200 text-slate-600 hover:bg-slate-300'
                      }`}
                      title={acc.isActive !== false ? 'Deactivate Account' : 'Activate Account'}
                    >
                      <Check className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleOpenEdit(acc)}
                      className="p-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700"
                      title="Edit Account"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteAccount(acc.id, acc.bankName)}
                      className="p-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-600"
                      title="Delete Account"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {/* Account Details Box */}
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-100 space-y-1.5 text-xs">
                  <div className="flex justify-between">
                    <span className="text-slate-500 text-[11px]">Title:</span>
                    <span className="font-bold text-slate-900">{acc.accountTitle}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500 text-[11px]">Account / Phone:</span>
                    <span className="font-mono font-bold text-orange-600">{acc.accountNumber}</span>
                  </div>
                  {acc.iban && (
                    <div className="flex justify-between flex-wrap">
                      <span className="text-slate-500 text-[11px]">IBAN / Address:</span>
                      <span className="font-mono text-[10px] font-semibold text-slate-800 break-all">{acc.iban}</span>
                    </div>
                  )}
                  {acc.raastId && (
                    <div className="flex justify-between">
                      <span className="text-slate-500 text-[11px]">Raast ID:</span>
                      <span className="font-mono font-bold text-emerald-700">{acc.raastId}</span>
                    </div>
                  )}
                  {acc.branchName && (
                    <div className="flex justify-between">
                      <span className="text-slate-500 text-[11px]">Branch:</span>
                      <span className="text-slate-700">{acc.branchName}</span>
                    </div>
                  )}
                </div>

                {acc.instructions && (
                  <p className="text-[11px] text-slate-500 italic bg-amber-50/50 p-2 rounded-lg border border-amber-200/40">
                    "{acc.instructions}"
                  </p>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Add / Edit Bank Account Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-fadeIn">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 border border-slate-200 shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100">
              <h3 className="text-base font-bold text-slate-900 font-['Outfit']">
                {editingAccount ? `Edit ${editingAccount.bankName}` : 'Add New Bank / Wallet Account'}
              </h3>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="p-1.5 rounded-full hover:bg-slate-100 text-slate-500"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveAccount} className="space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">
                    Bank / Service Name <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={bankName}
                    onChange={(e) => setBankName(e.target.value)}
                    placeholder="e.g. Meezan Bank, EasyPaisa"
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-300 font-bold outline-none"
                  />
                </div>

                <div>
                  <label className="font-bold text-slate-700 block mb-1">Category Type</label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value as any)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-300 font-bold outline-none"
                  >
                    <option value="Bank">🏦 Commercial Bank</option>
                    <option value="Mobile Wallet">📱 Mobile Wallet (EasyPaisa/JazzCash)</option>
                    <option value="Crypto">🪙 Crypto Wallet (Binance/USDT)</option>
                    <option value="Other">🌐 Other Payment Service</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">
                    Account Title / Beneficiary <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={accountTitle}
                    onChange={(e) => setAccountTitle(e.target.value)}
                    placeholder="e.g. Muhammad Naeem"
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-300 font-semibold outline-none"
                  />
                </div>

                <div>
                  <label className="font-bold text-slate-700 block mb-1">
                    Account / Phone Number <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={accountNumber}
                    onChange={(e) => setAccountNumber(e.target.value)}
                    placeholder="e.g. 03001234567 or 010101..."
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-300 font-mono font-bold outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">IBAN / Address</label>
                  <input
                    type="text"
                    value={iban}
                    onChange={(e) => setIban(e.target.value)}
                    placeholder="PK... or Crypto address"
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-300 font-mono outline-none"
                  />
                </div>

                <div>
                  <label className="font-bold text-slate-700 block mb-1">Raast ID (Instant)</label>
                  <input
                    type="text"
                    value={raastId}
                    onChange={(e) => setRaastId(e.target.value)}
                    placeholder="e.g. 03001234567"
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-300 font-mono outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Currency</label>
                  <select
                    value={currency}
                    onChange={(e) => setCurrency(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-300 font-bold outline-none"
                  >
                    <option value="PKR">Pakistani Rupee (PKR - ₨)</option>
                    <option value="USD">US Dollar (USD - $)</option>
                    <option value="EUR">Euro (EUR - €)</option>
                    <option value="USDT">Tether (USDT)</option>
                  </select>
                </div>

                <div>
                  <label className="font-bold text-slate-700 block mb-1">Branch / Swift / Network</label>
                  <input
                    type="text"
                    value={branchName}
                    onChange={(e) => setBranchName(e.target.value)}
                    placeholder="e.g. F-10 Islamabad Branch or TRC-20"
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-300 outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Specific Instructions for User</label>
                <input
                  type="text"
                  value={accInstructions}
                  onChange={(e) => setAccInstructions(e.target.value)}
                  placeholder="e.g. Send payment and enter transaction ID in checkout form"
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-300 outline-none"
                />
              </div>

              <div className="flex items-center gap-2 pt-2">
                <input
                  type="checkbox"
                  id="acc_active_chk"
                  checked={isActive}
                  onChange={(e) => setIsActive(e.target.checked)}
                  className="w-4 h-4 rounded text-orange-500"
                />
                <label htmlFor="acc_active_chk" className="font-bold text-slate-800 cursor-pointer">
                  Account is Active (Visible on User Checkout Page)
                </label>
              </div>

              <div className="flex gap-2 pt-3">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="flex-1 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2.5 rounded-xl bg-orange-500 hover:bg-orange-600 text-white font-bold text-xs shadow-md shadow-orange-500/20"
                >
                  {editingAccount ? 'Update Account' : 'Save Account'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
